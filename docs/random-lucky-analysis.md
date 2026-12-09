# วิเคราะห์ระบบ `random-lucky` (Branch: `origin/test` — "Weave of Luck")

> **แหล่งอ้างอิง:** Repository `random-lucky`, Branch `origin/test` (Commit ล่าสุด `bc33b01` — *"update color new"*)  
> **ชื่อโปรเจกต์ภายใน:** `weave-of-luck` — *Happy New Year 2027 · The Carpet Maker (Thailand) Co., Ltd.*  
> **หมายเหตุ:** เอกสารนี้ไม่รวมโค้ดจาก Branch `origin/dev-3d` ตามขอบเขตที่กำหนด

---

## 1. ภาพรวมเทคโนโลยีและ Assets (Tech Stack & Assets)

| หมวด | รายละเอียด |
| :--- | :--- |
| **Framework / Bundler** | React `19.3.1`, TypeScript `~7.0.2`, Vite `8.3.6`, React Router `8.5.3` |
| **Styling** | Tailwind CSS `4.3.5` (`@tailwindcss/vite`) + Custom CSS Variables (`--wl-*`) |
| **Physics Engine** | `matter-js` (`0.20.0`) — จำลองฟิสิกส์ 2D Rigid-Body ของลูกบอลไหมพรมทั้งหมดในตู้ |
| **UI Animation** | `framer-motion` (`14.14.0`) — อนิเมชั่น Overlay, พรมคลี่เปิดผล, ลูกบอลขยายตัว, Progress bar และ Modal |
| **Sound Engine** | `howler` (`2.2.4`) + Web Audio API (สังเคราะห์เสียงติ๊กนับถอยหลังและเสียงหมดเวลาแบบออฟไลน์) |
| **Confetti Engine** | `canvas-confetti` (`1.9.4`) — ใช้ Custom SVG Path เป็นรูปเส้นไหมพรมและลายเพชรพรม |
| **Icons** | `lucide-react` (`1.79.0`) |
| **Typography** | Google Fonts: `Playfair Display` (Display/Brand), `Kanit` (หัวข้อไทย), `Prompt` (เนื้อหาไทย) |
| **Audio Assets (`public/sounds/`)** | 6 ไฟล์ `.wav`: `drumroll.wav`, `tension.wav`, `suction.wav`, `ball-pop.wav`, `celebrate.wav`, `grand-fanfare.wav` |
| **Brand Assets** | `src/assets/logo.png`, `public/logo.png` |

---

## 2. แผนผังหน้าทั้งหมดและเส้นทาง (Pages & Routes)

กำหนดไว้ใน `src/routes/routes.tsx` ภายใต้ `RootLayout` (ครอบด้วย `AdminAuthProvider` → `LotteryProvider` → `AppShell` + `CarpetBackground`) มีทั้งหมด **6 หน้า**:

```mermaid
flowchart TD
    Root["RootLayout (AdminAuthProvider + LotteryProvider + AppShell + CarpetBackground)"]
    Root --> Welcome["/ — WelcomePage (Public)"]
    Root --> Dir["/participants — ParticipantsDirectoryPage (Public)"]
    Root --> Login["/admin — AdminLoginPage (Public)"]
    Root --> Guard{"AdminGuard (PIN Session)"}
    Guard --> Draw["/draw — DrawPage (เวทีสุ่มหลัก)"]
    Guard --> Setup["/setup — SetupPage (ตั้งค่าระบบ 3 แท็บ)"]
    Guard --> Results["/results — ResultsPage (สรุปผล & Audit Log)"]
```

### 2.1 `/` — `WelcomePage.tsx` (หน้าแรก / Editorial Stage Intro)
- **Layout:** Asymmetric 12-column editorial spread (ซ้าย 7 คอลัมน์, ขวา 5 คอลัมน์) พร้อม Header strip และ Footer คีย์ลัด
- **องค์ประกอบหลัก:**
  - แถบหัวเรื่องแสดงชื่อบริษัท `The Carpet Maker (Thailand) Co., Ltd.`, Heritage Milestone (`Est. 1986 · 41st Year · Ban Phai, Khon Kaen`), ปุ่มสลับธีมเข้ม/สว่าง
  - โลโก้บริษัท, หัวข้อ Display (`Playfair Display`), คำต้อนรับภาษาไทย
  - **ปุ่ม Action ตามสิทธิ์:**
    - โหมดผู้จัดงาน (Admin): ปุ่มหลัก `เข้าสู่เวทีจับรางวัล (/draw)` + ลิงก์รอง (`ตรวจรายชื่อ`, `ตั้งค่า`, `สรุปผล`)
    - โหมดพนักงาน (Public): ปุ่มตรวจรายชื่อ + ปุ่มเข้าสู่ระบบผู้จัดงาน
  - **การ์ดสรุปข้อมูลงาน (ขวามือ):** แสดงจำนวนลูกบอลพร้อมสุ่ม / จำนวนผู้มีสิทธิ์ทั้งหมด, กติกาการสุ่ม (ห้ามซ้ำ / รับซ้ำได้)
  - **Bespoke Yarn Palette Swatches:** แสดง 4 เฉดสีเส้นไหมพรมของบริษัท (`#D9C5A3` NZ Wool, `#8A9A7B` Botanical, `#B5654A` Isan Clay, `#2F4A5E` Indigo) พร้อม Brand Ethos *"Better Carpet for Better Planet"*

