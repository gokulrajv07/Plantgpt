import jwt from 'jsonwebtoken';
import { dbManager } from '../utils/dbManager.js';

export const protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key_for_industrial_platform_129847');
      
      // Get user from database, omit password
      req.user = await dbManager.findUserById(decoded.id);
      
      if (!req.user) {
        return res.status(401).json({ message: 'User associated with this token no longer exists.' });
      }
      
      next();
    } catch (error) {
      console.error('JWT auth error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token verification failed.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no session token found.' });
  }
};
