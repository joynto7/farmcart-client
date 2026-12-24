import { z } from "zod";
import { api } from "./api";
import type { User } from "./types";

export type Profile = User & {
  createdAt: string;
  hasPassword: boolean;
  phone: string | null;
  address: string | null;
  photoUrl: string | null;
  coverUrl: string | null;
  about: string | null;
  area: string | null;
  latitude: number | null;
  longitude: number | null;
  showExactLocation: boolean;
};

export const profileQuery = (id: string) => ({
  queryKey: ["profile", id],
  queryFn: () =>
    api<{ profile: Profile }>("/auth/profile").then((data) => data.profile),
});

const imageLink = z.union([
  z.literal(""),
  z.url({
    protocol: /^https$/,
    error: "Paste a link that starts with https://",
  }),
]);

// The same rules as the server.
export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.email("Enter a valid email address"),
  currentPassword: z.string().max(72),
  phone: z.union([
    z.literal(""),
    z.string().regex(/^01\d{9}$/, "Enter an 11 digit Bangladeshi number"),
  ]),
  address: z.string().trim().max(200),
  photoUrl: imageLink,
  coverUrl: imageLink,
  about: z.string().trim().max(500, "Write 500 characters or fewer"),
});

// The server also refuses easy passwords, and its message is shown in the form.
export const passwordHint =
  "At least 8 characters. Not only numbers or a common word like password123.";

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(72),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be 72 characters or fewer"),
    repeat: z.string(),
  })
  .refine((values) => values.newPassword === values.repeat, {
    path: ["repeat"],
    message: "The two new passwords do not match",
  });
