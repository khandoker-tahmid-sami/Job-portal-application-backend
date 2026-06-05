const nodemailer = require("nodemailer");

const getGamilConfig = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    throw new Error("Email is not congigured. Set email and pass in .env");
  }

  return { user, pass };
};

const sendEmail = async (to, subject, html) => {
  const { user, pass } = getGamilConfig();

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user,
      pass,
    },
  });

  try {
    await transporter.sendMail({
      from: `Job Portal Application <${user}>`,
      to,
      subject,
      html,
    });
  } catch (error) {
    throw new Error(`Email delivery failed: ${error.message}`);
  }
};

module.exports = sendEmail;
