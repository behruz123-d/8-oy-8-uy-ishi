import { Transform } from 'class-transformer';
import { IsEmail, IsString } from 'class-validator';

export class LoginAuthDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}
