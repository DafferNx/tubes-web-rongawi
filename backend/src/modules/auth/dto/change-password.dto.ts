import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    example: 'passwordLama123',
    description: 'Password saat ini untuk verifikasi',
  })
  @IsString({ message: 'Password saat ini wajib diisi.' })
  @MinLength(6, { message: 'Password saat ini minimal 6 karakter.' })
  currentPassword: string;

  @ApiProperty({
    example: 'passwordBaru456',
    description: 'Password baru (6–100 karakter)',
  })
  @IsString({ message: 'Password baru wajib diisi.' })
  @MinLength(6, { message: 'Password baru minimal 6 karakter.' })
  @MaxLength(100, { message: 'Password baru maksimal 100 karakter.' })
  newPassword: string;
}
