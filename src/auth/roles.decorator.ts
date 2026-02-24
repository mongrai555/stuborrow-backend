import { SetMetadata } from '@nestjs/common';

// ตัวนี้จะเป็นเหมือน "ป้ายหน้าห้อง" ว่าห้องนี้ใครเข้าได้บ้าง เช่น @Roles('Admin')
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);