import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  // ฟังก์ชันสร้าง User ใหม่
  async create(createUserDto: CreateUserDto) {
    try {
      // 2. สับรหัสผ่าน (Hashing)
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

      // 3. เอาข้อมูลเดิมมาผูกกับรหัสผ่านที่เข้ารหัสแล้ว
      const newUser = new this.userModel({
        ...createUserDto,
        password: hashedPassword, 
      });

      return await newUser.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new BadRequestException('รหัสผู้ใช้งานนี้มีในระบบแล้ว ไม่สามารถใช้ซ้ำได้');
      }
      throw error;
    }
  }
  
  async findByUserId(userId: string) {
    return this.userModel.findOne({ userId }).exec();
  }

  async findAll() {
    return this.userModel.find().select('-password').exec(); //
  }

  // 🛡️ แก้ไข: ค้นหา User รายคนโดยไม่เอารหัสผ่าน
  async findOne(id: string) {
    const user = await this.userModel.findById(id).select('-password').exec(); //
    if (!user) throw new NotFoundException('ไม่พบผู้ใช้งานนี้');
    return user;
  }

  // 🛠️ แก้ไข: ทำให้การ Update ทำงานจริงกับ DB
  async update(id: string, updateUserDto: UpdateUserDto) {
    // ถ้ามีการส่งรหัสผ่านใหม่มา ต้องทำการ Hash ก่อนบันทึกเสมอ
    if (updateUserDto.password) {
      const salt = await bcrypt.genSalt();
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, salt);
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .select('-password') //
      .exec();

    if (!updatedUser) throw new NotFoundException('ไม่พบผู้ใช้งานที่ต้องการแก้ไข');
    return updatedUser;
  }

  // 🛠️ แก้ไข: ทำให้การ Remove ทำงานจริงกับ DB
  async remove(id: string) {
    const deletedUser = await this.userModel.findByIdAndDelete(id).exec();
    if (!deletedUser) throw new NotFoundException('ไม่พบผู้ใช้งานที่ต้องการลบ');
    return { message: 'ลบผู้ใช้งานสำเร็จ' };
  }
}