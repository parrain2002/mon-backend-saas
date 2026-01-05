import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  async createNotification(userId: number, message: string) {
    return this.prisma.notification.create({
      data: { userId, message },
    });
  }

  async getUserNotifications(userId: number) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserUnreadCount(userId: number) {
    return this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }

  // Sécurisé : vérifie que la notif existe ET qu'elle appartient à userId
  async markAsRead(notificationId: number, userId: number) {
    const notif = await this.prisma.notification.findUnique({ where: { id: notificationId }});
    if (!notif) throw new NotFoundException('Notification not found');
    if (notif.userId !== userId) throw new ForbiddenException('Not allowed');
    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  async deleteNotification(notificationId: number, userId: number) {
    const notif = await this.prisma.notification.findUnique({ where: { id: notificationId }});
    if (!notif) throw new NotFoundException('Notification not found');
    if (notif.userId !== userId) throw new ForbiddenException('Not allowed');
    return this.prisma.notification.delete({ where: { id: notificationId }});
  }
}

