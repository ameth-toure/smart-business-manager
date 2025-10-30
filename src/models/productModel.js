import { db } from '../config/db.js';

export async function listProducts({ page = 1, limit = 20, search, category, minPrice, maxPrice }) {
	const offset = (page - 1) * limit;
	const where = [];
	const params = [];
	if (search) { where.push('(name LIKE ? OR description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
	if (category) { where.push('category = ?'); params.push(category); }
	if (minPrice != null) { where.push('price >= ?'); params.push(minPrice); }
	if (maxPrice != null) { where.push('price <= ?'); params.push(maxPrice); }
	const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
	const [rows] = await db.query(
		`SELECT * FROM products ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		[...params, Number(limit), Number(offset)]
	);
	const [countRows] = await db.query(`SELECT COUNT(*) as total FROM products ${whereSql}`, params);
	return { items: rows, total: countRows[0].total, page, limit };
}

export async function createProduct({ name, description, price, category, stock }) {
	const [result] = await db.execute(
		'INSERT INTO products (name, description, price, category, stock) VALUES (?, ?, ?, ?, ?)',
		[name, description, price, category, stock]
	);
	return { id: result.insertId, name, description, price, category, stock };
}

export async function getProductById(id) {
	const [rows] = await db.execute('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
	return rows[0] || null;
}

export async function updateProduct(id, data) {
	const fields = [];
	const values = [];
	for (const key of ['name', 'description', 'price', 'category', 'stock']) {
		if (data[key] !== undefined) { fields.push(`${key} = ?`); values.push(data[key]); }
	}
	if (fields.length === 0) return await getProductById(id);
	values.push(id);
	await db.execute(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values);
	return await getProductById(id);
}

export async function deleteProduct(id) {
	const [result] = await db.execute('DELETE FROM products WHERE id = ?', [id]);
	return result.affectedRows > 0;
}
