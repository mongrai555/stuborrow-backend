import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EquipmentsService } from './equipments.service';
import { EquipmentsController } from './equipments.controller';
import { Equipment, EquipmentSchema } from './schemas/equipment.schema'; // Import Schema

@Module({
  imports: [
    // ลงทะเบียน Schema
    MongooseModule.forFeature([{ name: Equipment.name, schema: EquipmentSchema }])
  ],
  controllers: [EquipmentsController],
  providers: [EquipmentsService],
})
export class EquipmentsModule {}