const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "COMPANY" },
    industry: String,
    description: String,
    location: String,
    city: String,
    state: String,
    country: String,
    phone: String,
    socialLinks: { type: Object, default: {} },
    websiteUrl: String,
    hrEmail: String,
    infoEmail: String,
    logoUrl: String,
    logoPublicId: String,
    employeeCount: String,
    foundedYear: Number,
    passwordResetToken: String,
    passwordResetExpire: Date,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Company", companySchema);
