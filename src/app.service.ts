import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'TutionGrid-Backend',
      timestamp: new Date().toISOString(),
    };
  }
}
