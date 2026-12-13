import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { CreateRecipeDto } from '../../recipes/dto/create-recipe.dto';

class ProfileRecipeFieldsDto extends OmitType(CreateRecipeDto, ['authorId'] as const) {
  @ApiPropertyOptional({ type: [String], example: ['Wajan', 'Pisau'] })
  @Transform(({ value }) => Array.isArray(value)
    ? value.map((item) => typeof item === 'string' ? item.trim() : '').filter(Boolean)
    : value)
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tools?: string[];
}

export class UpdateProfileRecipeDto extends PartialType(ProfileRecipeFieldsDto) {}
