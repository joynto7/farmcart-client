import Image from "next/image";

/** The photo banner at the top of the main pages. `children` is its button. */
export function PageHero({
  title,
  text,
  children,
}: {
  title: string;
  text: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative flex min-h-36 flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border bg-mint p-6">
      <div className="absolute inset-y-0 right-0 w-full max-md:opacity-20 md:w-3/5">
        <Image
          src="/shop/overview-hero.jpg"
          alt=""
          fill
          preload
          sizes="1000px"
          className="object-cover [mask-image:linear-gradient(to_right,transparent,black_35%)]"
        />
      </div>
      <div className="relative">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-1 max-w-110 text-muted-foreground">{text}</p>
      </div>
      {children && <div className="relative">{children}</div>}
    </section>
  );
}
