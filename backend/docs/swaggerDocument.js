const objectId = {
    type: "string",
    pattern: "^[a-fA-F0-9]{24}$",
    example: "6b0a66d13033e20d3da12b60"
};

const categories = ["Burger", "Side", "Drink"];

const statuses = ["Pending", "Approved", "Rejected"];

const ref = (name) => ({
    $ref: `#/components/schemas/${name}`
});

const arrayOf = (schema) => ({
    type: "array",
    items: schema
});

const burgerId = "6b0a66d13033e20d3da12b60";
const sideId = "6b0a6f5fb4dfe9bad72451b7";
const drinkId = "6b0a6ff9d84ca2a2b0b224d4";

const userId = "6b0a66d13033e20d3da12b61";
const adminId = "6b0a66d13033e20d3da12b62";
const posterId = "6b0a66d13033e20d3da12b63";

const date = "2026-11-28T09:00:00.000Z";


// ============================================
// EXAMPLE DATA
// ============================================

const exampleUser = {
    id: userId,
    name: "Demo User",
    email: "user@example.com",
    is_admin: 0
};

const exampleAdmin = {
    id: adminId,
    name: "Admin User",
    email: "admin@example.com",
    is_admin: 1
};

const exampleProduct = {
    _id: burgerId,
    name: "Cheese Burger",
    category: "Burger",
    price: 149,
    imageUrl: "/uploads/burger.png"
};

const exampleSide = {
    _id: sideId,
    name: "French Fries",
    category: "Side",
    price: 79,
    imageUrl: "/uploads/fries.png"
};

const exampleDrink = {
    _id: drinkId,
    name: "Cold Drink",
    category: "Drink",
    price: 49,
    imageUrl: "/uploads/drink.png"
};

const exampleAdminProduct = {
    ...exampleProduct,
    is_soft_deleted: false,
    createdBy: adminId,
    updatedBy: null,
    createdAt: date,
    updatedAt: date
};

const posterRequest = {
    items: [
        {
            productId: burgerId,
            x: 7,
            y: 35
        },
        {
            productId: sideId,
            x: 37,
            y: 35
        },
        {
            productId: drinkId,
            x: 67,
            y: 35
        }
    ]
};

const examplePoster = {
    _id: posterId,
    userId,
    items: posterRequest.items,
    status: "Pending",
    isLocked: true,
    is_soft_deleted: 0,
    createdAt: date,
    updatedAt: date
};

const populatedPoster = {
    ...examplePoster,
    items: [
        {
            productId: exampleProduct,
            x: 7,
            y: 35
        },
        {
            productId: exampleSide,
            x: 37,
            y: 35
        },
        {
            productId: exampleDrink,
            x: 67,
            y: 35
        }
    ]
};

const exampleAdminPoster = {
    ...populatedPoster,
    userId: {
        _id: userId,
        name: "Demo User",
        email: "user@example.com"
    }
};


// ============================================
// REUSABLE SCHEMAS
// ============================================

const productFields = {
    name: {
        type: "string",
        minLength: 2,
        maxLength: 100,
        example: "Cheese Burger"
    },
    category: {
        type: "string",
        enum: categories,
        example: "Burger"
    },
    price: {
        type: "number",
        minimum: 0,
        example: 149
    }
};

const imageField = {
    type: "string",
    format: "binary",
    description:
        "Product image. Allowed formats: JPG, JPEG, PNG and WEBP. Maximum size: 5 MB."
};

