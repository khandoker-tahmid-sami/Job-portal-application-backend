const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["New", "Shortlisted", "Interviewed", "Rejected", "Hired"],
      default: "New",
    },
    coverLetter: String,
    resumeUrl: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Application", applicationSchema);
