require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const path = require("path");

// Swagger
const setupSwagger = require("./docs/swagger");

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

const { NotFoundException } = require("./exceptions");

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true
}));

app.use(express.json());

app.use("/uploads", express.static(
    path.join(__dirname, "uploads")
));

// Swagger Documentation
setupSwagger(app);

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/posters", posterRoutes);
app.use("/api/admin", adminRoutes);


// test api
app.get("/api/health", (req, res) => {
    return res.status(200).json({
        success: true,
        statusCode: 200,
        message: "FanDeal API is running"
    });
});

app.use((req, res, next) => {
    next(new NotFoundException("API route not found"));
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 5500;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is required");
        }
        await connectDB();

        await Promise.all([
            User.init(),
            Product.init(),
            Poster.init()
        ]);

        console.log("All database models initialized");

        app.listen(PORT, () => {

            console.log(`Server is running on port ${PORT}`);

            console.log(
                `Swagger UI: http://localhost:${PORT}/api-docs`
            );

            console.log(
                `Swagger JSON: http://localhost:${PORT}/api-docs.json`
            );

        });

    } catch (error) {
        console.error("Failed to start the server:", error);
        process.exit(1);
    }
};

startServer();