import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Equipment } from '../../equipments/schemas/equipment.schema';

export type BookingDocument = HydratedDocument<Booking>;

@Schema({ timestamps: true })
export class Booking {
  // เชื่อมกับ Users Collection
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  user: User;

  // เชื่อมกับ Equipments Collection
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true })
  equipment: Equipment;

  @Prop({ required: true })
  borrowDate: Date;

  @Prop()
  expectedReturnDate: Date;

  @Prop()
  pickupTime: string; // ต้องมีบรรทัดนี้ใน Schema

  @Prop()
  borrowNote: string; // ถ้าต้องการเก็บหมายเหตุด้วย

  @Prop({ required: true, enum: ['Pending', 'Approved', 'Returned'], default: 'Pending' })
  status: string;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);