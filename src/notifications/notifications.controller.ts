import {
  Controller,
  Get,
  Param,
  Patch,
  Delete,
  Req,
  UseGuards,
  Post,
  Body,
  ParseIntPipe,
  HttpCode,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { NotificationService } from './notifications.service';
import { NotificationGateway } from './notification.gateway';

@Controller('notifications')
@UseGuards(AuthGuard('jwt'))
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationService,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  // Récupère les notifications du user courant
  @Get()
  async getUserNotifications(@Req() req: any) {
    // Le JWT contient l'id dans sub
    const userId = req.user?.sub;
    return this.notificationsService.getUserNotifications(userId);
  }

  // Marque comme lue (et notifie en temps réel)
  @Patch(':id/read')
  async markAsRead(
    @Req() req: any,
    @Param('id', ParseIntPipe) notificationId: number,
  ) {
    const userId = req.user?.sub;
    const updated = await this.notificationsService.markAsRead(notificationId, userId);

    // Notifier le client en temps réel
    await this.notificationGateway.emitNotificationRead(userId, updated.id);

    // On renvoie l'objet mis à jour (ou un message)
    return { message: 'Notification marked as read', id: updated.id };
  }

  // Supprime une notification (sécurisé)
  @Delete(':id')
  @HttpCode(204)
  async deleteNotification(
    @Req() req: any,
    @Param('id', ParseIntPipe) notificationId: number,
  ) {
    const userId = req.user?.sub;
    await this.notificationsService.deleteNotification(notificationId, userId);

    // Notifier le client en temps réel (optionnel)
    await this.notificationGateway.emitNotificationDeleted(userId, notificationId);

    return;
  }

  // Route de test qui crée + envoie une notif en temps réel
  @Post('test')
  async testNotification(@Body() body: { userId: number; message: string }) {
    const created = await this.notificationsService.createNotification(body.userId, body.message);
    await this.notificationGateway.sendNotificationToUser(body.userId, body.message);
    return { success: true, id: created.id };
  }

  // Compter non-lues (utile pour badge)
  @Get('unread/count')
  async unreadCount(@Req() req: any) {
    const userId = req.user?.sub;
    const count = await this.notificationsService.getUserUnreadCount(userId);
    return { count };
  }
}
