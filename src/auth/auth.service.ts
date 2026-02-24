import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../modules/users/users.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from '../modules/users/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    // 1. หา User จาก Database
    const user = await this.usersService.findByUserId(loginDto.userId);
    if (!user) {
      throw new UnauthorizedException('รหัสผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
    }
  
    // 2. เช็ครหัสผ่าน (เอาที่กรอกเข้ามา เทียบกับ Hash ใน Database)
    const isPasswordMatch = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordMatch) {
      throw new UnauthorizedException('รหัสผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
    }

    // 3. ถ้ารหัสถูกต้อง สร้าง Token ให้เลย!
    const payload = { sub: user._id, userId: user.userId, role: user.role };
    
    return {
      message: 'เข้าสู่ระบบสำเร็จ',
      access_token: this.jwtService.sign(payload),
    };
  }
  
  async register(createUserDto: CreateUserDto) {
    // 🔒 ไฮไลท์ความปลอดภัย: บังคับล้างค่า role ที่อาจจะถูกแฮกเกอร์แอบส่งมา
    // แล้วล็อกคอให้เป็น 'Student' เสมอ!
    createUserDto.role = 'Student';
    
    // ส่งไม้ต่อให้ UsersService จัดการเซฟและเข้ารหัสผ่านให้ (เพราะเราเขียน Logic ไว้ในนั้นแล้ว)
    return this.usersService.create(createUserDto);
  }
}