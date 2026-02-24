import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // 1. นำเข้า ConfigModule
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EquipmentsModule } from './modules/equipments/equipments.module';
import { UsersModule } from './modules/users/users.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    // 2. โหลด ConfigModule เพื่อให้อ่านไฟล์ .env ได้
    ConfigModule.forRoot({
      isGlobal: true, 
    }),
    
    // 3. เปลี่ยนจากใส่ URL ตรงๆ เป็นการดึงผ่าน process.env แทน
    // (ใช้ forRootAsync เพื่อให้มั่นใจว่าโหลด .env เสร็จก่อนต่อ Database)
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: process.env.DATABASE_URI,
      }),
    }),
    
    EquipmentsModule,
    UsersModule,
    BookingsModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}