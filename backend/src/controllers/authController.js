import { loginService } from '../services/authService.js';

const isProduction = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/',
};

export const login = async (req, res) => {
  try {
    const { userName, userPassword } = req.body;

    if (!userName || !userPassword) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required',
      });
    }

    const result = await loginService({
      userName,
      userPassword,
    });

    res.cookie('token', result.token, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: 'Login successfully',
      data: result.user,
    });
  } catch (error) {
    console.error('Login error:', error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : 'Internal server error',
    });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie('token', cookieOptions);

    return res.status(200).json({
      success: true,
      message: 'Logout successfully',
    });
  } catch (error) {
    console.error('Logout error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const authCheck = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};