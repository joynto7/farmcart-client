"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import {
  Badge,
  LoadError,
  Loading,
  PageTitle,
  RoleOnly,
} from "@/components/dashboard/ui";
import { Field } from "@/components/site/field";
import { ProductImage } from "@/components/site/product-image";
import { Textarea } from "@/components/ui/textarea";
import { type Profile, profileQuery, profileSchema } from "@/lib/account";
import { api } from "@/lib/api";
import { card, cardTitle, look, textLink } from "@/lib/look";
import type { User } from "@/lib/types";

const roles = { CUSTOMER: "Customer", FARMER: "Farmer", ADMIN: "Admin" };

export function ProfilePage({ account }: { account: User["role"] }) {
  return (
    <RoleOnly account={account}>{(user) => <Content me={user} />}</RoleOnly>
  );
}

function Content({ me }: { me: User }) {
  const profile = useQuery(profileQuery(me.id));

  return (
    <>
      <PageTitle title="Profile">Your account details.</PageTitle>
      {profile.isPending ? (
        <Loading />
      ) : profile.error ? (
        <LoadError error={profile.error} />
      ) : (
        // A saved change starts a fresh form with the new values as its starting point.
        <ProfileForm
          key={JSON.stringify(profile.data)}
          profile={profile.data}
        />
      )}
    </>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();
  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      email: profile.email,
      currentPassword: "",
      phone: profile.phone ?? "",
      address: profile.address ?? "",
      photoUrl: profile.photoUrl ?? "",
      coverUrl: profile.coverUrl ?? "",
      about: profile.about ?? "",
    },
  });
  const email = useWatch({ control: form.control, name: "email" });
  const emailChanged = email.trim().toLowerCase() !== profile.email;

  const save = useMutation({
    mutationFn: (values: object) =>
      api<{ profile: Profile }>("/auth/profile", values, "PATCH"),
    onSuccess: ({ profile: saved }) => {
      const { id, name, email, role } = saved;
      queryClient.setQueryData(["me"], { id, name, email, role });
      queryClient.setQueryData(["profile", id], saved);
      toast.success("Profile saved");
    },
    onError: (error) => toast.error(error.message),
  });
  const { errors, isDirty } = form.formState;
  const farmer = profile.role === "FARMER";

  return (
    <>
      <div className={`${card} flex max-w-2xl flex-wrap items-center gap-4`}>
        {profile.photoUrl ? (
          <ProductImage
            src={profile.photoUrl}
            alt=""
            className="size-16 rounded-full"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full bg-mint text-2xl font-bold text-green-ink"
          >
            {profile.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <strong className="text-lg">{profile.name}</strong>
          <span className="break-all text-muted-foreground">
            {profile.email}
          </span>
          <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge className="bg-mint text-green-ink">
              {roles[profile.role]}
            </Badge>
            Member since{" "}
            {new Date(profile.createdAt).toLocaleDateString("en-GB", {
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      <form
        noValidate
        onSubmit={form.handleSubmit((values) => save.mutate(values))}
        className={`${card} flex max-w-2xl flex-col gap-4`}
      >
        <h2 className={cardTitle}>Edit profile</h2>
        <Field
          label={farmer ? "Farm name" : "Full name"}
          autoComplete="name"
          error={errors.name?.message}
          {...form.register("name")}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          readOnly={!profile.hasPassword}
          hint={
            profile.hasPassword
              ? undefined
              : "This comes from your Google account"
          }
          error={errors.email?.message}
          {...form.register("email")}
        />
        {profile.role !== "ADMIN" && (
          <>
            <Field
              label="Mobile number"
              inputMode="tel"
              autoComplete="tel"
              hint={
                farmer
                  ? "Shown only to customers who paid you for an order"
                  : "11 digit Bangladeshi number"
              }
              error={errors.phone?.message}
              {...form.register("phone")}
            />
            <Field
              label={farmer ? "Full farm address" : "Address"}
              autoComplete="street-address"
              hint={
                farmer
                  ? "Shown only to customers who paid you for an order"
                  : undefined
              }
              error={errors.address?.message}
              {...form.register("address")}
            />
            <Field
              label="Photo link"
              type="url"
              placeholder="https://"
              error={errors.photoUrl?.message}
              {...form.register("photoUrl")}
            />
          </>
        )}
        {farmer && (
          <>
            <Field
              label="Cover photo link"
              type="url"
              placeholder="https://"
              hint="A wide picture of your farm"
              error={errors.coverUrl?.message}
              {...form.register("coverUrl")}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="about" className="text-sm font-semibold">
                About your farm
              </label>
              <Textarea
                id="about"
                rows={4}
                maxLength={500}
                {...form.register("about")}
              />
              {errors.about && (
                <p className="text-xs text-destructive">
                  {errors.about.message}
                </p>
              )}
            </div>
            <Link
              href={`/farmers/${profile.id}`}
              className={`${textLink} self-start`}
            >
              View your farm page
            </Link>
          </>
        )}
        {emailChanged && profile.hasPassword && (
          <Field
            label="Current password"
            type="password"
            autoComplete="current-password"
            hint="Needed to change your email"
            error={errors.currentPassword?.message}
            {...form.register("currentPassword")}
          />
        )}
        <button
          type="submit"
          disabled={!isDirty || save.isPending}
          className={`${look.primary} self-start`}
        >
          {save.isPending ? "Saving…" : "Save changes"}
        </button>
      </form>
    </>
  );
}
