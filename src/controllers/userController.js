import { validationResult } from 'express-validator';
import { findUserById, updateUserProfile } from '../models/userModel.js';

export async function getUser(req, res, next) {
  try {
    const { id } = req.params;
    if (Number(req.user?.sub) !== Number(id) && req.user?.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Accès interdit' });
    }
    const user = await findUserById(id);
    if (!user) return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
    return res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { id } = req.params;
    if (Number(req.user?.sub) !== Number(id) && req.user?.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Accès interdit' });
    }
    const { email, role } = req.body;
    const updated = await updateUserProfile(id, { email, role });
    return res.json({ success: true, user: updated });
  } catch (err) {
    next(err);
  }
}
