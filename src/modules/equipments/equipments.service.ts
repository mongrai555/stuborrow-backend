import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateEquipmentDto } from './dto/create-equipment.dto';
import { UpdateEquipmentDto } from './dto/update-equipment.dto';
import { Equipment, EquipmentDocument } from './schemas/equipment.schema';

@Injectable()
export class EquipmentsService {
  constructor(
    @InjectModel(Equipment.name)
    private equipmentModel: Model<EquipmentDocument>,
  ) {}

  async create(createEquipmentDto: CreateEquipmentDto) {
    try {
      const newEquipment = new this.equipmentModel(createEquipmentDto);
      return await newEquipment.save();
    } catch (error) {
      // ดัก Error กรณี Serial Number ซ้ำ
      if (error.code === 11000) {
        throw new BadRequestException(
          'Serial Number นี้มีการลงทะเบียนในระบบแล้ว',
        );
      }
      throw error;
    }
  }

  async findAll() {
    return this.equipmentModel.find().exec();
  }

  async findOne(id: string) {
    return this.equipmentModel.findById(id).exec();
  }

  async update(id: string, updateEquipmentDto: UpdateEquipmentDto) {
    const updatedItem = await this.equipmentModel.findByIdAndUpdate(
      id,
      updateEquipmentDto,
      { new: true }, // ให้มันคืนค่าข้อมูลตัวที่อัปเดตแล้วกลับมา
    );

    if (!updatedItem) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return updatedItem;
  }

  async remove(id: string) {
    // 🌟 ใช้คำสั่ง findByIdAndDelete เพื่อลบข้อมูลออกจาก MongoDB จริงๆ
    const deletedItem = await this.equipmentModel.findByIdAndDelete(id);

    // ถ้าไม่เจอ ID นี้ในฐานข้อมูล ให้เด้งบอกว่าหาไม่เจอ
    if (!deletedItem) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id} ที่ต้องการลบ`);
    }

    return { message: 'ลบข้อมูลสำเร็จ', deletedItem };
  }
}
