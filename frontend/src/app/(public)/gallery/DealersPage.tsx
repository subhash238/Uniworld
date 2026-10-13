"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import api from "@/lib/api";
import {
  FiChevronLeft,
  FiChevronRight,
  FiArrowUpRight,
} from "react-icons/fi";

interface PressItem {
  id: string;
  title: string;
  description?: string | null;
  image: string;
  link?: string | null;
}

export default function PrintPress() {
  const [pressItems, setPressItems] = useState<PressItem[]>([]);
  const [loading, setLoading] = useState(true);
  const pressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/press/public")
      .then((response) => {
        if (!cancelled) {
          setPressItems(
            Array.isArray(response.data) ? response.data : []
          );
        }
      })
      .catch((error) => {
        console.error("Error loading press items:", error);

        if (!cancelled) {
          setPressItems([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || pressItems.length === 0) {
    return null;
  }

  return (
    <section className="bg-[#f0f2f2] py-6 md:py-8">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#263445] sm:text-3xl">
              News &amp; updates
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              News, events and media coverage from Uniworld.
            </p>
          </div>

          {pressItems.length > 1 && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  pressRef.current?.scrollBy({
                    left: -300,
                    behavior: "smooth",
                  })
                }
                className="flex h-9 w-9 items-center justify-center border border-slate-300 bg-white text-[#263445] transition-colors hover:border-[#263445] hover:bg-[#263445] hover:text-white"
                aria-label="Previous press items"
              >
                <FiChevronLeft size={17} />
              </button>

              <button
                type="button"
                onClick={() =>
                  pressRef.current?.scrollBy({
                    left: 300,
                    behavior: "smooth",
                  })
                }
                className="flex h-9 w-9 items-center justify-center border border-slate-300 bg-white text-[#263445] transition-colors hover:border-[#263445] hover:bg-[#263445] hover:text-white"
                aria-label="Next press items"
              >
                <FiChevronRight size={17} />
              </button>
            </div>
          )}
        </div>

        <div
          ref={pressRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {pressItems.map((item) => {
            const isExternalLink = Boolean(
              item.link && /^https?:\/\//i.test(item.link)
            );

            const cardContent = (
              <>
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 360px"
                    className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="min-h-[120px] border-t border-slate-200 bg-white p-5">
                  <h3 className="line-clamp-2 text-base font-semibold leading-6 text-[#263445]">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {item.description}
                    </p>
                  )}

                  {item.link && (
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#b94e00]">
                      Read more
                      <FiArrowUpRight aria-hidden="true" />
                    </span>
                  )}
                </div>
              </>
            );

            return (
              <article
                key={item.id}
                className="group w-[min(280px,85vw)] shrink-0 snap-start overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-[0_12px_28px_rgba(15,23,42,0.1)] sm:w-[320px]"
              >
                {item.link ? (
                  <a
                    href={item.link}
                    target={isExternalLink ? "_blank" : undefined}
                    rel={
                      isExternalLink
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="block"
                  >
                    {cardContent}
                  </a>
                ) : (
                  cardContent
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}