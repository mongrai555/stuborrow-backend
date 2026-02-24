import { Injectable, BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { Booking, BookingDocument } from './schemas/booking.schema';
import { Equipment, EquipmentDocument } from '../equipments/schemas/equipment.schema';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(Equipment.name) private equipmentModel: Model<EquipmentDocument> // เอาไว้เช็คสถานะของ
  ) {}

  async create(userId: string, createBookingDto: CreateBookingDto) {
    const equipment = await this.equipmentModel.findById(createBookingDto.equipmentId);
    if (!equipment) {
      throw new NotFoundException('ไม่พบอุปกรณ์ชิ้นนี้ในระบบ');
    }
    if (equipment.status !== 'Available') {
      throw new BadRequestException('อุปกรณ์ชิ้นนี้ถูกยืมไปแล้ว หรือไม่พร้อมใช้งาน');
    }

    const newBooking = new this.bookingModel({
      user: userId, // 🌟 ใช้ userId ที่โยนมาจาก Controller (ซึ่งถอดรหัสมาจาก Token)
      equipment: createBookingDto.equipmentId,
      borrowDate: createBookingDto.borrowDate,
      expectedReturnDate: createBookingDto.expectedReturnDate,
      pickupTime: createBookingDto.pickupTime, // <-- เพิ่มบรรทัดนี้
      borrowNote: createBookingDto.borrowNote, // <-- เพิ่มบรรทัดนี้ด้วย (ถ้าต้องการเก็บหมายเหตุ)
    });
    
    const savedBooking = await newBooking.save();
    equipment.status = 'Borrowed';
    await equipment.save();

    return savedBooking;
  }

  async findAll() {
    // ใช้ .populate() เพื่อดึงข้อมูลคนกับของมาโชว์ด้วย ไม่ใช่มาแค่ ID
    return this.bookingModel.find()
      .populate('user', 'name department')
      .populate('equipment', 'name serialNumber status')
      .exec();
  }

  async findMyBookings(userId: string) {
    return this.bookingModel.find({ user: userId as any })// ค้นหาเฉพาะรายการที่ user ตรงกับ ID ของเรา
      .populate('equipment', 'name serialNumber status') // ดึงข้อมูลอุปกรณ์มาโชว์ด้วย
      .exec();
  }

  async findOne(id: string) {
    return this.bookingModel.findById(id).exec();
  }

  async update(id: string, updateBookingDto: UpdateBookingDto) {
    // 1. ค้นหารายการจองนั้นขึ้นมาก่อน
    const booking = await this.bookingModel.findById(id);
    if (!booking) {
      throw new NotFoundException('ไม่พบรายการจองนี้ในระบบ');
    }

    // 2. ถ้ามีการส่งสถานะมาอัปเดต
    if (updateBookingDto.status) {
      // กรณีที่ 1: แอดมินกดรับคืนของ (Returned)
      if (updateBookingDto.status === 'Returned' && booking.status !== 'Returned') {
        // ไปตามหาอุปกรณ์ชิ้นนั้น
        const equipment = await this.equipmentModel.findById(booking.equipment);
        if (equipment) {
          // เปลี่ยนสถานะอุปกรณ์ให้กลับมาว่าง (Available) เพื่อให้คนอื่นยืมต่อได้
          equipment.status = 'Available';
          await equipment.save();
        }
      }
      
      // อัปเดตสถานะของ Booking
      booking.status = updateBookingDto.status;
    }

    // 3. เซฟการเปลี่ยนแปลงลง Database
    return await booking.save();
  }

  // แก้ฟังก์ชัน remove ให้รับ userId เข้ามาเช็คด้วย ว่าใช่เจ้าของรายการจองไหม
  async remove(id: string, userId: string, role: string) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) {
      throw new NotFoundException('ไม่พบรายการจองนี้');
    }

    // 1. เช็คสิทธิ์: ถ้าไม่ใช่แอดมิน และไม่ใช่เจ้าของรายการจอง จะลบไม่ได้
    if (role !== 'Admin' && booking.user.toString() !== userId) {
      throw new UnauthorizedException('คุณไม่มีสิทธิ์ยกเลิกการจองของคนอื่น');
    }

    // 2. เช็คสถานะ: ถ้าของถูกรับไปแล้ว (Approved/Returned) จะยกเลิกไม่ได้แล้ว
    if (booking.status !== 'Pending') {
      throw new BadRequestException('ไม่สามารถยกเลิกได้ เนื่องจากแอดมินอนุมัติหรือรับของไปแล้ว');
    }

    // 3. คืนสถานะอุปกรณ์ให้กลับมาเป็น Available (ว่าง)
    const equipment = await this.equipmentModel.findById(booking.equipment);
    if (equipment) {
      equipment.status = 'Available';
      await equipment.save();
    }

    // 4. ลบรายการจองทิ้ง
    return await this.bookingModel.findByIdAndDelete(id);
  }
}