### 2.2 `/participants` — `ParticipantsDirectoryPage.tsx` (หน้าตรวจรายชื่อและหมายเลขลูกบอล)
- **ฟีเจอร์:**
  - Sticky Search & Filter bar: ค้นหาได้จากชื่อ-นามสกุล, รหัสพนักงาน, หมายเลขลูกบอล (`#`), หรือแผนก (รองรับ `16px` input กัน iOS zoom)
  - Dropdown กรองแผนกแบบ deduplicate case/space อัตโนมัติ (เช่น `CEO Office` กับ `CEO OFFICE` รวมเป็นกลุ่มเดียวกัน) พร้อมนับจำนวนคนในแต่ละแผนก
  - **Personal Atelier Raffle Ticket (Highlighted Card):** เมื่อค้นหาแล้วเหลือ 1–3 รายชื่อ จะแสดงการ์ดบัตรลุ้นรางวัลพิเศษด้านบนพร้อมเลขลูกบอลขนาดใหญ่ (`#ballLabel`) และสถานะ "มีสิทธิ์ร่วมจับรางวัล"
  - **Responsive List:** Desktop แสดงเป็น Table, Mobile แสดงเป็น Stacked Row Cards พร้อม Pagination (`50 รายการ/หน้า`)

### 2.3 `/admin` — `AdminLoginPage.tsx` (หน้าปลดล็อก PIN ผู้จัดงาน)
- กรอก PIN (ค่าเริ่มต้น `202719` หรือกำหนดผ่าน `VITE_ADMIN_PIN` / `VITE_ADMIN_PIN_HASH`)
- ตรวจสอบด้วย `SHA-256` + `constantTimeEqual`
- ป้องกัน brute-force: ผิดครบ 5 ครั้ง ล็อก cooldown 15 วินาที พร้อมนับถอยหลังบน UI
- เก็บ token ใน `sessionStorage` *(หมายเหตุ: เมื่อนำเข้า `carpet-games` จะใช้ระบบ JWT + `ProtectedRoute requiredRole="admin"` ที่มีอยู่แล้วแทนหน้านี้)*

### 2.4 `/draw` — `DrawPage.tsx` (หน้าเวทีจับรางวัลหลัก — Core Experience)
ประกอบด้วย 5 คอมโพเนนต์หลักทำงานประสานกัน:
1. **`LoomCabinet.tsx` (ตู้กระจก Loom Vitrine กลางจอ):**
   - Header Plaque แสดงชื่ออีเวนต์, ป้าย `MONSILK™ GRAND EDITION` (เมื่อเป็นรางวัลระดับ Grand), สถานะ Phase สด, ปุ่ม `ปล่อยลูกใหม่` (Cascade Drop), ตัวนับจำนวนลูกบอล + FPS Telemetry สด, และเส้น Progress Bar ทองเหลือง 2px ด้านล่าง Header
   - **Live Top Extracted Ball Showcase Tray:** ถาดด้านบนที่ขยายลงมาแสดง badge หมายเลขลูกบอล (`#xxx`) ทีละลูกทันทีที่ลูกบอลพุ่งออกจากท่อแก้วด้านบน
   - **Glass Chamber:** พื้นหลังเส้นยืนกี่ทอพรมแนวตั้ง (`repeating-linear-gradient`), Canvas ฟิสิกส์ Matter.js + ท่อแก้วดูดลม 2 ชั้น, มุมกรอบทองเหลือง 4 ด้าน (Hand-Tufting Atelier Frame)
   - **Hand-Tufted Carpet Runner Base:** ฐานพรมด้านล่างพร้อมช่องหัวเป่าลม 3 ช่องที่เปลี่ยนสีเรืองแสง (`#efe5ce`) ขณะลมทำงาน
