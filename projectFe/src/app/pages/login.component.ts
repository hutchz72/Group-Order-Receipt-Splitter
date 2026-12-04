import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <form class="panel" (ngSubmit)="submit()">
      <h1>เข้าสู่ระบบ</h1>
      <p>เข้าห้องของโต๊ะอาหารและดูยอดที่ต้องจ่าย</p>
      <label for="username">ชื่อผู้ใช้</label>
      <input id="username" name="username" type="text" autocomplete="username" [(ngModel)]="username" required />
      <label for="pw">รหัสผ่าน</label>
      <input id="pw" name="pw" type="password" autocomplete="current-password" [(ngModel)]="password" required />
      @if (error()) { <div class="err" role="alert">{{ error() }}</div> }
      <button class="btn" type="submit" [disabled]="!username || !password">เข้าสู่ระบบ</button>
      <p style="margin:1rem 0 0">ยังไม่มีบัญชี? <a routerLink="/register" class="link">สมัครสมาชิก</a></p>
    </form>`,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  username = ''; password = ''; error = signal('');
  submit() {
  this.auth.login(this.username, this.password).subscribe({
    next: () => this.router.navigate(['/']),
    error: () => this.error.set('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')
  });
}
}
