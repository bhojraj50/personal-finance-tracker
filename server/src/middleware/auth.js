import { userFromToken } from '../services/authService.js';
import { HttpError } from '../utils/HttpError.js';

// Protects a route: needs "Authorization: Bearer <token>" and puts the user on the request.
export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in');
  req.user = await userFromToken(token);
  next();
}
