import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
// on importe le DashboardController qui gère les requêtes HTTP entrantes pour le tableau de bord 
import { DashboardService } from './dashboard.service';
// on importe le DashboardService qui contient la logique métier pour le tableau de bord 
import { PrismaService } from 'src/prisma/prisma.service';
//  on importe le PrismaService pour interagir avec la base de données 

@Module({
  controllers: [DashboardController],
  providers: [DashboardService, PrismaService],
})
// on utilise le décorateur @Module pour définir les composants du module
// controllers: [DashboardController] indique que ce module utilise le DashboardController pour gérer les requêtes HTTP
// providers: [DashboardService, PrismaService] indique que ce module utilise le DashboardService pour la logique métier et le PrismaService pour interagir avec la base de données
export class DashboardModule {}
// on exporte la classe DashboardModule qui encapsule toute la fonctionnalité liée au tableau de bord

