
import mongoose from "mongoose";

function cleanEnvUri(raw = "") {
  let uri = String(raw).trim();
  if (
    (uri.startsWith('"') && uri.endsWith('"')) ||
    (uri.startsWith("'") && uri.endsWith("'"))
  ) {
    uri = uri.slice(1, -1).trim();
  }
  return uri;
}

const connectDB = async () => {
  try {
    const mongoURI = cleanEnvUri(process.env.MONGODB_URI);

    if (!mongoURI || mongoURI.includes("YOUR_MONGODB")) {
      throw new Error(
        "MONGODB_URI is missing. Set MONGODB_URI in backend/.env (local) or Render Environment Variables."
      );
    }

    if (/<(db_password|password|username|cluster)>/i.test(mongoURI)) {
      throw new Error(
        "MONGODB_URI still contains a placeholder token (such as <db_password>). Replace it with your actual MongoDB Atlas credentials."
      );
    }

    const conn = await mongoose.connect(mongoURI, {
      dbName: "quizDB",
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    if (
      error.name === "MongooseServerSelectionError" ||
      /whitelist|IP|ECONNREFUSED|ETIMEDOUT|ENOTFOUND/i.test(error.message)
    ) {
      console.error(
        "Hint: Verify MongoDB Atlas -> Network Access allows Render outbound IPs (0.0.0.0/0) and that MONGODB_URI is valid."
      );
    }
    process.exit(1);
  }
};

export default connectDB;
