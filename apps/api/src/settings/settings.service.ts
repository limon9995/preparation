// Data access for the singleton App Settings row (About Us stats + Contact Us info) — one
// editable config blob (fixed id "singleton") instead of a list-with-one-item model. Stat
// counters are nullable overrides that fall back to a live count when unset, so the admin
// never has to hand-maintain a number that's already derivable from real data.

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateAppSettingsDto } from './dto/update-app-settings.dto';

const SETTINGS_ID = 'singleton';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  // Gets the settings row, creating an empty one on first access so callers never have to
  // handle a 404 for what's conceptually always-present config.
  private async getOrCreate() {
    return this.prisma.appSettings.upsert({
      where: { id: SETTINGS_ID },
      create: { id: SETTINGS_ID },
      update: {},
    });
  }

  async getAboutStats() {
    const settings = await this.getOrCreate();
    const [mcqCount, studentCount, courseCount, cqCount] = await Promise.all([
      settings.mcqCountOverride ?? this.prisma.question.count(),
      settings.studentCountOverride ?? this.prisma.user.count({ where: { role: 'STUDENT' } }),
      settings.courseCountOverride ?? this.prisma.course.count({ where: { isActive: true } }),
      settings.cqCountOverride ?? this.prisma.cqQuestion.count(),
    ]);

    return {
      description: settings.aboutDescription,
      mcqCount,
      studentCount,
      cqCount,
      courseCount,
    };
  }

  async getContactInfo() {
    const settings = await this.getOrCreate();
    return {
      address: settings.contactAddress,
      phone: settings.contactPhone,
      email: settings.contactEmail,
      note: settings.contactNote,
    };
  }

  // Every raw field, for the admin panel's settings form (unlike the public endpoints
  // above, which return computed/derived shapes).
  async getRaw() {
    return this.getOrCreate();
  }

  async update(dto: UpdateAppSettingsDto) {
    await this.getOrCreate();
    return this.prisma.appSettings.update({
      where: { id: SETTINGS_ID },
      data: {
        ...(dto.aboutDescription !== undefined ? { aboutDescription: dto.aboutDescription } : {}),
        ...(dto.mcqCountOverride !== undefined ? { mcqCountOverride: dto.mcqCountOverride } : {}),
        ...(dto.studentCountOverride !== undefined ? { studentCountOverride: dto.studentCountOverride } : {}),
        ...(dto.cqCountOverride !== undefined ? { cqCountOverride: dto.cqCountOverride } : {}),
        ...(dto.courseCountOverride !== undefined ? { courseCountOverride: dto.courseCountOverride } : {}),
        ...(dto.contactAddress !== undefined ? { contactAddress: dto.contactAddress } : {}),
        ...(dto.contactPhone !== undefined ? { contactPhone: dto.contactPhone } : {}),
        ...(dto.contactEmail !== undefined ? { contactEmail: dto.contactEmail } : {}),
        ...(dto.contactNote !== undefined ? { contactNote: dto.contactNote } : {}),
      },
    });
  }
}
