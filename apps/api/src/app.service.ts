// Root service backing AppController; currently just a placeholder greeting used
// to verify the API is reachable.

import { Injectable } from '@nestjs/common';

// Provides the simple response returned by the root endpoint.
@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
