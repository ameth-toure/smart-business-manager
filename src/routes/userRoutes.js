import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { getUser, updateUser } from '../controllers/userController.js';

const router = Router();

router.get(
	'/:id',
	[param('id').isInt().toInt()],
	authenticate,
	getUser
);

router.put(
	'/:id',
	[
		param('id').isInt().toInt(),
		body('email').optional().isEmail().withMessage('Email invalide'),
		body('role').optional().isIn(['user', 'admin']).withMessage('Rôle invalide'),
	],
	authenticate,
	updateUser
);

export default router;
