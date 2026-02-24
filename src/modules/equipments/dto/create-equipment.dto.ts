import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';

export class CreateEquipmentDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุชื่ออุปกรณ์' })
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุหมวดหมู่อุปกรณ์ (เช่น Camera, Mic)' })
  category: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุ Serial Number หรือรหัสครุภัณฑ์' })
  serialNumber: string;

  @IsOptional()
  @IsEnum(['Available', 'Borrowed', 'Maintenance'], { message: 'สถานะไม่ถูกต้อง' })
  status?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  note?: string;
}