import {Injectable, ForbiddenException} from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service';
import {AddMemberDto} from './dto/add-member.dto';

@Injectable()
export class TeamService {
    constructor(private prisma: PrismaService) {}

    // Manager peut ajouter un membre à son équipe
    async addMember(managerId: number, dto: AddMemberDto) {
        const member = await this.prisma.user.findUnique({
            where: { id: dto.memberId},
        });
        if (!member || member.role !== 'MEMBER') {
            throw new ForbiddenException('Invalid member');
        }
        return this.prisma.user.update ({
            where: {id: dto.memberId},
            data: { managerId},
        })
        // member.role !== 'MEMBER': Si un utilisateur est trouvé, le code s'assure que son rôle est 'MEMBER'.
        // si l'une de ces conditions n'est pas remplie, une ForbiddenException est levée, ce qui arrête l'éxecution et renvoie une erreur 


    }
    //voir tous les membres de l'equipe d'un manager 
    async getMembers(managerId: number) {
        return this.prisma.user.findMany({
            where: { managerId},
            select: { id: true, email: true, role: true },
            // ici le manager ne verra que l'id, l'email et le role des membres de son équipe
        });
    }

      // Supprimer un Member de l'équipe (dissocier)
  async removeMember(managerId: number, memberId: number) {
    const member = await this.prisma.user.findUnique({
      where: { id: memberId },
    });

    if (!member || member.managerId !== managerId) {
      throw new ForbiddenException('You cannot remove this member');
    }

    return this.prisma.user.update({
      where: { id: memberId },
      data: { managerId: null },
    });
  }
}
