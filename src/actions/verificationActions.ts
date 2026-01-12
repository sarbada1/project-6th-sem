"use server";
import { getUserData } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getVerificationRequests(): Promise<
  VerificationRequest[]
> {
  const user = await getUserData();

  if (!user || user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const requests = await db.user.findMany({
    where: {
      verificationSubmittedAt: {
        not: null,
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      verificationSubmittedAt: true,
      verificationIdUrl: true,
      verificationSelfieUrl: true,
      isVerified: true,
      verificationStatus: true,
    },
    orderBy: {
      verificationSubmittedAt: "desc",
    },
  });

  return requests;
}

export async function updateVerificationStatus(
  userId: string,
  isVerified: boolean
) {
  try {
    const admin = await getUserData();

    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const updated = await db.user.update({
      where: { id: userId },
      data: {
        isVerified: isVerified,
        verificationStatus: isVerified ? "APPROVED" : "REJECTED",
      },
    });

    await db.notification.create({
      data: {
        userId: userId,
        type: "VERIFICATION_STATUS_CHANGE", // You might want to add a new notification type for this
        title: isVerified ? "Verification Approved" : "Verification Rejected",
        message: isVerified
          ? "Your account verification has been approved."
          : "Your account verification has been rejected.",
        status: "UNREAD",
      },
    });

    revalidatePath("/admin/verify-users");
    return {
      success: true,
      message: updated.verificationStatus,
    };
  } catch (error) {
    console.error("Error updating verification status:", error);
    return { success: false, message: "Failed to update verification status" };
  }
}