2. **`WinnerSidebar.tsx` (แถบรายชื่อผู้ได้รับรางวัลด้านขวา):**
   - แท็บกรอง 2 โหมด: `ทั้งหมด` / `รางวัลปัจจุบัน`
   - รายการเรียงจากล่าสุดขึ้นบน พร้อมไฮไลต์พื้นสีทองสำหรับรางวัลระดับ Grand, แสดง `#ballLabel`, รหัสพนักงาน, ชื่อ, แผนก, เวลา
   - ทำ **Auto-Cinema Focus**: ลด opacity เหลือ `35%` อัตโนมัติระหว่างช่วง `spotlight` และ `ascending`
   - ลิงก์ด้านล่างไปหน้า `สรุปผลทั้งหมด & Export CSV`
3. **`DrawControls.tsx` (แผงควบคุม 4 ส่วนด้านล่าง):**
   - **ส่วนที่ 1:** Dropdown เลือกรางวัล (แสดงจำนวนคงเหลือ `เหลือ X/Y`) + ป้ายระดับรางวัล (`มาตรฐาน` / `ระดับกลาง` / `Grand Prize`) + แจ้งเตือนเมื่อรางวัลหมด
   - **ส่วนที่ 2:** ตัวเลข Tabular Counters (`รางวัลคงเหลือ`, `ลูกบอลในตู้ X / Y ลูก`)
   - **ส่วนที่ 3:** ปุ่มเลือกจำนวนจับต่อครั้ง (`1 | 3 | 5 | 10`) + Dropdown ตั้งเวลานับถอยหลังรอผู้โชคดีแสดงตัว (`ไม่จับเวลา | 10 | 15 | 20 | 30 | 45 | 60 วิ`)
   - **ส่วนที่ 4:** ปุ่มหลัก `เริ่มจับรางวัล` (รองรับคีย์ `Space`) + ปุ่มสลับ **โหมดจอใหญ่ (Big Screen Mode)** (ซ่อน Header & Sidebar เหลือเฉพาะตู้เต็มจอ) + ปุ่มปิด/เปิดเสียง (`M`) + ปุ่มเต็มจอ (`F`)
4. **`RevealOverlay.tsx` (หน้าจอเปิดผลรางวัลแบบเต็มจอ):**
   - **Beat 1:** ลูกบอลไหมพรมสีทองหมุนขยายตัวลงมาจากท่อ (`480ms`)
   - **Beat 2:** คลี่ออกเป็นผืนพรมทอมือ (Woven Tapestry) มีแกนม้วนทองเหลือง (Machined Brass Roller Rods), พู่ชายพรมซ้าย-ขวา (`.carpet-fringe`), กรอบมุมลายเรขาคณิต (Woven Corner Frets), และตราประทับหลังพรม (`THE CARPET MAKER · BAN PHAI · EST. 1986`)
   - **โหมดสุ่มเดี่ยว (1 คน):** แสดงหมายเลขลูกบอล, ชื่อ-นามสกุลขนาดมหึมาสำหรับจอโปรเจกเตอร์ (`text-5xl` ถึง `5.5rem`), แผนก, คำอวยพรปีใหม่
   - **โหมดสุ่มกลุ่ม (3 / 5 / 10 คน):** Grid การ์ดที่ **คลิกแต่ละใบเพื่อสลับสถานะ `อยู่ในงาน` / `ไม่อยู่ในงาน`** ได้ทันที + แถบ Quick Toolbar (`เลือกทุกคนว่าอยู่` / `ติ๊กทุกคนว่าไม่อยู่`)
   - **Claim Countdown Strip:** นาฬิกานับถอยหลังรอแสดงตัวพร้อม Progress bar, เปลี่ยนสีเตือนเมื่อ `<= 10 วิ` (amber) และหมดเวลา `00:00` (rose), ปุ่ม `หยุด/เดินต่อ`, `+10 วิ`, `เริ่มใหม่`, เสียงติ๊ก 5 วินาทีสุดท้าย (เร่งเสียงสูงช่วง 3 วิสุดท้าย) และเสียงเตือนเมื่อหมดเวลา + ล็อกคีย์ `Space` ไม่ให้เผลอยืนยันหลังหมดเวลา
   - **ปุ่มยืนยัน / สุ่มใหม่:** `สุ่มใหม่ (ไม่อยู่ในงาน)` (คีย์ `R`) และ `ยืนยันผู้โชคดี` (คีย์ `Space` สำหรับสุ่มเดี่ยว)
