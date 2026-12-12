import { ConflictException, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcryptjs';
import { AUTH_MESSAGES, BCRYPT_SALT_ROUNDS } from '../shared/constants';
import type { JwtPayload } from '../shared/interfaces';
import { escapeHtml, sendMail } from '../shared/utils/nodemailer';
import { CreateAuthDto } from './dto/create-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { Auth } from './entities/auth.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(Auth) private readonly authModel: typeof Auth,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: CreateAuthDto) {
    const exists = await this.authModel.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException(AUTH_MESSAGES.EMAIL_TAKEN);

    const password = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
    const user = await this.authModel.create({ name: dto.name.trim(), email: dto.email, password });

    // Xat yuborilmasa ham ro'yxatdan o'tish muvaffaqiyatli tugaydi
    sendMail({
      to: user.email,
      subject: 'Xush kelibsiz!',
      html: `<h2>Salom, ${escapeHtml(user.name)}!</h2><p>Ro‘yxatdan muvaffaqiyatli o‘tdingiz.</p>`,
    }).catch((e: Error) => this.logger.warn(`Xat yuborilmadi: ${e.message}`));

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginAuthDto) {
    const user = await this.authModel.findOne({ where: { email: dto.email } });
    const valid = user ? await bcrypt.compare(dto.password, user.password) : false;
    if (!user || !valid) throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
    return this.buildAuthResponse(user);
  }

  async me(userId: number) {
    const user = await this.authModel.findByPk(userId);
    if (!user) throw new NotFoundException(AUTH_MESSAGES.USER_NOT_FOUND);
    return this.publicUser(user);
  }

  async updateMe(userId: number, dto: UpdateAuthDto) {
    const user = await this.authModel.findByPk(userId);
    if (!user) throw new NotFoundException(AUTH_MESSAGES.USER_NOT_FOUND);

    if (dto.name !== undefined) user.name = dto.name.trim();
    if (dto.password !== undefined) user.password = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
    await user.save();
    return this.publicUser(user);
  }

  private async buildAuthResponse(user: Auth) {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    return { accessToken: await this.jwtService.signAsync(payload), user: this.publicUser(user) };
  }

  private publicUser(user: Auth) {
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }
}
