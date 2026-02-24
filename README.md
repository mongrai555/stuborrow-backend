# ระบบจองอุปกรณ์ของ CSMJU Studio

โปรเจคนี้เป็นระบบเว็บสำหรับจัดการการจองอุปกรณ์ของ **CSMJU Studio** จัดทำด้วย NestJS และ MongoDB ผู้ใช้สามารถลงทะเบียน เข้าสู่ระบบ และจองทรัพยากรอุปกรณ์ต่างๆ โดยมีการตรวจสอบสิทธิ์และการจัดการผู้ใช้งานแบบพื้นฐาน

## ปัญหา แนวคิด และขอบเขตของระบบ

- **ปัญหา**: การจองห้องหรืออุปกรณ์ในยังใช้กระดาษ ติดตามยาก และไม่มีระบบรวมศูนย์ ทำให้เสียเวลาและเกิดความสับสน
- **แนวคิด**: สร้างระบบออนไลน์ที่ช่วยให้นักศึกษาและบุคลากรสามารถดูสถานะ เข้าถึงทรัพยากร และทำการจองได้เองผ่านเว็บ นอกจากนี้ยังรองรับการจัดการผู้ใช้งานและบทบาท (admin, user)
- **ขอบเขต**:
  1. จัดการบัญชีผู้ใช้ ลงทะเบียน/เข้าสู่ระบบ
  2. ระบบการยืนยันตัวตนด้วย JWT และระบบบทบาท (Role-based Access Control)
  3. CRUD สำหรับทรัพยากร: ห้อง/อุปกรณ์/การจอง
  4. จำกัดการจองตามสถานะ
  5. ใช้ MongoDB เป็นฐานข้อมูลหลัก

## ภาพรวมสถาปัตยกรรม

โปรเจคนี้พัฒนาด้วย **NestJS** ซึ่งเป็นเฟรมเวิร์ก Node.js แบบโมดูล ได้นำแนวทาง **Modular** แยกส่วนตามโดเมนหลัก ได้แก่ `auth`, `users`, `bookings`, `equipments`

- **Entry point**: `main.ts` จะตั้งค่า Nest application และเชื่อมต่อ MongoDB
- **Modules**: แต่ละโมดูลประกอบด้วย Controller, Service, Schema, DTO และ Guard/Decorator ที่เกี่ยวข้อง
- **Authentication**: ใช้ JWT Strategy, Guard และ Decorator เพื่อจัดการสิทธิ์

```
src/
├─ auth/                # จัดการการเข้าสู่ระบบ และ JWT
├─ modules/
│  ├─ users/            # CRUD ผู้ใช้
│  ├─ equipments/       # CRUD อุปกรณ์
│  └─ bookings/         # จองทรัพยากร
└─ app.module.ts
```

## แบบจำลองข้อมูล (Schema/Collections)

ระบบใช้ **Mongoose** ผ่าน `@nestjs/mongoose` เพื่อจัดการสคีมาและคอลเลกชันหลักสามตัวดังนี้:

### users (`user.schema.ts`)
- `userId`: รหัสนักศึกษา/พนักงาน (string) **required** และต้องไม่ซ้ำ
- `name`: ชื่อเต็มของผู้ใช้ **required**
- `department`: แผนก/คณะ **required**
- `password`: รหัสผ่านที่ถูก hash **required**
- `role`: จำกัดเป็นค่าใดค่าหนึ่งจาก `Student`, `Teacher`, `Admin` (default `Student`) เพื่อใช้ในการกำหนดสิทธิ์
- บันทึก `createdAt` และ `updatedAt` ถูกจัดการอัตโนมัติด้วย `timestamps`

### equipments (`equipment.schema.ts`)
- `name`: ชื่ออุปกรณ์ เช่น "Sony A7IV" (required)
- `category`: หมวดหมู่หลัก เช่น `Camera`, `Mic`, `Lighting` (required)
- `serialNumber`: หมายเลขครุภัณฑ์หรือ S/N (required & unique)
- `status`: สถานะปัจจุบันของอุปกรณ์ (`Available`, `Borrowed`, `Maintenance`, `Disabled`; default `Available`)
- `imageUrl` (optional): เก็บ URL ของรูปภาพอุปกรณ์
- `note` (optional): ข้อความบันทึกหรือหมายเหตุเกี่ยวกับอุปกรณ์
- `createdAt` และ `updatedAt` ดูแลโดย `timestamps`

### bookings (`booking.schema.ts`)
- `user`: ObjectId อ้างอิงไปยังเอกสารในคอลเลกชัน `users` (required)
- `equipment`: ObjectId อ้างอิงไปยังเอกสารในคอลเลกชัน `equipments` (required)
- `borrowDate`: วันที่/เวลาเริ่มยืม (required)
- `expectedReturnDate`: วันที่/เวลาที่คาดว่าจะคืน (optional)
- `status`: สถานะการจอง (`Pending`, `Approved`, `Returned`; default `Pending`)
- `createdAt` และ `updatedAt` ถูกจัดการเองจาก `timestamps`

สคีมาเหล่านี้ถูกใช้งานร่วมกับ DTO (`create-*.dto.ts`, `update-*.dto.ts`) เพื่อรับค่าจากผู้ใช้และช่วยตรวจสอบความถูกต้องก่อนนำเข้าสู่ฐานข้อมูล.

---

ระบบนี้เป็นจุดเริ่มต้นสำหรับการขยายต่อไป เช่น การเพิ่มการจองห้อง การแจ้งเตือน อัปโหลดไฟล์แนบ หรือแดชบอร์ดสถิติ
