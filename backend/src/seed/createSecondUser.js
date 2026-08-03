import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';

const createSecondUser = async () => {
  try {
    const userName = process.env.SECOND_USER_USERNAME?.trim();
    const userPassword = process.env.SECOND_USER_PASSWORD;

    if (!userName || !userPassword) {
      throw new Error(
        'SECOND_USER_USERNAME and SECOND_USER_PASSWORD are required'
      );
    }

    const hashedPassword = await bcrypt.hash(userPassword, 10);

    await prisma.user.upsert({
      where: { userName },
      update: {
        name: 'Employee',
        password: hashedPassword,
        role: 'ADMIN',
        isActive: true,
      },
      create: {
        name: 'Employee',
        userName,
        password: hashedPassword,
        role: 'ADMIN',
        isActive: true,
      },
    });

    console.log('Second user created/updated successfully');
  } catch (error) {
    console.error('Second user creation failed:', error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

createSecondUser();