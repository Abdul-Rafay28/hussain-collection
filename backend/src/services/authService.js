import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import prisma from '../config/prisma.js';

export const loginService = async ({ userName, userPassword }) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  const user = await prisma.user.findUnique({
    where: { userName },
  });

  if (!user) {
    const error = new Error('Invalid username or password');
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error('User account is inactive');
    error.statusCode = 403;
    throw error;
  }

  const passwordMatched = await bcrypt.compare(
    userPassword,
    user.password
  );

  if (!passwordMatched) {
    const error = new Error('Invalid username or password');
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign(
    {
      id: user.id,
      userName: user.userName,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '30m',
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      userName: user.userName,
      role: user.role,
    },
  };
};