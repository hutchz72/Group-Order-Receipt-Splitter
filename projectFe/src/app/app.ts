import { Component, signal, inject } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { Product, ProductService } from '../products/product.service.js'

@Component({ //decorator ของคอมโพเนนต์หลักของแอปพลิเคชัน Angular โดยใช้ @Component เพื่อบอกว่า class นี้เป็นคอมโพเนนต์และกำหนดค่าต่างๆ ของคอมโพเนนต์
  imports: [],
  selector: 'app-root', //ส่วนกำหนดชื่อของคอมโพเนนต์หลักของแอปพลิเคชัน Angular โดยใช้ selector เป็น 'app-root' ซึ่งจะถูกใช้ในไฟล์ index.html เพื่อแสดงผลคอมโพเนนต์หลักนี้
  styleUrl: './app.css', //ส่วนกำหนดสไตล์ของคอมโพเนนต์หลักของแอปพลิเคชัน Angular โดยใช้ไฟล์ CSS ที่กำหนดไว้ใน styleUrl
  templateUrl: './app.html', //ส่วนแสดงผลของคอมโพเนนต์หลักของแอปพลิเคชัน Angular โดยใช้ไฟล์ HTML ที่กำหนดไว้ใน templateUrl
})
export class App {
  // protected readonly title = signal('projectFe');
  // name = "projectFe";
  // age = 25;
  private productService = inject(ProductService);
  products: Product[] = [];
  errorMsg = '';

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (data) => (this.products = data),
      error: () => (this.errorMsg = 'ดึงข้อมูลจาก Backend ไม่สำเร็จ')
    });
  }
}
