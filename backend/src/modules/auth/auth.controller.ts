import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Daftarkan akun baru dan terbitkan token JWT' })
  @ApiResponse({ status: 201, description: 'Akun berhasil dibuat.' })
  @ApiResponse({ status: 409, description: 'Email sudah terdaftar.' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Masuk dan terbitkan token JWT' })
  @ApiResponse({ status: 200, description: 'Token JWT dan profil pengguna.' })
  @ApiResponse({ status: 401, description: 'Email atau password salah.' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
