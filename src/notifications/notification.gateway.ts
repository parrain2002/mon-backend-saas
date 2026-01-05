import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationService } from './notifications.service';
import { JwtService } from '@nestjs/jwt';
import * as dotenv from 'dotenv';
dotenv.config();

@WebSocketGateway({ cors: { origin: '*' } })
export class NotificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  constructor(
    private notificationService: NotificationService,
    private jwtService: JwtService,
  ) {}

  private connectedUsers = new Map<number, string>(); // userId -> socketId

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.headers.authorization?.split(' ')[1];
      if (!token) { client.disconnect(); return; }
      const payload: any = this.jwtService.verify(token, { secret: process.env.JWT_SECRET });
      this.connectedUsers.set(payload.sub, client.id);
      console.log(`✅ User ${payload.email} connected to WebSocket`);
    } catch (e) {
      console.log('❌ Connection refused:', e.message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    for (const [userId, socketId] of this.connectedUsers.entries()) {
      if (socketId === client.id) {
        this.connectedUsers.delete(userId);
        console.log(`🔌 User ${userId} disconnected`);
        break;
      }
    }
  }

  async sendNotificationToUser(userId: number, message: string) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      const created = await this.notificationService.createNotification(userId, message);
      this.server.to(socketId).emit('newNotification', created);
      console.log(`📨 Notification envoyée à user ${userId}: ${message}`);
    } else {
      // Optionnel : stocker en BD déjà fait dans createNotification
      await this.notificationService.createNotification(userId, message);
      console.log(`🔔 User ${userId} offline — sauvegardé en DB`);
    }
  }

  // Notifier le client qu'une notif a été lue
  async emitNotificationRead(userId: number, notificationId: number) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('notificationRead', { id: notificationId });
    }
  }

  // Notifier le client qu'une notif a été supprimée
  async emitNotificationDeleted(userId: number, notificationId: number) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('notificationDeleted', { id: notificationId });
    }
  }

  @SubscribeMessage('getNotifications')
  async handleGetNotifications(@MessageBody() userId: number) {
    return this.notificationService.getUserNotifications(userId);
  }
}
