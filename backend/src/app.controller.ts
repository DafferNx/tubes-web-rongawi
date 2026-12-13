import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Cek status server backend Ruang Resep' })
  getHealth() {
    return {
      status: 'ok',
      message: 'Ruang Resep API is running',
    };
  }
}
