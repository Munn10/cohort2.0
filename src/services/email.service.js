import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
  },
});

transporter
  .verify()
  .then(() => console.log("Server is ready to send mails"))
  .catch((err) => console.error("Error in mail service", err));

export const sendMail = async (to, subject, html, text) => {
  try {
    const mailContent = {
      from: process.env.GOOGLE_EMAIL_USER,
      to,
      subject,
      html,
      text,
    };

    const mail = await transporter.sendMail(mailContent);
    console.log("mail", mail);
    return mail;
  } catch (error) {
    console.error("Error in send mail function", error);
    throw error;
  }
};
