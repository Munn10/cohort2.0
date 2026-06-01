import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.GOOGLE_MAIL_USER,
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
  },
});

transporter
  .verify()
  .then(() => console.log("Server is ready to send mails"))
  .catch((err) => console.error("Error in mail service", err));

export const sendEmail = async (to, subject, text, html) => {
  try {
    const mailContent = {
      from: process.env.GOOGLE_MAIL_USER,
      to,
      subject,
      text,
      html,
    };

    const mail = transporter.sendMail(mailContent);
    console.log("Mail Sent Successfully", mail);
  } catch (error) {
    console.error("Error in send Email Function", error);
    throw error;
  }
};
