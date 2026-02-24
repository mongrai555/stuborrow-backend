import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
// สร้าง Guard ที่ใช้ระบบ jwt ของ passport
export class JwtAuthGuard extends AuthGuard('jwt') {}