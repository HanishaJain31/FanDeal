require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const path = require("path");

// Models
const User = require("./models/User");
const Product = require("./models/Product").default;
const Poster = require("./models/Poster");

// Routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const posterRoutes = require("./routes/posterRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Middleware
const errorMiddleware = require("./middleware/errorMiddleware");

// Custom Exceptions
const { NotFoundException } = require("./exceptions");

const app = express();


// CORS Configuration
app.use(cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true
}));


// Request Body Parser
app.use(express.json());


// Static Image Uploads
app.use("/uploads", express.static(
    path.join(__dirname, "uploads")
));


// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/posters", posterRoutes);
app.use("/api/admin", adminRoutes);


// Health Check API
app.get("/api/health", (req, res) => {
    return res.status(200).json({
        success: true,
        statusCode: 200,
        message: "FanDeal API is running"
    });
});


// Handle Unknown Routes
app.use((req, res, next) => {
    next(new NotFoundException("API route not found"));
});


// Global Error Handling Middleware
app.use(errorMiddleware);


// Server Configuration
const PORT = process.env.PORT || 5500;


// Start Server
const startServer = async () => {
    try {

        // Validate JWT configuration
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is required");
        }

        // Connect to MongoDB
        await connectDB();

        // Initialize models and indexes
        await Promise.all([
            User.init(),
            Product.init(),
            Poster.init()
        ]);

        console.log("All database models initialized");

        // Start Express server
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {

        console.error("Failed to start the server:", error);
        process.exit(1);

    }
};

startServer();