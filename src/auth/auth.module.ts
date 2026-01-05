import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule} from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PassportModule} from '@nestjs/passport';

@Module({
  imports: [
    PrismaModule, // importe prismamodule pour utiliser prismaservice dans authservice 
    PassportModule,
    JwtModule.register({
      secret: 'MY_SECRET_KEY',
      signOptions: { expiresIn: '1h'}
    })
  ],
  controllers: [AuthController], // declare le controller qui gère les routes d'authentification
  providers: [AuthService, JwtStrategy], // declare le service qui gère la logique d'authentification 
  exports: [AuthService] // exporte Authservice pour qu'il puisse être utilisé dans d'autres modules comme UserModule
})
export class AuthModule {}

