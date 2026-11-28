const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
    {
        productId: {
            type: String,
            ref: "Product",
            required: true
        },
        x: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },
        y: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        }
    },
    {
        _id: false
    }
);

const posterSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            ref: "User",
            required: true
        },
        items: {
            type: [itemSchema],
            required: true,
            validate: {
                validator: function (items) {
                    return items.length === 3;
                },
                message: "Exactly three products are required"
            }
        },
        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending"
        },
        isLocked: {
            type: Boolean,
            default: true
        },
        is_soft_deleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);


// Allow only one active poster per user
posterSchema.index(
    { userId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            is_soft_deleted: false
        },
        name: "unique_active_poster"
    }
);

module.exports = mongoose.model("Poster", posterSchema);