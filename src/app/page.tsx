import { ArrowRight, CreditCard, Leaf, MapPin, Search } from "lucide-react";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AskBox } from "@/components/ai/ask-box";
import { HeroCards } from "@/components/home/hero-cards";
import { LandingHeader } from "@/components/home/landing-header";
import { ProductRow } from "@/components/home/product-row";
import { Stories } from "@/components/home/stories";
import { CartBubble, Footer } from "@/components/shop/footer";
import { field, look, textLink } from "@/lib/look";
import { getProducts } from "@/lib/server-api";
import type { Product } from "@/lib/types";

const section = "mx-auto w-full max-w-310 px-6";
const heading = "text-2xl font-bold";

const categoryCards = [
  { value: "FRUITS", label: "Fruits", image: "/home/fruits.jpg" },
  { value: "VEGETABLES", label: "Vegetables", image: "/home/vegetables.jpg" },
  { value: "GRAINS", label: "Grains", image: "/home/grains.jpg" },
  { value: "DAIRY_EGGS", label: "Dairy & Eggs", image: "/home/dairy.jpg" },
  { value: "HONEY_SPICES", label: "Honey & Spices", image: "/home/honey.jpg" },
];

const inFront = [
  "Garden Tomatoes",
  "White Rice",
  "Fresh Carrots",
  "Himsagar Mango",
];
const handpicked = [
  "Raw Forest Honey",
  "Country Chicken Eggs",
  "White Rice",
  "Fresh Carrots",
  "Farm Potatoes",
];

/** The named products first and in that order, then all the others. */
function preferred(products: Product[], names: string[]) {
  const rank = (product: Product) => {
    const index = names.indexOf(product.name);
    return index === -1 ? names.length : index;
  };
  return [...products].sort((a, b) => rank(a) - rank(b));
}

const allProducts = () => getProducts(new URLSearchParams({ limit: "50" }));

async function Hero() {
  const list = await allProducts();
  return (
    <HeroCards
      products={preferred(list?.products ?? [], inFront).slice(0, 4)}
    />
  );
}

async function Handpicked() {
  const list = await allProducts();
  if (!list?.products.length) {
    return (
      <p className="text-muted-foreground">
        {list
          ? "No products are listed yet."
          : "Products can't be loaded right now. Please try again shortly."}
      </p>
    );
  }
  return <ProductRow products={preferred(list.products, handpicked)} />;
}

export default function HomePage() {
  return (
    <div className="flex grow flex-col">
      <LandingHeader />
      <main className="flex flex-col gap-12 pb-14 pt-4">
        <section
          className={`${section} grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.2fr]`}
        >
          <div>
            <h1 className="text-5xl font-bold tracking-tight">
              Fresh produce,
              <br />
              straight from the{" "}
              <span className="inline-block border-b-4 border-primary text-green-ink">
                farmer
              </span>
            </h1>
            <p className="mt-5 max-w-110 text-lg text-muted-foreground">
              Buy fresh fruits, vegetables, rice, eggs and honey directly from
              the people who grow them.
            </p>
            <Form action="/products" className="mt-6 flex max-w-120 gap-2.5">
              <input
                name="search"
                type="search"
                aria-label="Search products"
                maxLength={80}
                placeholder="Search for mango, rice, honey..."
                className={`${field} flex-1`}
              />
              <button type="submit" className={look.primary}>
                <Search className="size-5" aria-hidden /> Search
              </button>
            </Form>
            <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-3 font-semibold">
              <li className="flex items-center gap-2">
                <Leaf className="size-5 text-primary" aria-hidden />
                Direct from the farmer
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-5 text-primary" aria-hidden />
                Farms near you
              </li>
              <li className="flex items-center gap-2">
                <CreditCard className="size-5 text-primary" aria-hidden />
                Online payment
              </li>
            </ul>
          </div>
          <Suspense fallback={<div className="aspect-4/3" />}>
            <Hero />
          </Suspense>
        </section>

        {/* Shows only when the AI is switched on. */}
        <AskBox className="mx-6 w-auto max-w-[1192px] min-[1240px]:mx-auto min-[1240px]:w-[1192px]" />

        <section className={section}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className={heading}>Shop by category</h2>
              <p className="text-sm text-muted-foreground">
                Find exactly what you need, fresh and local.
              </p>
            </div>
            <Link href="/products" className={textLink}>
              View all categories <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {categoryCards.map((category) => (
              <li key={category.value}>
                <Link
                  href={`/products?category=${category.value}`}
                  className="group block overflow-hidden rounded-2xl border bg-card"
                >
                  <div className="relative aspect-170/125">
                    <Image
                      src={category.image}
                      alt=""
                      fill
                      sizes="240px"
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <p className="relative -mt-1 flex items-center justify-between rounded-t-xl bg-card px-4 py-3 font-bold">
                    {category.label}
                    <ArrowRight className="size-4" aria-hidden />
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${section} relative`}>
          <h2 className={heading}>Handpicked for you</h2>
          <p className="mb-5 text-sm text-muted-foreground">
            Fresh products you can order today.
          </p>
          <Suspense
            fallback={
              <div className="h-72 animate-pulse rounded-2xl bg-muted" />
            }
          >
            <Handpicked />
          </Suspense>
        </section>

        <section className={section}>
          <div className="relative flex min-h-45 items-center overflow-hidden rounded-2xl bg-forest px-7 py-6 text-white">
            <div className="absolute inset-y-0 right-0 w-full max-md:opacity-25 md:w-[47%]">
              <Image
                src="/home/offer.jpg"
                alt=""
                fill
                sizes="580px"
                className="object-cover [mask-image:linear-gradient(to_right,transparent,black_30%)]"
              />
            </div>
            <div className="relative flex flex-wrap items-center gap-x-24 gap-y-4">
              <div>
                <p className="text-3xl font-bold">Fresh vegetables</p>
                <p className="mt-1 text-lg">Sold directly by farmers</p>
              </div>
              <Link
                href="/products?category=VEGETABLES"
                className={`${look.outline} text-forest`}
              >
                Shop now <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        <Stories />
      </main>
      <Footer />
      <CartBubble />
    </div>
  );
}
