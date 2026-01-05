import { Injectable } from '@nestjs/common';
// on importe le décorateur Injectable de NestJS pour marquer cette classe comme un fournisseur de services injectable
import { PrismaService } from 'src/prisma/prisma.service';
// on importe le PrismaService pour interagir avec la base de données 

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}
  // on injecte le PrismaService via le constructeur pour l'utiliser dans cette classe

    async getStats(user: any) {
    if (user.role === 'ADMIN') {
      const [totalProjects, totalTasks, completedTasks, totalUsers] = await Promise.all([
        this.prisma.project.count(),
        this.prisma.task.count(),
        this.prisma.task.count({ where: { completed: true } }),
        this.prisma.user.count(),
      ]);
      // si l'utilisateur est un administrateur, on récupère les statistiques globales 

       const completionRate =
        totalTasks === 0 ? 0 : ((completedTasks / totalTasks) * 100).toFixed(2);

      return {
        role: 'ADMIN',
        totalProjects,
        totalTasks,
        completedTasks,
        totalUsers,
        completionRate: `${completionRate}%`,
      };
      // on calcule le taux d'achèvement des tâches et on retourne les statistiques globaales
    }
     if (user.role === 'MANAGER') {
      const [totalProjects, totalTasks, completedTasks] = await Promise.all([
        this.prisma.project.count({ where: { managerId: user.userId } }),
        this.prisma.task.count({
          where: { project: { managerId: user.userId } },
        }),
        this.prisma.task.count({
          where: { project: { managerId: user.userId }, completed: true },
        }),
      ]);
      // si l'utilisateur est un manager, on récupère les statistiques liées à ses projets 

       const completionRate =
        totalTasks === 0 ? 0 : ((completedTasks / totalTasks) * 100).toFixed(2);

      return {
        role: 'MANAGER',
        totalProjects,
        totalTasks,
        completedTasks,
        completionRate: `${completionRate}%`,
      };
      // on calcule le taux d'achèvement des tâches et on retourne les statistiques liées aux projets du manager 
    }

    // --- MODIFICATION DANS src/dashboard/dashboard.service.ts ---

// Remplacez le bloc 'return { message: ... };' par ceci :

else if (user.role === 'MEMBER') {
    const [totalTasks, completedTasks] = await Promise.all([
        // Compte total des tâches assignées à ce membre
        this.prisma.task.count({ where: { assignedTo: { id: user.userId } } }), 
        // Compte des tâches complétées assignées à ce membre
        this.prisma.task.count({ 
            where: { assignedTo: { id: user.userId }, completed: true } 
        }), 
    ]);

    const completionRate =
        totalTasks === 0 ? 0 : ((completedTasks / totalTasks) * 100).toFixed(2);

    return {
        role: 'MEMBER',
        totalTasks,
        completedTasks,
        completionRate: `${completionRate}%`,
    };
}
// Si vous préférez retourner une erreur si le rôle n'est pas reconnu :
// else { 
//    throw new UnauthorizedException('Rôle utilisateur non reconnu.');
// }
  }
  // Ajout de la nouvelle méthodde getAnalytics
  async getAnalytics() {
    const [
            totalProjects, 
            totalTasks, 
            totalUsers, 
            recentProjects, 
            managerActivity, 
            projectCompletion
        ] = await Promise.all([
            // 1. Nombre total de projets, tâches et utilisateurs
            this.prisma.project.count(),
            this.prisma.task.count(),
            this.prisma.user.count(),
            // 2. Liste des 5 projets récents
            this.prisma.project.findMany({
                orderBy: { createdAt: 'desc' },
                take: 5,
                select: { id: true, name: true, createdAt: true } // Sélection des champs pertinents (ownerId removed)
            }),

            // 3. Managers les plus actifs (ce calcul nécessite l'agrégation)
            this.prisma.project.groupBy({
                by: ['managerId'],
                _count: { id: true },
                orderBy: { _count: { id: 'desc' } },
                take: 5,
            }),
            // 4. Taux de complétion par projet (agrégation complexe)
            this.prisma.project.findMany({
                select: {
                    id: true,
                    name: true,
                    _count: {
                        select: {
                            tasks: true
                        }
                    },
                    tasks: {
                        where: { completed: true },
                        select: { id: true }
                    }
                }
            })
        ]);

        // Post-traitement pour calculer le taux de complétion par projet
        const completionRates = projectCompletion.map(project => {
            const total = project._count.tasks;
            const completed = project.tasks.length;
            const rate = total === 0 ? '0.00%' : ((completed / total) * 100).toFixed(2) + '%';

            return {
                projectId: project.id,
                projectName: project.name,
                totalTasks: total,
                completedTasks: completed,
                completionRate: rate
            };
        });

        return {
            totalCounts: {
                projects: totalProjects,
                tasks: totalTasks,
                users: totalUsers,
            },
            recentProjects: recentProjects,
            topManagers: managerActivity.map(m => ({ managerId: m.managerId, projectsCount: m._count.id })),
            completionRatesByProject: completionRates
        };
    }
}