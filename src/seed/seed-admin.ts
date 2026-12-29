import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { Role } from '../common/enums';

/**
 * Controlled Admin account bootstrap script.
 * Usage:
 *   Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in .env
 *   Run: npm run seed:admin
 */
async function seedAdmin() {
  const logger = new Logger('SeedAdmin');
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const configService = app.get(ConfigService);
    const usersService = app.get(UsersService);

    const name = configService.get<string>('ADMIN_NAME') || 'TuitionGrid Admin';
    const email = configService.get<string>('ADMIN_EMAIL');
    const password = configService.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      throw new Error(
        'ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env before running seed:admin.',
      );
    }

    if (password.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
    }

    const existing = await usersService.findByEmailWithPassword(email);
    if (existing) {
      logger.log(`Admin account already exists for ${email}. Skipping.`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await usersService.create({
      name,
      email,
      passwordHash,
      role: Role.ADMIN,
    });

    logger.log(`Admin account created successfully for ${email}.`);
  } finally {
    await app.close();
  }
}

seedAdmin().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
