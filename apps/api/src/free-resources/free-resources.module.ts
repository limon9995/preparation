// Wires up the free-resources feature (publicly listed free study materials).

import { Module } from '@nestjs/common';
import { FreeResourcesController } from './free-resources.controller';
import { FreeResourcesService } from './free-resources.service';

@Module({
  controllers: [FreeResourcesController],
  providers: [FreeResourcesService],
})
export class FreeResourcesModule {}
