import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { User } from './interface/user.interface';
import { ChatMessage } from './interface/chat-message.interface';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
  },
  port: Number(process.env.WS_PORT) || 3001,
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private users: Map<string, User> = new Map();

  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const user = this.users.get(client.id);

    if (user) {
      this.users.delete(client.id);
      this.server.emit('user-left', {
        username: user.username,
        timestamp: new Date(),
      });
      this.server.emit('users-list', Array.from(this.users.values()));
    }
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('user-join')
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() username: string,
  ) {
    const newUser: User = { id: client.id, username };
    this.users.set(client.id, newUser);

    this.server.emit('user-joined', {
      username,
      timestamp: new Date(),
    });

    // 發送當前在線用戶列表
    this.server.emit('users-list', Array.from(this.users.values()));
    return { success: true };
  }

  @SubscribeMessage('message')
  handleNewMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { message: string },
  ) {
    const user = this.users.get(client.id);

    if (!user) return { success: false, error: 'User not found' };
    const chatMessage: ChatMessage = {
      username: user.username,
      message: data.message,
      timestamp: new Date(),
    };
    this.server.emit('new-message', chatMessage);
    return { success: true };
  }

  @SubscribeMessage('user-typing')
  handleTyping(@ConnectedSocket() client: Socket) {
    const user = this.users.get(client.id);

    // 通知其他人（不包括自己）
    if (user) {
      client.broadcast.emit('user-typing-status', user.username);
    }
  }
}
