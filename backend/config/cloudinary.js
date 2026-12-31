const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: "mfo7onpw",
  api_key: "542662542258163",
  api_secret: "ri049F2gwMEn32lrW9POqMNjZO0",
});

module.exports = cloudinary;