"use server";

import { getUserData } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function reportUser(data: {
  reportedUserId: string;
  reason?: string;
  description?: string;
}) {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }
  if (user.isVerified === false) {
    return Promise.reject("User not verified");
  }
  const { reportedUserId, reason, description } = data;
  try {
    const report = await db.report.create({
      data: {
        reporterId: user.id, // Use authenticated user's id here
        reportedUserId,
        reason: reason || null,
        description: description || null,
      },
      include: {
        reporter: true,
        reported: true,
      },
    });
    return report;
  } catch (error) {
    console.error("Failed to report user", error);
    return Promise.reject("Failed to report user");
  }
}

export async function getReportedUsers() {
  const reports = await db.report.findMany({
    include: {
      reported: { select: { id: true, name: true } },
      reporter: { select: { id: true, name: true } },
    },
  });

  return reports;
}

export type HandleAction = "delete" | "reject";

export async function handleReportedUser(data: {
  id: string;
  action: HandleAction;
  reportId?: string;
  reportedUserId?: string;
}) {
  const { action, reportId, reportedUserId } = data;

  try {
    if (action === "delete") {
      if (!reportId) {
        throw new Error("reportId is required for deleting a report.");
      }
      const deletedReport = await db.report.delete({
        where: { id: reportId },
        include: { reporter: true, reported: true },
      });
      revalidatePath("/admin/reports");
      return { message: "Report deleted successfully.", deletedReport };
    }

    if (action === "reject") {
      if (!reportedUserId) {
        throw new Error("reportedUserId is required to reject verification.");
      }
      await db.report.update({
        where: { id: data.id },
        data: { actionTaken: "Revoked Verification" },
      });
      const updatedUser = await db.user.update({
        where: { id: reportedUserId },
        data: { isVerified: false, verificationStatus: "REJECTED" },
      });

      revalidatePath("/admin/reports");
      return { message: "User verification rejected.", updatedUser };
    }

    throw new Error("Invalid action provided.");
  } catch (error: any) {
    console.error("Error handling reported user", error);
    throw new Error(error.message || "Error handling reported user");
  }
}
