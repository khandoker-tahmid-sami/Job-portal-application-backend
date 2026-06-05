const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");
const path = require("path");

// Set storage engine
const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    const ext = path.extname(file.originalname); // e.g. ".pdf"
    const baseName = path.basename(file.originalname, ext); // e.g. "my-resume"
    const publicId = `${baseName}-${Date.now()}${ext}`; // e.g. "my-resume-1716547200000.pdf"

    return {
      folder: "job-portal/resumes",
      allowed_formats: ["pdf", "doc", "docx"],
      resource_type: "raw",
      public_id: publicId,
    };
  },
});

// Init upload
const upload = multer({
  storage,
  limits: { fileSize: 5000000 },
});

module.exports = upload;
