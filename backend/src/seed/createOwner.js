import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';

const createOwner = async () => {
  try {
    const userName = process.env.OWNER_USERNAME;
    const userPassword = process.env.OWNER_PASSWORD;

    if (!userName || !userPassword) {
      throw new Error('OWNER_USERNAME and OWNER_PASSWORD are required');
    }

    const hashedPassword = await bcrypt.hash(userPassword, 12);

    await prisma.user.upsert({
      where: { userName },

      update: {
        name: 'Hussain Collection',
        password: hashedPassword,
        role: 'ADMIN',
        isActive: true,
      },

      create: {
        name: 'Hussain Collection',
        userName,
        password: hashedPassword,
        role: 'ADMIN',
        isActive: true,
      },
    });

    console.log('Owner created/updated successfully');
  } catch (error) {
    console.error('Owner setup failed:', error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

createOwner();