const express = require("express");
const {
  getPublicEvents,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  deleteEventMedia,
} = require("../controllers/eventController");
const authMiddleware = require("../middleware/auth");
const { uploadGallery } = require("../middleware/upload");

const router = express.Router();

router.get("/public", getPublicEvents);
router.get("/", authMiddleware, getEvents);
router.post("/", authMiddleware, uploadGallery.array("files", 30), createEvent);
router.put("/:id", authMiddleware, uploadGallery.array("files", 30), updateEvent);
router.delete("/:id", authMiddleware, deleteEvent);
router.delete("/:id/media/:mediaId", authMiddleware, deleteEventMedia);

module.exports = router;
