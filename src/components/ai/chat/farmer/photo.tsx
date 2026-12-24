"use client";

import { useMutation } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import type { Draft } from "@/lib/ai";
import { api } from "@/lib/api";
import { useFarmerChat } from "@/lib/farmer-chat-store";
import { uploadPhoto } from "@/lib/photo";
import { round } from "../look";

/**
 * Picks a photo and adds the AI's draft of it to the chat. `input` must be on
 * the page; `pick` opens it.
 */
export function usePhoto(newId: () => string) {
  const ref = useRef<HTMLInputElement>(null);
  const generation = useFarmerChat((chat) => chat.generation);
  const read = useMutation({
    mutationFn: async ({ file }: { file: File; generation: number }) => {
      const imageUrl = await uploadPhoto(file);
      const reply = await api<{ draft: Draft | null; message?: string }>(
        "/ai/listing",
        { imageUrl },
      );
      return { imageUrl, ...reply };
    },
    onSuccess: ({ imageUrl, draft, message }, sent) => {
      if (!draft) {
        toast.error(message ?? "No draft could be made");
        return;
      }
      useFarmerChat
        .getState()
        .add(sent.generation, [
          { id: newId(), role: "draft", imageUrl, draft, saved: null },
        ]);
    },
    onError: (error) => toast.error(error.message),
  });
  const looking = read.isPending && read.variables?.generation === generation;

  return {
    looking,
    pick: () => ref.current?.click(),
    input: (
      <input
        ref={ref}
        type="file"
        accept="image/*"
        aria-label="Photo of a product"
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file)
            read.mutate({
              file,
              generation: useFarmerChat.getState().generation,
            });
          event.target.value = "";
        }}
      />
    ),
  };
}

export function PhotoButton({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      aria-label="Add a photo"
      className={`${round} bg-muted text-primary`}
      disabled={disabled}
      onClick={onClick}
    >
      <Camera className="size-4.5" aria-hidden />
    </button>
  );
}
