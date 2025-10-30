import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';

import { db } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';
import { swaggerSpec } from './config/swagger.js';
import { initializeDatabase } from './config/initDb.js';

// Load environment variables
dotenv.config();

const app = express();

// Basic security and utility middlewares
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate limiting (basic global limiter)
const limiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
app.use(limiter);

// Healthcheck
app.get('/health', (req, res) => {
	res.json({ success: true, status: 'ok', uptime: process.uptime() });
});

// Swagger docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API routes
app.use('/api', apiRoutes);

// 404 and error handlers
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
	try {
		await initializeDatabase();
		await db.getConnection();
		console.log('Connexion à la base de données MySQL réussie');

		app.listen(PORT, () => {
			console.log(`Serveur fonctionnant sur le port ${PORT}`);
		});
	} catch (err) {
		console.error('Erreur de connexion à la base de données MySQL:', err.message);
		process.exit(1);
	}
}

start();

export default app;
