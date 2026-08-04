import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: [
      'http://localhost:8005',
      'http://localhost:8080',
    ],
  });

  const port = Number(process.env.PORT ?? 3000);

  await app.listen(port);

  console.log(
    `PortalAssist disponível em http://localhost:${port}/api`,
  );
}

void bootstrap();
