import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { Role } from '@prisma/client';



@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService, private prisma: PrismaService) {}

  async register(data: CreateAuthDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    // NORMALISATION DU ROLE
    const normalizedRole = data.role.toUpperCase();

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        role: normalizedRole as Role, 
        name: data.name,
      },
    });

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role.toUpperCase(),
    };

    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
      userId: user.id,
      role: user.role,
    };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role.toUpperCase(), 
    };

    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
      role: user.role,
    };
  }
}
