import mongoose from "mongoose";

let connectionPromise;

const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB already connected");
      return mongoose.connection;
    }

    if (!connectionPromise) {
      console.log("Connecting to MongoDB...");

      connectionPromise = mongoose
        .connect(process.env.MONGO_URI)
        .then(() => {
          console.log("MongoDB Connected");
          return mongoose.connection;
        })
        .catch((error) => {
          connectionPromise = null;
          throw error;
        });
    }

    return await connectionPromise;
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

export default connectDB;
