import { PartialType } from '@nestjs/mapped-types';
import { CreateBookingDto } from './create-booking.dto';
import { IsEnum, IsOptional } from 'class-validator';

export class UpdateBookingDto extends PartialType(CreateBookingDto) {
  @IsOptional()
  @IsEnum(['Pending', 'Approved', 'Returned'], { message: 'สถานะต้องเป็น Pending, Approved หรือ Returned เท่านั้น' })
  status?: string;
}