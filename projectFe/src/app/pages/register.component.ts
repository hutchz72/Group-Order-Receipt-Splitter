import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <form class="panel" (ngSubmit)="submit()">
      <h1>สมัครสมาชิก</h1>
      <p>ชื่อที่ใส่จะแสดงให้เพื่อนเห็นในห้อง</p>
      <label for="name">ชื่อที่แสดง</label>
      <input id="name" name="name" autocomplete="nickname" [(ngModel)]="name" required />
      <label for="username">ชื่อผู้ใช้</label>
      <input id="username" name="username" type="text" autocomplete="username" [(ngModel)]="username" required />
      <label for="pw">รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)</label>
      <input id="pw" name="pw" type="password" autocomplete="new-password" [(ngModel)]="password" required />
      <label for="pw2">ยืนยันรหัสผ่าน</label>
      <input id="pw2" name="pw2" type="password" autocomplete="new-password" [(ngModel)]="confirm" required />
      @if (error()) { <div class="err" role="alert">{{ error() }}</div> }
      <button class="btn" type="submit" [disabled]="!name.trim() || !username || !password || !confirm">สมัครสมาชิก</button>
      <p style="margin:1rem 0 0">มีบัญชีแล้ว? <a routerLink="/login" class="link">เข้าสู่ระบบ</a></p>
    </form>`,
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  name = ''; username = ''; password = ''; confirm = ''; error = signal('');
  submit() {
    if (this.password.length < 6) return this.error.set('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
    if (this.password !== this.confirm) return this.error.set('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
    this.auth.register(this.name.trim(), this.username, this.password).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => this.error.set(err)
    });
  }
}
