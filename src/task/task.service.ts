import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService} from 'src/notifications/notifications.service'
import { NotificationGateway } from '../notifications/notification.gateway';

@Injectable()
@Injectable()
// Injectable c'est le décorateur de Nestjs qui marque cette classe comme un Fournisseur (Provider)
export class TaskService {
  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private notificationGateway: NotificationGateway,
  ) {}
  // c'est le coeur de l'injection de dépendances, on demande à nestjs de nous fournir une instance de PrismaService( le service qui gère l'accès à la base de données)
  // le mot clé private crée et initialise automatiquement une propriété nommée prisma dans la classe, vous permettant d'accéder à la base de données via this.prisma

  // --- MODIFICATION DANS async create(...) ---

async create(userId: number, role: string, data: { title: string; projectId: number; assignedToId?: number }) {
    if (role === 'MEMBER') throw new UnauthorizedException('Members cannot create tasks');
    
    const project = await this.prisma.project.findUnique({
      where: { id: data.projectId },
    });
    
    if (!project) throw new NotFoundException('Project not found');
    if (role === 'MANAGER' && project.managerId !== userId)
      throw new UnauthorizedException('You are not the manager of this project');

    const newTask = await this.prisma.task.create({
      data: {
        title: data.title,
        project: { connect: {id: data.projectId }},
        assignedTo: data.assignedToId? { connect: { id: data.assignedToId } } : undefined
      }
    });

    // 👈 LOGIQUE AJOUTÉE POUR LA NOTIFICATION ET LE TEMPS RÉEL
    if (data.assignedToId) { 
        const assignedToId = data.assignedToId;
        const notificationMessage = `Nouvelle tâche assignée: ${data.title}`;
        
        // 1. Sauvegarde dans la base de données
        await this.notificationService.createNotification(
            assignedToId,
            notificationMessage
        );
        
        // 2. Envoi en temps réel via WebSocket
        await this.notificationGateway.sendNotificationToUser(
            assignedToId,
            notificationMessage
        );
    }
    
    return newTask;
}

  async findAll(userId: number, role: string) {
    if (role === 'ADMIN') return this.prisma.task.findMany();

    if (role === 'MANAGER') {
      return this.prisma.task.findMany({
        where: { project: { managerId: userId } },
      });
    }

    // MEMBER
    return this.prisma.task.findMany({ where: { assignedTo: { id: userId } } });
  }

  // --- MODIFICATION DANS async update(...) ---

async update(id: number, userId: number, role: string, data: any) {
  const task = await this.prisma.task.findUnique({
    where: { id },
    include: { project: true, assignedTo: true },
  });

  if (!task) throw new NotFoundException('Task not found');
  
  // ... (Vérifications d'autorisation) ...
  
  const updatedTask = await this.prisma.task.update({
    where: { id },
    data,
  });

  // LOGIQUE POUR LA NOTIFICATION DE COMPLÉTION DE TÂCHE
  // Vérifie si la tâche vient d'être complétée (était false/undefined, est maintenant true)
  if (data.completed === true && task.completed !== true) {
    const managerId = task.project.managerId;
    const notificationMessage = `La tâche "${task.title}" a été marquée comme complétée.`;
    
    // 1. Sauvegarde dans la base de données
    await this.notificationService.createNotification(
      managerId,
      notificationMessage
    );
    
    // 2. Envoi en temps réel via WebSocket
    await this.notificationGateway.sendNotificationToUser(
      managerId,
      notificationMessage
    );
  }

  return updatedTask;
}

  async remove(id: number, userId: number, role: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!task) throw new NotFoundException('Task not found');
    if (role === 'MEMBER') throw new UnauthorizedException('Members cannot delete tasks');
    if (role === 'MANAGER' && task.project.managerId !== userId)
      throw new UnauthorizedException('You cannot delete tasks from other projects');

    return this.prisma.task.delete({ where: { id } });
  }
}
