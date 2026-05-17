import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Route Guard Middleware: Protects endpoints by verifying incoming JSON Web Tokens (JWT).
 * It extracts the token from the Authorization header, validates it, and mounts the logged-in User to 'req.user'.
 */
export const protect = async (req, res, next) => {
  let token;
  
  // 1. Check if the HTTP Authorization header exists and has the standard prefix 'Bearer'
  if (req.headers.authorization?.startsWith('Bearer')) {
    // Extract the raw token string (splitting "Bearer <token>" by space)
    token = req.headers.authorization.split(' ')[1];
  }
  
  // 2. Reject request immediately with a 401 Unauthorized status if no token is found
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  try {
    // 3. Cryptographically verify the token signature using our server's JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Find the authenticated User in the database by their token-decoded ID (omitting the password field)
    req.user = await User.findById(decoded.id).select('-password');
    
    // 5. If the user doesn't exist in MongoDB anymore, reject the request
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    // 6. Verification successful! Call next() to transfer control to the actual controller function
    next();
  } catch {
    // If jwt.verify fails (token tampered with, expired, or invalid secret), throw a 401
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

/**
 * Authorization Guard: Ensures that the authenticated user has an 'admin' role.
 * This is executed AFTER the 'protect' middleware has run.
 */
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

/**
 * Authorization Guard: Ensures that the authenticated user has a 'student' role.
 * This is executed AFTER the 'protect' middleware has run.
 */
export const studentOnly = (req, res, next) => {
  if (req.user?.role !== 'student') {
    return res.status(403).json({ message: 'Student access required' });
  }
  next();
};
