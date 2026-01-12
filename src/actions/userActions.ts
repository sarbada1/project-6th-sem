"use server";
import { getUserData } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProfileUploadSchema } from "@/lib/zodSchema";
import * as fs from "fs/promises";
import { writeFile } from "fs/promises";
import { revalidatePath } from "next/cache";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const VERIFICATION_DIR = path.join(process.cwd(), "uploads/verifications");
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

export async function uploadVerificationFiles(formData: FormData) {
  let uploadedFiles = null;

  try {
    const session = await getUserData();
    if (!session?.id) throw new Error("Unauthorized");

    const idPhoto = formData.get("idPhoto") as File;
    const webcamPhoto = formData.get("webcamPhoto") as File;
    if (!idPhoto || !webcamPhoto) {
      throw new Error("Both ID photo and webcam photo are required");
    }

    // Generate file names with timestamp
    const timestamp = Date.now();
    const idFileName = `${session.id}-id-${timestamp}${path.extname(
      idPhoto.name
    )}`;
    const webcamFileName = `${session.id}-webcam-${timestamp}${path.extname(
      webcamPhoto.name
    )}`;

    // Upload both files
    const idUpload = await uploadToStorage(idPhoto, idFileName, "verification");
    const webcamUpload = await uploadToStorage(
      webcamPhoto,
      webcamFileName,
      "verification"
    );
    const idFileHash = await generateFileHash(idPhoto);
    const webcamFileHash = await generateFileHash(webcamPhoto);

    uploadedFiles = {
      idPath: path.join(VERIFICATION_DIR, idFileName),
      webcamPath: path.join(VERIFICATION_DIR, webcamFileName),
    };

    // Create media records
    const [idMedia, webcamMedia] = await Promise.all([
      db.media.create({
        data: {
          name: idFileName,
          size: idPhoto.size,
          key: idFileName,
          url: idUpload.url,
          type: idPhoto.type,
          userId: session.id,
          purpose: "VERIFICATION_ID",
          status: "ACTIVE",
          fileHash: idFileHash, // Add this
        },
      }),
      db.media.create({
        data: {
          name: webcamFileName,
          size: webcamPhoto.size,
          key: webcamFileName,
          url: webcamUpload.url,
          type: webcamPhoto.type,
          userId: session.id,
          purpose: "VERIFICATION_SELFIE",
          status: "ACTIVE",
          fileHash: webcamFileHash, // Add this
        },
      }),
    ]);

    // Update user verification status
    await db.user.update({
      where: { id: session.id },
      data: {
        isVerified: false,
        verificationStatus: "PENDING",
        verificationSubmittedAt: new Date(),
        verificationIdUrl: idMedia.url,
        verificationSelfieUrl: webcamMedia.url,
      },
    });

    // Archive old verification files
    await db.media.updateMany({
      where: {
        userId: session.id,
        purpose: { in: ["VERIFICATION_ID", "VERIFICATION_SELFIE"] },
        status: "ACTIVE",
        id: { notIn: [idMedia.id, webcamMedia.id] },
      },
      data: { status: "ARCHIVED" },
    });

    // Cleanup old files
    setTimeout(() => cleanupOldVerificationFiles(session.id), 5000);
    revalidatePath("/profile/verify");
    return { success: true };
  } catch (error) {
    // Cleanup uploaded files if operation failed
    if (uploadedFiles) {
      try {
        await Promise.all([
          fs.unlink(uploadedFiles.idPath),
          fs.unlink(uploadedFiles.webcamPath),
        ]);
      } catch (cleanupError) {
        console.error("Failed to cleanup files after error:", cleanupError);
      }
    }

    console.error("Verification upload error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Verification upload failed",
    };
  }
}
async function cleanupOldVerificationFiles(userId: string) {
  try {
    const archivedMedia = await db.media.findMany({
      where: {
        userId,
        purpose: { in: ["VERIFICATION_ID", "VERIFICATION_SELFIE"] },
        status: "ARCHIVED",
      },
    });

    for (const media of archivedMedia) {
      const filePath = path.join(VERIFICATION_DIR, media.key);
      try {
        await fs.access(filePath);
        await fs.unlink(filePath);
      } catch (error: any) {
        if (error.code !== "ENOENT") {
          console.error(`Error deleting file ${filePath}:`, error);
        }
      }
    }
  } catch (error) {
    console.error("Error cleaning up old verification files:", error);
  }
}
export async function uploadProfilePicture(formData: FormData) {
  let uploadedFile = null;

  try {
    const session = await getUserData();
    if (!session?.id) throw new Error("Unauthorized");

    const file = formData.get("file") as File;
    if (!file) throw new Error("No file provided");

    const validationResult = ProfileUploadSchema.safeParse({ file });
    if (!validationResult.success) {
      throw new Error(validationResult.error.errors[0].message);
    }

    // Generate file details
    const fileExtension = path.extname(file.name);
    const fileName = `${session.id}-${Date.now()}${fileExtension}`;
    const fileHash = await generateFileHash(file);

    // Upload file first
    const { url, key } = await uploadToStorage(file, fileName);
    uploadedFile = { path: path.join(UPLOAD_DIR, key) };

    // Create media record
    const media = await db.media.create({
      data: {
        name: fileName,
        size: file.size,
        key: key,
        url: url,
        type: file.type,
        fileHash: fileHash,
        userId: session.id,
        purpose: "PROFILE_PICTURE",
        status: "ACTIVE",
      },
    });

    // Update user profile
    await db.user.update({
      where: { id: session.id },
      data: { picture: media.url },
    });

    // Archive old profile pictures
    await db.media.updateMany({
      where: {
        userId: session.id,
        purpose: "PROFILE_PICTURE",
        status: "ACTIVE",
        id: { not: media.id },
      },
      data: { status: "ARCHIVED" },
    });

    // Delay cleanup to ensure new file is fully processed
    setTimeout(() => cleanupOldFiles(session.id), 5000);

    revalidatePath("/profile");
    return { success: true, url: media.url };
  } catch (error) {
    // Cleanup uploaded file if database operations failed
    if (uploadedFile) {
      try {
        await fs.unlink(uploadedFile.path);
      } catch (cleanupError) {
        console.error("Failed to cleanup file after error:", cleanupError);
      }
    }

    console.error("Profile upload error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Upload failed",
    };
  }
}

