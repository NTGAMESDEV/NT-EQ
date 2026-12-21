# Audio EQ Studio PRO — สำหรับ AppMint (Offline ZIP -> APK)

ไฟล์ ZIP นี้ถูกปรับโครงสร้างจาก Firefox Android Extension ให้พร้อมสำหรับสร้าง APK แบบ Offline บนแอป **AppMint** บนมือถือทันที

## สิ่งที่แก้ไขให้แล้ว
- ย้ายไฟล์หลักมาไว้ที่ **Root** ของ ZIP (ไม่มีโฟลเดอร์ครอบ)
- เปลี่ยน `popup.html` เป็น `index.html` (ไฟล์เริ่มต้นที่ AppMint ต้องการ)
- เปลี่ยน `browser.storage.local` เป็น `localStorage` เพื่อบันทึกค่า EQ ในแอป Android ได้จริง
- ตัดส่วน `browser.tabs` และ `content.js` (เฉพาะ Firefox Extension) ออก เพื่อไม่ให้เกิด Error ใน WebView
- ปรับ `style.css` ให้ยืดหยุ่นเต็มหน้าจอมือถือ (Responsive)

## วิธีสร้าง APK บนแอป AppMint
1. เปิดแอป **AppMint** บนมือถือ
2. เลือก **Create APK** → **Offline ZIP**
3. อัปโหลดไฟล์ `Audio-EQ-Studio-PRO-AppMint-Offline.zip`
4. ตั้งชื่อแอป / ไอคอน / สีธีมตามต้องการ แล้วกด **Generate APK**
