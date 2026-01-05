import {Injectable} from '@nestjs/common';
import {AuthGuard} from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
// on definit la classe JwtAuthGuard qui est une extension de AuthGuard qui permet de protéger les routes avec une stratégie JWT 