const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendEmail = require("../util/sendEmail");
const { User, Company } = require("../models");

// Generate JWT
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

// @desc    Register new user or company
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  const { name, email, password, role, ...otherData } = req.body;

  try {
    if (!name || !email || !password || !role) {
      return res
        .status(400)
        .json({ success: false, message: "Please add all required fields" });
    }

    // Check if user/company exists
    const userExists = await User.findOne({ email });
    const companyExists = await Company.findOne({ email });

    if (userExists || companyExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let data;
    let token;

    if (role === "USER") {
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "USER",
        ...otherData,
      });
      data = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
      token = generateToken(user._id, "USER");
    } else if (role === "COMPANY") {
      // Generate slug
      let slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      let slugExists = await Company.findOne({ slug });
      let counter = 1;
      while (slugExists) {
        const newSlug = `${slug}-${counter}`;
        slugExists = await Company.findOne({ slug: newSlug });
        if (!slugExists) {
          slug = newSlug;
        } else {
          counter++;
        }
      }

      const company = await Company.create({
        name,
        slug,
        email,
        password: hashedPassword,
        role: "COMPANY",
        ...otherData,
      });
      data = {
        id: company._id,
        name: company.name,
        email: company.email,
        role: company.role,
        slug: company.slug,
      };
      token = generateToken(company._id, "COMPANY");
    } else {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    res.status(201).json({
      success: true,
      data: data,
      token: token,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Authenticate a user/company
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    if (!email || !password || !role) {
      return res
        .status(400)
        .json({ success: false, message: "Please add all fields" });
    }

    let entity;
    if (role === "USER") {
      entity = await User.findOne({ email });
      console.log(entity);
    } else if (role === "COMPANY") {
      entity = await Company.findOne({ email });
    } else {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    if (entity && (await bcrypt.compare(password, entity.password))) {
      res.json({
        success: true,
        data: {
          id: entity._id,
          name: entity.name,
          email: entity.email,
          role: entity.role,
        },
        token: generateToken(entity._id, role),
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid credentials" });
    }
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Get current user/company profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    if (req.userRole === "USER") {
      const user = await User.findById(req.user._id).select("-password");

      /* const user = await User.findByPk(req.user.id, {
                attributes: { exclude: ['password'] }
            }); */

      res.status(200).json({ success: true, data: user });
    } else if (req.userRole === "COMPANY") {
      const company = await Company.findById(req.company._id).select(
        "-password",
      );
      res.status(200).json({ success: true, data: company });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Forgot password - sends reset email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  const { email, role } = req.body;

  try {
    if (!email || !role) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide email and role" });
    }

    let entity;
    if (role === "USER") {
      entity = await User.findOne({ email });
    } else if (role === "COMPANY") {
      entity = await Company.findOne({ email });
    } else {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    if (!entity) {
      return res
        .status(404)
        .json({ success: false, message: "No account found with that email" });
    }

    //Generate raw token and hash it before saving to db
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    entity.passwordResetToken = hashedToken;
    entity.passwordResetExpire = Date.now() + 60 * 60 * 1000; // expires in 1 hour

    await entity.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${rawToken}&role=${role}`;

    const html = `
        <h2>Password Reset Request</h2>
        <p>You requested to reset your password. Click the link below:</p>
        <a href="${resetUrl}" style="padding: 10px 20px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px;">
                Reset Password
        </a>
        <p>This link expires in <strong>1 hour</strong>.</p>
        <p>If you did not request this, ignore this email. Your password will not change.</p>
        `;

    await sendEmail(entity.email, "Password Reset Request", html);

    return res
      .status(200)
      .json({ success: true, message: "Password reset email sent" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  const { token, role, newPassword } = req.body;

  try {
    if (!token || !role || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide token, role and new password",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be atleast 6 characters",
      });
    }

    //Hash the incoming raw token to compate with db
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    let entity;
    if (role === "USER") {
      entity = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpire: { $gt: Date.now() },
      });
    } else if (role === "COMPANY") {
      entity = await Company.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpire: { $gt: Date.now() },
      });
    } else {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    if (!entity) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired reset token" });
    }

    //Prevent using the new password
    const isSamePassword = await bcrypt.compare(newPassword, entity.password);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password cannot be the same as your old password",
      });
    }

    //update password and clear reset fields
    const salt = await bcrypt.genSalt(10);
    entity.password = await bcrypt.hash(newPassword, salt);
    entity.passwordResetToken = undefined;
    entity.passwordResetExpire = undefined;
    await entity.save();

    // Send success confirmation email
    const html = `
            <h2>Password Reset Successful</h2>
            <p>Hi <strong>${entity.name}</strong>,</p>
            <p>Your password has been reset successfully. You can now log in with your new password.</p>
            <p>If you did not perform this action, please contact us immediately as your account may be compromised.</p>
            <br/>
            <p>— Job Portal Application Team</p>
        `;

    await sendEmail(entity.email, "Your passsord has been reset", html);

    return res.status(200).json({
      success: true,
      message: "Passwors reset sucessful. You can log in now",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
};