5. **`LeaveDrawModal.tsx` (หน้าต่างป้องกันการเผลอออกจากเวที):**
   - ใช้ React Router `useBlocker` + `useBeforeUnload` ดักการเปลี่ยนหน้า, กด Back, รีเฟรช หรือกดออกจากระบบขณะอยู่หน้าเวที
   - แสดงคำเตือนพิเศษสีแดงถ้ากำลังสุ่มหรือรอยืนยันผลอยู่ รองรับกด `Esc` เพื่ออยู่หน้าเวทีต่อ

### 2.5 `/setup` — `SetupPage.tsx` (หน้าตั้งค่า 3 แท็บ)
- แถบสรุป 4 KPI ด้านบน (รายชื่อทั้งหมด, มาร่วมงาน/พร้อมสุ่ม, รางวัลทั้งหมด, แจกไปแล้ว) + ปุ่มลัดไปหน้าจับรางวัล
- **Tab 1: `ParticipantManager.tsx` (จัดการรายชื่อผู้ร่วมงาน):**
  - อัปโหลดไฟล์ `.json` พร้อมระบบ Normalize อัตโนมัติ (รองรับหลายชื่อ key ทั้งไทยและอังกฤษ) และแสดงตาราง Validation Report (จำนวนที่โหลด, รายการที่ข้ามพร้อมเลขแถวและเหตุผล)
  - ค้นหา, กรองตามแผนก, กรองตามสถานะ (`ทั้งหมด / มาร่วมงาน / ไม่มาร่วมงาน / ได้รางวัลแล้ว / ถูกตัดออก`)
  - ปุ่ม `ติ๊กมาทั้งหมด` / `ยกเลิกทั้งหมด`, ฟอร์มเพิ่มรายชื่อใหม่, แก้ไขแบบ Inline ในตาราง, ลบพร้อมปุ่มยืนยัน, Pagination 50 แถว/หน้า
- **Tab 2: `PrizeManager.tsx` (จัดการรายการรางวัล):**
  - เพิ่มรางวัลพร้อมระบุชื่อ, จำนวน, และระดับเอฟเฟกต์ (`small | medium | grand`)
  - เลื่อนลำดับขึ้น-ลง (`movePrize`), แก้ไขชื่อ/จำนวน/ระดับแบบ Inline, ป้องกันไม่ให้ลดจำนวนต่ำกว่าที่แจกไปแล้ว และป้องกันการลบรางวัลที่มีผู้ได้รับแล้ว
- **Tab 3: `RulesPanel.tsx` (กติกา ธีม เสียง และรีเซ็ต):**
  - Toggle `ห้ามได้รางวัลซ้ำ (No Duplicate Winners)`
  - Slider `ระยะเวลาลมเป่าปั่นลูกบอล` (`5 – 8 วินาที`, ขั้นละ `0.5s`)
  - ตั้งค่า `เวลานับถอยหลังรอแสดงตัว` (ปุ่ม Preset `ปิด, 10, 15, 20, 30, 45, 60 วิ` + ช่องกรอกเอง `0–180 วิ`)
  - สลับธีมหน้าจอเวที (`Dark #343b53` / `Light #f7f6f2`)
  - ปรับระดับเสียง Howler.js (`0%–100%`) + ปุ่ม `ทดสอบเสียง`
  - ปุ่มรีเซ็ตข้อมูลทั้งหมดพร้อมปุ่มยืนยัน 2 ขั้น

### 2.6 `/results` — `ResultsPage.tsx` (หน้าสรุปผลรางวัลและประวัติการสุ่ม)
- ปุ่ม Export CSV 2 ไฟล์ (มี UTF-8 BOM เปิดภาษาไทยใน Excel ได้ทันที):
  1. `Export CSV ผู้โชคดี` (เฉพาะผู้ที่ยืนยันแล้ว)
  2. `Export CSV ประวัติทั้งหมด` (Audit Log รวมทั้งยืนยันและสุ่มใหม่/ไม่อยู่ในงาน)
- แถบ KPI 4 ช่อง: ยืนยันแล้ว / โควต้าทั้งหมด, รางวัลคงเหลือ, จำนวนครั้งที่สุ่มใหม่ (ไม่อยู่ในงาน), จำนวนแผนกที่ได้รับรางวัล
- **Tab 1: `แยกตามรางวัล`:**
  - การ์ด **สถิติผู้โชคดีตามแผนก (Department Tally Leaderboard):** จัดอันดับแผนกที่ได้รางวัลมากที่สุด พร้อมแถบ Progress bar เปรียบเทียบและป้าย "นำอันดับ 1"
  - การ์ดรายชื่อผู้โชคดีแยกตามหมวดรางวัล (ไฮไลต์หมวด Grand Prize)
