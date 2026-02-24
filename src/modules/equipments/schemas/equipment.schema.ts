import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EquipmentDocument = HydratedDocument<Equipment>;

@Schema({ timestamps: true })
export class Equipment {
  @Prop({ required: true })
  name: string; // ชื่ออุปกรณ์ เช่น "Sony A7IV"

  @Prop({ required: true })
  category: string; // หมวดหมู่ เช่น "Camera", "Mic", "Lighting"

  @Prop({ required: true, unique: true })
  serialNumber: string; // รหัสครุภัณฑ์ หรือ S/N (ห้ามซ้ำ)

  // สถานะของอุปกรณ์: ว่าง, ถูกยืม, ซ่อมบำรุง, หรือถูกปิดการใช้งาน
  @Prop({ required: true, enum: ['Available', 'Borrowed', 'Maintenance', 'Disabled'], default: 'Available' })
  status: string;

  @Prop()
  imageUrl?: string; // เก็บ URL ของรูปภาพ

  @Prop()
  note?: string; // เก็บหมายเหตุ/ตำหนิ
}

export const EquipmentSchema = SchemaFactory.createForClass(Equipment);