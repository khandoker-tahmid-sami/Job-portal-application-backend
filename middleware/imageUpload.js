const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    let folder = "job-portal/misc";
    if (file.fieldname === "profilePicture") folder = "job-portal/profiles";
    else if (file.fieldname === "logo") folder = "job-portal/logos";

    return {
      folder,
      allowed_formats: ["jpeg", "jpg", "png", "gif", "svg", "webp"],
      resource_type: "image",
    };
  },
});

// Init upload
const imageUpload = multer({
  storage,
  limits: { fileSize: 5000000 },
});

module.exports = imageUpload;
