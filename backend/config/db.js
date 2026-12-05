const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB connected successfully");
        return true;
    } catch (error) {
        console.warn("MongoDB not connected:", error.message);
        console.warn("Server is running, but database features are unavailable.");
        return false;
    }
};

module.exports = connectDB;