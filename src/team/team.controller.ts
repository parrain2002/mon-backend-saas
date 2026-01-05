import {Controller, Post, Get, Delete, Body, Param, UseGuards, Request} from '@nestjs/common';
import {TeamService} from './team.service';
import {JwtAuthGuard} from '../auth/jwt-auth.guard';
import {RolesGuard} from '../common/role.guard';
import {Roles} from '../common/roles.decarator';
import {AddMemberDto} from './dto/add-member.dto';

@Controller('team')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeamController {
    constructor(private readonly teamService: TeamService) {}

     @Post('add-member')
     @Roles('MANAGER', 'ADMIN')
     addMember(@Body() dto: AddMemberDto, @Request() req) {
        return this.teamService.addMember(req.user.userId, dto);
        // on appelle la méthode addmember du teamservice en passant l'id du manager
        //@post(add-member) est un decorateur qui indique que cette méthode gère les requêtes HTTP POST à add-member
        // @Roles('MANAGER', 'ADMIN'): il garantit que seuls les utilisateurs avec les rôles MANAGER ou ADMIN peuevnt accéder à cette route 
     }

     @Get('members')
     @Roles('MANAGER', 'ADMIN')
     getMembers(@Request() req) {
        return this.teamService. getMembers(req.user.userId)
        // ce code sert à récupérer tous les membres de l'équipe associés et on s'assure que seul le manager ou l'admin peuvent le faire 

     }
     @Get('ping')
     ping() {
       return 'Pong!';
     }

     @Delete('remove-member/:id')
     @Roles('MANAGER', 'ADMIN')
     removeMember(@Param('id')memberId: string, @Request() req) {
        return this.teamService.removeMember(req.user.userId, +memberId)
        // ce code permet au manager ou à l'admin de supprimer un membre de son équipe en utilisant l'id du membre 
     } 
}