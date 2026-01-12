"use server";
import { db } from "@/lib/db";
import { travelSchema } from "@/lib/zodSchema";
import { addDays, subDays } from "date-fns";
import { z } from "zod";
import { geohash, getNeighbors, haversine } from "./algorithmActions";
import { getUserData } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function findMatchingTrips(data: z.infer<typeof travelSchema>) {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }
  const startDate = subDays(data.startDate, 3);
  const endDate = addDays(data.startDate, 3);
  let targetGeohash;
  try {
    targetGeohash = await geohash(data.locationLat, data.locationLong);
    const baseGeohash = targetGeohash.slice(0, 4);
    const neighborHashes = await getNeighbors(baseGeohash);
    const searchGeohashes = [baseGeohash, ...neighborHashes];
    const requestedTripIds = await db.tripRequest
      .findMany({
        where: {
          requesterId: user.id,
        },
        select: {
          tripId: true,
        },
      })
      .then((requests) => requests.map((request) => request.tripId));

    const trips = await db.trip.findMany({
      where: {
        id: {
          notIn: requestedTripIds,
        },
        userId: {
          not: user.id,
        },
        OR: searchGeohashes.map((gh) => ({
          geohash: {
            startsWith: gh,
          },
        })),
        startDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: true,
      },
    });

    const finalData = await Promise.all(
      trips.map(async (trip) => {
        const distanceFromTarget = await haversine(
          data.locationLat,
          data.locationLong,
          trip.locationLat || 0,
          trip.locationLong || 0
        );
        return {
          ...trip,
          distanceFromTarget,
          user: {
            id: trip.user.id,
            name: trip.user.name,
            email: trip.user.email,
            picture: trip.user.picture,
          },
        };
      })
    );

    return finalData
      .filter((e) => e.distanceFromTarget < 10)
      .sort((a, b) => a.distanceFromTarget - b.distanceFromTarget);
  } catch (error) {
    return Promise.reject("Error getting trips");
  }
}

export async function postTripAction(data: z.infer<typeof travelSchema>) {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }
  let targetGeohash = "";
  try {
    targetGeohash = await geohash(data.locationLat, data.locationLong);
  } catch (error) {
    return Promise.reject("Error getting geohash");
  }
  try {
    console.log(data);
    const trip = await db.trip.create({
      data: {
        userId: user.id,
        destination: data.destination,
        locationLat: data.locationLat,
        locationLong: data.locationLong,
        startDate: data.startDate,
        endDate: data.endDate,
        description: data.description,
        geohash: targetGeohash,
        fromLocation: data.fromLocation,
      },
    });
    return trip;
  } catch (error) {
    console.error(error);
    return "Error posting trip";
  }
}

export async function sendTripRequest(tripId: string, messageContent: string) {
  try {
    const user = await getUserData();
    if (!user) {
      return Promise.reject("User not authenticated");
    }
    const trip = await db.trip.findUnique({
      where: { id: tripId },
      select: { userId: true, destination: true },
    });
    if (!trip) {
      return Promise.reject("Trip not found");
    }
    const receiverId = trip.userId;
    const existingRequest = await db.tripRequest.findFirst({
      where: {
        requesterId: user.id,
        tripId: tripId,
      },
    });

    if (existingRequest) {
      return { message: "Request already sent for this trip" };
    }

    const result = await db.$transaction(async (tx) => {
      const tripRequest = await tx.tripRequest.create({
        data: {
          requesterId: user.id,
          tripId: tripId,
          status: "PENDING",
        },
      });

      const message = await tx.message.create({
        data: {
          senderId: user.id,
          receiverId: receiverId,
          tripId: tripId,
          content: messageContent,
        },
      });

      const notification = await tx.notification.create({
        data: {
          userId: receiverId,
          type: "TRIP_REQUEST_RECEIVED",
          title: "New Trip Request",
          message: `${user.name} wants to join your trip to ${trip.destination}`,
          metadata: {
            tripId,
            requestId: tripRequest.id,
            requesterId: user.id,
          },
        },
      });

      return {
        tripRequest,
        message,
        notification,
      };
    });
    revalidatePath("/find-match");
    return result;
  } catch (error) {
    console.error("Error sending trip request:", error);
    return Promise.reject("Error sending trip request");
  }
}

export async function getUserTrips() {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }
  try {
    const userTrips = await db.trip.findMany({
      where: {
        userId: user.id,
      },
      include: {
        tripRequests: { include: { requester: true } },
      },
    });

    return userTrips;
  } catch (error) {
    console.error("Error fetching user trips with request counts:", error);
    return Promise.reject("Error retrieving trips");
  }
}

