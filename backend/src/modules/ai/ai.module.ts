import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { AuthModule } from '../auth/auth.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { CookingTipsController } from './cooking-tips.controller';
import { CookingTipsService } from './cooking-tips.service';

@Module({
  imports: [CategoriesModule, AuthModule],
  controllers: [AiController, CookingTipsController],
  providers: [AiService, CookingTipsService],
  exports: [AiService],
})
export class AiModule {}