const schemas = {

    SuccessResponse: {
        type: "object",
        required: ["success", "statusCode", "message"],
        properties: {
            success: {
                type: "boolean",
                example: true
            },
            statusCode: {
                type: "integer",
                example: 200
            },
            message: {
                type: "string",
                example: "Operation successful"
            }
        }
    },

    ErrorResponse: {
        type: "object",
        required: [
            "success",
            "statusCode",
            "error",
            "message"
        ],
        properties: {
            success: {
                type: "boolean",
                example: false
            },
            statusCode: {
                type: "integer",
                example: 400
            },
            error: {
                type: "string",
                example: "INVALID_INPUT"
            },
            message: {
                type: "string",
                example: "Invalid request"
            }
        }
    },

    RegisterRequest: {
        type: "object",
        additionalProperties: false,
        required: ["name", "email", "password"],
        properties: {
            name: {
                type: "string",
                minLength: 2,
                maxLength: 100,
                example: "Demo User"
            },
            email: {
                type: "string",
                format: "email",
                example: "user@example.com"
            },
            password: {
                type: "string",
                format: "password",
                minLength: 8,
                maxLength: 72,
                description:
                    "Minimum 8 characters. Maximum 72 UTF-8 bytes.",
                example: "DemoPassword@123"
            }
        }
    },

    LoginRequest: {
        type: "object",
        additionalProperties: false,
        required: ["email", "password"],
        properties: {
            email: {
                type: "string",
                format: "email",
                example: "user@example.com"
            },
            password: {
                type: "string",
                format: "password",
                description:
                    "Registered account password. Maximum 72 UTF-8 bytes.",
                example: "DemoPassword@123"
            }
        }
    },

    User: {
        type: "object",
        properties: {
            id: objectId,
            name: {
                type: "string",
                example: "Demo User"
            },
            email: {
                type: "string",
                format: "email",
                example: "user@example.com"
            },
            is_admin: {
                type: "integer",
                enum: [0, 1],
                description: "0 = Regular User, 1 = Admin"
            },
            createdAt: {
                type: "string",
                format: "date-time"
            },
            updatedAt: {
                type: "string",
                format: "date-time"
            }
        }
    },

    Product: {
        type: "object",
        properties: {
            _id: objectId,
            ...productFields,
            imageUrl: {
                type: "string",
                example: "/uploads/burger.png"
            }
        }
    },

    AdminProduct: {
        allOf: [
            ref("Product"),
            {
                type: "object",
                properties: {
                    is_soft_deleted: {
                        type: "boolean",
                        example: false
                    },
                    createdBy: {
                        type: "string",
                        example: adminId
                    },
                    updatedBy: {
                        type: "string",
                        nullable: true,
                        example: null
                    },
                    createdAt: {
                        type: "string",
                        format: "date-time"
                    },
                    updatedAt: {
                        type: "string",
                        format: "date-time"
                    }
                }
            }
        ]
    },

    CreateProductRequest: {
        type: "object",
        additionalProperties: false,
        required: ["name", "category", "price", "image"],
        properties: {
            ...productFields,
            image: imageField
        }
    },

    UpdateProductRequest: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
            ...productFields
        }
    },

    UpdateProductMultipartRequest: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
            ...productFields,
            image: imageField
        }
    },

    PosterItemRequest: {
        type: "object",
        additionalProperties: false,
        required: ["productId", "x", "y"],
        properties: {
            productId: objectId,
            x: {
                type: "number",
                minimum: 0,
                maximum: 100,
                description:
                    "Horizontal position as a percentage of poster width.",
                example: 7
            },
            y: {
                type: "number",
                minimum: 0,
                maximum: 100,
                description:
                    "Vertical position as a percentage of poster height.",
                example: 35
            }
        }
    },

    CreatePosterRequest: {
        type: "object",
        additionalProperties: false,
        required: ["items"],
        properties: {
            items: {
                type: "array",
                minItems: 3,
                maxItems: 3,
                uniqueItems: true,
                description:
                    "Exactly three distinct product IDs: one Burger, one Side and one Drink.",
                items: ref("PosterItemRequest")
            }
        }
    },

    PosterItem: {
        type: "object",
        properties: {
            productId: {
                oneOf: [
                    objectId,
                    ref("Product")
                ],
                description:
                    "Product ID or populated product details, depending on the endpoint."
            },
            x: {
                type: "number",
                minimum: 0,
                maximum: 100
            },
            y: {
                type: "number",
                minimum: 0,
                maximum: 100
            }
        }
    },

    Poster: {
        type: "object",
        properties: {
            _id: objectId,

            userId: {
                oneOf: [
                    objectId,
                    {
                        type: "object",
                        properties: {
                            _id: objectId,
                            name: {
                                type: "string"
                            },
                            email: {
                                type: "string",
                                format: "email"
                            }
                        }
                    }
                ]
            },

            items: arrayOf(ref("PosterItem")),

            status: {
                type: "string",
                enum: statuses,
                example: "Pending"
            },

            isLocked: {
                type: "boolean",
                example: true
            },

            is_soft_deleted: {
                type: "integer",
                enum: [0, 1],
                description: "0 = Active, 1 = Deleted"
            },

            createdAt: {
                type: "string",
                format: "date-time"
            },

            updatedAt: {
                type: "string",
                format: "date-time"
            }
        }
    },

    UpdatePosterStatusRequest: {
        type: "object",
        additionalProperties: false,
        required: ["status"],
        properties: {
            status: {
                type: "string",
                enum: ["Approved", "Rejected"],
                description:
                    "Only Pending posters can receive a final decision.",
                example: "Approved"
            }
        }
    }
};


// ============================================
// RESPONSE HELPERS
// ============================================

const success = (
    statusCode,
    description,
    message,
    properties = {},
    exampleData = {}
) => ({
    description,

    content: {
        "application/json": {
            schema: {
                allOf: [
                    ref("SuccessResponse"),
                    {
                        type: "object",
                        properties
                    }
                ]
            },
            example: {
                success: true,
                statusCode,
                message,
                ...exampleData
            }
        }
    }
});


