import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Field } from "@/components/site/field";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Delivery } from "@/lib/delivery";

export function DeliveryFields({
  register,
  errors,
  onType,
}: {
  register: UseFormRegister<Delivery>;
  errors: FieldErrors<Delivery>;
  /** Called with every change the customer makes. */
  onType?: (name: keyof Delivery, value: string) => void;
}) {
  const field = (name: keyof Delivery) =>
    register(name, { onChange: (event) => onType?.(name, event.target.value) });
  return (
    <>
      <Field
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder="01712345678"
        hint="11 digit Bangladeshi number"
        error={errors.phone?.message}
        {...field("phone")}
      />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="address" className="font-semibold">
          Full address
        </Label>
        <Textarea
          id="address"
          rows={3}
          autoComplete="street-address"
          placeholder="House, road, area, district"
          aria-invalid={Boolean(errors.address)}
          {...field("address")}
        />
        {errors.address && (
          <p className="text-xs text-destructive">{errors.address.message}</p>
        )}
      </div>
    </>
  );
}
