import "dotenv/config";
import app from "./src/app.js";
import { connectDB } from "./src/config/database.js";

const port = process.env.PORT || 3001;

connectDB();
app.listen(port, () => console.log(`Server running at ${port}`));
