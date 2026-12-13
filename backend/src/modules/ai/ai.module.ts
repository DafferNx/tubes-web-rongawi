import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { CookingTipsController } from './cooking-tips.controller';
import { CookingTipsService } from './cooking-tips.service';

@Module({
  imports: [CategoriesModule],  
  controllers: [AiController, CookingTipsController],
  providers: [AiService, CookingTipsService],
  exports: [AiService],
})
export class AiModule {}
