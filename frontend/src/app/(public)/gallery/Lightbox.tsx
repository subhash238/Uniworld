"use client";

import { useCallback, useEffect } from "react";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";

export interface LightboxItem {
  id: string;
  mediaType: string;
  fileUrl: string;
  title?: string | null;
}

interface LightboxProps {
  items: LightboxItem[];
  index: number;
  title?: string;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function Lightbox({ items, index, title, onClose, onNavigate }: LightboxProps) {
  const item = items[index];
  const hasPrev = index > 0;
  const hasNext = index < items.length - 1;

  const prev = useCallback(() => hasPrev && onNavigate(index - 1), [hasPrev, index, onNavigate]);
  const next = useCallback(() => hasNext && onNavigate(index + 1), [hasNext, index, onNavigate]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, prev, next]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col bg-black/90 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={item.title || "Media viewer"}
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-5 py-4 sm:px-8">
        <div className="min-w-0">
          {title && <p className="truncate text-sm font-semibold text-white">{title}</p>}
          <p className="text-xs text-slate-400">
            {index + 1} of {items.length}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close viewer"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <FiX size={20} />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4 pb-6 sm:px-16" onClick={(event) => event.stopPropagation()}>
        {item.mediaType === "video" ? (
          <video key={item.id} src={item.fileUrl} controls autoPlay className="max-h-[75vh] max-w-full rounded-xl shadow-2xl" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={item.id} src={item.fileUrl} alt={item.title || "Gallery media"} className="max-h-[75vh] max-w-full rounded-xl object-contain shadow-2xl" />
        )}

        {hasPrev && (
          <button
            type="button"
            onClick={prev}
            aria-label="Previous"
            className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 sm:left-6"
          >
            <FiChevronLeft size={22} />
          </button>
        )}
        {hasNext && (
          <button
            type="button"
            onClick={next}
            aria-label="Next"
            className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 sm:right-6"
          >
            <FiChevronRight size={22} />
          </button>
        )}
      </div>

      {item.title && (
        <p className="pb-5 text-center text-sm font-medium text-slate-300">{item.title}</p>
      )}
    </div>
  );
}
