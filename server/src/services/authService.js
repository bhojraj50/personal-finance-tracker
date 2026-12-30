import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';

// Compared against when the email is unknown, so both failures take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

const signToken = (user) =>
  jwt.sign({}, env.jwtSecret, { subject: user.id, expiresIn: env.jwtExpiresIn, algorithm: 'HS256' });
export const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });
const session = (user) => ({ token: signToken(user), user: publicUser(user) });

export async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    return session(await User.create({ name, email, passwordHash }));
  } catch (error) {
    if (error.code === 11000) {
      throw new HttpError(409, 'That email is already registered', { email: 'That email is already registered' });
    }
    throw error;
  }
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) throw new HttpError(401, 'Email or password is incorrect');
  return session(user);
}

export async function userFromToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }
  const user = await User.findById(payload.sub);
  if (!user) throw new HttpError(401, 'This account no longer exists');
  return user;
}
