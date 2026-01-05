import { Controller, Get, Post, Put, Delete, Param, Body, Req, UseGuards } from '@nestjs/common';
import { TaskService } from './task.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/role.guard';
import { Roles } from '../common/roles.decarator';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TaskController {
  constructor(private taskService: TaskService) {}

  @Post()
  @Roles('ADMIN', 'MANAGER')
  create(@Body() body: { title: string; projectId: number; assignedToId?: number }, @Req() req) {
    return this.taskService.create(req.user.userId, req.user.role, body);
  }

  @Get()
  @Roles('ADMIN', 'MANAGER', 'MEMBER')
  findAll(@Req() req) {
    return this.taskService.findAll(req.user.userId, req.user.role);
  }

  @Put(':id')
  @Roles('ADMIN', 'MANAGER', 'MEMBER')
  update(@Param('id') id: string, @Body() body, @Req() req) {
    return this.taskService.update(+id, req.user.userId, req.user.role, body);
  }

  @Delete(':id')
  @Roles('ADMIN', 'MANAGER')
  remove(@Param('id') id: string, @Req() req) {
    return this.taskService.remove(+id, req.user.userId, req.user.role);
  }
}
