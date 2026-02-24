import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุรหัสผู้ใช้งาน' })
  userId: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุรหัสผ่าน' })
  password: string;
}