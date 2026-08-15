// Wires up the mentor-brands feature ("Join with us" section).

import { Module } from '@nestjs/common';
import { MentorBrandsController } from './mentor-brands.controller';
import { MentorBrandsService } from './mentor-brands.service';

@Module({
  controllers: [MentorBrandsController],
  providers: [MentorBrandsService],
})
export class MentorBrandsModule {}
