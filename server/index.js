import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import express from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { uploadMiddleware } from './uploads.js';

const PORT = Number(process.env.PORT || 3001);
const SESSION_COOKIE = 'printly_session';
const SESSION_DURATION = '7d';
const PASSWORD_MAX_BYTES = 72;
const DIST_DIRECTORY = resolve(fileURLToPath(new URL('../dist/', import.meta.url)));

const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user', required: true }
}, { timestamps: true }));

const app = express();
app.disable('x-powered-by');
app.use(uploadMiddleware);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}));

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

function setSessionCookie(response, user) {
  const token = jwt.sign(
    { email: user.email, role: user.role },
    process.env.SESSION_SECRET,
    { subject: user.id, expiresIn: SESSION_DURATION }
  );
  response.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  });
}

async function requireSession(request, response, next) {
  const token = request.cookies[SESSION_COOKIE];
  if (!token) return response.status(401).json({ error: 'You are not signed in.' });

  try {
    const session = jwt.verify(token, process.env.SESSION_SECRET);
    const user = await User.findById(session.sub);
    if (!user) {
      response.clearCookie(SESSION_COOKIE, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });
      return response.status(401).json({ error: 'Your account is no longer available.' });
    }
    request.currentUser = user;
    return next();
  } catch {
    return response.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
}

function requireAdmin(request, response, next) {
  if (request.currentUser?.role !== 'admin') {
    return response.status(403).json({ error: 'Administrator access is required.' });
  }
  return next();
}

function validEmail(email) {
  return typeof email === 'string' &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validPassword(password) {
  return typeof password === 'string' &&
    password.length >= 8 &&
    Buffer.byteLength(password, 'utf8') <= PASSWORD_MAX_BYTES;
}

app.post('/api/auth/register', async (request, response) => {
  const { name, email, password } = request.body || {};
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!normalizedName || normalizedName.length > 100 || !validEmail(normalizedEmail) || !validPassword(password)) {
    return response.status(400).json({
      error: 'Enter your name, a valid email address, and a password between 8 and 72 UTF-8 bytes.'
    });
  }

  try {
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'user'
    });
    setSessionCookie(response, user);
    return response.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return response.status(409).json({ error: 'An account already exists for this email. Sign in instead.' });
    }
    console.error('Unable to register account:', error);
    return response.status(500).json({ error: 'Account creation failed. Please try again later.' });
  }
});

app.post('/api/auth/login', async (request, response) => {
  const { email, password, accountType } = request.body || {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!validEmail(normalizedEmail) || typeof password !== 'string' || !['user', 'admin'].includes(accountType)) {
    return response.status(400).json({ error: 'Enter a valid email address and password.' });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !passwordMatches || user.role !== accountType) {
      return response.status(401).json({ error: 'Email or password is incorrect.' });
    }

    setSessionCookie(response, user);
    return response.json({ user: publicUser(user) });
  } catch (error) {
    console.error('Unable to sign in:', error);
    return response.status(500).json({ error: 'Sign in failed. Please try again later.' });
  }
});

app.get('/api/auth/me', requireSession, async (request, response) => {
  return response.json({ user: publicUser(request.currentUser) });
});

// Kept server-side so that a changed URL, localStorage value, or forged client state
// can never grant administrator access to protected application capabilities.
app.get('/api/admin/session', requireSession, requireAdmin, (request, response) => {
  return response.json({ user: publicUser(request.currentUser) });
});

app.post('/api/auth/logout', (request, response) => {
  response.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
  });
  return response.status(204).end();
});

app.use('/api', (_request, response) => response.status(404).json({ error: 'API route not found.' }));
app.use(express.static(DIST_DIRECTORY));
app.use((request, response, next) => {
  if (request.method !== 'GET') return next();
  response.sendFile(resolve(DIST_DIRECTORY, 'index.html'), error => {
    if (error) next(error);
  });
});

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email && !password) return;
  if (!validEmail(email) || !validPassword(password)) {
    throw new Error('Set both ADMIN_EMAIL and an ADMIN_PASSWORD of 8–72 UTF-8 bytes, or leave both unset.');
  }

  const existingAdmin = await User.findOne({ email });
  if (existingAdmin) {
    if (existingAdmin.role !== 'admin') {
      throw new Error('ADMIN_EMAIL is already registered as a user. Choose a different admin email.');
    }
    return;
  }

  await User.create({
    name: 'Printly Administrator',
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: 'admin'
  });
  console.info(`Created administrator account for ${email}.`);
}

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI must be set in the environment.');
  if (!process.env.SESSION_SECRET || Buffer.byteLength(process.env.SESSION_SECRET, 'utf8') < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 bytes of random data.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  await seedAdmin();
  app.listen(PORT, () => console.info(`Printly server listening on port ${PORT}.`));
}

start().catch(error => {
  console.error('Unable to start Printly server:', error);
  process.exitCode = 1;
});
