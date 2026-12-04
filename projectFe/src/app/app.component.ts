import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="shell">
      <header class="topbar">
        <span class="brand">แยกบิลกับเพื่อน</span>
        @if (auth.user(); as u) {
          <span>{{ u.name }} · <button class="link" (click)="logout()">ออกจากระบบ</button></span>
        }
      </header>
      <router-outlet />
    </div>`,
})
export class AppComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  logout() { this.auth.logout(); this.router.navigate(['/login']); }
}
