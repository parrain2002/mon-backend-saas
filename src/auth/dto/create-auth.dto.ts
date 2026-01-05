import { IsEmail, IsString, IsNotEmpty, MinLength, IsIn } from 'class-validator';

export class CreateAuthDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(["ADMIN", "MANAGER", "MEMBER"]) // 🔥 on valide comme string
  role: string;  // 🔥 important
}
