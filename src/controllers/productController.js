import { validationResult } from 'express-validator';
import { listProducts, createProduct, getProductById, updateProduct, deleteProduct } from '../models/productModel.js';

export async function getProducts(req, res, next) {
	try {
		const { page, limit, search, category, minPrice, maxPrice } = req.query;
		const data = await listProducts({
			page: Number(page) || 1,
			limit: Number(limit) || 20,
			search,
			category,
			minPrice: minPrice != null ? Number(minPrice) : undefined,
			maxPrice: maxPrice != null ? Number(maxPrice) : undefined,
		});
		res.json({ success: true, ...data });
	} catch (err) { next(err); }
}

export async function postProduct(req, res, next) {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
		const { name, description, price, category, stock } = req.body;
		const product = await createProduct({ name, description, price, category, stock });
		res.status(201).json({ success: true, product });
	} catch (err) { next(err); }
}

export async function getProduct(req, res, next) {
	try {
		const p = await getProductById(req.params.id);
		if (!p) return res.status(404).json({ success: false, message: 'Produit introuvable' });
		res.json({ success: true, product: p });
	} catch (err) { next(err); }
}

export async function putProduct(req, res, next) {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
		const updated = await updateProduct(req.params.id, req.body);
		res.json({ success: true, product: updated });
	} catch (err) { next(err); }
}

export async function removeProduct(req, res, next) {
	try {
		const ok = await deleteProduct(req.params.id);
		if (!ok) return res.status(404).json({ success: false, message: 'Produit introuvable' });
		res.json({ success: true });
	} catch (err) { next(err); }
}
