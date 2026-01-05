import {Injectable, OnModuleInit} from '@nestjs/common';
import {PrismaClient} from '@prisma/client';
// on importe Injectable, onModuleInit qui sont des bibliothèques de nestjs/common
// on importe PrismaClient qui est une bibliothèque de prisma/client

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
    // on déclare la classe prismaseervice qui est une extension de prismaclient    
    // on implémente onmoduleinit pour que la classe puisse être initialisée lors du démarrage du module
    async onModuleInit() {
        await this.$connect();
        // cette méthode est un hook de nestjs qui signifie que le module est initialisé
        // la methodde $connect de prismaclient est une opération qui établit la connexion à la base de données

    }
    async enableShutdownHooks() {// l'application se ferme
        await this.$disconnect();
        // la methode $disconnect de prismaclient est une opération qui établie la déconnexion de la base de données 

    }
}
// on exporte la classe prismaservice pour qu'elle puisse être utilisée dans d'autres parties de  l'application 
