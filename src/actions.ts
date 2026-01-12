"use server";
import { z } from "zod";
import {
  signUpSchema,
  signInSchema,
  changePasswordSchema,
} from "./lib/zodSchema";
import { db } from "@/lib/db";
import { Argon2id } from "oslo/password";
import { lucia } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { generateToken } from "./utils/utils";
import { sendVerificationEmail } from "./lib/email";

export const signUp = async (values: z.infer<typeof signUpSchema>) => {
  try {
    const existingUser = await db.user.findUnique({
      where: {
        email: values.email,
      },
    });
    if (existingUser) {
      return { error: "User already exists", success: false };
    }
    const hashedPassword = await new Argon2id().hash(values.password);
    const verificationToken = generateToken(32); // Create a random token
    const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = await db.user.create({
      data: {
        email: values.email.toLowerCase(),
        name: values.name,
        birthdate: values.birthdate,
        hashedPassword,
        emailVerified: false,
        verificationToken,
        tokenExpiry,
      },
    });

    await sendVerificationEmail(values.email, verificationToken, values.name);
    return {
      success: true,
      message: "Please check your email to verify your account",
    };
  } catch (error) {
    console.error("Error signing up:", error);
    return { message: "Error signing up", success: false };
  }
};

export const signIn = async (values: z.infer<typeof signInSchema>) => {
  const user = await db.user.findUnique({
    where: {
      email: values.email,
    },
  });
  if (!user || !user.hashedPassword) {
    return { success: false, error: "Invalid Credentials!" };
  }
  const passwordMatch = await new Argon2id().verify(
    user.hashedPassword,
    values.password
  );
  if (!passwordMatch) {
    return { success: false, error: "Invalid Credentials!" };
  }
  if (!user.emailVerified) {
    return { success: false, error: "Email not verified" };
  }
  const session = await lucia.createSession(user.id, {});
  const sessionCookie = await lucia.createSessionCookie(session.id);
  (await cookies()).set(
    sessionCookie.name,
    sessionCookie.value,
    sessionCookie.attributes
  );
  const isAdmin = user.role === "ADMIN";
  return { success: true, isAdmin: isAdmin };
};

export const logOut = async (doRedirect = true) => {
  const sessionCookie = await lucia.createBlankSessionCookie();
  (await cookies()).set(
    sessionCookie.name,
    sessionCookie.value,
    sessionCookie.attributes
  );
  if (!doRedirect) {
    return;
  }
  return redirect("/login");
};

export const changePassword = async (
  userId: string,
  values: z.infer<typeof changePasswordSchema>
) => {
  try {
    const user = await db.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user || !user.hashedPassword) {
      return { success: false, error: "User not found" };
    }

    const passwordMatch = await new Argon2id().verify(
      user.hashedPassword,
      values.currentPassword
    );

    if (!passwordMatch) {
      return { success: false, error: "Current password is incorrect" };
    }

    const newHashedPassword = await new Argon2id().hash(values.newPassword);

    await db.user.update({
      where: {
        id: userId,
      },
      data: {
        hashedPassword: newHashedPassword,
      },
    });

    // await lucia.invalidateUserSessions(user.id);

    return { success: true };
  } catch (error) {
    console.error("Error changing password:", error);
    return { success: false, error: "Something went wrong" };
  }
};