const errors = (
    statusCode,
    description,
    cases
) => ({
    description,

    content: {
        "application/json": {

            schema: ref("ErrorResponse"),

            examples: Object.fromEntries(
                Object.entries(cases).map(
                    ([name, details]) => [
                        name,
                        {
                            summary: details[0],
                            value: {
                                success: false,
                                statusCode,
                                error: details[1],
                                message: details[2]
                            }
                        }
                    ]
                )
            )
        }
    }
});


const invalid = (cases) =>
    errors(400, "Invalid request or validation failure", cases);

const notFound = (cases) =>
    errors(404, "Requested resource not found", cases);

const conflict = (cases) =>
    errors(409, "Request conflicts with existing data", cases);


const unauthorized = errors(
    401,
    "Authentication required or invalid token",
    {
        missingToken: [
            "Missing Bearer token",
            "UNAUTHORIZED",
            "Authorization token is required"
        ],
        invalidToken: [
            "Invalid or malformed JWT",
            "UNAUTHORIZED",
            "Invalid token"
        ],
        expiredToken: [
            "Expired JWT",
            "UNAUTHORIZED",
            "Token has expired"
        ],
        inactiveUser: [
            "Account no longer active",
            "UNAUTHORIZED",
            "User not found or inactive"
        ]
    }
);


const forbidden = errors(
    403,
    "Admin privileges required",
    {
        regularUser: [
            "Regular user accessing an admin endpoint",
            "FORBIDDEN",
            "Access denied. Only admin can perform this action"
        ]
    }
);


const internalError = errors(
    500,
    "Unexpected server or database failure",
    {
        serverError: [
            "Internal server error",
            "INTERNAL_SERVER_ERROR",
            "Internal server error"
        ]
    }
);


const userErrors = {
    401: unauthorized,
    500: internalError
};

const adminErrors = {
    401: unauthorized,
    403: forbidden,
    500: internalError
};


const idParameter = (resource) => ({
    name: "id",
    in: "path",
    required: true,
    description: `MongoDB ObjectId of the ${resource}`,
    schema: objectId
});


const jsonBody = (schema, examples) => ({
    required: true,

    content: {
        "application/json": {
            schema: ref(schema),
            examples
        }
    }
});


const multipartBody = (schema) => ({
    required: true,

    content: {
        "multipart/form-data": {
            schema: ref(schema)
        }
    }
});


const admin = (summary, description, config = {}) => ({
    tags: ["Admin APIs"],
    summary,
    description,
    ...config
});


const user = (summary, description, config = {}) => ({
    tags: ["User APIs"],
    summary,
    description,
    ...config
});


// ============================================
// OPENAPI DOCUMENTATION
// ============================================

