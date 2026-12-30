"use client";

import { useMemo, useState } from "react";
import { FiPlay } from "react-icons/fi";
import Lightbox from "./Lightbox";

interface GalleryItem {
  id: string;
  title: string;
  mediaType: string;
  fileUrl: string;
}

const filters = [
  { key: "all", label: "All" },
  { key: "image", label: "Photos" },
  { key: "video", label: "Videos" },
] as const;

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.mediaType === filter)),
    [items, filter]
  );

  const counts = useMemo(
    () => ({
      all: items.length,
      image: items.filter((item) => item.mediaType === "image").length,
      video: items.filter((item) => item.mediaType === "video").length,
    }),
    [items]
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {filters.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === key
                ? "bg-[#1B2A4A] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            {label}
            <span className={`ml-1.5 text-xs ${filter === key ? "text-slate-300" : "text-slate-400"}`}>
              {counts[key]}
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <p className="font-medium text-slate-700">Nothing in this category yet</p>
          <p className="mt-1 text-sm text-slate-500">Try a different filter.</p>
        </div>
      ) : (
        <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
          {visible.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl bg-slate-100 text-left ring-1 ring-slate-200 transition duration-300 hover:shadow-lg hover:ring-slate-300 sm:mb-4"
            >
              {item.mediaType === "video" ? (
                <video src={item.fileUrl} muted playsInline preload="metadata" className="block w-full transition duration-500 group-hover:scale-105" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.fileUrl} alt={item.title} loading="lazy" className="block w-full transition duration-500 group-hover:scale-105" />
              )}
              {item.mediaType === "video" && (
                <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white">
                  <FiPlay size={14} aria-hidden="true" />
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2.5 pt-10 text-sm font-medium text-white opacity-0 transition duration-300 group-hover:opacity-100">
                {item.title}
              </span>
            </button>
          ))}
        </div>
      )}

      {lightboxIndex !== null && visible[lightboxIndex] && (
        <Lightbox
          items={visible}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}
