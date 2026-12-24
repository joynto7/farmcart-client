import type { Metadata } from "next";

export const metadata: Metadata = { title: "AI" };

export default function AiLayout({ children }: LayoutProps<"/ai">) {
  return (
    <div
      className={`flex h-dvh flex-col overflow-hidden bg-background text-foreground`}
    >
      {children}
    </div>
  );
}
