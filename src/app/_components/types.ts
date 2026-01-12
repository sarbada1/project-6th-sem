import { NotificationStatus, NotificationType } from "@prisma/client";
import { JsonValue } from "@prisma/client/runtime/library";

export type Notifications =
  | {
      title: string;
      metadata: JsonValue;
      id: string;
      status: NotificationStatus;
      type: NotificationType;
      message: string;
      createdAt: Date;
      userId: string;
      readAt: Date | null;
    }[]
  | null;

export type PostData = {
  user: {
    picture: string | null;
    id: string;
    name: string;
    gender: string | null;
    birthdate: Date | null;
  };
  id: string;
  createdAt: Date;
  description: string | null;
  locationLat: number | null;
  locationLong: number | null;
  updatedAt: Date;
  userId: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  geohash: string | null;
  fromLocation: string | null;
};
