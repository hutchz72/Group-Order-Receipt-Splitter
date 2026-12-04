# Angular UI: login / register / ห้อง

Angular 17+ (standalone components + signals). คัดลอกโฟลเดอร์ `src/` ไปวางทับโปรเจกต์ที่สร้างด้วย `ng new`

ต้องมีใน `app.config.ts`:  `provideRouter(routes)`
และใน `main.ts`: `bootstrapApplication(AppComponent, appConfig)`

ข้อมูลทั้งหมดเป็น mock ใน localStorage (core/auth.service.ts, core/room.service.ts)
เปลี่ยนเป็น HttpClient / WebSocket ได้โดยไม่ต้องแก้หน้าจอ
