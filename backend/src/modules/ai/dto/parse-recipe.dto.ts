import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ParseRecipeDto {
  @ApiProperty({
    example:
      'nasgor kampung, nasi 2 piring, telur 2, bawang putih 3, kecap. tumis bawang, masukin telur orak arik, masukin nasi kasih kecap aduk rata',
    description:
      'Catatan resep mentah yang ingin dirapikan, atau nama masakan singkat.',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Catatan resep tidak boleh kosong.' })
  @MinLength(5, { message: 'Masukkan minimal 5 karakter untuk diproses AI.' })
  @MaxLength(3000, { message: 'Catatan resep maksimal 3000 karakter.' })
  rawText: string;
}
