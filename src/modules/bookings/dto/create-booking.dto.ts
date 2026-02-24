import { IsMongoId, IsNotEmpty, IsDateString, IsOptional, IsString, Matches, MinLength, MaxLength } from 'class-validator';

export class CreateBookingDto {
  // ลบ userId ออก เพราะเราจะไม่รับจากหน้าเว็บแล้ว แต่จะดึงจาก Token แทน

  @IsMongoId({ message: 'รูปแบบ ID ของอุปกรณ์ไม่ถูกต้อง' })
  @IsNotEmpty()
  equipmentId: string;

  @IsDateString({}, { message: 'รูปแบบวันที่ยืมไม่ถูกต้อง (YYYY-MM-DD)' })
  @IsNotEmpty()
  borrowDate: string;

  @IsOptional()
  @IsDateString()
  expectedReturnDate?: string;

  @IsNotEmpty({ message: 'กรุณาระบุหมายเหตุการยืม' })
  @IsString()
  @MinLength(5, { message: 'หมายเหตุสั้นเกินไป (ต้อง 5 ตัวอักษรขึ้นไป)' })
  @MaxLength(500, { message: 'หมายเหตุยาวเกินไป (ห้ามเกิน 500 ตัวอักษร)' })
  @Matches(/^[a-zA-Z0-9ก-๙\s]+$/, { 
    message: 'หมายเหตุต้องไม่มีตัวอักษรพิเศษ (ใช้ได้แค่ภาษาไทย อังกฤษ ตัวเลข และช่องว่าง)' 
  })
  borrowNote: string;

  @IsString()
  @IsNotEmpty() // หรือใช้ @IsOptional() ถ้าไม่บังคับกรอก
  pickupTime: string;
}