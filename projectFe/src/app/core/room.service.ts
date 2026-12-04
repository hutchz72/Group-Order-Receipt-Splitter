import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Member { id: string; name: string; }
export interface Room { roomCode: string; name: string; userId: string; members: Member[]; }
export interface GetRoomsResponse {
  getAllRooms: Room[];
  getMyOwnedRooms: Room[];
}

/** Mock ห้องใน localStorage — เปลี่ยนเป็น API/WebSocket จริงภายหลัง */
@Injectable({ providedIn: 'root' })
export class RoomService {
  private auth = inject(AuthService);
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/rooms';
  private token = signal<string | null>(localStorage.getItem('auth_token'));

  private getAuthHeaders(): { headers: HttpHeaders } {
    const currentToken = this.token();
    const headers = new HttpHeaders(
      currentToken ? { Authorization: `Bearer ${currentToken}` } : {}
    );

    return { headers };
  }

  getAllRooms(): Observable<GetRoomsResponse> {
    return this.http.get<GetRoomsResponse>(this.apiUrl, this.getAuthHeaders());
  }

  getRoomsByRoomCode(code: string): Observable<Room> {
    return this.http.get<Room>(`${this.apiUrl}/${code}`, this.getAuthHeaders());
  }

  createRoom(name: string): Observable<Room> {
    const userId = this.auth.user()?.id;
    return this.http.post<Room>(this.apiUrl, { name, userId }, this.getAuthHeaders());
  }

  joinRoom(code: string): Observable<Room> {
    const userId = this.auth.user()?.id;
    return this.http.post<Room>(`${this.apiUrl}/${code}/join`, { userId }, this.getAuthHeaders());
  }

  editRoomName(code: string, newName: string): Observable<Room> {
    return this.http.put<Room>(`${this.apiUrl}/${code}`, { name: newName }, this.getAuthHeaders());
  }

  leaveRoom(code: string): Observable<void> {
    const userId = this.auth.user()?.id;
    return this.http.post<void>(`${this.apiUrl}/${code}/leave`, { userId }, this.getAuthHeaders());
  }

}