export async function getTripRequestsByUser() {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }
  try {
    const tripRequests = await db.tripRequest.findMany({
      where: {
        requesterId: user.id,
      },
      include: {
        trip: { include: { user: { select: { name: true, id: true } } } },
        requester: true,
      },
    });
    return tripRequests;
  } catch (error) {
    console.error("Error fetching trip requests by user:", error);
    return Promise.reject("Error retrieving trip requests");
  }
}

export async function getTrip(id: string) {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }
  try {
    const trip = await db.trip.findUnique({
      where: {
        id: id,
      },
      include: {
        tripRequests: {
          select: {
            requester: {
              select: {
                name: true,
                id: true,
                email: true,
              },
            },
            createdAt: true,
            status: true,
            id: true,
          },
        },
      },
    });
    return trip;
  } catch (error) {
    console.error("Error fetching user trips with request counts:", error);
    return Promise.reject("Error retrieving trips");
  }
}

export async function getTripRequests() {
  const user = await getUserData();
  if (!user) {
    return Promise.reject("User not authenticated");
  }

  try {
    const tripRequests = await db.tripRequest.findMany({
      where: {
        requesterId: user.id,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        trip: {
          select: {
            id: true,
            destination: true,
            startDate: true,
            endDate: true,
            messages: {
              select: {
                content: true,
                createdAt: true,
                sender: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    picture: true,
                  },
                },
                receiver: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    picture: true,
                  },
                },
              },
            },
          },
        },
      },
    });
    return tripRequests;
  } catch (error) {
    console.error("Error fetching trip requests:", error);
    return Promise.reject("Error retrieving trip requests");
  }
}

export async function getLatestTrips() {
  try {
    const user = await getUserData();
    let requestedTripIds: string[] = [];
    if (user) {
      requestedTripIds = await db.tripRequest
        .findMany({
          where: {
            requesterId: user.id,
          },
          select: {
            tripId: true,
          },
        })
        .then((requests) => requests.map((request) => request.tripId));
    }
    const trips = await db.trip.findMany({
      where: user
        ? {
            userId: {
              not: user.id,
            },
            id: {
              notIn: requestedTripIds,
            },
          }
        : {},
      take: 5,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            picture: true,
            birthdate: true,
            gender: true,
          },
        },
      },
    });
    return trips;
  } catch (error) {
    console.error("Error fetching latest trips:", error);
    return Promise.reject("Error retrieving latest trips");
  }
}

export async function getUserDetails(id: string) {
  try {
    const user = await db.user.findUnique({
      where: {
        id: id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        picture: true,
        birthdate: true,
        trips: {
          select: {
            id: true,
            destination: true,
            startDate: true,
            endDate: true,
          },
        },
        isVerified: true,
      },
    });

    return user;
  } catch (error) {
    console.error("Error fetching user details:", error);
    return Promise.reject("Error retrieving user details");
  }
}

export async function updateRequestStatus(
  requestId: string,
  status: RequestStatus
) {
  try {
    const user = await getUserData();
    if (!user) {
      return Promise.reject("User not authenticated");
    }
    const request = await db.tripRequest.findUnique({
      where: {
        id: requestId,
      },
      include: {
        trip: {
          select: {
            userId: true,
            destination: true,
          },
        },
      },
    });
    if (!request) {
      return Promise.reject("Request not found");
    }
    if (request.trip.userId !== user.id) {
      return Promise.reject("Unauthorized");
    }
    const updatedRequest = await db.tripRequest.update({
      where: {
        id: requestId,
      },
      data: {
        status,
      },
    });
    revalidatePath("/my-trips");
    return updatedRequest;
  } catch (error) {
    console.error("Error updating request status:", error);
    return Promise.reject("Error updating request status");
  }
}

export async function getDashboardData() {
  try {
    const totalUsers = await db.user.count();
    const totalTrips = await db.trip.count();
    const pendingTripRequests = await db.tripRequest.count({
      where: { status: "PENDING" },
    });
    const acceptedTripRequests = await db.tripRequest.count({
      where: { status: "ACCEPTED" },
    });
    const totalReports = await db.report.count();
    const unreadNotifications = await db.notification.count({
      where: { status: "UNREAD" },
    });

    return {
      totalUsers,
      totalTrips,
      pendingTripRequests,
      acceptedTripRequests,
      totalReports,
      unreadNotifications,
    };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return Promise.reject("Error fetching dashboard data");
  }
}
