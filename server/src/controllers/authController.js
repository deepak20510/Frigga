import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import { AUTH_COOKIE, cookieOptions } from '../middleware/auth.js';
import { loginSchema, registerSchema } from '../validators/auth.js';

function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, { expiresIn: '7d' });
}

export async function register(req, res) {
  const data = registerSchema.parse(req.body);

  const existing = await User.findOne({ email: data.email }).select('_id');
  if (existing) {
    throw new AppError(409, 'Email is already registered', {
      email: 'Email is already registered',
    });
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash,
  });

  res.cookie(AUTH_COOKIE, signToken(user._id), cookieOptions());
  res.status(201).json({ user: user.toSafeJSON() });
}

export async function login(req, res) {
  const data = loginSchema.parse(req.body);
  const user = await User.findOne({ email: data.email });

  const valid = user
    ? await bcrypt.compare(data.password, user.passwordHash)
    : false;
  if (!valid) {
    throw new AppError(401, 'Invalid email or password');
  }

  res.cookie(AUTH_COOKIE, signToken(user._id), cookieOptions());
  res.json({ user: user.toSafeJSON() });
}

export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    path: '/',
  });
  res.status(204).end();
}

export async function me(req, res) {
  const user = await User.findById(req.userId).select('name email');
  if (!user) {
    throw new AppError(401, 'Authentication required');
  }
  res.json({ user: user.toSafeJSON() });
}
