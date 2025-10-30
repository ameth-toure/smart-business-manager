import { validationResult } from 'express-validator';
import { createOrderWithItems, listOrdersByUser, updateOrderStatus } from '../models/orderModel.js';

export async function createOrder(req, res, next) {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
		const userId = req.user.sub;
		const { items } = req.body;
		const order = await createOrderWithItems(userId, items);
		res.status(201).json({ success: true, order });
	} catch (err) { next(err); }
}

export async function getUserOrders(req, res, next) {
	try {
		const { userId } = req.params;
		if (Number(req.user?.sub) !== Number(userId) && req.user?.role !== 'admin') {
			return res.status(403).json({ success: false, message: 'Accès interdit' });
		}
		const orders = await listOrdersByUser(userId);
		res.json({ success: true, orders });
	} catch (err) { next(err); }
}

export async function patchOrderStatus(req, res, next) {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
		const { id } = req.params;
		const { status } = req.body;
		const ok = await updateOrderStatus(id, status);
		if (!ok) return res.status(404).json({ success: false, message: "Commande introuvable" });
		res.json({ success: true });
	} catch (err) { next(err); }
}
