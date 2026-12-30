"use client";

import { useEffect } from "react";
import { FiX } from "react-icons/fi";

export const founderMessage = {
  heading: "Message from the Founder",
  quote: "For us, this is not just about selling a camera — it is about keeping every home and business safe and worry-free.",
  paragraphs: [
    "Namaskar, and thank you for being here. I am Mohan Kumar Jha, Founder of Uniworld Vision Private Limited.",
    "I have spent the last 16 years in the CCTV and security industry. When I began this journey, I started at the ground level — installing cameras myself and understanding customers' needs and challenges up close. It was from that real, hands-on experience that we built our own brand — Uniworld.",
    "Today, Uniworld is a well-known and trusted CCTV brand with a strong presence across East India, and we are now expanding rapidly across the country. Our goal is clear — to give people the finest, most reliable Made-in-India CCTV cameras, backed by service they can count on.",
    "Whatever we have achieved over these 16 years has been possible only because of the trust of our dealers, partners and customers. Going forward, our commitment remains the same — to keep bringing new technology and to make Uniworld the most trusted security brand in India. Thank you.",
  ],
  name: "Mohan Kumar Jha",
  designation: "Founder, Uniworld Vision Pvt. Ltd.",
  photo: null as string | null,
};

interface FounderMessageModalProps {
  open: boolean;
  onClose: () => void;
}

export default function FounderMessageModal({ open, onClose }: FounderMessageModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0a1526]/75 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={founderMessage.heading}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-[0_40px_90px_rgba(0,0,0,0.4)] animate-fadeIn"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="h-1.5 bg-gradient-to-r from-[#e31e24] via-[#ff6b00] to-[#e31e24]" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-md transition hover:bg-slate-100 hover:text-slate-800"
        >
          <FiX size={18} />
        </button>

        <div className="grid sm:grid-cols-[250px_1fr]">
          {/* Portrait column */}
          <div className="relative flex flex-col justify-end overflow-hidden bg-[linear-gradient(160deg,#1b2a4a_0%,#101d33_70%)]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full border border-white/10" />
            {founderMessage.photo ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={founderMessage.photo}
                  alt={founderMessage.name}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a1526]/95 via-[#0a1526]/20 to-transparent" />
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center py-10 sm:py-0">
                <span className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#ff9c54]/50 bg-white/5 text-2xl font-extrabold tracking-wide text-white shadow-inner">
                  MKJ
                </span>
              </div>
            )}
            <div className="relative px-5 pb-5 pt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff9c54]">Founder</p>
              <p className="mt-1 text-lg font-extrabold leading-tight text-white">{founderMessage.name}</p>
              <p className="mt-0.5 text-[11px] font-medium text-white/60">{founderMessage.designation}</p>
            </div>
          </div>

          {/* Message column */}
          <div className="relative px-6 py-7 sm:px-9 sm:py-9">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#e31e24]">Uniworld Vision</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#1b2a4a] sm:text-2xl">
              {founderMessage.heading}
            </h2>

            <div className="relative mt-5">
              <span aria-hidden="true" className="pointer-events-none absolute -left-1 -top-3 select-none font-serif text-6xl leading-none text-[#e31e24]/15">
                &ldquo;
              </span>
              <p className="relative border-l-[3px] border-[#ff6b00] pl-4 text-[15px] font-semibold italic leading-7 text-[#1b2a4a]">
                {founderMessage.quote}
              </p>
            </div>

            <div className="mt-5 max-h-[42vh] space-y-3.5 overflow-y-auto pr-2 text-[14px] leading-6 text-slate-600">
              {founderMessage.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <p className="mt-6 border-t border-slate-100 pt-4 font-serif text-lg italic text-[#1b2a4a]">
              {founderMessage.name}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
