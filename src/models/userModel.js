import { db } from '../config/db.js';

export async function createUser({ email, passwordHash, role = 'user' }) {
	const [result] = await db.execute(
		'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
		[email, passwordHash, role]
	);
	return { id: result.insertId, email, role };
}

export async function findUserByEmail(email) {
	const [rows] = await db.execute('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
	return rows[0] || null;
}

export async function findUserById(id) {
	const [rows] = await db.execute('SELECT id, email, role, created_at FROM users WHERE id = ? LIMIT 1', [id]);
	return rows[0] || null;
}

export async function updateUserProfile(id, { email, role }) {
	const fields = [];
	const values = [];
	if (email) { fields.push('email = ?'); values.push(email); }
	if (role) { fields.push('role = ?'); values.push(role); }
	if (fields.length === 0) return await findUserById(id);
	values.push(id);
	await db.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
	return await findUserById(id);
}