- **Tab 2: `ประวัติการสุ่มทั้งหมด (Audit Log)`:**
  - ตารางแสดงเวลาที่สุ่ม, รางวัล, รหัส, ชื่อ-นามสกุล, แผนก, และสถานะ (`ยืนยันผู้โชคดี` สีเขียว / `สุ่มใหม่ (ไม่อยู่ในงาน)` สีแดง)

---

## 3. สถาปัตยกรรมระบบภายในทั้งหมด (Core Systems & Engines)

### 3.1 Physics & Canvas Engine (`src/physics/LoomEngine.ts`)
- ใช้ `Matter.Engine` (gravity `y: 1.12`, `positionIterations: 4`, `velocityIterations: 3`) รันแบบ **Fixed-Timestep Accumulator (`1000/60 ms`)** สูงสุด 3 substeps/frame เพื่อความนิ่งไม่ว่าจอ 60Hz หรือ 144Hz
- **กำแพงตู้ + มุมเอียง (Chamfered Corners):** ผนัง 4 ด้าน + มุมเอียง `±36°` ด้านล่างซ้าย-ขวา กันลูกบอลติดมุมอับ
- **Dynamic Ball Sizing (`computeIdealRadius`):** คำนวณรัศมีลูกบอลอัตโนมัติตามพื้นที่ตู้และจำนวนผู้มีสิทธิ์ (`8.5px – 17px`, target fill `56%`) และปรับขนาดเมื่อ Resize ผ่าน `ResizeObserver`
- **Safety Bounds Clamping:** จำกัดความเร็วสูงสุด (`min(r * 0.92, 14.8)`) และ clamp พิกัดไม่ให้ลูกบอลทะลุออกนอกตู้
- **Auto-Performance Degradation (`lowPerfMode`):** วัด FPS ทุก 600ms หาก FPS `< 28` จะปิดการวาด wind ribbons และลด particle sparks อัตโนมัติเพื่อรักษาความลื่นไหล
- **2-Layer Transparent Glass Tube:** วาดท่อแก้วดูดลมแยกเป็น 2 ชั้น (`drawGlassTubeBack` วาดหลังลูกบอล + `drawGlassTubeFront` วาดทับหน้าลูกบอลพร้อมแถบ Specular Reflection และแหวนทองเหลือง 3 วง) ทำให้เห็นลูกบอลพุ่งทะลุ *ภายใน* ท่อแก้วจริงๆ

### 3.2 Procedural Offscreen Yarn Sprite Cache (`src/physics/yarnSprites.ts`)
- แก้ปัญหาคอขวด `fillText()` 500+ ลูก/เฟรม ด้วยการ **Pre-bake Offscreen Canvas Sprites** ครั้งเดียวแล้ว `drawImage` 60fps
- สร้างลายเส้นไหมพรมพันไขว้กัน 5 กลุ่มมุม (3 รูปแบบ variant × 4 เฉดสีไหมพรม) + Spherical radial lighting shading + เหรียญตรงกลางแสดงหมายเลข (`ballLabel`)
- **`getHeroBallSprite`:** สร้าง Sprite ความละเอียดสูง `2x (radius 64px)` เฉพาะลูกผู้โชคดีตอนซูมกลางอากาศและตอนพุ่งขึ้นท่อ (ถ้าเป็นรางวัล `grand` จะเปลี่ยนเป็นลูกบอลไหมพรมสีทองแชมเปญ `#AF9C71` – `#F8F2E4` พร้อมเหรียญพื้นกรมท่าเข้มและตัวเลขสีขาว!)

### 3.3 Hybrid Sound Engine (`src/lib/sound.ts`)
- **Howler.js** จัดการเสียง `.wav` ทั้ง 6 ไฟล์:
  - `drumroll.wav` (loop, vol `0.78`) + `fadeOutDrumroll(650ms)`
  - `tension.wav` (vol `0.65`) — ช่วงสปอตไลต์ล็อกเป้า
  - `suction.wav` (vol `0.72`) — จังหวะลูกบอลพุ่งขึ้นท่อแก้ว
  - `ball-pop.wav` (vol `0.80`) — จังหวะเปิด Overlay ลูกบอล
  - `celebrate.wav` (vol `0.85`) — รางวัลปกติ/กลาง
  - `grand-fanfare.wav` (vol `0.92`) — รางวัล Grand Prize
