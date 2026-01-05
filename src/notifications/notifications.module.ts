// src/notifications/notifications.module.ts

import { Module } from '@nestjs/common';
import { NotificationService } from './notifications.service'; // Assurez-vous d'importer le service
import { NotificationsController } from './notifications.controller'; // Assurez-vous d'importer le contrôleur
import { PrismaModule } from '../prisma/prisma.module'; //
import { NotificationGateway } from './notification.gateway';
import { JwtService } from '@nestjs/jwt';
import { JwtModule } from '@nestjs/jwt';



@Module({
  imports: [PrismaModule, JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1d' },
    }),
  ], // on importe PrismaModule pour accéder à la base de données et jwtmodule pour la gestion des tokens JWT
  controllers: [NotificationsController],
  providers: [NotificationService, NotificationGateway, JwtService],
  exports: [NotificationService, NotificationGateway], // 👈 ESSENTIEL : Exporter le service pour le TaskModule
})
export class NotificationsModule {}
// la notificationModule encapsule toute la logique liée aux notifications

