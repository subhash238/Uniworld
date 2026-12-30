const prisma = require("../config/db");
const { uploadToCloudinary, deleteFromCloudinary } = require("../utils/cloudinary");

const orderBy = [{ order: "asc" }, { createdAt: "desc" }];
const mediaInclude = { media: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] } };
const text = (value) => (typeof value === "string" ? value.trim() : "");
const mediaTypeOf = (file) => (file.mimetype.startsWith("video/") ? "video" : "image");
const removeFile = (publicId, mediaType) =>
  deleteFromCloudinary(publicId, mediaType === "video" ? "video" : "image").catch(() => {});

const parseDate = (value) => {
  const raw = text(value);
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const uploadMedia = async (files, eventId) => {
  const uploaded = [];
  try {
    for (const [index, file] of files.entries()) {
      const mediaType = mediaTypeOf(file);
      const result = await uploadToCloudinary(file.buffer, "uniworld/events", mediaType, {
        use_filename: true,
        unique_filename: true,
        filename_override: file.originalname,
      });
      uploaded.push(result);
      await prisma.eventMedia.create({
        data: {
          eventId,
          mediaType,
          fileUrl: result.secure_url,
          publicId: result.public_id,
          order: index,
        },
      });
    }
  } catch (error) {
    for (const result of uploaded) {
      await removeFile(result.public_id, result.resource_type === "video" ? "video" : "image");
    }
    throw error;
  }
};

const getPublicEvents = async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      where: { isActive: true },
      select: {
        id: true,
        title: true,
        description: true,
        location: true,
        eventDate: true,
        media: {
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          select: { id: true, mediaType: true, fileUrl: true },
        },
      },
      orderBy,
    });
    res.json(events);
  } catch (error) {
    console.error("getPublicEvents:", error);
    res.status(500).json({ message: "Failed to load events" });
  }
};

const getEvents = async (req, res) => {
  try {
    const events = await prisma.event.findMany({ include: mediaInclude, orderBy });
    res.json(events);
  } catch (error) {
    console.error("getEvents:", error);
    res.status(500).json({ message: "Failed to load events" });
  }
};

const createEvent = async (req, res) => {
  try {
    const title = text(req.body.title);
    const order = Number.parseInt(req.body.order, 10);
    const eventDate = parseDate(req.body.eventDate);

    if (!title) return res.status(400).json({ message: "Title is required" });
    if (eventDate === undefined) return res.status(400).json({ message: "Event date is invalid" });

    const event = await prisma.event.create({
      data: {
        title,
        description: text(req.body.description) || null,
        location: text(req.body.location) || null,
        eventDate: eventDate ?? null,
        isActive: req.body.isActive !== "false",
        order: Number.isNaN(order) ? 0 : order,
      },
    });

    if (req.files?.length) await uploadMedia(req.files, event.id);

    const created = await prisma.event.findUnique({ where: { id: event.id }, include: mediaInclude });
    res.status(201).json({ message: "Event created", event: created });
  } catch (error) {
    console.error("createEvent:", error);
    res.status(500).json({ message: "Failed to create event" });
  }
};

const updateEvent = async (req, res) => {
  try {
    const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Event not found" });

    const data = {};
    if (req.body.title !== undefined) {
      const title = text(req.body.title);
      if (!title) return res.status(400).json({ message: "Title is required" });
      data.title = title;
    }
    if (req.body.description !== undefined) data.description = text(req.body.description) || null;
    if (req.body.location !== undefined) data.location = text(req.body.location) || null;
    if (req.body.isActive !== undefined) data.isActive = req.body.isActive !== "false";
    if (req.body.order !== undefined) {
      const order = Number.parseInt(req.body.order, 10);
      if (Number.isNaN(order)) return res.status(400).json({ message: "Order must be a number" });
      data.order = order;
    }
    if (req.body.eventDate !== undefined) {
      const eventDate = parseDate(req.body.eventDate);
      if (eventDate === undefined) return res.status(400).json({ message: "Event date is invalid" });
      data.eventDate = eventDate;
    }

    const event = await prisma.event.update({ where: { id: existing.id }, data });
    if (req.files?.length) await uploadMedia(req.files, event.id);

    const updated = await prisma.event.findUnique({ where: { id: event.id }, include: mediaInclude });
    res.json({ message: "Event updated", event: updated });
  } catch (error) {
    console.error("updateEvent:", error);
    res.status(500).json({ message: "Failed to update event" });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await prisma.event.findUnique({ where: { id: req.params.id }, include: mediaInclude });
    if (!event) return res.status(404).json({ message: "Event not found" });

    await prisma.event.delete({ where: { id: event.id } });
    for (const media of event.media) {
      await removeFile(media.publicId, media.mediaType);
    }
    res.json({ message: "Event deleted" });
  } catch (error) {
    console.error("deleteEvent:", error);
    res.status(500).json({ message: "Failed to delete event" });
  }
};

const deleteEventMedia = async (req, res) => {
  try {
    const media = await prisma.eventMedia.findFirst({
      where: { id: req.params.mediaId, eventId: req.params.id },
    });
    if (!media) return res.status(404).json({ message: "Media not found" });

    await prisma.eventMedia.delete({ where: { id: media.id } });
    await removeFile(media.publicId, media.mediaType);
    res.json({ message: "Event media deleted" });
  } catch (error) {
    console.error("deleteEventMedia:", error);
    res.status(500).json({ message: "Failed to delete event media" });
  }
};

module.exports = {
  getPublicEvents,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  deleteEventMedia,
};
