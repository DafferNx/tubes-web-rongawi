import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class DailyMenuDto {
  @ApiPropertyOptional({
    example: 'sehat, praktis, dan hemat untuk keluarga',
    description: 'Preferensi selera atau tema menu harian hari ini (opsional).',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(200, { message: 'Preferensi menu maksimal 200 karakter.' })
  preference?: string;
}
