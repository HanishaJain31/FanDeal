import { Schema, model } from "mongoose";

const productSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            enum: ["Burger", "Side", "Drink"],
            required: true
        },

        imageUrl: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        is_soft_deleted: {
            type: Boolean,
            default: false,
            required: true
        },

        createdBy: {
            type: String,
            ref: "User",
            required: true,
            immutable: true
        },

        updatedBy: {
            type: String,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);


// Unique Active Product Index
productSchema.index(
    {
        name: 1,
        category: 1
    },
    {
        unique: true,

        partialFilterExpression: {
            is_soft_deleted: false
        },

        collation: {
            locale: "en",
            strength: 2
        },

        name: "unique_active_product"
    }
);


export default model("Product", productSchema);