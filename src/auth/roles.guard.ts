import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. ไปดู "ป้ายหน้าห้อง" ว่า API นี้ต้องการสิทธิ์อะไรบ้าง
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    
    // ถ้าไม่มีป้ายแปะไว้ แปลว่าใครที่ Login แล้วเข้าได้หมด (ไม่ต้องเช็ค Role)
    if (!requiredRoles) {
      return true;
    }

    // 2. ขอดู "บัตรประชาชน (Token)" ของคนที่ส่ง Request เข้ามา
    const request = context.switchToHttp().getRequest();
    const user = request.user; // ข้อมูลตรงนี้มาจาก JwtStrategy ที่เราแกะ Token ไว้ครับ

    // 3. เช็คว่า Role ของคนนั้น ตรงกับป้ายหน้าห้องไหม
    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) {
      throw new ForbiddenException('คุณไม่มีสิทธิ์เข้าถึงฟังก์ชันนี้ (เฉพาะแอดมินเท่านั้น)');
    }

    return true;
  }
}