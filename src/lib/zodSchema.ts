import { z } from "zod";

export const signUpSchema = z
  .object({
    name: z
      .string()
      .regex(/^[A-Za-z\s\-']+$/, {
        message: "Name must not contain numbers or special characters",
      })
      .min(4),
    email: z.string().email(),
    password: z.string().min(8),
    confirmPassword: z.string().min(8),
    birthdate: z.date({ required_error: "Date of birth is required" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine(
    (data) => {
      const today = new Date();
      const minimumAgeDate = new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate()
      );
      return data.birthdate <= minimumAgeDate;
    },
    { message: "You must be at least 18 years old", path: ["birthdate"] }
  );

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(8, "Current password must be at least 8 characters"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters"),
    confirmNewPassword: z
      .string()
      .min(8, "Confirm new password must be at least 8 characters"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "New passwords do not match",
    path: ["confirmNewPassword"],
  });

export const travelSchema = z
  .object({
    fromLocation: z
      .string()
      .min(1, "You need to specify your departure location"),
    description: z.string().min(1, "Description is required"),
    startDate: z
      .date({
        required_error: "Start date is required",
      })
      .min(new Date(), "Start date must be in the future"),
    endDate: z.date({
      required_error: "End date is required",
    }),
    locationLat: z.number(),
    locationLong: z.number(),
    destination: z.string().min(1, "Destination is required"),
  })
  .refine(
    (data) => {
      return data.endDate >= data.startDate;
    },
    {
      message: "End date must be after start date",
      path: ["endDate"],
    }
  );

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const ProfileUploadSchema = z.object({
  file: z
    .any()
    .refine(
      (file) => file?.size <= MAX_FILE_SIZE,
      "File size should be less than 5MB"
    )
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file?.type),
      "Only .jpg, .jpeg, .png and .webp formats are supported"
    ),
});
