const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const isEmailConfigured = () => (
  process.env.EMAIL_USER
  && process.env.EMAIL_USER !== 'yourname@gmail.com'
  && process.env.EMAIL_PASS
  && process.env.EMAIL_PASS !== 'your_app_password'
);

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (!isEmailConfigured()) {
      console.log('Email not configured, skipping send');
      return { ok: false, error: 'Email is not configured' };
    }

    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
      text,
    });
    return { ok: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error.message);
    return { ok: false, error: error.message };
  }
};

module.exports = sendEmail;
