import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard'; 
import { Roles } from '../../auth/roles.decorator';  

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // 🌟 บังคับให้ต้อง Login ถึงจะกดยืมได้
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req, @Body() createBookingDto: CreateBookingDto) {
    // req.user.id คือรหัสที่ NestJS แกะออกมาจาก Token ให้อัตโนมัติ
    return this.bookingsService.create(req.user.id, createBookingDto);
  }

  // 🌟 เส้นทางสำหรับดึงประวัติของตัวเอง (ต้องอยู่ **ก่อน** @Get(':id') นะครับ ไม่งั้นระบบจะบั๊ก)
  @UseGuards(JwtAuthGuard)
  @Get('me')
  findMyBookings(@Request() req) {
    return this.bookingsService.findMyBookings(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  @Get()
  findAll() {
    return this.bookingsService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bookingsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBookingDto: UpdateBookingDto) {
    return this.bookingsService.update(id, updateBookingDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    // ส่ง id ของ booking, id ของ user, และ role ของ user ไปให้ Service ประมวลผล
    return this.bookingsService.remove(id, req.user.id, req.user.role);
  }
}
