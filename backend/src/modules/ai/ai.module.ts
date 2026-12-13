import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  imports: [CategoriesModule],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
