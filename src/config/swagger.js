import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Smart Business Manager API',
      version: '1.0.0',
      description: 'REST API for smart business operations',
    },
    servers: [{ url: 'http://localhost:' + (process.env.PORT || 5000) }],
    components: {
      schemas: {},
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
