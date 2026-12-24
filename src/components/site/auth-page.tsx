import { CreditCard, Leaf, MapPin } from "lucide-react";
import Image from "next/image";
import { LandingHeader } from "@/components/home/landing-header";
import { card } from "@/lib/look";

const points = [
  { label: "Direct from the farmer", icon: Leaf },
  { label: "Farms near you", icon: MapPin },
  { label: "Online payment", icon: CreditCard },
];

/** The login and sign up pages: one layout, so both look the same. */
export function AuthPage({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  /** The form. */
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh grow flex-col overflow-hidden bg-surface">
      <Image
        src="/home/signup-barn.jpg"
        alt=""
        width={475}
        height={724}
        preload
        sizes="40vw"
        className="absolute bottom-0 right-0 h-auto w-[36%] [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,transparent,black_30%),linear-gradient(to_right,transparent,black_25%)] max-lg:hidden"
      />
      <LandingHeader />
      <main className="relative mx-auto grid w-full max-w-310 flex-1 grid-cols-1 content-start items-center gap-10 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[1fr_minmax(0,460px)] lg:content-center lg:gap-16">
        <section className="max-lg:hidden">
          <p className="text-5xl font-bold tracking-tight">
            Fresh produce, straight from the farmer
          </p>
          <p className="mt-5 max-w-120 text-lg text-muted-foreground">
            Buy from farms near you, or sell what you grow.
          </p>
          <ul className="mt-8 flex flex-col gap-3 font-semibold">
            {points.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-3.5">
                <span className="flex size-11 items-center justify-center rounded-full bg-mint">
                  <Icon className="size-5 text-green-ink" aria-hidden />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </section>
        <section
          className={`${card} mx-auto flex w-full min-w-0 max-w-115 flex-col gap-5 shadow-xl sm:p-8`}
        >
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="mt-1 text-muted-foreground">{text}</p>
          </div>
          {children}
        </section>
      </main>
    </div>
  );
}
