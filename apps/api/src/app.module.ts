// Root application module: aggregates every feature module, and registers
// global configuration loading plus app-wide rate limiting.

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { MeModule } from './me/me.module';
import { SubjectsModule } from './subjects/subjects.module';
import { CategoriesModule } from './categories/categories.module';
import { BannersModule } from './banners/banners.module';
import { FreeResourcesModule } from './free-resources/free-resources.module';
import { HomeModule } from './home/home.module';
import { LearningModule } from './learning/learning.module';
import { ExamsModule } from './exams/exams.module';
import { LiveModule } from './live/live.module';
import { PerformanceModule } from './performance/performance.module';
import { UploadsModule } from './uploads/uploads.module';
import { RoutinesModule } from './routines/routines.module';
import { NoticesModule } from './notices/notices.module';
import { CoursesModule } from './courses/courses.module';
import { TeamModule } from './team/team.module';
import { MentorBrandsModule } from './mentor-brands/mentor-brands.module';
import { SettingsModule } from './settings/settings.module';
import { InstitutionsModule } from './institutions/institutions.module';
import { BookmarksModule } from './bookmarks/bookmarks.module';

// Top-level module wiring together all feature modules for the PrepStation API.
@Module({
  imports: [
    // Loads environment variables into a global ConfigService available to every module.
    ConfigModule.forRoot({ isGlobal: true }),
    // Default rate limit: 100 requests per 60s window per client, applied globally below.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    MeModule,
    SubjectsModule,
    CategoriesModule,
    BannersModule,
    FreeResourcesModule,
    HomeModule,
    LearningModule,
    ExamsModule,
    LiveModule,
    PerformanceModule,
    UploadsModule,
    RoutinesModule,
    NoticesModule,
    CoursesModule,
    TeamModule,
    MentorBrandsModule,
    SettingsModule,
    InstitutionsModule,
    BookmarksModule,
  ],
  controllers: [AppController],
  // Registers ThrottlerGuard as a global guard so rate limiting applies to every route.
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
