"use client";

import { useEffect, useState } from "react";
import { FiCalendar, FiMapPin, FiPlay, FiX } from "react-icons/fi";
import Lightbox from "./Lightbox";

interface EventMedia {
  id: string;
  mediaType: string;
  fileUrl: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  eventDate: string | null;
  media: EventMedia[];
}

const formatDate = (value: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
};

const coverOf = (event: EventItem) =>
  event.media.find((item) => item.mediaType === "image") || event.media[0];

export default function EventsSection({ events }: { events: EventItem[] }) {
  const [openEventId, setOpenEventId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openEvent = events.find((event) => event.id === openEventId) || null;

  useEffect(() => {
    if (!openEvent) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpenEventId(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openEvent]);

  if (events.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 md:pt-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 md:mb-8">
        <p className="text-sm leading-6 text-slate-500">
          Photos and videos from Uniworld-hosted events — click an event to open its full gallery.
        </p>
        <span className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600">
          {events.length} event{events.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event, index) => {
          const cover = coverOf(event);
          const photoCount = event.media.filter((item) => item.mediaType === "image").length;
          const videoCount = event.media.length - photoCount;
          const date = formatDate(event.eventDate);
          const featured = index === 0 && events.length > 2;

          return (
            <button
              key={event.id}
              type="button"
              onClick={() => setOpenEventId(event.id)}
              className={`group overflow-hidden rounded-2xl bg-white text-left ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-slate-300 ${featured ? "sm:col-span-2" : ""}`}
            >
              <div className={`relative overflow-hidden bg-[#101d33] ${featured ? "aspect-[16/8]" : "aspect-[16/10]"}`}>
                {cover ? (
                  cover.mediaType === "video" ? (
                    <video src={cover.fileUrl} muted playsInline preload="metadata" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover.fileUrl} alt={event.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  )
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1B2A4A] to-[#0F1E36]">
                    <FiCalendar size={40} className="text-white/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                {cover?.mediaType === "video" && (
                  <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white">
                    <FiPlay size={15} aria-hidden="true" />
                  </span>
                )}
                <div className="absolute bottom-3 left-3 flex gap-2">
                  {photoCount > 0 && (
                    <span className="rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {photoCount} photo{photoCount === 1 ? "" : "s"}
                    </span>
                  )}
                  {videoCount > 0 && (
                    <span className="rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {videoCount} video{videoCount === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5">
                <h3 className="line-clamp-2 text-base font-bold text-[#17253d] transition-colors group-hover:text-[#e31e24]">
                  {event.title}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  {date && <span className="inline-flex items-center gap-1.5"><FiCalendar size={12} className="text-[#e31e24]" />{date}</span>}
                  {event.location && <span className="inline-flex items-center gap-1.5"><FiMapPin size={12} className="text-[#e31e24]" />{event.location}</span>}
                </div>
                {event.description && (
                  <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-slate-500">{event.description}</p>
                )}
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1B2A4A] transition-colors group-hover:text-[#e31e24]">
                  View gallery
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">&rarr;</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {openEvent && (
        <div
          className="fixed inset-0 z-[80] overflow-y-auto bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={openEvent.title}
          onClick={() => setOpenEventId(null)}
        >
          <div
            className="mx-auto my-6 w-[min(1120px,calc(100%-2rem))] overflow-hidden rounded-2xl bg-white shadow-2xl sm:my-10"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 bg-[#101d33] px-6 py-5 text-white sm:px-8">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff9c54]">Event gallery</p>
                <h3 className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">{openEvent.title}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                  {formatDate(openEvent.eventDate) && (
                    <span className="inline-flex items-center gap-1.5"><FiCalendar size={12} />{formatDate(openEvent.eventDate)}</span>
                  )}
                  {openEvent.location && (
                    <span className="inline-flex items-center gap-1.5"><FiMapPin size={12} />{openEvent.location}</span>
                  )}
                  <span>{openEvent.media.length} media</span>
                </div>
                {openEvent.description && (
                  <p className="mt-2.5 max-w-2xl text-sm leading-6 text-slate-300">{openEvent.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpenEventId(null)}
                aria-label="Close event"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-5 sm:p-6">
              {openEvent.media.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">No photos or videos added to this event yet.</p>
              ) : (
                <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
                  {openEvent.media.map((media, index) => (
                    <button
                      key={media.id}
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl bg-slate-100"
                    >
                      {media.mediaType === "video" ? (
                        <video src={media.fileUrl} muted playsInline preload="metadata" className="block w-full transition duration-300 group-hover:scale-105" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={media.fileUrl} alt={`${openEvent.title} media`} loading="lazy" className="block w-full transition duration-300 group-hover:scale-105" />
                      )}
                      {media.mediaType === "video" && (
                        <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white">
                          <FiPlay size={13} aria-hidden="true" />
                        </span>
                      )}
                      <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/15" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {openEvent && lightboxIndex !== null && (
        <Lightbox
          items={openEvent.media.map((media) => ({ ...media, title: openEvent.title }))}
          index={lightboxIndex}
          title={openEvent.title}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </section>
  );
}