- **Web Audio API Synthesizer (ออฟไลน์ 100%):**
  - `playCountdownTick(urgent)`: Sine oscillator (`740Hz` ปกติ / `980Hz` เร่งด่วนช่วง 3 วิสุดท้าย)
  - `playCountdownExpired()`: Triangle oscillator 2 โน้ตลง (`659.25Hz → 440Hz`)

### 3.4 Custom Yarn-Ribbon Confetti (`src/lib/confetti.ts`)
- ใช้ `canvas-confetti` + `confetti.shapeFromPath` สร้างรูป **เส้นไหมพรมคลื่น (`yarnWave`)** และ **ลายเพชรพรม (`carpetMotif`)**
- ยิงพร้อมกัน 2 ด้านจากปีกเวทีซ้าย-ขวา + โปรยจากด้านบนที่ `+280ms`
- ถ้าเป็น **Grand Prize:** เพิ่มคลื่นแชมเปญโกลด์อีก 3 ระลอกที่ `+680ms`, `+1180ms`, `+1750ms` (พร้อม cleanup callback ยกเลิก timer หากปิด Overlay ก่อนจบ)

### 3.5 ระบบสนับสนุนอื่นๆ
- **Cryptographic Fairness (`src/lib/random.ts`):** ใช้ `crypto.getRandomValues()` + Rejection Sampling (กำจัด Modulo Bias 100%) + Partial Fisher-Yates สุ่มผู้ชนะเสร็จก่อนเริ่มอนิเมชั่น ฟิสิกส์ไม่มีผลต่อความยุติธรรม
- **Auto-Advance Prize:** เมื่อแจกรางวัลหมวดปัจจุบันครบโควต้า ระบบเลื่อนไปยังหมวดรางวัลถัดไปที่ยังมีคงเหลือให้อัตโนมัติ
- **Keyboard Shortcuts (`src/hooks/useKeyboardShortcuts.ts`):** `Space` (เริ่มจับ / ยืนยันผลเดี่ยว), `F` (เต็มจอ), `R` (สุ่มใหม่), `M` (ปิด/เปิดเสียง) — ข้ามการทำงานอัตโนมัติเมื่อโฟกัสอยู่ใน Input/Select/Textarea
- **Dual Theme System (`dark` / `light`):** สลับผ่าน `document.documentElement.dataset.theme` และ CSS Variables `--wl-*`
- **CSV Export (`src/lib/exportCsv.ts`):** ใส่ UTF-8 BOM (`\uFEFF`) + escape quotes ถูกต้อง รองรับภาษาไทยใน Excel ทันที

---

## 4. รายละเอียดอนิเมชั่นทั้งหมด (Complete Animation Choreography)

```mermaid
sequenceDiagram
    participant Admin as ผู้จัดงาน
    participant Stage as DrawPage
    participant Loom as LoomEngine (Matter.js + Canvas)
    participant Audio as SoundManager
    participant Reveal as RevealOverlay (Framer Motion)

    Admin->>Stage: กด "เริ่มจับรางวัล" หรือ Space
    Note over Stage: สุ่มผู้ชนะแบบ Crypto ทันทีก่อนเริ่มอนิเมชั่น

    opt เฉพาะครั้งแรกของเซสชัน (Beat 0)
        Stage->>Loom: phase = "cascading" + triggerCascadeDrop() (1,100ms)
        Note over Loom: ปล่อยลูกบอลทั้งหมดร่วงลงกองจากครึ่งบนพร้อมแรงหมุน
    end

    Stage->>Loom: Beat 1: phase = "agitating" (5,000–8,000ms)
    Stage->>Audio: playDrumroll() (loop)
    Note over Loom: 0–50%: แรงลม 3 หัวเป่าส่ายซ้ายขวา ดีดลูกบอลคละทั่วตู้<br/>50–100%: ผสมแรง Vortex หมุนเป็นพายุไซโคลน + วงแหวนลม + เส้นลม + ละอองทอง

    Stage->>Loom: Beat 2: phase = "spotlight" (1,500ms / Grand 1,850ms)
    Stage->>Audio: fadeOutDrumroll(650ms) + playTension()
    Note over Loom: 0–58%: สปอตไลต์สแกนหาทั่วตู้ + หรี่ไฟลูกบอลอื่น 36%<br/>58–100%: ล็อกเป้าติดพิกัดลูกผู้ชนะ (easeOutCubic) + หรี่ไฟ 52% + วงแหวนชีพจร + Auto-Cinema Focus

    Stage->>Loom: Beat 3 & 4: phase = "ascending" + startExtraction()
    Note over Loom: Sub-phase A (Tease): ลอยมาตรงกลาง ขยายใหญ่ (Hero 2x) หมุนตัวเลขตั้งตรง + ลอยกระเพื่อม + วงแหวนประหมุน<br/>(เดี่ยว: 1,220ms / Grand 1,450ms | กลุ่ม: 560ms, stagger 240–360ms)
    Loom->>Audio: onBallShootStart() -> playSuction()
    Note over Loom: Sub-phase B (Shoot): ยิงขึ้นตรงผ่าน "ภายใน" ท่อแก้ว (easeInOutQuart, 640ms/480ms) พร้อมประกายไฟทอง
    Loom->>Stage: onBallDocked() -> แสดง Badge ลูกบอลเด้งเข้าถาดด้านบน

    Loom->>Stage: onExtractionComplete() (+180ms เดี่ยว / +420ms กลุ่ม)
    Stage->>Reveal: Beat 5: phase = "revealing"
    Stage->>Audio: playBallPop()
    Note over Reveal: 0–480ms: ลูกบอลทองขยายจากด้านบน (scale 0.16->1.08, y:-220->0, rotate:-140->140)
    Note over Reveal: 480ms+: พรมทอมือคลี่ออกแนวนอน (scaleX 0.06->1, 620ms) + Staggered Text
    Stage->>Audio: +500ms: playCelebrate(isGrand) + fireYarnConfetti(isGrand)
```

