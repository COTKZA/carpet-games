# Carpet Games

โปรเจกต์ประกอบด้วย 2 ส่วนหลัก ได้แก่:
- **`client/`** — Frontend (React 19 + Vite + Tailwind CSS + Socket.IO Client)
- **`server/`** — Backend (NestJS + Prisma 7 + MySQL/MariaDB + Socket.IO)
- **`sql/`** — ไฟล์ SQL สำหรับนำเข้าฐานข้อมูลเริ่มต้น (`carpet_game.sql`)

---

## สิ่งที่ต้องติดตั้งก่อน (Prerequisites)

- [Bun](https://bun.sh/) (แนะนำ เนื่องจากโปรเจกต์ใช้ `bun.lock`) หรือ Node.js v20+
- **MySQL** หรือ **MariaDB**

---

## 1. การติดตั้ง Dependencies

ติดตั้งแพ็กเกจแยกทั้งฝั่ง `server` และ `client`

### Server
```bash
cd server
bun install
# หรือ npm install
```

### Client
```bash
cd client
bun install
# หรือ npm install
```

---

## 2. การตั้งค่าไฟล์ `.env`

### 2.1 ฝั่ง Server (`server/.env`)

คัดลอกไฟล์ตัวอย่าง `server/.env.example` มาสร้างเป็น `server/.env`

```bash
cd server
cp .env.example .env
```

จากนั้นเปิดไฟล์ `server/.env` และแก้ไขค่าให้ตรงกับเครื่องของคุณ:

```env
# URL เชื่อมต่อฐานข้อมูล MySQL / MariaDB
# รูปแบบ: mysql://<USER>:<PASSWORD>@<HOST>:<PORT>/<DATABASE_NAME>
DATABASE_URL="mysql://root:yourpassword@localhost:3306/carpet_game"

# คีย์ลับสำหรับสร้างและตรวจสอบ JWT (ห้ามปล่อยว่าง)
JWT_SECRET="your-super-secret-key"

# URL ของฝั่ง Frontend สำหรับตั้งค่า CORS และ Socket.IO
FRONTEND_URL="http://localhost:5173"

# พอร์ตของฝั่ง Server
PORT=3000
```

### 2.2 ฝั่ง Client (`client/.env`)

คัดลอกไฟล์ตัวอย่าง `client/.env.example` มาสร้างเป็น `client/.env`

```bash
cd client
cp .env.example .env
```

จากนั้นแก้ไขไฟล์ `client/.env` ให้ชี้ไปยัง URL และพอร์ตของฝั่ง Server:

```env
VITE_API_URL="http://localhost:3000"
```

> **หมายเหตุ (กรณีเปิดใช้งานผ่านวง LAN / เล่นหลายเครื่อง):**
> - ใน `server/.env` ให้เปลี่ยน `FRONTEND_URL` เป็น IP ของเครื่องที่รัน Client เช่น `http://localhost:5173`
> - ใน `client/.env` ให้เปลี่ยน `VITE_API_URL` เป็น IP ของเครื่องที่รัน Server เช่น `http://localhost:3000`
> - หากแก้ไขไฟล์ `.env` ของฝั่ง Client หรือ Server ให้ **รีสตาร์ตเซิร์ฟเวอร์ใหม่** เพื่อให้ค่ามีผล

---

## 3. การตั้งค่าฐานข้อมูลและการรัน Prisma

โปรเจกต์นี้ใช้ **Prisma 7** ร่วมกับไฟล์คอนฟิก `server/prisma7.config.ts` และจะ generate Prisma Client ไปไว้ที่ `server/generated/prisma`

### ขั้นตอนที่ 1: เตรียมฐานข้อมูล MySQL
สร้างฐานข้อมูลใน MySQL ให้ตรงกับชื่อใน `DATABASE_URL` (เช่น `carpet_game`) โดยเลือกทำอย่างใดอย่างหนึ่ง:
- **วิธี A (นำเข้าจากไฟล์ SQL ที่มีข้อมูลเริ่มต้น):** Import ไฟล์ `sql/carpet_game.sql` เข้าฐานข้อมูลผ่าน phpMyAdmin, MySQL Workbench หรือ CLI
- **วิธี B (สร้างตารางจาก Prisma Schema):** รันคำสั่ง `prisma db push` ด้านล่าง

### ขั้นตอนที่ 2: รันคำสั่ง Prisma (ทำในโฟลเดอร์ `server/`)

```bash
cd server
```

1. **Generate Prisma Client (จำเป็นต้องรันก่อนสตาร์ต Server ทุกครั้งหลังติดตั้งหรือแก้ `schema.prisma`):**
   ```bash
   bunx prisma generate --config ./prisma7.config.ts
   ```

2. **ซิงก์ Schema ไปยังฐานข้อมูล (ใช้กรณีไม่ได้ import SQL หรือมีการแก้ `prisma/schema.prisma`):**
   ```bash
   bunx prisma db push --config ./prisma7.config.ts
   ```

### คำสั่ง Prisma อื่น ๆ ที่ใช้บ่อย

| คำสั่ง | คำอธิบาย |
| :--- | :--- |
| `bunx prisma migrate dev --name <ชื่อ> --config ./prisma7.config.ts` | สร้างและรัน Migration ใหม่ |
| `bunx prisma db pull --config ./prisma7.config.ts` | ดึงโครงสร้างตารางจากฐานข้อมูลมาอัปเดต `schema.prisma` |
| `bunx prisma studio --config ./prisma7.config.ts` | เปิดหน้าเว็บ Prisma Studio เพื่อดู/แก้ไขข้อมูลในฐานข้อมูล |

> หากไม่ได้ใช้ Bun สามารถเปลี่ยน `bunx` เป็น `npx` ได้ทุกคำสั่ง

---

## 4. การรันโปรเจกต์

เปิด Terminal 2 หน้าต่าง เพื่อรัน `server` และ `client` พร้อมกัน

### 4.1 รันฝั่ง Server
```bash
cd server

# โหมดพัฒนา (Watch mode)
bun run start:dev
```
- Server จะทำงานที่ `http://localhost:3000` (API prefix: `/api`)

**สำหรับ Production:**
```bash
bun run build
bun run start:prod
```

### 4.2 รันฝั่ง Client
```bash
cd client

# โหมดพัฒนา
bun run dev
```
- Client จะทำงานที่ `http://localhost:5173` (ตั้งค่า `host: "0.0.0.0"` ไว้แล้ว สามารถเข้าผ่าน IP ในวง LAN ได้)

**สำหรับ Production:**
```bash
bun run build
bun run preview
```

---

## คำสั่งเสริม (Lint & Test)

```bash
# Server
cd server
bun run lint
bun run test

# Client
cd client
bun run lint
```
