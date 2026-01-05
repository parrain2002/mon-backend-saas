import { Controller, Get, UseGuards, Req } from '@nestjs/common';
// on importe les décorateurs nécessaires de NestJS pour créer un controleur, definir une route GET, urtiliser des gardes et accéder à la requêtes
import { DashboardService } from './dashboard.service';
// on importe le service DashboardService pour gérer la logique métier liée au tableau de bord
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
// on immporte le garde d'authentification JWT pour protéger les routes
import { RolesGuard } from 'src/common/role.guard';
// on importe le garde de rôles pour gérer l'autorisation basée sur les rôles
import { Roles } from 'src/common/roles.decarator'
// on importe le décorateur Roles pour définir les rôles autorisés à accéder à une route 

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}
  // on injecte le dashboardService via le contructeur pour l'utiliser dans cette classe

    @Roles('ADMIN', 'MANAGER', 'MEMBER')
    @Get()
    async getDashboardStats(@Req() req) {
      return this.dashboardService.getStats(req.user);
    }
    @Roles('ADMIN')
    @Get('analytics')
    async getAnalyticsData() {
      return this.dashboardService.getAnalytics();
    }
} // on définit une route GET /dashboard/stats protégée par les gardes d'authentification et de rôles, accessible uniquement aux ADMIN et MANAGER, qui appelle la méthode getStats du service DashboardService en passant l'utilisateur extrait de la requête
