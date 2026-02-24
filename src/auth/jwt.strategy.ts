import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      // บอกให้มันไปหา Token จากช่อง Header ที่ชื่อ Authorization (Bearer Token)
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // ถ้า Token หมดอายุ (เกิน 1 วัน) ให้เตะออกเลย
      secretOrKey: configService.get<string>('JWT_SECRET')!, // เติม ! ไว้หลังวงเล็บครับ
    });
  }

  // ฟังก์ชันนี้จะทำงานอัตโนมัติเมื่อ Token ถูกต้อง
  async validate(payload: any) {
    // แกะข้อมูลที่ซ่อนอยู่ใน Token ออกมาใช้งานต่อ (เช่น เอาไปเช็คสิทธิ์ว่าเป็น Admin ไหม)
    return { id: payload.sub, userId: payload.userId, role: payload.role };
  }
}