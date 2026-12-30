"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import api from "@/lib/api";
import toast from "react-hot-toast";
import {
  FiCalendar,
  FiEdit2,
  FiExternalLink,
  FiImage,
  FiMapPin,
  FiPlay,
  FiPlus,
  FiTrash2,
  FiX,
} from "react-icons/fi";

interface EventMedia {
  id: string;
  mediaType: string;
  fileUrl: string;
}

interface EventItem {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  eventDate: string | null;
  isActive: boolean;
  order: number;
  media: EventMedia[];
}

const emptyForm = {
  title: "",
  description: "",
  location: "",
  eventDate: "",
  order: "0",
  isActive: true,
};

const formatDate = (value: string | null) => {
  if (!value) return "No date";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "No date"
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const toInputDate = (value: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState<File[]>([]);
  const [removingMediaId, setRemovingMediaId] = useState<string | null>(null);

  const editingEvent = events.find((event) => event.id === editingId);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(Array.isArray(response.data) ? response.data : []);
    } catch {
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setFiles([]);
  };

  const editEvent = (event: EventItem) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      description: event.description || "",
      location: event.location || "",
      eventDate: toInputDate(event.eventDate),
      order: String(event.order),
      isActive: event.isActive,
    });
    setFiles([]);
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("title", form.title.trim());
    formData.append("description", form.description.trim());
    formData.append("location", form.location.trim());
    formData.append("eventDate", form.eventDate);
    formData.append("order", form.order);
    formData.append("isActive", String(form.isActive));
    files.forEach((file) => formData.append("files", file));

    setSaving(true);
    try {
      const config = { headers: { "Content-Type": "multipart/form-data" } };
      if (editingId) {
        await api.put(`/events/${editingId}`, formData, config);
        toast.success("Event updated");
      } else {
        await api.post("/events", formData, config);
        toast.success("Event created");
      }
      resetForm();
      await loadEvents();
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(message || "Failed to save event");
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async (event: EventItem) => {
    if (!confirm(`Delete "${event.title}" and all its photos/videos?`)) return;
    try {
      await api.delete(`/events/${event.id}`);
      setEvents((current) => current.filter((entry) => entry.id !== event.id));
      if (editingId === event.id) resetForm();
      toast.success("Event deleted");
    } catch {
      toast.error("Failed to delete event");
    }
  };

  const deleteMedia = async (media: EventMedia) => {
    if (!editingId || !confirm("Remove this photo/video from the event?")) return;
    setRemovingMediaId(media.id);
    try {
      await api.delete(`/events/${editingId}/media/${media.id}`);
      setEvents((current) =>
        current.map((entry) =>
          entry.id === editingId
            ? { ...entry, media: entry.media.filter((item) => item.id !== media.id) }
            : entry
        )
      );
      toast.success("Media removed");
    } catch {
      toast.error("Failed to remove media");
    } finally {
      setRemovingMediaId(null);
    }
  };

  const coverOf = (event: EventItem) =>
    event.media.find((item) => item.mediaType === "image") || event.media[0];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage events shown in the Events section of the public Gallery page — each event can have multiple photos and videos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (showForm && !editingId ? resetForm() : (setEditingId(null), setForm(emptyForm), setFiles([]), setShowForm(true)))}
          className="inline-flex h-10 items-center gap-2 bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
        >
          {showForm && !editingId ? <FiX /> : <FiPlus />}
          {showForm && !editingId ? "Close" : "Add event"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-semibold text-slate-900">{editingId ? "Edit event" : "New event"}</h2>
            {editingId && <button type="button" onClick={resetForm} className="text-slate-500 hover:text-slate-900" aria-label="Close form"><FiX /></button>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Event title <span className="text-red-600">*</span>
              <input required maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Security Expo Patna 2026" className="mt-1.5 h-10 w-full border border-slate-300 px-3 font-normal outline-none focus:border-primary" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Location
              <input maxLength={160} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Gyan Bhavan, Patna" className="mt-1.5 h-10 w-full border border-slate-300 px-3 font-normal outline-none focus:border-primary" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Event date
              <input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="mt-1.5 h-10 w-full border border-slate-300 px-3 font-normal outline-none focus:border-primary" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Display order
              <input type="number" min="0" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} className="mt-1.5 h-10 w-full border border-slate-300 px-3 font-normal outline-none focus:border-primary" />
            </label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Description
              <textarea rows={3} maxLength={600} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short summary shown on the event card" className="mt-1.5 w-full border border-slate-300 px-3 py-2 font-normal outline-none focus:border-primary" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Photos &amp; videos {editingId ? <span className="font-normal text-slate-500">(add more)</span> : ""}
              <input type="file" accept="image/*,video/*" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} className="mt-1.5 block w-full text-sm text-slate-600 file:mr-4 file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:font-semibold file:text-slate-700 hover:file:bg-slate-200" />
              <span className="mt-1 block text-xs font-normal text-slate-500">
                Up to 30 files, 100 MB each. {files.length > 0 && `${files.length} selected.`}
              </span>
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-primary" />
              Visible on website
            </label>
          </div>

          {editingEvent && editingEvent.media.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="mb-3 text-sm font-medium text-slate-700">
                Current media ({editingEvent.media.length})
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
                {editingEvent.media.map((media) => (
                  <div key={media.id} className="group relative aspect-square overflow-hidden border border-slate-200 bg-slate-100">
                    {media.mediaType === "video" ? (
                      <>
                        <video src={media.fileUrl} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                        <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white"><FiPlay size={11} /></span>
                      </>
                    ) : (
                      <Image src={media.fileUrl} alt="Event media" fill sizes="150px" className="object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => deleteMedia(media)}
                      disabled={removingMediaId === media.id}
                      aria-label="Remove media"
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white opacity-0 transition group-hover:opacity-100 disabled:opacity-60"
                    >
                      <FiTrash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex gap-2">
            <button type="submit" disabled={saving} className="h-10 bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60">
              {saving ? "Saving…" : editingId ? "Save changes" : "Create event"}
            </button>
            <button type="button" onClick={resetForm} className="h-10 border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading events…</div>
      ) : events.length === 0 ? (
        <div className="border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <FiCalendar className="mx-auto mb-3 text-slate-400" size={26} />
          <p className="font-medium text-slate-700">No events yet</p>
          <p className="mt-1 text-sm text-slate-500">Create an event and attach photos/videos to show it on the Gallery page.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => {
            const cover = coverOf(event);
            const photoCount = event.media.filter((item) => item.mediaType === "image").length;
            const videoCount = event.media.length - photoCount;
            return (
              <article key={event.id} className="overflow-hidden border border-slate-200 bg-white">
                <div className="relative aspect-[16/9] bg-slate-100">
                  {cover ? (
                    cover.mediaType === "video" ? (
                      <>
                        <video src={cover.fileUrl} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                        <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white"><FiPlay size={13} aria-hidden="true" /></span>
                      </>
                    ) : (
                      <Image src={cover.fileUrl} alt={event.title} fill sizes="(max-width:640px) 100vw, (max-width:1280px) 50vw, 33vw" className="object-cover" />
                    )
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300"><FiImage size={28} /></div>
                  )}
                  <span className={`absolute left-2 top-2 px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${event.isActive ? "bg-emerald-500 text-white" : "bg-slate-700/80 text-white"}`}>
                    {event.isActive ? "Published" : "Hidden"}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="line-clamp-2 font-semibold text-slate-900">{event.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><FiCalendar size={12} />{formatDate(event.eventDate)}</span>
                    {event.location && <span className="inline-flex items-center gap-1"><FiMapPin size={12} />{event.location}</span>}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {event.media.length === 0
                      ? "No media attached"
                      : `${photoCount} photo${photoCount === 1 ? "" : "s"}${videoCount ? `, ${videoCount} video${videoCount === 1 ? "" : "s"}` : ""}`}
                    {" · "}Order: {event.order}
                  </p>
                  <div className="mt-3 flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
                    {cover && <a href={cover.fileUrl} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-primary" aria-label={`Preview ${event.title}`}><FiExternalLink size={16} /></a>}
                    <button type="button" onClick={() => editEvent(event)} className="text-primary hover:text-primary-dark" aria-label={`Edit ${event.title}`}><FiEdit2 size={16} /></button>
                    <button type="button" onClick={() => deleteEvent(event)} className="text-red-600 hover:text-red-800" aria-label={`Delete ${event.title}`}><FiTrash2 size={16} /></button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
