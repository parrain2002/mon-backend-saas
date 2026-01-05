import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService], // exporte le service pour qu'il soit disponible dans d'autres modules 
})
export class PrismaModule {}
