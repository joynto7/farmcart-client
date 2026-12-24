"use client";

import { useMutation } from "@tanstack/react-query";
import { Camera, Sparkles } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { type Draft, useAiCompany, useAiEnabled } from "@/lib/ai";
import { api } from "@/lib/api";
import { uploadPhoto } from "@/lib/photo";

const action = "h-11 gap-2 px-4 text-sm font-semibold";

/** Upload a product photo, and let the AI draft the listing from it. */
export function PhotoDraft({
  imageUrl,
  hasText,
  onPhoto,
  onDraft,
}: {
  imageUrl: string;
  /** True when the farmer has typed something a draft would replace. */
  hasText: boolean;
  onPhoto: (imageUrl: string) => void;
  onDraft: (draft: Draft) => void;
}) {
  const id = useId();
  const ai = useAiEnabled();
  const company = useAiCompany();
  const [waiting, setWaiting] = useState<Draft | null>(null);

  const upload = useMutation({
    mutationFn: uploadPhoto,
    onSuccess: onPhoto,
    onError: (error) => toast.error(error.message),
  });
  const write = useMutation({
    mutationFn: () =>
      api<{ draft: Draft | null; message?: string }>("/ai/listing", {
        imageUrl,
      }),
    onSuccess: ({ draft, message }) => {
      if (!draft) toast.error(message ?? "No draft could be made");
      else if (hasText) setWaiting(draft);
      else onDraft(draft);
    },
    onError: (error) => toast.error(error.message),
  });
  // Only photos on our own server can be read.
  const uploaded = imageUrl.startsWith("/api/uploads/");

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">Photo</span>
      <div className="flex flex-wrap gap-2.5">
        <label
          htmlFor={id}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border-[1.5px] px-4 text-sm font-semibold hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
        >
          <Camera className="size-4.5" aria-hidden />
          {upload.isPending ? "Uploading…" : "Take or choose a photo"}
          <input
            id={id}
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={upload.isPending}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) upload.mutate(file);
              event.target.value = "";
            }}
          />
        </label>
        {ai && uploaded && (
          <Button
            type="button"
            className={action}
            disabled={write.isPending}
            onClick={() => write.mutate()}
          >
            <Sparkles className="size-4.5" aria-hidden />
            {write.isPending ? "Writing…" : "Write from photo"}
          </Button>
        )}
      </div>
      {ai && (
        <p className="text-xs text-muted-foreground">
          “Write from photo” sends the photo to {company}, which writes the
          draft. Check it before you save.
        </p>
      )}
      <AlertDialog
        open={waiting !== null}
        onOpenChange={(open) => !open && setWaiting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace what you wrote?</AlertDialogTitle>
            <AlertDialogDescription>
              The draft has its own name, category and description.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep mine</AlertDialogCancel>
            <AlertDialogAction onClick={() => waiting && onDraft(waiting)}>
              Use the draft
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
