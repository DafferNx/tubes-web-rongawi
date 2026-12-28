import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class DeleteAccountDto {
  @ApiProperty({
    example: 'passwordSaya123',
    description: 'Konfirmasi password sebelum menghapus akun secara permanen',
  })
  @IsString({ message: 'Password konfirmasi wajib diisi.' })
  @MinLength(6, { message: 'Password minimal 6 karakter.' })
  password: string;
}
