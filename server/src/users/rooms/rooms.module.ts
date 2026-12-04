import { Module } from '@nestjs/common';
import { UsersRoomsController } from './rooms.controller.js';
import { UsersRoomsService } from './rooms.service.js';

@Module({
  controllers: [UsersRoomsController],
  providers: [UsersRoomsService],
  exports: [UsersRoomsService],
})
export class UsersRoomsModule {}
