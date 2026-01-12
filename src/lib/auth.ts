import { Lucia } from "lucia";
import { PrismaAdapter } from "@lucia-auth/adapter-prisma";
import { db } from "./db";
import { cookies } from "next/headers";

const adapter = new PrismaAdapter(db.session, db.user);

export const lucia = new Lucia(adapter, {
  sessionCookie: {
    name: "Travel Matchmaking Site-auth-cookie",
    expires: false,
    attributes: {
      secure: process.env.NODE_ENV === "production",
    },
  },
});

export const getUser = async () => {
  // Get session ID from cookies
  const sessionId =
    (await cookies()).get(lucia.sessionCookieName)?.value || null;
  if (!sessionId) {
    return null;
  }

  // Validate session and get user
  const { session, user } = await lucia.validateSession(sessionId);
  if (!user) {
    return null; // Return null if user is not found
  }

  try {
    // Refresh session cookie if session is fresh
    if (session && session.fresh) {
      const sessionCookie = await lucia.createSessionCookie(session.id);
      (await cookies()).set(
        sessionCookie.name,
        sessionCookie.value,
        sessionCookie.attributes
      );
    }
    // Create a blank session cookie if no session is found
    if (!session) {
      const sessionCookie = await lucia.createBlankSessionCookie();
      (await cookies()).set(
        sessionCookie.name,
        sessionCookie.value,
        sessionCookie.attributes
      );
    }
  } catch (error) {
    console.error("Error updating session cookie:", error);
  }

  // Fetch user details from the database
  const dbUser = await db.user.findUnique({
    where: {
      id: user.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      picture: true,
    },
  });

  return dbUser;
};

export const getUserData = async () => {
  const sessionId =
    (await cookies()).get(lucia.sessionCookieName)?.value || null;
  if (!sessionId) {
    return null;
  }
  const { session, user } = await lucia.validateSession(sessionId);
  try {
    if (session && session.fresh) {
      const sessionCookie = await lucia.createSessionCookie(session.id);
      (await cookies()).set(
        sessionCookie.name,
        sessionCookie.value,
        sessionCookie.attributes
      );
    }
    if (!session) {
      const sessionCookie = await lucia.createBlankSessionCookie();
      (await cookies()).set(
        sessionCookie.name,
        sessionCookie.value,
        sessionCookie.attributes
      );
    }
  } catch (error) {}
  try {
    const dbUser = await db.user.findUnique({
      where: {
        id: user?.id,
      },
      select: {
        name: true,
        email: true,
        picture: true,
        id: true,
        isVerified: true,
        role: true,
        verificationIdUrl: true,
        verificationSelfieUrl: true,
        verificationStatus: true,
      },
    });
    return dbUser;
  } catch (error) {
    return null;
  }
};

export const getUserById = async (id: string) => {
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
        isVerified: true,
      },
    });
    return user;
  } catch (error) {
    console.error("Error fetching user details:", error);
    return Promise.reject("Error retrieving user details");
  }
};
