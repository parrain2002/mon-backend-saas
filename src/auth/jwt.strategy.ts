import {Injectable} from '@nestjs/common';
import {PassportStrategy} from '@nestjs/passport';
import {ExtractJwt, Strategy} from 'passport-jwt';
//Injectable est un décorateur de nestjs qui permet de déclarer une classe comme un service injectable
// PassportStrategy est une bibliothèque de nestjs/passport qui permet de créer une stratégie d'authentification 
// ExtractJwt et Strategy sont des bibliothèques de passport-jwt qui permettent de gérer les tokens JWT 
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {// on definit JwtStrategy qui est une classe qui est une extension de passportstrategy 
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: 'MY_SECRET_KEY',
            // on utilise super pour appeler le constructeur de la classe parent PassportStrategy avec les options de configuration de la strategy JwtStrategy 

        })
    }
    async validate(payload: any) {
    return { 
        userId: payload.sub,
        email: payload.email,
        role: payload.role.toUpperCase()   // <-- IMPORTANT
    };
}

}