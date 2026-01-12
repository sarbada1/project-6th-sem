"use server";
import { getUserData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function getUserNotifications(limit?: number) {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }

  try {
    const notifications = await db.notification.findMany({
      where: {
        userId: user.id,
      },
      ...(limit ? { take: limit } : {}),
      orderBy: {
        createdAt: "desc",
      },
    });

    return notifications;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return Promise.reject("Error retrieving notifications");
  }
}

export async function markNotificationAsRead(notificationId: string) {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }

  try {
    const notification = await db.notification.update({
      where: {
        id: notificationId,
        userId: user.id, // Ensure notification belongs to user
      },
      data: {
        status: "READ",
        readAt: new Date(),
      },
    });

    return notification;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return Promise.reject("Failed to mark notification as read");
  }
}

export async function markAllNotificationsAsRead() {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }

  try {
    const result = await db.notification.updateMany({
      where: {
        userId: user.id,
        status: "UNREAD",
      },
      data: {
        status: "READ",
        readAt: new Date(),
      },
    });

    return { updatedCount: result.count };
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    return Promise.reject("Failed to mark notifications as read");
  }
}
