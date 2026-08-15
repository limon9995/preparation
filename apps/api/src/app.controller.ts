// Root controller exposing a trivial health/liveness-style endpoint at the API base path.

import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

// Handles requests to the bare API root (e.g. GET /api).
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
