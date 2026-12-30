import type { Metadata } from "next";

import Link from "next/link";
import { FiArrowRight, FiCalendar } from "react-icons/fi";
import EventsSection, { type EventItem } from "./EventsSection";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Partner meets, expos, launch events and brand functions hosted by Uniworld across Bihar, Jharkhand and Nepal.",
  alternates: { canonical: "https://uniworld.in/gallery" },
};

const apiUrl = () => process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getEvents(): Promise<EventItem[]> {
  try {
    const res = await fetch(`${apiUrl()}/events/public`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default async function GalleryPage() {
  const events = await getEvents();

  return (
    <div className="bg-[#f4f6f9] pb-14">
      <section className="relative overflow-hidden bg-[#101d33] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,156,84,0.16),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-5 py-10 text-center sm:px-8 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
            <Link href="/" className="transition hover:text-white">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="font-semibold text-white">Gallery</span>
          </nav>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ff9c54]">Inside Uniworld</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Events &amp; Moments</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">
            Partner meets, expos, launch events and functions hosted by Uniworld across Bihar, Jharkhand and Nepal.
          </p>
        </div>
      </section>

      {events.length === 0 ? (
        <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 md:pt-14">
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <FiCalendar className="mx-auto mb-4 text-slate-300" size={36} />
            <p className="font-semibold text-slate-700">No events yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
              Highlights from upcoming partner meets, expos and brand functions will appear here.
            </p>
          </div>
        </div>
      ) : (
        <EventsSection events={events} />
      )}

      <section className="mx-auto mt-12 max-w-7xl px-5 sm:px-8">
        <Link
          href="/support/marketing"
          className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-md sm:p-6"
        >
          <div>
            <h2 className="text-lg font-bold text-[#17253d]">Marketing &amp; Media</h2>
            <p className="mt-1 text-sm text-slate-500">
              Looking for product photos, brand material and media assets? Find them in our media library.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#e31e24] transition-transform group-hover:translate-x-0.5">
            Open media library <FiArrowRight size={16} aria-hidden="true" />
          </span>
        </Link>
      </section>
    </div>
  );
}
