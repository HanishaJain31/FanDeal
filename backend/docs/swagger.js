const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swaggerDocument");

const setupSwagger = (app) => {

    const options = {

        customSiteTitle: "FanDeal API Documentation",

        customCss: `
            .swagger-ui .topbar {
                background-color: #111111;
            }

            .swagger-ui .info .title {
                color: #222222;
            }

            .swagger-ui .btn.authorize {
                border-color: #e6a700;
                color: #b88600;
            }

            .swagger-ui .btn.authorize svg {
                fill: #b88600;
            }
        `,

        swaggerOptions: {

            docExpansion: "none",

            filter: true,

            displayRequestDuration: true,

            persistAuthorization: false,

            tryItOutEnabled: true,

            displayOperationId: false,

            defaultModelsExpandDepth: 2,

            defaultModelExpandDepth: 2,

            validatorUrl: null
        }
    };


    // Raw OpenAPI JSON documentation
    app.get("/api-docs.json", (req, res) => {

        res.json(swaggerDocument);

    });


    // Interactive Swagger UI
    app.use(
        "/api-docs",
        swaggerUi.serve,
        swaggerUi.setup(swaggerDocument, options)
    );

};

module.exports = setupSwagger;