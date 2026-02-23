import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Enable global validation pipe
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
    }));

    // Set API prefix   
    app.setGlobalPrefix('api');

    // Swagger configuration
    const config = new DocumentBuilder()
        .setTitle('Backend Assignment API')
        .setDescription('The API description for Category, SubCategory, and Course modules')
        .setVersion('1.0')
        .build();
        
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);

    const port = process.env.PORT || 3000;
    await app.listen(port);
    console.log(`Application is running on: http://localhost:${port}/api`);
    console.log(`Swagger documentation is available on: http://localhost:${port}/api-docs`);
}
bootstrap();
