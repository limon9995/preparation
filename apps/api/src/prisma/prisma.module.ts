// Makes PrismaService available app-wide without needing to import PrismaModule
// into every feature module that needs database access.

import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// Marked @Global() so PrismaService can be injected anywhere once this module
// is imported once (in AppModule).
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