const swaggerDocument = {

    openapi: "3.0.3",

    info: {
        title: "FanDeal REST API",
        version: "1.0.0",

        description: `
# FanDeal API Documentation

FanDeal is a MERN-stack food combo poster creation platform.
        `
    },

    servers: [
        {
            url: "/api",
            description: "Current FanDeal API server"
        }
    ],

    tags: [
        {
            name: "Admin APIs",
            description:
                "Product management and poster moderation. Requires admin privileges."
        },
        {
            name: "User APIs",
            description:
                "Authentication, product selection and personal poster management."
        }
    ],

    // All endpoints require JWT unless overridden.
    security: [
        {
            bearerAuth: []
        }
    ],

    components: {

        securitySchemes: {

            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
                description:
                    "Enter the JWT returned by the login API. Swagger adds the Bearer prefix automatically."
            }
        },

        schemas
    },

    paths: {

        // ====================================
        // ADMIN APIs
        // ====================================

        "/admin/products": {

            // API 01 - Create Product
            post: admin(
                "Create a new product",

                `
Creates a new food product with an uploaded image.

### Requirements
- Valid admin JWT.
- Product name: 2–100 characters.
- Category: Burger, Side or Drink.
- Price: non-negative number.
- Image: JPG, JPEG, PNG or WEBP, maximum 5 MB.
- Product name and category combination must be unique among active products.

The backend automatically assigns createdBy,
updatedBy, timestamps and the soft-delete flag.

Do not send audit fields manually.
                `,

                {
                    operationId: "createProduct",

                    requestBody: multipartBody(
                        "CreateProductRequest"
                    ),

                    responses: {

                        201: success(
                            201,
                            "Product created",
                            "Product created successfully",
                            {
                                product: ref("AdminProduct")
                            },
                            {
                                product: exampleAdminProduct
                            }
                        ),

                        400: invalid({

                            missingName: [
                                "Missing product name",
                                "INVALID_INPUT",
                                "Product name is required"
                            ],

                            invalidCategory: [
                                "Unsupported category",
                                "INVALID_INPUT",
                                "Category must be Burger, Side or Drink"
                            ],

                            invalidPrice: [
                                "Negative or invalid price",
                                "INVALID_INPUT",
                                "Price must be greater than or equal to 0"
                            ],

                            missingImage: [
                                "Image not uploaded",
                                "INVALID_INPUT",
                                "Product image is required"
                            ],

                            invalidImage: [
                                "Unsupported or invalid image",
                                "INVALID_INPUT",
                                "Invalid image file"
                            ],

                            largeImage: [
                                "Image exceeds 5 MB",
                                "INVALID_INPUT",
                                "Image size cannot exceed 5 MB"
                            ],

                            invalidName: [
                                "Name outside permitted length",
                                "INVALID_INPUT",
                                "Product name must contain 2 to 100 characters"
                            ],

                            unknownField: [
                                "Client sends audit fields or unknown properties",
                                "INVALID_INPUT",
                                "Unknown field is not allowed"
                            ],

                            unexpectedFile: [
                                "Incorrect upload field or multiple files",
                                "INVALID_INPUT",
                                "Unexpected file"
                            ]
                        }),

                        409: conflict({

                            duplicateProduct: [
                                "Duplicate active product",
                                "CONFLICT",
                                "Product already exists in this category"
                            ]
                        }),

                        ...adminErrors
                    }
                }
            ),


            // API 02 - List Admin Products
            get: admin(
                "Get all active products",

                `
Returns all active products for admin management.

Includes product details, image URLs, audit fields
and timestamps.

Soft-deleted products are excluded.

An empty product catalog returns an empty array
with total equal to zero.
                `,

                {
                    operationId: "getAdminProducts",

                    responses: {

                        200: success(
                            200,
                            "Products fetched",
                            "Products fetched successfully",
                            {
                                total: {
                                    type: "integer"
                                },
                                products: arrayOf(
                                    ref("AdminProduct")
                                )
                            },
                            {
                                total: 1,
                                products: [
                                    exampleAdminProduct
                                ]
                            }
                        ),

                        ...adminErrors
                    }
                }
            )
        },


        "/admin/products/{id}": {

            // API 03 - Update Product
            patch: admin(
                "Update an existing product",

                `
Updates an active product using its MongoDB ID.

All fields are optional, but at least one field
or a replacement image must be provided.

Use application/json when updating textual fields.

Use multipart/form-data when replacing an image.

### Restrictions
- Duplicate product names within the same category
  are not permitted among active products.
- Products referenced by active posters cannot be updated.
- The original createdBy value remains unchanged.
- updatedBy is assigned from the authenticated admin.
- A replacement image is optional.
                `,

                {
                    operationId: "updateProduct",

                    parameters: [
                        idParameter("product")
                    ],

                    requestBody: {
                        required: true,

                        content: {

                            "application/json": {

                                schema: ref(
                                    "UpdateProductRequest"
                                ),

                                examples: {

                                    updatePrice: {
                                        summary: "Update price only",
                                        value: {
                                            price: 179
                                        }
                                    },

                                    updateDetails: {
                                        summary: "Update product details",
                                        value: {
                                            name: "Double Cheese Burger",
                                            category: "Burger",
                                            price: 199
                                        }
                                    }
                                }
                            },

                            "multipart/form-data": {
                                schema: ref(
                                    "UpdateProductMultipartRequest"
                                )
                            }
                        }
                    },

                    responses: {

                        200: success(
                            200,
                            "Product updated",
                            "Product updated successfully",
                            {
                                product: ref("AdminProduct")
                            },
                            {
                                product: {
                                    ...exampleAdminProduct,
                                    price: 179,
                                    updatedBy: adminId
                                }
                            }
                        ),

                        400: invalid({

                            invalidId: [
                                "Invalid product ID",
                                "INVALID_INPUT",
                                "Invalid product ID"
                            ],

                            emptyBody: [
                                "No update fields provided",
                                "INVALID_INPUT",
                                "At least one field or image is required"
                            ],

                            invalidCategory: [
                                "Unsupported category",
                                "INVALID_INPUT",
                                "Invalid product category"
                            ],

                            invalidPrice: [
                                "Invalid or negative price",
                                "INVALID_INPUT",
                                "Invalid product price"
                            ],

                            invalidName: [
                                "Invalid product name",
                                "INVALID_INPUT",
                                "Product name must contain 2 to 100 characters"
                            ],

                            invalidImage: [
                                "Invalid replacement image",
                                "INVALID_INPUT",
                                "Invalid image file"
                            ],

                            largeImage: [
                                "Replacement exceeds 5 MB",
                                "INVALID_INPUT",
                                "Image size cannot exceed 5 MB"
                            ],

                            unexpectedFile: [
                                "Unexpected or multiple file uploads",
                                "INVALID_INPUT",
                                "Unexpected file"
                            ],

                            unknownField: [
                                "Attempt to update protected fields",
                                "INVALID_INPUT",
                                "Unknown field is not allowed"
                            ]
                        }),

                        404: notFound({

                            productMissing: [
                                "Product missing or soft-deleted",
                                "NOT_FOUND",
                                "Product not found"
                            ]
                        }),

                        409: conflict({

                            duplicateProduct: [
                                "Duplicate product in category",
                                "CONFLICT",
                                "Product already exists in this category"
                            ],

                            productInUse: [
                                "Product referenced by active poster",
                                "CONFLICT",
                                "Product cannot be updated because it is used in an active poster"
                            ]
                        }),

                        ...adminErrors
                    }
                }
            ),


            // API 04 - Delete Product
            delete: admin(
                "Soft-delete a product",

                `
Marks an existing active product as deleted.

No request body is required.

### Business Rules
- Products referenced by active posters cannot be deleted.
- Deleted products are excluded from product listings.
- The database record is retained.
- updatedBy is assigned from the authenticated admin.
                `,

                {
                    operationId: "deleteProduct",

                    parameters: [
                        idParameter("product")
                    ],

                    responses: {

                        200: success(
                            200,
                            "Product deleted",
                            "Product deleted successfully"
                        ),

                        400: invalid({

                            invalidId: [
                                "Invalid product ID",
                                "INVALID_INPUT",
                                "Invalid product ID"
                            ]
                        }),

                        404: notFound({

                            missingProduct: [
                                "Product missing or already deleted",
                                "NOT_FOUND",
                                "Product not found"
                            ]
                        }),

                        409: conflict({

                            productInUse: [
                                "Product used in an active poster",
                                "CONFLICT",
                                "Product cannot be deleted because it is used in an active poster"
                            ]
                        }),

                        ...adminErrors
                    }
                }
            )
        },


        // API 05 - Get All Posters
        "/admin/posters": {

            get: admin(
                "Get all submitted user posters",

                `
Returns all active submitted posters across all users.

Includes:
- User name and email.
- Populated product details.
- Product image URLs.
- Saved X and Y coordinates.
- Pending, Approved or Rejected status.
- Poster lock state and timestamps.

Results are sorted by creation date,
with newest posters first.

Soft-deleted posters are excluded.
                `,

                {
                    operationId: "getAllPosters",

                    responses: {

                        200: success(
                            200,
                            "Posters fetched",
                            "Posters fetched successfully",
                            {
                                total: {
                                    type: "integer"
                                },
                                posters: arrayOf(
                                    ref("Poster")
                                )
                            },
                            {
                                total: 1,
                                posters: [
                                    exampleAdminPoster
                                ]
                            }
                        ),

                        ...adminErrors
                    }
                }
            )
        },


        // API 06 - Review Poster
        "/admin/posters/{id}/status": {

            patch: admin(
                "Approve or reject a submitted poster",

                `
Assigns a final review decision to an active Pending poster.

### Valid Status Transitions

- Pending -> Approved
- Pending -> Rejected

### Invalid Status Transitions

- Approved -> Rejected
- Rejected -> Approved
- Approved -> Approved
- Rejected -> Rejected
- Any status -> Pending

The decision is final for the current poster.

The status update is atomic, preventing simultaneous
review requests from changing the same poster twice.

The user must delete the existing poster and create
a new poster before another review can occur.

Product IDs and positions remain unchanged.
                `,

                {
                    operationId: "updatePosterStatus",

                    parameters: [
                        idParameter("poster")
                    ],

                    requestBody: jsonBody(
                        "UpdatePosterStatusRequest",
                        {
                            approvePoster: {
                                summary: "Approve poster",
                                value: {
                                    status: "Approved"
                                }
                            },
                            rejectPoster: {
                                summary: "Reject poster",
                                value: {
                                    status: "Rejected"
                                }
                            }
                        }
                    ),

                    responses: {

                        200: {
                            description:
                                "Poster reviewed successfully",

                            content: {
                                "application/json": {

                                    schema: {
                                        allOf: [
                                            ref("SuccessResponse"),
                                            {
                                                type: "object",
                                                properties: {
                                                    poster: ref("Poster")
                                                }
                                            }
                                        ]
                                    },

                                    examples: {

                                        approved: {
                                            summary: "Poster approved",

                                            value: {
                                                success: true,
                                                statusCode: 200,
                                                message: "Poster approved successfully",
                                                poster: {
                                                    ...exampleAdminPoster,
                                                    status: "Approved"
                                                }
                                            }
                                        },

                                        rejected: {
                                            summary: "Poster rejected",

                                            value: {
                                                success: true,
                                                statusCode: 200,
                                                message: "Poster rejected successfully",
                                                poster: {
                                                    ...exampleAdminPoster,
                                                    status: "Rejected"
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        },

                        400: invalid({

                            invalidId: [
                                "Invalid poster ID",
                                "INVALID_INPUT",
                                "Invalid poster ID"
                            ],

                            invalidStatus: [
                                "Unsupported status or attempt to set Pending",
                                "INVALID_INPUT",
                                "Poster status must be Approved or Rejected"
                            ],

                            missingStatus: [
                                "Status field is missing",
                                "INVALID_INPUT",
                                "Status is required"
                            ],

                            unknownField: [
                                "Attempt to modify poster items or owner",
                                "INVALID_INPUT",
                                "Unknown field is not allowed"
                            ]
                        }),

                        404: notFound({

                            missingPoster: [
                                "Poster missing or soft-deleted",
                                "NOT_FOUND",
                                "Poster not found"
                            ]
                        }),

                        409: conflict({

                            alreadyApproved: [
                                "Poster already approved",
                                "CONFLICT",
                                "This poster has already been approved. Its status cannot be changed again."
                            ],

                            alreadyRejected: [
                                "Poster already rejected",
                                "CONFLICT",
                                "This poster has already been rejected. Its status cannot be changed again."
                            ]
                        }),

                        ...adminErrors
                    }
                }
            )
        },


        // ====================================
        // USER APIs
        // ====================================

        // API 07 - Health Check
        "/health": {

            get: user(
                "Check backend health",

                `
Public endpoint used to verify whether
the FanDeal backend is responding.

No JWT or request body is required.
                `,

                {
                    operationId: "healthCheck",

                    security: [],

                    responses: {

                        200: {
                            description: "Backend is running",

                            content: {
                                "application/json": {
                                    schema: {
                                        type: "object",
                                        additionalProperties: true
                                    }
                                }
                            }
                        },

                        500: internalError
                    }
                }
            )
        },


        // API 08 - Register
        "/auth/register": {

            post: user(
                "Register a new user",

                `
Creates a new regular user account.

### Requirements
- Name: minimum 2 and maximum 100 characters.
- Valid email address.
- Password: minimum 8 characters and maximum 72 UTF-8 bytes.
- Email must be unique among active accounts.

Passwords are securely hashed using bcrypt.

Registration always creates a regular user.
Admin privileges cannot be assigned through this API.

This endpoint does not return a JWT.
Use the login endpoint after registration.
                `,

                {
                    operationId: "registerUser",

                    security: [],

                    requestBody: jsonBody(
                        "RegisterRequest",
                        {
                            registration: {
                                summary: "Register regular user",
                                value: {
                                    name: "Demo User",
                                    email: "user@example.com",
                                    password: "DemoPassword@123"
                                }
                            }
                        }
                    ),

                    responses: {

                        201: success(
                            201,
                            "User registered",
                            "User registered successfully",
                            {
                                user: ref("User")
                            },
                            {
                                user: exampleUser
                            }
                        ),

                        400: invalid({

                            missingName: [
                                "Missing name",
                                "INVALID_INPUT",
                                "Name is required"
                            ],

                            invalidName: [
                                "Invalid name length",
                                "INVALID_INPUT",
                                "Name must contain 2 to 100 characters"
                            ],

                            invalidEmail: [
                                "Invalid email format",
                                "INVALID_INPUT",
                                "Please enter a valid email address"
                            ],

                            weakPassword: [
                                "Password below minimum length",
                                "INVALID_INPUT",
                                "Password must contain at least 8 characters"
                            ],

                            longPassword: [
                                "Password exceeds bcrypt byte limit",
                                "INVALID_INPUT",
                                "Password cannot exceed 72 bytes"
                            ],

                            missingPassword: [
                                "Missing password",
                                "INVALID_INPUT",
                                "Password is required"
                            ],

                            missingEmail: [
                                "Missing email",
                                "INVALID_INPUT",
                                "Email is required"
                            ],

                            adminPrivilege: [
                                "Attempt to register as admin",
                                "INVALID_INPUT",
                                "is_admin is not allowed"
                            ],

                            unknownField: [
                                "Unrecognized request property",
                                "INVALID_INPUT",
                                "Unknown field is not allowed"
                            ]
                        }),

                        409: conflict({

                            duplicateEmail: [
                                "Email already registered",
                                "CONFLICT",
                                "Email already exists"
                            ]
                        }),

                        500: internalError
                    }
                }
            )
        },


        // API 09 - Login
        "/auth/login": {

            post: user(
                "Authenticate user or admin",

                `
Authenticates an existing account using email and password.

Both regular users and administrators use this endpoint.

The server verifies the bcrypt password hash
and returns a signed JWT along with the user details.

Role values:
- is_admin = 0: Regular user.
- is_admin = 1: Admin.

Copy the returned token into Swagger's Authorize dialog.

The password hash is never included in the response.
                `,

                {
                    operationId: "loginUser",

                    security: [],

                    requestBody: jsonBody(
                        "LoginRequest",
                        {
                            userLogin: {
                                summary: "Regular user login",
                                value: {
                                    email: "user@example.com",
                                    password: "DemoPassword@123"
                                }
                            },
                            adminLogin: {
                                summary: "Admin login",
                                value: {
                                    email: "admin@example.com",
                                    password: "YourAdminPassword"
                                }
                            }
                        }
                    ),

                    responses: {

                        200: {
                            description: "Login successful",

                            content: {
                                "application/json": {

                                    schema: {
                                        allOf: [
                                            ref("SuccessResponse"),
                                            {
                                                type: "object",
                                                properties: {
                                                    token: {
                                                        type: "string"
                                                    },
                                                    user: ref("User")
                                                }
                                            }
                                        ]
                                    },

                                    examples: {

                                        regularUser: {
                                            summary: "User login successful",

                                            value: {
                                                success: true,
                                                statusCode: 200,
                                                message: "Login successful",
                                                token: "YOUR_JWT_TOKEN",
                                                user: exampleUser
                                            }
                                        },

                                        adminUser: {
                                            summary: "Admin login successful",

                                            value: {
                                                success: true,
                                                statusCode: 200,
                                                message: "Login successful",
                                                token: "YOUR_ADMIN_JWT_TOKEN",
                                                user: exampleAdmin
                                            }
                                        }
                                    }
                                }
                            }
                        },

                        400: invalid({

                            missingEmail: [
                                "Missing email",
                                "INVALID_INPUT",
                                "Email is required"
                            ],

                            invalidEmail: [
                                "Invalid email address",
                                "INVALID_INPUT",
                                "Please enter a valid email address"
                            ],

                            missingPassword: [
                                "Missing password",
                                "INVALID_INPUT",
                                "Password is required"
                            ],

                            longPassword: [
                                "Password exceeds 72 bytes",
                                "INVALID_INPUT",
                                "Password cannot exceed 72 bytes"
                            ],

                            unknownField: [
                                "Unexpected property",
                                "INVALID_INPUT",
                                "Unknown field is not allowed"
                            ]
                        }),

                        401: errors(
                            401,
                            "Invalid login credentials",
                            {
                                wrongPassword: [
                                    "Incorrect password",
                                    "UNAUTHORIZED",
                                    "Invalid email or password"
                                ],
                                unknownEmail: [
                                    "Account not found or inactive",
                                    "UNAUTHORIZED",
                                    "Invalid email or password"
                                ]
                            }
                        ),

                        500: internalError
                    }
                }
            )
        },


        // API 10 - Current User
        "/auth/me": {

            get: user(
                "Get current authenticated user",

                `
Returns the profile and role of the authenticated user.

Used by the React application to restore
the user session after page refresh.

The user identity is extracted from the verified JWT.

No user ID or request body is required.

This endpoint never returns the password hash.
                `,

                {
                    operationId: "getCurrentUser",

                    responses: {

                        200: success(
                            200,
                            "Current user fetched",
                            "User fetched successfully",
                            {
                                user: ref("User")
                            },
                            {
                                user: exampleUser
                            }
                        ),

                        ...userErrors
                    }
                }
            )
        },


        // API 11 - User Products
        "/products": {

            get: user(
                "Get available food products",

                `
Returns all active products for food combo selection.

Products belong to one of these categories:
Burger, Side or Drink.

The frontend groups products into category tabs.

Soft-deleted products are excluded.

Admin audit fields are not included in this user listing.
                `,

                {
                    operationId: "getProducts",

                    responses: {

                        200: success(
                            200,
                            "Products fetched",
                            "Products fetched successfully",
                            {
                                total: {
                                    type: "integer"
                                },
                                products: arrayOf(
                                    ref("Product")
                                )
                            },
                            {
                                total: 3,
                                products: [
                                    exampleProduct,
                                    exampleSide,
                                    exampleDrink
                                ]
                            }
                        ),

                        ...userErrors
                    }
                }
            )
        },


        // API 12 - Create Poster
        "/posters": {

            post: user(
                "Create and submit a poster",

                `
Creates and submits a poster for the authenticated user.

### Required Data
Exactly three items:
- One Burger.
- One Side.
- One Drink.

Each item must contain:
- productId: Valid MongoDB product ID.
- x: Horizontal coordinate from 0 to 100.
- y: Vertical coordinate from 0 to 100.

### Business Rules
- All three product IDs must be distinct.
- All selected products must be active.
- Only one active poster per user is permitted.
- Existing Pending, Approved and Rejected posters
  all prevent new poster creation.
- The user must delete the existing poster first.

The backend automatically assigns:
- userId from JWT.
- status = Pending.
- isLocked = true.
- Soft-delete flag.
- Creation and update timestamps.

Submitted posters cannot be edited or repositioned.
                `,

                {
                    operationId: "createPoster",

                    requestBody: jsonBody(
                        "CreatePosterRequest",
                        {
                            validPoster: {
                                summary: "Burger, Side and Drink combo",
                                value: posterRequest
                            }
                        }
                    ),

                    responses: {

                        201: success(
                            201,
                            "Poster submitted and locked",
                            "Poster submitted successfully",
                            {
                                poster: ref("Poster")
                            },
                            {
                                poster: examplePoster
                            }
                        ),

                        400: invalid({

                            missingItems: [
                                "Items array is missing",
                                "INVALID_INPUT",
                                "Items are required"
                            ],

                            incorrectItemCount: [
                                "Fewer or more than three items",
                                "INVALID_INPUT",
                                "Exactly three products are required"
                            ],

                            duplicateItems: [
                                "Repeated product IDs",
                                "INVALID_INPUT",
                                "Exactly three distinct products are required"
                            ],

                            invalidCategory: [
                                "More than one product from the same category",
                                "INVALID_INPUT",
                                "Please select one Burger, one Side and one Drink"
                            ],

                            invalidProductId: [
                                "Malformed product ID",
                                "INVALID_INPUT",
                                "Invalid product ID"
                            ],

                            missingCoordinate: [
                                "Missing X or Y coordinate",
                                "INVALID_INPUT",
                                "Product coordinates are required"
                            ],

                            invalidCoordinate: [
                                "Coordinates outside 0 to 100 or not numeric",
                                "INVALID_INPUT",
                                "Coordinates must be between 0 and 100"
                            ],

                            protectedFields: [
                                "Client attempts to assign status, userId or isLocked",
                                "INVALID_INPUT",
                                "Unknown field is not allowed"
                            ]
                        }),

                        404: notFound({

                            unavailableProducts: [
                                "Selected products missing or deleted",
                                "NOT_FOUND",
                                "One or more selected products are unavailable"
                            ]
                        }),

                        409: conflict({

                            existingPoster: [
                                "User already has an active poster",
                                "CONFLICT",
                                "You already have a submitted poster. Delete it before creating a new one"
                            ],

                            concurrentSubmission: [
                                "Duplicate concurrent poster submission",
                                "CONFLICT",
                                "You already have a submitted poster"
                            ]
                        }),

                        ...userErrors
                    }
                }
            )
        },


        "/posters/me": {

            // API 13 - Get My Poster
            get: user(
                "Get the current user's poster",

                `
Returns the active poster belonging to the
authenticated user.

Includes populated product details,
saved coordinates and current review status.

### Possible Statuses
- Pending
- Approved
- Rejected

All three statuses are visible to the user.

The poster remains locked regardless of review status.

If no active poster exists, the API returns
HTTP 200 with poster set to null.

No user ID or request body is required.
Users cannot request another user's poster.
                `,

                {
                    operationId: "getMyPoster",

                    responses: {

                        200: {

                            description:
                                "Poster fetched or no active poster exists",

                            content: {
                                "application/json": {

                                    schema: {
                                        allOf: [
                                            ref("SuccessResponse"),
                                            {
                                                type: "object",
                                                properties: {
                                                    poster: {
                                                        ...schemas.Poster,
                                                        nullable: true
                                                    }
                                                }
                                            }
                                        ]
                                    },

                                    examples: {

                                        pending: {
                                            summary: "Pending poster",

                                            value: {
                                                success: true,
                                                statusCode: 200,
                                                message: "Poster fetched successfully",
                                                poster: populatedPoster
                                            }
                                        },

                                        approved: {
                                            summary: "Approved poster",

                                            value: {
                                                success: true,
                                                statusCode: 200,
                                                message: "Poster fetched successfully",
                                                poster: {
                                                    ...populatedPoster,
                                                    status: "Approved"
                                                }
                                            }
                                        },

                                        rejected: {
                                            summary: "Rejected poster",

                                            value: {
                                                success: true,
                                                statusCode: 200,
                                                message: "Poster fetched successfully",
                                                poster: {
                                                    ...populatedPoster,
                                                    status: "Rejected"
                                                }
                                            }
                                        },

                                        noPoster: {
                                            summary: "No active poster",

                                            value: {
                                                success: true,
                                                statusCode: 200,
                                                message: "No poster submitted yet",
                                                poster: null
                                            }
                                        }
                                    }
                                }
                            }
                        },

                        ...userErrors
                    }
                }
            ),


            // API 14 - Delete My Poster
            delete: user(
                "Delete the current user's poster",

                `
Soft-deletes the active poster belonging
to the authenticated user.

No request body or poster ID is required.

The user may delete a Pending, Approved
or Rejected poster.

After successful deletion:
- The existing poster is no longer active.
- It is excluded from user and admin listings.
- The user can create a fresh poster.
- The frontend clears previous product selections
  and saved draft positions.
- The next poster starts with Pending status.

The database record is retained for soft deletion.
                `,

                {
                    operationId: "deleteMyPoster",

                    responses: {

                        200: success(
                            200,
                            "Poster deleted",
                            "Poster deleted successfully"
                        ),

                        404: notFound({

                            noActivePoster: [
                                "No active poster or already deleted",
                                "NOT_FOUND",
                                "Poster not found"
                            ]
                        }),

                        ...userErrors
                    }
                }
            )
        }
    }
};

module.exports = swaggerDocument;