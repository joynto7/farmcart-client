"use client";

import { Sprout } from "lucide-react";
import { useAiCompany } from "@/lib/ai";
import { outline } from "../look";
import { FarmNumbers, useFarmerStats } from "./farm-panel";

const asks = ["Today's orders", "My sales", "What is running out?"];

export function FarmerStart({
  composer,
  onSend,
  onPhoto,
  left,
}: {
  composer: React.ReactNode;
  onSend: (text: string) => void;
  onPhoto: () => void;
  left: number | null;
}) {
  const stats = useFarmerStats();
  const company = useAiCompany();
  const waiting =
    (stats?.ordersByStatus.PAID ?? 0) + (stats?.ordersByStatus.APPROVED ?? 0);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-170 flex-col gap-4 px-3.5 pb-6 pt-8">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <span
            aria-hidden="true"
            className="flex size-11 items-center justify-center rounded-[50%_50%_50%_8px] bg-forest text-white"
          >
            <Sprout className="size-6" />
          </span>
          <h1 className="text-2xl font-bold leading-snug text-primary">
            আজ খামারে কী খবর?
          </h1>
          <p className="text-sm text-muted-foreground">
            What is happening on your farm today?
          </p>
        </div>
        {composer}
        <div className="flex flex-wrap justify-center gap-2">
          {asks.map((ask) => (
            <button
              key={ask}
              type="button"
              className={outline}
              onClick={() => onSend(ask)}
            >
              {ask}
            </button>
          ))}
          <button type="button" className={outline} onClick={onPhoto}>
            Add a product
          </button>
        </div>
        {waiting > 0 && (
          <button
            type="button"
            onClick={() => onSend("Orders that need me")}
            className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-forest px-4 py-2 text-left text-sm text-white"
          >
            <span>
              {waiting === 1 ? "1 order needs" : `${waiting} orders need`} you.
            </span>
            <strong className="shrink-0 text-white underline">See</strong>
          </button>
        )}
        <FarmNumbers />
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          What you type, your products, your orders and photos you add are sent
          to {company}. Customer names, phones and addresses are not.
          {left !== null && ` ${left} messages left today.`}
        </p>
      </div>
    </div>
  );
}
