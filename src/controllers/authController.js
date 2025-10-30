import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import { createUser, findUserByEmail } from '../models/userModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

export async function register(req, res, next) {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ success: false, errors: errors.array() });
		}
		const { email, password, role } = req.body;
		const existing = await findUserByEmail(email);
		if (existing) return res.status(409).json({ success: false, message: 'Email déjà utilisé' });
		const passwordHash = await bcrypt.hash(password, 10);
		const user = await createUser({ email, passwordHash, role });
		return res.status(201).json({ success: true, user: { id: user.id, email: user.email, role: user.role } });
	} catch (err) {
		next(err);
	}
}

export async function login(req, res, next) {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ success: false, errors: errors.array() });
		}
		const { email, password } = req.body;
		const user = await findUserByEmail(email);
		if (!user) return res.status(401).json({ success: false, message: 'Identifiants invalides' });
		const match = await bcrypt.compare(password, user.password);
		if (!match) return res.status(401).json({ success: false, message: 'Identifiants invalides' });
		const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
		return res.json({ success: true, token });
	} catch (err) {
		next(err);
	}
}
