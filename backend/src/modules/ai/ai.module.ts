import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { AuthModule } from '../auth/auth.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { CookingTipsController } from './cooking-tips.controller';
import { CookingTipsService } from './cooking-tips.service';
import { MealPreferenceController } from './meal-preference.controller';
import { MealPreferenceService } from './meal-preference.service';

@Module({
  imports: [CategoriesModule, AuthModule],
  controllers: [AiController, CookingTipsController, MealPreferenceController],
  providers: [AiService, CookingTipsService, MealPreferenceService],
  exports: [AiService],
})
export class AiModule {}
