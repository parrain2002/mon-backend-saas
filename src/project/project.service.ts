import {ForbiddenException, Injectable} from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service';
import { NotFoundException, UnauthorizedException } from '@nestjs/common'; // Importe ces exceptions
import {CreateProjectDto} from './dto/create_project.dto';
import {UpdateProjectDto} from './dto/update-project.dto';

@Injectable()//Injectable est un décorateur de nestjs. il marque la classe ProjectService comme un fournisseur.ceux qui signifie qu'elle peut être injectés dans d'autres composants
export class ProjectService {
    constructor(private prisma: PrismaService) {}
    //ceci est un constructeur il prends le paramètre prisma de type prismaservice

    async create(createProjectDto: CreateProjectDto, user: any) {
        // ici on crée la création d'un nouveau projet en s'assurant que l'utilisateur a les autorisations nécessaires
        if (user.role !== 'ADMIN' && user.role !== 'MANAGER') {
            // on vérifie si le rôle de l'utilisateur est different de admin et de manager
            throw new ForbiddenException('Only ADMIN or MANAGER can create projects');
            // si la condition est vraie(c-a-d que le role de l'utilisateur n'est ni admin, ni manager) une exception forbiddenException est lévée
        
        }
        return this.prisma.project.create ({ 
            // Si la vérification des permissions est passée, le code continue et utilise le client Prisma pour créer un nouvel enregistrement dans la table project
            
            data: {
                ...createProjectDto,
                manager: { connect: { id: user.userId } }, // associer le projet au manager qui le conçu     
            }
        })
        
    }

    async findAll(user: any) {
        if (user.role === 'ADMIN') {// le code vérifie d'abord si le role de l'utilisateur est ADMIN.ADMIN peut voir tous les projects
            return this.prisma.project.findMany({//si c'est le cas la methode signifie que l'utilisateur peut récupérer tous les projets
                include: {
                    manager: {
                        select: { id: true, email: true, role: true },
                    }
                }
            })


        }

        if (user.role === 'MANAGER') {// si l'utilisateur n'est pas admin, le code vérifie si il est manager
            // manager ne voit que ses projects
            return this.prisma.project.findMany({
                // si c'est le cas cela garantit que le manager ne verra que les projets 
                where: { managerId: user.userId},
                include: {
                    manager: {
                        select: { id: true, email: true, role: true},
                    }
                }
            });

        }
        throw new ForbiddenException('Access denied: insufficient permissions');
        // si l'utilisateur n'est ni admin, ni manger une exception est levée 
    }

    async findOne(id: number, user:any) {
        const project = await this.prisma.project.findUnique({
            where: {id},
            include: { manager: true } // permet de récupérer les données complètes du manager associé à ce projet 
        })
        if (!project) {
            throw new ForbiddenException('Project not found')
            // si le projet n'est pas trouvé une exception ForbiddenException  est lancée avec un message d'erreur
            // le code est une methode findone qui a pour objectif de récupérer un projet spécifique en se basant sur son ID
        }
        if (user.role === 'ADMIN') return project; // si le role est ADMIN, l'accès est accordé sans vérification(un administrateur peut avoir n'importe quel projet)
        // manager a accès à uniquement à ses projets
        if (user.role === 'MANAGER' && project.managerId === user.userId) {
            // si le role est MANAGER, il vérifie si le manager return project, Id du project correspond bien à l'Id de l'utilisateur qui a fait la requête user.userId. Un manager ne peut voir que les projets qu'il a crées
            return project;
        }
        throw new ForbiddenException('Project not found');
        
    }

    async update(id: number, updateProjectDto: UpdateProjectDto, user: any) {
        const project = await this.prisma.project.findUnique({ where: { id } });
        if (!project) {
            throw new ForbiddenException('project not found');
            // si le projet n'est pas trouvé une exception ForbiddenException est lancée avec un message d'erreur 
        }
        // l'ADMIN peut mettre à jour n'importe quel projet
        if (user.role === 'ADMIN') {
            return this.prisma.project.update({
                where: { id },
                data: updateProjectDto,
            });
        }
        // MANAGER  ne peut modifier que ses propres projects 
        if (user.role === 'MANAGER' && project.managerId === user.userId) {
            return this.prisma.project.update({
                where: { id },
                data: updateProjectDto,
            });
        }
        throw new ForbiddenException('Access denied');
        // si l'utilisateur n'est ni admin, ni manager ou si le manager tente de modifier un projet qui n'est pas le sien, une exception est levée 
    }

    async remove(id: number, user: any) {
        const project = await this.prisma.project.findUnique({ where: { id } });
        if (!project) {
            throw new ForbiddenException('Project not found');
            // si le projet n'est pas trouvé une exception ForbiddenException est lancée avec un message d'erreur 

        }
        // ADMIN peut supprimer n'importe quel projet
        if (user.role === 'ADMIN') {
            return this.prisma.project.delete({ where: { id } });

        }
        throw new ForbiddenException('Access denied');
    }
}

