import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth.js';
import { getProducts, postProduct, getProduct, putProduct, removeProduct } from '../controllers/productController.js';

const router = Router();

router.get(
	'/',
	[
		query('page').optional().isInt({ min: 1 }).toInt(),
		query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
		query('minPrice').optional().isFloat({ min: 0 }).toFloat(),
		query('maxPrice').optional().isFloat({ min: 0 }).toFloat(),
	],
	getProducts
);

router.post(
	'/',
	[
		authenticate,
		requireRole('admin'),
		body('name').isString().trim().isLength({ min: 1 }),
		body('description').optional().isString(),
		body('price').isFloat({ min: 0 }).toFloat(),
		body('category').isString().trim().isLength({ min: 1 }),
		body('stock').isInt({ min: 0 }).toInt(),
	],
	postProduct
);

router.get('/:id', [param('id').isInt().toInt()], getProduct);

router.put(
	'/:id',
	[
		authenticate,
		requireRole('admin'),
		param('id').isInt().toInt(),
		body('name').optional().isString().trim().isLength({ min: 1 }),
		body('description').optional().isString(),
		body('price').optional().isFloat({ min: 0 }).toFloat(),
		body('category').optional().isString().trim().isLength({ min: 1 }),
		body('stock').optional().isInt({ min: 0 }).toInt(),
	],
	putProduct
);

router.delete(
	'/:id',
	[authenticate, requireRole('admin'), param('id').isInt().toInt()],
	removeProduct
);

export default router;
