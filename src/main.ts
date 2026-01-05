// src/main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CONFIGURATION CORS MISE À JOUR
  app.enableCors({
    // Ajoutez l'URL de votre site Netlify ici une fois déployé
    origin: ['http://localhost:5173', 'http://localhost:4200', 'https://app.netlify.com/projects/saas-management/'], 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  app.useWebSocketAdapter(new IoAdapter(app));

  app.useGlobalPipes(
    new ValidationPipe({
      disableErrorMessages: false,
    }),
  );

  // IMPORTANT : Render utilise une variable d'environnement PORT
  await app.listen(process.env.PORT || 3000);
}
bootstrap();