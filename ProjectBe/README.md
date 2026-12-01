- appsettings.json (Connection String): ใส่ค่าการเชื่อมต่อ MySQL (Server, Port, Database, User, Password) เพื่อให้ .NET รู้ว่าจะต่อเข้าฐานข้อมูลตัวไหนที่เปิดดูอยู่ใน MySQL Workbench

- Program.cs (DI, EF Core และ CORS):

ลงทะเบียน AppDbContext ผ่าน AddDbContext และใช้ UseMySql(..., ServerVersion.AutoDetect(...)) เพื่อเชื่อมฐานข้อมูล MySQL

ตั้งค่า CORS (AddPolicy + UseCors) และอนุญาต origin ของ Angular (เช่น http://localhost:4200) ไม่ให้เบราว์เซอร์บล็อกการเรียก API ข้ามพอร์ต

เปิดใช้งาน Controller route (AddControllers() และ MapControllers())

- Models/Product.cs (Entity Model): สร้างคลาส Product (Id, Name, Price) และผูกกับตาราง products ในฐานข้อมูลด้วย [Table("products")] เพื่อให้ EF Core แมปคอลัมน์กับ property ของ C#

- Data/AppDbContext.cs (DbContext): สืบทอดจาก DbContext และประกาศ DbSet<Product> Products เพื่อใช้เป็นตัวแทนตาราง products สำหรับ query ข้อมูล

- Controllers/ProductsController.cs (API Endpoint): สร้าง [ApiController] ที่ route /api/products และเขียน [HttpGet] (GetAll) แบบ async/await เพื่อเรียก _db.Products.ToListAsync() ดึงข้อมูลจาก MySQL แล้วส่งกลับเป็น JSON