# 🏢 Virtual Office (Gather.town Clone)

เว็บแอปพลิเคชันออฟฟิศเสมือน 2D Pixel Art พร้อมระบบ **Proximity Video Chat**, **Spatial Audio**, **ห้องประชุมส่วนตัว (Private Zones)** และ **ระบบผู้เล่นหลายคนแบบเรียลไทม์ (Multiplayer Sync)**

---

## ✨ ฟีเจอร์ที่พัฒนาเสร็จสิ้นในชุดนี้

1. **2D Virtual World (Phaser 3):**
   * โลกเสมือนขนาด $1400 \times 900$ พิกเซล สไตล์ Retro 2D
   * กราฟิกตกแต่งออฟฟิศครบครัน: โต๊ะทำงานพร้อมจอคอมพิวเตอร์, เก้าอี้ทำงาน, โซฟาพักผ่อน, ตู้กดน้ำ, กระดานไวท์บอร์ด, ต้นไม้ฟอกอากาศ
   * บังคับตัวละครเดินได้ 4 ทิศทาง (WASD หรือปุ่มลูกศร) พร้อมระบบชนสิ่งกีดขวาง (Collision Detection)
   * กล้องเคลื่อนที่ตามตัวละครแบบ Smooth Lerp

2. **Realtime Multiplayer Sync (Socket.io):**
   * ระบบห้องทำงานรวม แสดงตำแหน่งผู้เล่นคนอื่นที่ออนไลน์พร้อมกันแบบเรียลไทม์
   * ป้ายชื่อ (Name Tag) และไอคอนสถานะ (ไมค์/กล้อง) ลอยเหนือหัวตัวละคร
   * การเคลื่อนที่ที่นุ่มนวลด้วย Linear Interpolation

3. **Proximity Video & Spatial Audio (WebRTC + Web Audio API):**
   * คำนวณระยะห่างระหว่างตัวละคร หากเดินเข้าใกล้กัน ($< 180$px) จะมีแถบวิดีโอของเพื่อนร่วมงานลอยขึ้นมาที่ด้านบนจออัตโนมัติ
   * ปรับระดับความดังของเสียง (Volume Gain) ตามระยะห่าง ยิ่งเดินเข้าใกล้เสียงยิ่งชัด เดินห่างเสียงยิ่งเบา
   * **Soundproof Private Rooms (ห้องประชุมเก็บเสียง):** เช่น **Boardroom A** และ **Quiet Focus Area** เมื่ออยู่ในห้องเดียวกันจะได้ยินและเห็นกันชัดเจน 100% แต่คนที่อยู่นอกห้องจะไม่ได้ยินเสียงข้างใน

4. **Interactive UI & Communication Tools (React + Tailwind CSS):**
   * **Lobby Screen:** เลือกชื่อและอวาตาร์ตัวละครก่อนเข้าออฟฟิศ
   * **Bottom Toolbar:** ควบคุมเปิด/ปิดไมค์, เปิด/ปิดกล้อง, และแชร์หน้าจอ (Screen Sharing)
   * **Dual Chat System:** สลับแชตระหว่าง "Global Office" (คุยทั้งออฟฟิศ) หรือ "This Room" (คุยเฉพาะคนที่อยู่ในห้องเดียวกัน)
   * **Online Coworkers Modal:** ตรวจสอบรายชื่อเพื่อนร่วมงานที่กำลังออนไลน์ พร้อมระบุว่าแต่ละคนอยู่ที่โซนไหน

---

## 🚀 วิธีการรันโปรเจกต์ (Quick Start)

รันคำสั่งเดียว ระบบจะสตาร์ตทั้ง **Backend Server (Socket.io + PeerJS)** บนพอร์ต `3001` และ **Vite Client** บนพอร์ต `3000`:

```bash
npm run dev
```

เปิดเว็บเบราว์เซอร์ไปที่:
👉 **http://localhost:3000**

> **เคล็ดลับสำหรับการทดสอบ Multiplayer:**  
> เปิดเบราว์เซอร์ 2 หน้าต่าง (หรือเปิดแท็บปกติ + แท็บไม่ระบุตัวตน Incognito) แล้วล็อกอินด้วยคนละชื่อ คุณจะเห็นตัวละครทั้งสองเดินเล่นและคุยวิดีโอกันได้ทันที!

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```
virtualoffice/
├── server/
│   └── index.ts               # Express + Socket.io Server + PeerJS Signaling
├── src/
│   ├── game/                  # Phaser 3 Game Engine
│   │   ├── config.ts          # การตั้งค่า Canvas และ Physics
│   │   ├── EventBus.ts        # สะพานเชื่อม Event ระหว่าง Phaser กับ React
│   │   └── scenes/
│   │       ├── BootScene.ts   # ตัวสร้าง Texture & Pixel Art ออฟฟิศและตัวละคร
│   │       └── OfficeScene.ts # แผนที่ออฟฟิศ, การเดิน, โซนห้องประชุม, และ Collision
│   ├── components/            # React UI Overlays
│   │   ├── GameCanvas.tsx     # ตัว Mount Phaser เข้ากับ React
│   │   ├── VideoOverlay.tsx   # หลอดแสดงวิดีโอของเพื่อนร่วมงานใกล้เคียง
│   │   ├── BottomToolbar.tsx  # ปุ่มไมค์, กล้อง, แชร์หน้าจอ, แชต
│   │   ├── ChatPanel.tsx      # แถบแชตข้อความ Global และ Zone
│   │   ├── ParticipantsModal.tsx # รายชื่อผู้ร่วมงานที่ออนไลน์
│   │   └── LobbyModal.tsx     # หน้าจอต้อนรับและเลือกตัวละคร
│   ├── hooks/
│   │   ├── useMultiplayer.ts  # จัดการ State และ Event ของ Socket.io
│   │   └── useWebRTC.ts       # จัดการ WebRTC Media Streams และ Spatial Audio
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── vite.config.ts
```
