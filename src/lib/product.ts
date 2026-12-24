import { z } from "zod";
import { categories } from "./types";

const whole = (message: string) =>
  z.coerce.number({ error: message }).int(message).max(100_000, "Too large");

// Same rules as the API.
export const productSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  category: z.enum(
    categories.map((category) => category.value),
    "Choose a category",
  ),
  packSize: z.string().trim().min(1, "Enter a pack size").max(30),
  price: whole("Price must be a whole number").min(
    10,
    "Price must be at least 10 taka",
  ),
  // An empty box must not count as zero.
  stock: z
    .string()
    .trim()
    .min(1, "Enter the number of packs")
    .transform(Number)
    .pipe(
      z
        .number({ error: "Stock must be a whole number" })
        .int("Stock must be a whole number")
        .min(0, "Stock cannot be below 0")
        .max(100_000, "Too large"),
    ),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1000),
  imageUrl: z.union(
    [
      z.url({ protocol: /^https$/ }).max(500),
      // A photo uploaded to our own server.
      z.string().regex(/^\/api\/uploads\/[0-9a-f-]{36}\.jpg$/),
    ],
    { error: "Image link must start with https://" },
  ),
});
