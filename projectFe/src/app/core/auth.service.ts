import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface User { id: string; name: string; token: string; }

/** Mock auth เก็บใน localStorage — เปลี่ยนเป็น HttpClient เรียก API จริงได้ที่ login()/register() */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/auth';

  private token = signal<string | null>(localStorage.getItem('token'));
  isLoggedIn = computed(() => !!this.token());

  login(username: string, password: string) {
    return this.http
    .post<User>(`${this.apiUrl}/login`, { username, password })
    .pipe(tap(response => {localStorage
    .setItem('auth_token', response.token); this.token.set(response.token);}));

  }

  register(name: string, username: string, password: string) {
    return this.http.post<User>(`${this.apiUrl}/register`, { name, username, password });
  }
   
  logout() {
    localStorage.removeItem('auth_token');
    this.token.set(null);
  }

  user = computed<User | null>(() => {
  const token = this.token();
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      id: payload.sub,
      name: payload.name,
      token,
    };
  } catch {
    return null;
  }
});
}
