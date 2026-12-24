import Link from "next/link";
import { LandingHeader } from "@/components/home/landing-header";
import { Footer } from "@/components/shop/footer";
import { look } from "@/lib/look";

export default function NotFound() {
  return (
    <>
      <LandingHeader />
      <main className="mx-auto flex max-w-xl flex-col items-center gap-3 px-6 py-24 text-center">
        <h1 className="text-3xl font-bold">We can't find this page</h1>
        <p className="mb-3 text-muted-foreground">
          The link may be old, or the product may have left the shop.
        </p>
        <Link href="/products" className={look.primary}>
          Browse products
        </Link>
      </main>
      <Footer />
    </>
  );
}
