import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
// on importe ConfigModule pour permettre à NestJS de charger les variables du fichier .env

import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ProjectModule } from './project/project.module';
import { TaskModule } from './task/task.module';
import { TeamModule } from './team/team.module';
import { DashboardModule } from './dashboard/dashbard.module';
import { NotificationGateway } from './notifications/notification.gateway';
import { NotificationsModule } from './notifications/notifications.module';

// on importe ces modules et services dans app.module.ts pour structurer l'application et rendre les fonctionnalités disponibles
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // 👈 OBLIGATOIRE POUR CHARGER .env
    AuthModule,
    UserModule,
    ProjectModule,
    TaskModule,
    TeamModule,
    DashboardModule,
    NotificationsModule
  ],
})
export class AppModule {}
// on exporte appModule pour qu'il puisse être utilisé comme point d'entrée principal de l'application
