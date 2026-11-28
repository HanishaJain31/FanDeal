const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
    UnauthorizedException,
    NotFoundException,
    ConflictException
} = require("../exceptions");


// Format User Response
const formatUser = (user) => {

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        is_admin: user.is_admin
    };
};


// Register User
const registerUser = async (data) => {

    const { name, email, password } = data;

    // Check active user
    const existingUser = await User.findOne({
        email,
        is_soft_deleted: 0
    });

    if (existingUser) {
        throw new ConflictException(
            "Email already registered"
        );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
        password,
        12
    );

    try {

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            is_admin: 0,
            is_soft_deleted: 0
        });

        return formatUser(user);

    } catch (error) {

        if (error.code === 11000) {
            throw new ConflictException(
                "Email already registered"
            );
        }

        throw error;
    }
};


// Login User
const loginUser = async (data) => {

    const { email, password } = data;

    const user = await User.findOne({
        email,
        is_soft_deleted: 0
    }).select("+password");

    if (!user) {
        throw new UnauthorizedException(
            "Invalid email or password"
        );
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new UnauthorizedException(
            "Invalid email or password"
        );
    }

    const token = jwt.sign(
        {
            userId: user._id.toString()
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
            algorithm: "HS256"
        }
    );

    return {
        token,
        user: formatUser(user)
    };
};


// Get Current User
const getCurrentUser = async (userId) => {

    const user = await User.findOne({
        _id: userId,
        is_soft_deleted: 0
    });

    if (!user) {
        throw new NotFoundException(
            "User not found"
        );
    }

    return {
        ...formatUser(user),
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };
};


module.exports = {
    registerUser,
    loginUser,
    getCurrentUser
};