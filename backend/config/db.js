
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI || mongoURI.includes("YOUR_MONGODB")) {
      throw new Error("MongoDB URI missing in .env file");
    }

    if (mongoURI.includes("<db_password>") || /[<>]/.test(mongoURI)) {
      throw new Error(
        "MONGODB_URI in backend/.env still has <db_password> placeholder. Replace <db_password> (including < and >) with your actual dbuser password from Atlas Database Access."
      );
    }

    const conn = await mongoose.connect(mongoURI, {
      dbName: "quizDB",
    });

    console.log(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
