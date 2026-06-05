const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "USER" },
    title: String,
    bio: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    location: String,
    phone: String,
    portfolioUrl: String,
    linkedinUrl: String,
    githubUrl: String,
    resumeUrl: String,
    resumeOriginalName: String,
    resumeSize: String,
    resumeUploadDate: Date,
    profilePictureUrl: String,
    profilePicturePublicId: String,  
    resumePublicId: String,
    experienceLevel: {
      type: String,
      enum: ["Entry", "Mid", "Senior", "Expert", "Lead"],
    },
    skills: { type: [String], default: [] },
    experience: { type: Array, default: [] },
    education: { type: Array, default: [] },
    passwordResetToken: String,
    passwordResetExpire: Date,
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
