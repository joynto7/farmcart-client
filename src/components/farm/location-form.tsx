"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  ConfirmButton,
  LoadError,
  Loading,
  PageTitle,
  RoleOnly,
} from "@/components/dashboard/ui";
import { Field } from "@/components/site/field";
import { type Profile, profileQuery } from "@/lib/account";
import { api } from "@/lib/api";
import { browserLocation, dhaka, type Point } from "@/lib/farm";
import { look } from "@/lib/look";
import type { User } from "@/lib/types";
import { FarmMap } from "./map";

export function LocationPage() {
  return (
    <RoleOnly account="FARMER">{(user) => <Content me={user} />}</RoleOnly>
  );
}

function Content({ me }: { me: User }) {
  const profile = useQuery(profileQuery(me.id));
  return (
    <>
      <PageTitle title="Farm location">
        Customers nearby use this to find you.
      </PageTitle>
      {profile.isPending ? (
        <Loading />
      ) : profile.error ? (
        <LoadError error={profile.error} />
      ) : (
        <LocationForm
          key={`${profile.data.latitude} ${profile.data.longitude}`}
          profile={profile.data}
        />
      )}
    </>
  );
}

function LocationForm({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();
  const saved =
    profile.latitude !== null && profile.longitude !== null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null;
  const [point, setPoint] = useState<Point | null>(saved);
  // Only the buttons move the view. Clicking the map leaves it where it is.
  const [center, setCenter] = useState<Point>(saved ?? dhaka);
  const [area, setArea] = useState(profile.area ?? "");
  const [address, setAddress] = useState(profile.address ?? "");
  const [exact, setExact] = useState(profile.showExactLocation);

  const store = (next: Profile) =>
    queryClient.setQueryData(["profile", next.id], next);
  const locate = useMutation({
    mutationFn: browserLocation,
    onSuccess: ({ latitude, longitude }) => {
      setPoint({ latitude, longitude });
      setCenter({ latitude, longitude });
    },
    onError: (error) => toast.error(error.message),
  });
  const save = useMutation({
    mutationFn: (body: object) =>
      api<{ profile: Profile }>("/auth/location", body, "PUT"),
    onSuccess: ({ profile: next }) => {
      store(next);
      toast.success("Location saved");
    },
    onError: (error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: () =>
      api<{ profile: Profile }>("/auth/location", undefined, "DELETE"),
    onSuccess: ({ profile: next }) => {
      store(next);
      toast.success("Location removed");
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-[22px]"
      onSubmit={(event) => {
        event.preventDefault();
        if (!point) return toast.error("Click the map to place your farm");
        if (area.trim().length < 2)
          return toast.error("Enter your area and district");
        save.mutate({
          ...point,
          area,
          address,
          showExactLocation: exact,
        });
      }}
    >
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={look.primary}
          disabled={locate.isPending}
          onClick={() => locate.mutate()}
        >
          Use my current location
        </button>
        {saved && (
          <ConfirmButton
            label="Remove location"
            title="Remove your farm location?"
            text="Customers will no longer find you under Farmers."
            confirm="Remove"
            className={look.outline}
            disabled={remove.isPending}
            onConfirm={() => remove.mutate()}
          />
        )}
      </div>
      <FarmMap
        label="Choose your farm on the map"
        className="h-[380px]"
        center={center}
        zoom={saved || point ? 14 : 11}
        markers={point ? [{ id: "farm", label: "Your farm", ...point }] : []}
        onPick={setPoint}
      />
      <p className="text-sm text-muted-foreground">
        Click the map to place the pin, or drag the pin to your farm.
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
        <Field
          label="Area and district"
          hint="Shown to everyone"
          placeholder="Savar, Dhaka"
          maxLength={100}
          value={area}
          onChange={(event) => setArea(event.target.value)}
        />
        <Field
          label="Full farm address"
          hint="Shown only to customers who ordered from you"
          maxLength={200}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />
      </div>
      <fieldset className="flex flex-col gap-1 rounded-2xl border px-5 py-4">
        <legend className="px-1.5 font-semibold">
          What customers see on the map
        </legend>
        {[
          [false, "Approximate area (recommended)"] as const,
          [
            true,
            "Exact point, for a farm shop that welcomes visitors",
          ] as const,
        ].map(([value, text]) => (
          <label key={text} className="flex min-h-11 items-center gap-2.5">
            <input
              type="radio"
              name="exact"
              checked={exact === value}
              onChange={() => setExact(value)}
              className="size-4.5 accent-primary"
            />
            {text}
          </label>
        ))}
      </fieldset>
      <button
        type="submit"
        disabled={save.isPending}
        className={`${look.primary} self-start`}
      >
        {save.isPending ? "Saving…" : "Save location"}
      </button>
    </form>
  );
}
