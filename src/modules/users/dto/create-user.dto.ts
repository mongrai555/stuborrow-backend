import { IsString, IsNotEmpty, Length, IsEnum, IsOptional, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุรหัสผู้ใช้งาน' })
  @Length(10, 10, { message: 'รหัสนักศึกษา/พนักงาน ต้องมี 10 หลักพอดี' })
  userId: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุชื่อ-นามสกุล' })
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุภาควิชา' })
  department: string;

  // IsOptional คือไม่บังคับใส่ตอนยิง API (ถ้าไม่ใส่ มันจะไปใช้ค่า default 'Student' ใน Schema เอง)
  @IsOptional()
  @IsEnum(['Student', 'Teacher', 'Admin'], { message: 'Role ต้องเป็น Student, Teacher หรือ Admin เท่านั้น' })
  role?: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุรหัสผ่าน' })
  @MinLength(6, { message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' })
  password: string;
}