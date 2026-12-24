"use client";

import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

// Made-up examples from the design. FarmCart has no reviews yet.
const stories = [
  {
    text: "FarmCart has helped me get fresh produce at a fair price.",
    name: "Rahim Uddin",
    role: "Farmer",
    photo: "/home/rahim.jpg",
  },
  {
    text: "Excellent quality and super fast delivery!",
    name: "Sarah Ahmed",
    role: "Customer",
    photo: "/home/sarah.jpg",
  },
  {
    text: "A great platform for farmers and customers alike.",
    name: "Karim Mia",
    role: "Farmer",
    photo: "/home/karim.jpg",
  },
];

const arrow =
  "flex size-11 items-center justify-center rounded-full border bg-card hover:bg-muted";

export function Stories() {
  const [first, setFirst] = useState(0);
  const turn = (step: number) =>
    setFirst((first + step + stories.length) % stories.length);
  const ordered = [...stories.slice(first), ...stories.slice(0, first)];

  return (
    <section
      id="about"
      className="mx-auto grid w-full max-w-310 gap-6 px-6 lg:grid-cols-[1fr_3fr]"
    >
      <div className="flex flex-col justify-center">
        <h2 className="text-2xl font-bold">What our customers say</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Sample stories for this demo.
        </p>
        <div className="mt-6 flex gap-3 lg:justify-end">
          <button
            type="button"
            aria-label="Previous story"
            className={arrow}
            onClick={() => turn(-1)}
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next story"
            className={arrow}
            onClick={() => turn(1)}
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {ordered.map((story) => (
          <li
            key={story.name}
            className="flex flex-col justify-between gap-6 rounded-2xl border bg-card p-5"
          >
            <p className="flex gap-2 text-sm leading-6">
              <Quote
                className="size-4 shrink-0 fill-forest text-forest"
                aria-hidden
              />
              {story.text}
            </p>
            <div className="flex items-center gap-4">
              <Image
                src={story.photo}
                alt=""
                width={50}
                height={50}
                className="rounded-full"
              />
              <p className="text-sm">
                <strong className="block">{story.name}</strong>
                <span className="text-muted-foreground">{story.role}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
