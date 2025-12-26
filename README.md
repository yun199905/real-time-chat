# 即時聊天應用程式

這是一個基於 NestJS 和 WebSocket 技術構建的即時聊天應用程式，提供實時消息傳遞功能。

## 功能特色

- **即時通信**：使用 WebSocket 技術實現即時訊息傳遞
- **用戶管理**：用戶加入/離開通知，在線用戶列表
- **訊息廣播**：訊息會即時廣播給所有連線用戶
- **輸入狀態**：顯示用戶正在輸入的狀態
- **跨域支援**：支援 CORS 以便前端整合

## 技術棧

- **框架**：[NestJS](https://nestjs.com/) - 漸進式 Node.js 框架
- **即時通信**：Socket.IO
- **程式語言**：TypeScript
- **套件管理**：pnpm

## 專案結構

```
src/
├── app.controller.ts                  # 主要應用控制器
├── app.module.ts                      # 根模組
├── app.service.ts                     # 主要應用服務
├── main.ts                            # 應用程式入口點
└── chat/
    ├── chat.gateway.ts                # WebSocket 閘道器，處理聊天功能
    ├── chat.module.ts                 # 聊天模組設定
    └── interface/
        ├── chat-message.interface.ts  # 聊天訊息類型定義
        └── user.interface.ts          # 用戶類型定義
```

## 開始使用

### 系統需求

- Node.js（>= 20.x）
- pnpm 套件管理器

### 安裝步驟

1. **複製專案**
   ```bash
   git clone <repository-url>
   cd real-time-chat
   ```

2. **安裝相依套件**
   ```bash
   pnpm install
   ```

3. **設定環境變數**

   建立 `.env` 檔案：
   ```env
   PORT=3100
   WS_PORT=3001
   FRONTEND_URL=http://localhost:4200
   ```
  - `PORT`：HTTP 伺服器埠號（預設：3100）
  - `WS_PORT`：WebSocket 伺服器埠號（預設：3001）
  - `FRONTEND_URL`：前端應用程式 URL，用於 CORS 設定

### 開發環境

```bash
# 啟動開發伺服器
pnpm run start

# 啟動監視模式（開發模式）
pnpm run start:dev

# 啟動偵錯模式
pnpm run start:debug
```

應用程式將在以下位址運行：
- **HTTP 伺服器**：`http://localhost:3100`
- **WebSocket 伺服器**：`ws://localhost:3001`

### 生產環境

```bash
# 建置應用程式
pnpm run build

# 啟動生產伺服器
pnpm run start:prod
```

## WebSocket 事件

### 客戶端到伺服器

| 事件 | 載荷 | 描述 |
|------|------|------|
| `user-join` | `username: string` | 用戶加入聊天室 |
| `message` | `{ message: string }` | 發送訊息 |
| `user-typing` | 無 | 通知正在輸入 |

### 伺服器到客戶端

| 事件 | 載荷 | 描述 |
|------|------|------|
| `user-joined` | `{ username: string, timestamp: Date }` | 通知用戶加入 |
| `user-left` | `{ username: string, timestamp: Date }` | 通知用戶離開 |
| `new-message` | `{ username: string, message: string, timestamp: Date }` | 廣播新訊息 |
| `users-list` | `User[]` | 當前在線用戶列表 |
| `user-typing-status` | `username: string` | 某用戶正在輸入 |

## 使用指南

### 客戶端整合範例

```javascript
import { io } from 'socket.io-client';

// 連接到 WebSocket 伺服器
const socket = io('http://localhost:3001');

// 加入聊天室
socket.emit('user-join', '用戶名');

// 發送訊息
socket.emit('message', { 
  message: '你好！'
});

// 通知正在輸入
socket.emit('user-typing');

// 監聽新訊息
socket.on('new-message', (data) => {
  console.log('收到新訊息：', data);
  // data: { username: string, message: string, timestamp: Date }
});

// 監聽用戶加入
socket.on('user-joined', (data) => {
  console.log('用戶加入：', data.username);
  // data: { username: string, timestamp: Date }
});

// 監聽用戶離開
socket.on('user-left', (data) => {
  console.log('用戶離開：', data.username);
  // data: { username: string, timestamp: Date }
});

// 監聽在線用戶列表
socket.on('users-list', (users) => {
  console.log('在線用戶：', users);
  // users: User[] (Array of { id: string, username: string })
});

// 監聽用戶輸入狀態
socket.on('user-typing-status', (username) => {
  console.log(`${username} 正在輸入...`);
});
```

## 開發指南

### 添加新功能

1. 在適當的模組中建立新的服務或控制器
2. 更新相應的模組檔案
3. 新增類型定義到 `interface/` 資料夾
4. 撰寫單元測試

### 自訂 WebSocket 事件

在 [`chat.gateway.ts`](src/chat/chat.gateway.ts) 中新增新的事件處理器：

```typescript
@SubscribeMessage('customEvent')
handleCustomEvent(
  @MessageBody() data: any,
  @ConnectedSocket() client: Socket,
): void {
  // 處理自訂事件
  // 可以使用 client 存取當前連線的客戶端
  // 使用 this.server.emit() 廣播給所有客戶端
}
```

## 授權

本專案採用 [MIT 授權](LICENSE)。

---

**作者**：Cindy He  
**專案網站**：[Project URL]  
**聯繫方式**：yun199905@gmail.com
