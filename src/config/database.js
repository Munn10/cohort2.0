import mongoose from "mongoose";

const connectDB = async () => {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log(`Connected to DB`);
    })
    .catch((err) => console.error("BD Connection failed", err));
};

export default connectDB;
