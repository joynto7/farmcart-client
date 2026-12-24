import { z } from "zod";

// Same rules as the API.
export const deliverySchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, "Enter an 11 digit Bangladeshi mobile number"),
  address: z.string().trim().min(10, "Enter your full address").max(200),
});
export type Delivery = z.infer<typeof deliverySchema>;

type Saved = { phone: string | null; address: string | null };

/**
 * What the checkout form starts with: what was typed there before, else the
 * profile, else the last order. A saved value the form would refuse is skipped.
 */
export function startingDelivery(
  typed: Partial<Delivery>,
  profile?: Saved,
  lastOrder?: Saved,
): Delivery {
  const pick = (name: keyof Delivery) =>
    typed[name] ||
    [profile?.[name], lastOrder?.[name]].find(
      (value) => deliverySchema.shape[name].safeParse(value).success,
    ) ||
    "";
  return { phone: pick("phone"), address: pick("address") };
}
