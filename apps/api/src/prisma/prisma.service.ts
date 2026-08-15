// Injectable wrapper around Prisma's generated client, hooked into Nest's module
// lifecycle so the database connection opens/closes with the application.

import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

// Extends PrismaClient directly, so this service exposes all the standard
// Prisma model delegates (e.g. this.user, this.subject) to consumers.
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  // Establishes the database connection when the Nest module starts.
  async onModuleInit() {
    await this.$connect();
  }

  // Closes the database connection cleanly on application shutdown.
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
