import jwt from 'jsonwebtoken';
import { dbManager } from '../utils/dbManager.js';

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign(
    { id }, 
    process.env.JWT_SECRET || 'super_secret_key_for_industrial_platform_129847', 
    { expiresIn: '30d' }
  );
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Please provide all registration fields.' });
    }

    // Check if user already exists
    const userExists = await dbManager.findUserByEmailOrUsername(email, username);

    if (userExists) {
      return res.status(400).json({ message: 'Username or email already in use.' });
    }

    // Create user (hashing password)
    const user = await dbManager.createUser({
      username,
      email: email.toLowerCase(),
      password
    });

    if (user) {
      return res.status(201).json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id)
      });
    } else {
      return res.status(400).json({ message: 'Invalid user registration input data.' });
    }
  } catch (error) {
    console.error('Registration failed:', error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Authenticate user & get token (Login)
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password.' });
    }

    // Find user
    const user = await dbManager.findUserByEmailOrUsername(email);
    
    if (user && (await dbManager.verifyPassword(user, password))) {
      return res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id)
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
  } catch (error) {
    console.error('Login failed:', error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  try {
    const user = await dbManager.findUserById(req.user._id);
    if (user) {
      return res.json(user);
    } else {
      return res.status(404).json({ message: 'User profile not found.' });
    }
  } catch (error) {
    console.error('Fetching user details failed:', error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
};
