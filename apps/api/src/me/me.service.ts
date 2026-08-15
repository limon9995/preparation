// Business logic backing the "current user" endpoints: fetching the user's own
// account/profile and creating or updating their student profile.

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class MeService {
  constructor(private readonly prisma: PrismaService) {}

  // Loads the user with their student profile joined in, and strips the
  // password hash before returning so it never leaks into an API response.
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { passwordHash: _passwordHash, ...safeUser } = user;
    return safeUser;
  }

  // Creates the student profile if one doesn't exist yet, otherwise updates it.
  // One profile per user, keyed by userId.
  async upsertProfile(userId: string, dto: UpdateProfileDto) {
    const profile = await this.prisma.studentProfile.upsert({
      where: { userId },
      create: { userId, ...dto },
      update: { ...dto },
    });
    return profile;
  }
}
