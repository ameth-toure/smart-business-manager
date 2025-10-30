import { Router } from 'express';
import { body } from 'express-validator';
import { register, login } from '../controllers/authController.js';

const router = Router();

router.post(
	'/register',
	[
		body('email').isEmail().withMessage('Email invalide'),
		body('password').isLength({ min: 6 }).withMessage('Mot de passe trop court (min 6)'),
		body('role').optional().isIn(['user', 'admin']).withMessage('Rôle invalide'),
	],
	register
);

router.post(
	'/login',
	[
		body('email').isEmail().withMessage('Email invalide'),
		body('password').notEmpty().withMessage('Mot de passe requis'),
	],
	login
);

export default router;
