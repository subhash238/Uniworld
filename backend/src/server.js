require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const subCategoryRoutes = require("./routes/subCategoryRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const bannerRoutes = require("./routes/bannerRoutes");
const pressRoutes = require("./routes/pressRoutes");
const dealerRoutes = require("./routes/dealerRoutes");
const contactRoutes = require("./routes/contactRoutes");
const offerRoutes = require("./routes/offerRoutes");
const supportDownloadRoutes = require("./routes/supportDownloadRoutes");
const galleryRoutes = require("./routes/galleryRoutes");
const eventRoutes = require("./routes/eventRoutes");

const path = require("path");

const app = express();
app.set("trust proxy", true);

// Middleware
const allowedOrigins = process.env.CLIENT_URL
  .split(",")
  .map((url) => url.trim());

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an origin (e.g. Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/downloads", express.static(path.join(__dirname, "../uploads/downloads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/subcategories", subCategoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/press", pressRoutes);
app.use("/api/dealers", dealerRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/support-downloads", supportDownloadRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/events", eventRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Uniworld API is running" });
});

// Error handler
app.use((err, req, res, next) => {
  // Multer errors (file too large, too many files, wrong type) -> readable 4xx JSON
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "File is too large — product images must be under 5 MB each, banners under 5 MB, datasheets under 10 MB" });
  }
  if (err.name === "MulterError") {
    return res.status(400).json({ message: `Upload failed: ${err.message}` });
  }
  if (err.message && err.message.startsWith("Only ")) {
    return res.status(400).json({ message: err.message });
  }
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!", error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Uniworld server running on port ${PORT}`);
});
