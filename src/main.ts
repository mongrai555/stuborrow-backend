import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common'; // 1. นำเข้า ValidationPipe

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  
  // 2. เปิดใช้งาน Validation ทั่วทั้งโปรเจค
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // กำจัดตัวแปรขยะที่ไม่ได้กำหนดไว้ใน DTO ทิ้งอัตโนมัติ
      forbidNonWhitelisted: true, // ถ้าแอบส่งตัวแปรแปลกๆ เข้ามา ให้ตอบกลับเป็น Error 400 ทันที
    }),
  );

  await app.listen(3000);
  console.log('🚀 Server is running on: http://localhost:3000');
}
bootstrap();