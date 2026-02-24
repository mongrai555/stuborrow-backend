import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard'; // 1. นำเข้า Guard เช็ค Login
import { RolesGuard } from '../../auth/roles.guard';       // 2. นำเข้า Guard เช็ค Role
import { Roles } from '../../auth/roles.decorator';        // 3. นำเข้าป้ายหน้าห้อง

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard, RolesGuard) 
  @Roles('Admin')
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // 🔒 ล็อกให้เฉพาะ Admin ดูรายชื่อทั้งหมด
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  // 🔒 ล็อกให้เฉพาะ Admin ดูรายละเอียดรายคน
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  // 🌟 เส้นทางใหม่: ให้ User แก้ไขข้อมูลตัวเอง (เช่น เปลี่ยนชื่อ)
  // วางไว้เหนือ @Patch(':id') เสมอ
  @UseGuards(JwtAuthGuard)
  @Patch('me')
  updateProfile(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    // 🛡️ ป้องกันความปลอดภัย: ห้าม User ทั่วไปแอบเปลี่ยน Role ตัวเองเป็น Admin
    delete updateUserDto.role; 
    
    // ใช้ id จาก Token (req.user.id) เพื่อความถูกต้อง
    return this.usersService.update(req.user.id, updateUserDto);
  }

  // 🔒 ล็อกให้เฉพาะ Admin แก้ไขข้อมูลผู้อื่น
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  // 🔒 ล็อกให้เฉพาะ Admin ลบผู้ใช้งาน
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}