### ตารางสรุปอนิเมชั่นทุกตัวในระบบ

| ลำดับ | ชื่ออนิเมชั่น | เทคโนโลยี | ระยะเวลา & Easing | รายละเอียดการทำงาน |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Cascade Drop** | Matter.js + Canvas 2D | `1,100ms` (ครั้งแรก หรือกดปุ่มปล่อยลูกใหม่) | จัดวางลูกบอลเป็นแถวด้านบนตู้แล้วปล่อยร่วงกระแทกพื้นด้วยแรงโน้มถ่วง `y: 1.12`, ความเด้ง `restitution: 0.78`, สุ่มความเร็วต้นและแรงหมุน |
| **2** | **Stage A Wind Agitation (Multi-Jet)** | Matter.js Force + Canvas 2D | ครึ่งแรก `0–50%` ของ `windDurationSec` (`5–8s`) | หัวเป่าลม 3 จุดด้านล่างส่ายตามคลื่น `sin/cos` พ่นแรงยกขึ้น + เส้นลมโค้ง `windRibbons` 16 เส้นลอยขึ้น + ละอองไฟ `sparks` + หัวเป่าลม 3 ช่องที่ฐานเรืองแสง `#efe5ce` |
| **3** | **Stage B Cyclone Vortex** | Matter.js Force + Canvas 2D | ครึ่งหลัง `50–100%` ของ `windDurationSec` | Blend แรงแบบเนียน (`vortexBlend: 0 → 1`) เปลี่ยนเป็นแรงหมุนวนรอบจุดศูนย์กลาง + วาดวงแหวนไซโคลน 3 เส้นโค้งหมุนรอบกลางตู้ |
| **4** | **Header Phase Progress Bar** | Framer Motion (`scaleX`) | เท่ากับ `windDurationSec`, `linear` | เส้นทองเหลืองสูง `2px` วิ่งจากซ้ายไปขวาใต้แถบหัวตู้ |
| **5** | **Hunting Spotlight Sweep & Lock** | Canvas 2D (`lighter` blend) | `1,500ms` (ปกติ) / `1,850ms` (Grand) | 0–58% ส่ายลำแสงรูปกรวยจากปากท่อค้นหาทั่วตู้; 58–100% ล็อกติดพิกัดลูกผู้ชนะด้วย `easeOutCubic` + หรี่พื้นหลัง `0.36 → 0.52` + วาดลูกผู้ชนะทับบนสุดพร้อมวงแหวนชีพจร 2 ชั้น |
| **6** | **Auto-Cinema Focus** | CSS `transition-opacity` | `500ms` | ลด opacity ของ Sidebar (`35%`) และ DrawControls (`40%`) ระหว่าง `spotlight` และ `ascending` เพื่อดึงสายตาไปที่ตู้ |
| **7** | **Hero Ball Levitate & Upright Tease** | Canvas 2D (`LoomEngine`) | เดี่ยว: `1,220ms` / Grand `1,450ms`; กลุ่ม: `560ms` | ลูกผู้ชนะลอยมาจุดโชว์กลางตู้, ขยายขนาดเป็น Hero (สูงสุด `50px` radius), คลายมุมหมุนให้ตัวเลขตั้งตรง `0 rad` (`easeOutCubic`), ลอยกระเพื่อม `sin ±5px` พร้อมรัศมีทองและวงแหวนประหมุน |
| **8** | **Glass Pneumatic Tube Shoot-Up** | Canvas 2D 2-Layer Depth | เดี่ยว: `640ms` / กลุ่ม: `480ms` (`easeInOutQuart`) | ยิงลูกบอลขึ้นตรงผ่าน **ระหว่าง** `drawGlassTubeBack` และ `drawGlassTubeFront` พร้อมลดรัศมีให้พอดีปากท่อ, เส้นแรงดูดอากาศในท่อ, และหางประกายไฟทอง (Batch mode ปล่อยห่างกัน `240–360ms`) |
| **9** | **Docked Ball Tray Pop-In** | Framer Motion `AnimatePresence` | `300ms`, `cubic-bezier(0.16,1,0.3,1)` | ถาดด้านบนขยายความสูงลงมา และป้าย `#ballLabel` แต่ละลูกเด้งขึ้น (`y: 20→0, scale: 0.6→1`) |
| **10** | **Reveal Beat 1: Expanding Yarn Ball** | Framer Motion | `480ms`, `cubic-bezier(0.16,1,0.3,1)` | ลูกบอลไหมพรม SVG ลายเส้นพันไขว้ตกลงมาจากด้านบน (`y: -220→0`, `scale: 0.16→1.08`, `rotate: -140°→140°`) |
| **11** | **Reveal Beat 2: Unfurling Carpet** | Framer Motion (`scaleX`) | `620ms`, `cubic-bezier(0.16,1,0.3,1)` | ผืนพรมคลี่กางออกแนวนอน (`scaleX: 0.06 → 1`) พร้อมแกนม้วนทองเหลืองและพู่ชายพรมซ้าย-ขวา ตามด้วยข้อความ/การ์ด/แถบเวลานับถอยหลัง/ปุ่มที่ทยอย fade-up (`delay: 0.18s → 0.36s`) |
| **12** | **Yarn-Ribbon Confetti Cannons** | `canvas-confetti` (Custom SVG) | ยิงที่ `+500ms` (Grand เพิ่มคลื่น `+680 / 1180 / 1750ms`) | ปืนใหญ่ซ้าย-ขวา + โปรยจากด้านบนด้วยรูปเส้นไหมคลื่นและลายเพชรพรมในโทนสีบริษัท |
| **13** | **Claim Countdown Progress & Alerts** | CSS `transition-[width]` + Web Audio | `700ms linear` ต่อวินาที | แถบเวลาหดลงเรียบเนียน เปลี่ยนสี ทอง → เหลืองเตือน (`<=10s`) → แดง (`00:00`) พร้อมเสียงติ๊กและเสียงเตือน |
| **14** | **UI / Modal / Accessibility** | Framer Motion + CSS | `180–500ms` | `WelcomePage` fade-up, `LeaveDrawModal` scale-fade, `.btn-atelier-primary` hover lift `-1px` พร้อม `@media (prefers-reduced-motion: reduce)` |

---

## 5. ระบบสีและ Design Tokens ของ `random-lucky`

| Token | Dark Mode (ค่าเริ่มต้นเวที) | Light Mode | การใช้งาน |
| :--- | :--- | :--- | :--- |
| `--wl-bg` | `#343b53` | `#f7f6f2` | พื้นหลังหลัก (Indigo / Ivory) |
| `--wl-bg-secondary` | `#282b40` | `#ece9e0` | พื้นหลังรอง / หัวตาราง |
| `--wl-surface` | `#3f4463` | `#ffffff` | พื้นผิวการ์ด / แผงควบคุม |
| `--wl-accent` | `#af9c71` | `#af9c71` | ทองเหลืองขัด (Brushed Brass) |
| `--wl-accent-light` | `#dfd2b2` | `#343b53` | ไฮไลต์สว่าง |
| **Yarn Palette** | `#D9C5A3` (NZ Wool), `#8A9A7B` (Botanical), `#B5654A` (Isan Clay), `#2F4A5E` (Indigo) | เหมือนกัน | สีลูกบอลไหมพรม 4 เฉดในตู้ฟิสิกส์ |
