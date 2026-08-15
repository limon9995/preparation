// REST endpoint powering the app's home/dashboard screen.
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import { HomeService } from './home.service';

// Exposes the single aggregated "home summary" the mobile app's dashboard renders from.
@UseGuards(JwtAuthGuard)
@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  // Returns the current user's home dashboard data (subject progress, performance, recommendations).
  @Get('summary')
  getSummary(@CurrentUser() user: RequestUser) {
    return this.homeService.getSummary(user.id);
  }
}
