import usersModel from "../models/users.model.js";
import { sendEmail } from "../services/email.service.js";

export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const userExists = await usersModel.findOne({
      $or: [{ username }, { email }],
    });

    if (userExists) {
      return res.status(401).json({
        message: "User already registered with this username/email",
      });
    }

    const user = await usersModel.create({ username, email, password });

    await sendEmail({
      to: email,
      subject: "Welcome On Board!",
      html: `<p>Hi ${username},</p>\n\n<p>Thank you for registering at nodemailer tutorial by Me. We are excited to have you on boar!</p>\n\n<p>Best Regards,</p>\n<p>The nodemailer Tut Team</p>`,
    });

    res.status(201).json({
      message: "User registered Successfully",
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Error in register user function", error);
    return res.status(500).json({
      message: "Something Went Wrong",
      error,
    });
  }
};
