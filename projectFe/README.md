# ProjectFe

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

--------------------------------------------------
- app.config.ts (HttpClient Provider): เรียก provideHttpClient() ใน providers เพื่อให้ทั้งแอปสามารถ inject HttpClient ไปยิง HTTP request ได้

- product.service.ts (Data Service):

กำหนด TypeScript interface Product ให้ตรงกับโครงสร้างข้อมูลที่ API ส่งกลับมา

สร้างคลาส ProductService (@Injectable({ providedIn: 'root' })) ใช้ inject(HttpClient) ยิง GET ไปที่ URL ของ endpoint (/api/products) และคืนค่าเป็น Observable<Product[]>

- AppComponent (UI & State Binding):

เรียก productService.getProducts().subscribe(...) ใน ngOnInit เพื่อรับข้อมูล (next) หรือเก็บข้อความแจ้งเตือนเมื่อเกิดข้อผิดพลาด (error)

นำข้อมูลไปวนลูปแสดงผลบน template (@for / @if) และแสดงรายการสินค้าบนหน้าเว็บ