import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decarator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Récupère les rôles requis pour la route
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Si aucune restriction de rôles, autorisé
    if (!requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();

    // Logs utiles en debug
    console.log('--- ROLES GUARD ---');
    console.log('Required Roles:', requiredRoles);
    console.log('User from JWT:', user);

    if (!user) {
      throw new ForbiddenException('Access denied: user not found in request.');
    }

    // Vérifier le rôle normalisé
    const userRole = user.role?.toUpperCase();

    if (!requiredRoles.includes(userRole)) {
      throw new ForbiddenException('Access denied: insufficient permissions');
    }

    return true;
  }
}