async function generateFileHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function uploadToStorage(file: File, fileName: string, type?: string) {
  try {
    const targetDir = type === "verification" ? VERIFICATION_DIR : UPLOAD_DIR;
    await createUploadDirIfNotExists(targetDir);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filePath = path.join(targetDir, fileName);

    // Retry mechanism for file write
    let attempts = 0;
    while (attempts < MAX_RETRIES) {
      try {
        await writeFile(filePath, buffer);
        break;
      } catch (error) {
        attempts++;
        if (attempts === MAX_RETRIES) throw error;
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
      }
    }

    // Verify file was written
    try {
      await fs.access(filePath);
    } catch {
      throw new Error("File write verification failed");
    }

    const url =
      type === "verification"
        ? `/api/uploads/verifications/${fileName}`
        : `/api/uploads/${fileName}`;

    return { url, key: fileName };
  } catch (error) {
    console.error("Error uploading file:", error);
    throw new Error("Failed to upload file");
  }
}

async function createUploadDirIfNotExists(directory: string) {
  try {
    await fs.access(directory);
  } catch {
    await fs.mkdir(directory, { recursive: true });
  }
}

async function cleanupOldFiles(userId: string) {
  try {
    const fs = require("fs/promises");

    const archivedMedia = await db.media.findMany({
      where: {
        userId,
        purpose: "PROFILE_PICTURE",
        status: "ARCHIVED",
      },
    });

    for (const media of archivedMedia) {
      const filePath = path.join(UPLOAD_DIR, media.key);
      try {
        // Check if file exists before attempting delete
        await fs.access(filePath);
        await fs.unlink(filePath);
      } catch (error: any) {
        if (error.code !== "ENOENT") {
          console.error(`Error deleting file ${filePath}:`, error);
        }
      }
    }
  } catch (error) {
    console.error("Error cleaning up old files:", error);
  }
}

export async function getUserProfileInfo() {
  try {
    const session = await getUserData();
    if (!session?.id) {
      throw new Error("Unauthorized");
    }
    const user = await db.user.findUnique({
      where: { id: session.id },
      select: {
        name: true,
        email: true,
        bio: true,
        gender: true,
        birthdate: true,
        locationLat: true,
        locationLong: true,
        picture: true,
        role: true,
        isVerified: true,
        verificationStatus: true,
      },
    });

    if (!user) {
      throw new Error("User not found");
    }
    return {
      success: true,
      data: user as UserData,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch user profile info",
    };
  }
}

export async function updateProfileInfo(data: Partial<UserData>) {
  try {
    const session = await getUserData();
    if (!session?.id) {
      throw new Error("Unauthorized");
    }
    const { role, isVerified: _, verificationStatus: __, ...updateData } = data;
    if (
      updateData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.email)
    ) {
      throw new Error("Invalid email format");
    }
    const updatedUser = await db.user.update({
      where: { id: session.id },
      data: updateData,
      select: {
        name: true,
        email: true,
        bio: true,
        gender: true,
        birthdate: true,
        locationLat: true,
        locationLong: true,
        picture: true,
        role: true,
        isVerified: true,
        verificationStatus: true,
      },
    });

    revalidatePath("/profile");

    return {
      success: true,
      data: updatedUser as UserData,
    };
  } catch (error) {
    console.error("Error updating profile:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update profile",
    };
  }
}
