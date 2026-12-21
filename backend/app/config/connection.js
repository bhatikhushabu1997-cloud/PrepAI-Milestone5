
const mongoose = require("mongoose");

const connectdb = async () => {

    try {

        await mongoose.connect(process.env.MONGODB_URL);

        console.log("Database connected");

    } catch (error) {

        console.log("Database connection failed:", error.message);

        throw error;

    }

};

module.exports = { connectdb };
