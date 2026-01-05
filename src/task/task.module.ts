import { Module, Controller, Get } from '@nestjs/common';
// on immporte la fonction Module de nestjs qui est utilisée pour décorer et définir le rôle de la classe ci-dessous
import { TaskService } from './task.service';
import { PrismaService } from '../prisma/prisma.service';
import { TaskController } from './task.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  controllers: [TaskController],
  providers: [TaskService, PrismaService],
  imports: [NotificationsModule], // 👈 N'oubliez pas d'importer le NotificationsModule ici
})
export class TaskModule {}
//Le fonctionnement en chaine (Le flux de Données) de ce module définit le flux standard d'une API
//1. Une requête HTTP arrive sur une route (ex: POST/tasks)
// le taskController la réçoit
// le taskController appelle une méthode du taskService
// le taskService utilise le PrismaService pour éxécuter la requête(écrire, lire, modifier) dans la base de données
// le résultat remonte jusqu'au controller qui le renvoie en HTTP au client


