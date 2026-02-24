import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { Booking, BookingSchema } from './schemas/booking.schema';
// Import ของ Equipment มาด้วย
import { Equipment, EquipmentSchema } from '../equipments/schemas/equipment.schema'; 

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Booking.name, schema: BookingSchema },
      { name: Equipment.name, schema: EquipmentSchema } // สำคัญมาก! ต้องให้ Booking รู้จักตารางอุปกรณ์
    ])
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}