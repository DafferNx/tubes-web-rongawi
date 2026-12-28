import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DeleteAccountDto } from './dto/delete-account.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthenticatedUser } from './jwt.strategy';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Daftarkan akun baru dan terbitkan token JWT' })
  @ApiResponse({ status: 201, description: 'Akun berhasil dibuat.' })
  @ApiResponse({ status: 400, description: 'Data registrasi tidak valid.' })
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

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ambil detail akun pengguna yang sedang login' })
  @ApiResponse({ status: 200, description: 'Detail akun berhasil diambil.' })
  @ApiResponse({ status: 401, description: 'Token JWT tidak valid atau kosong.' })
  @ApiResponse({ status: 404, description: 'Akun tidak ditemukan.' })
  getMe(@Req() req: AuthenticatedRequest) {
    return this.authService.getMe(req.user.id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Perbarui nama dan/atau email akun yang sedang login' })
  @ApiResponse({ status: 200, description: 'Informasi akun berhasil diperbarui.' })
  @ApiResponse({ status: 400, description: 'Input tidak valid atau kosong.' })
  @ApiResponse({ status: 401, description: 'Token JWT tidak valid.' })
  @ApiResponse({ status: 409, description: 'Email sudah dipakai akun lain.' })
  updateMe(@Req() req: AuthenticatedRequest, @Body() dto: UpdateAccountDto) {
    return this.authService.updateMe(req.user.id, dto);
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ganti password akun yang sedang login' })
  @ApiResponse({ status: 200, description: 'Password berhasil diperbarui.' })
  @ApiResponse({ status: 400, description: 'Password baru tidak valid atau sama dengan password lama.' })
  @ApiResponse({ status: 401, description: 'Password saat ini salah atau token tidak valid.' })
  changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(req.user.id, dto);
  }

  @Delete('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Hapus akun pengguna secara permanen dengan konfirmasi password' })
  @ApiResponse({ status: 200, description: 'Akun berhasil dihapus.' })
  @ApiResponse({ status: 401, description: 'Password konfirmasi salah atau token tidak valid.' })
  @ApiResponse({ status: 404, description: 'Akun tidak ditemukan.' })
  deleteMe(@Req() req: AuthenticatedRequest, @Body() dto: DeleteAccountDto) {
    return this.authService.deleteMe(req.user.id, dto);
  }
}
