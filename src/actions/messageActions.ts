"use server";
import { db } from "@/lib/db";
import { getUserData } from "@/lib/auth";
import { decryptMessage, encryptMessage } from "./algorithmActions";

export async function getConversation(tripId: string, otherUserId: string) {
  const user = await getUserData();
  if (!user) throw new Error("Not authenticated");

  const messages = await db.message.findMany({
    where: {
      tripId,
      OR: [
        { AND: [{ senderId: user.id }, { receiverId: otherUserId }] },
        { AND: [{ senderId: otherUserId }, { receiverId: user.id }] },
      ],
    },
    include: {
      sender: { select: { name: true, picture: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  const res = await Promise.all(
    messages.map(async (message) => ({
      ...message,
      content: await decryptMessage(message.content),
    }))
  );
  return res;
}

export async function sendMessage(
  tripId: string,
  receiverId: string,
  content: string
) {
  const user = await getUserData();
  if (!user) throw new Error("Not authenticated");

  const encryptedContent = await encryptMessage(content);

  return await db.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: {
        senderId: user.id,
        receiverId,
        tripId,
        content: encryptedContent,
      },
    });

    await tx.notification.create({
      data: {
        userId: receiverId,
        type: "NEW_MESSAGE",
        title: "New Message",
        message: `New message from ${user.name}`,
        metadata: { tripId, messageId: message.id },
      },
    });

    return {
      ...message,
      content,
    };
  });
}
