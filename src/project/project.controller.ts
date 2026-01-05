import {Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Req} from '@nestjs/common';
import {ProjectService} from './project.service';
import {JwtAuthGuard} from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/role.guard'; // Importe le RolesGuard
import { Roles } from '../common/roles.decarator'; // Importe le décorateur Roles
import { Role } from '@prisma/client'; // Importe le type 'Role' de prisma
import { AuthGuard } from '@nestjs/passport';
import { CreateProjectDto } from './dto/create_project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
@Controller('projects') // Correction: Utilise 'projects' en minuscules et au pluriel selon les conventions REST et NestJS
@UseGuards(JwtAuthGuard, RolesGuard) // Ajoute le RolesGuard ici pour l'appliquer à toutes les routes du contrôleur
// JwtAuthGuard s'exécute en premier pour vérifier l'authentification
// RolesGuard s'exécute ensuite pour vérifier les rôles si le JwtAuthGuard a réussi
export class ProjectController {
    constructor(private readonly projectService: ProjectService) {}

    @Post()// c'est un décorateur de nestjs  qui définit que c'est une méthode qui gère les requêtes POST
    @Roles('ADMIN', 'MANAGER') // c'est un décorateur qui spécifie que seuls les utilisateurs ADMIN et MANAGER peuvent accéder à cette route 
    create(@Body() createProjectDto: CreateProjectDto, @Req() req) {
        return this.projectService.create(createProjectDto, req.user);
    }
      @Get()
  @Roles('ADMIN', 'MANAGER')
  findAll(@Req() req) {
    return this.projectService.findAll(req.user);
  }

  @Get(':id')
  @Roles('ADMIN', 'MANAGER')
  findOne(@Param('id') id: string, @Req() req) {
    return this.projectService.findOne(+id, req.user);
  }

  @Put(':id')
  @Roles('ADMIN', 'MANAGER')
  update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto, @Req() req) {
    return this.projectService.update(+id, updateProjectDto, req.user);
  }

  @Delete(':id')
  @Roles('ADMIN', 'MANAGER')
  remove(@Param('id') id: string, @Req() req) {
    return this.projectService.remove(+id, req.user);
  }


}

