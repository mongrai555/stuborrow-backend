import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

// สร้าง Type สำหรับเอาไปใช้ใน Service
export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true }) // คำสั่งนี้เจ๋งมาก มันจะสร้างฟิลด์ createdAt และ updatedAt ให้เราอัตโนมัติ
export class User {
  @Prop({ required: true, unique: true }) // รหัสนักศึกษา/พนักงาน ต้องห้ามซ้ำกัน
  userId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  department: string;

  @Prop({ required: true })
  password: string;
  
  // จำกัดสิทธิ์ให้เป็นได้แค่ 3 ค่านี้เท่านั้น (เพิ่มความปลอดภัยให้ระบบ)
  @Prop({ required: true, enum: ['Student', 'Teacher', 'Admin'], default: 'Student' })
  role: string;
}

export const UserSchema = SchemaFactory.createForClass(User);