import { Request, Response, NextFunction } from 'express';

const adminPassword = process.env.ADMIN_PASSWORD;

export function adminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];

  if (!adminPassword) {
    return res.status(500).json({ error: 'Admin password not configured' });
  }

  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }

  // Expect header format: "Basic base64encodedpassword"
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Invalid authorization header format' });
  }

  const decoded = Buffer.from(token, 'base64').toString('utf-8');

  if (decoded !== adminPassword) {
    return res.status(403).json({ error: 'Invalid admin password' });
  }

  next();
}
