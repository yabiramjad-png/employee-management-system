
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

// Image Memory Storage
const storage = multer.memoryStorage();

// File Validation
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

// Multer Configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// Upload Image to Cloudinary
const uploadToCloudinary = (req, res, next) => {
  if (!req.file) {
    return next();
  }

  const stream = cloudinary.uploader.upload_stream(
    {
      folder: "employee_profiles",
      resource_type: "image",
    },
    (error, result) => {
      if (error) {
        return next(error);
      }

      req.body.profileImage = result.secure_url;
      next();
    }
  );

  Readable.from(req.file.buffer).pipe(stream);
};

module.exports = {
  upload,
  uploadToCloudinary,
};
