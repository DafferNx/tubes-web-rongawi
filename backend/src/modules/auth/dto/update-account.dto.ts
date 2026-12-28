import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateAccountDto {
  @ApiPropertyOptional({
    example: 'Ahmad Fadhil',
    description: 'Nama lengkap pengguna (3–100 karakter)',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Nama harus berupa teks.' })
  @MinLength(3, { message: 'Nama minimal 3 karakter.' })
  @MaxLength(100, { message: 'Nama maksimal 100 karakter.' })
  name?: string;

  @ApiPropertyOptional({
    example: 'fadhil@example.com',
    description: 'Alamat email baru pengguna',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email?: string;
}
