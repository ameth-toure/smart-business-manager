import { db } from '../config/db.js';

export async function createOrderWithItems(userId, items) {
	const connection = await db.getConnection();
	try {
		await connection.beginTransaction();

		let total = 0;
		// Check stock and compute total
		for (const item of items) {
			const [rows] = await connection.execute('SELECT id, price, stock FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
			const product = rows[0];
			if (!product) throw new Error(`Produit ${item.product_id} introuvable`);
			if (product.stock < item.quantity) throw Object.assign(new Error(`Stock insuffisant pour le produit ${item.product_id}`), { status: 400 });
			total += Number(product.price) * Number(item.quantity);
		}

		// Create order
		const [orderRes] = await connection.execute(
			'INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)',
			[userId, total, 'pending']
		);
		const orderId = orderRes.insertId;

		// Insert items and decrement stock
		for (const item of items) {
			const [rows] = await connection.execute('SELECT id, price, stock FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
			const product = rows[0];
			await connection.execute(
				'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
				[orderId, item.product_id, item.quantity, product.price]
			);
			await connection.execute('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
		}

		await connection.commit();
		return { id: orderId, user_id: userId, total, status: 'pending' };
	} catch (err) {
		await connection.rollback();
		throw err;
	} finally {
		connection.release();
	}
}

export async function listOrdersByUser(userId) {
	const [orders] = await db.execute('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
	for (const order of orders) {
		const [items] = await db.execute('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
		order.items = items;
	}
	return orders;
}

export async function updateOrderStatus(orderId, status) {
	const [result] = await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
	return result.affectedRows > 0;
}
