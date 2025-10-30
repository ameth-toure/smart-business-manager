import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth.js';
import { createOrder, getUserOrders, patchOrderStatus } from '../controllers/orderController.js';

const router = Router();

router.post(
	'/',
	[
		authenticate,
		body('items').isArray({ min: 1 }),
		body('items.*.product_id').isInt({ min: 1 }).toInt(),
		body('items.*.quantity').isInt({ min: 1 }).toInt(),
	],
	createOrder
);

router.get(
	'/:userId',
	[authenticate, param('userId').isInt().toInt()],
	getUserOrders
);

router.patch(
	'/:id',
	[
		authenticate,
		requireRole('admin'),
		param('id').isInt().toInt(),
		body('status').isIn(['pending', 'paid', 'shipped', 'cancelled']).withMessage('Statut invalide'),
	],
	patchOrderStatus
);

export default router;
