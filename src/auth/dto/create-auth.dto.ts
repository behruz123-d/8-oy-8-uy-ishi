import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, MaxLength, MinLength } from 'class-validator';

export class CreateAuthDto {
  @IsString()
  @Length(2, 80)
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(72) // bcrypt 72 baytdan keyingisini hisobga olmaydi
  password: string;
}
