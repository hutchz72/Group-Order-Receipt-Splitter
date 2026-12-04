import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { Room, RoomService } from '../core/room.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="panel">
      <div class="tabs" role="tablist">
        <button type="button" role="tab" [attr.aria-selected]="tab() === 'join'" (click)="setTab('join')">เข้าห้อง</button>
        <button type="button" role="tab" [attr.aria-selected]="tab() === 'create'" (click)="setTab('create')">สร้างห้อง</button>
      </div>

      @if (tab() === 'join') {
        <form (ngSubmit)="join()">
          <h2>ใส่รหัสห้อง 6 หลัก</h2>
          <p>ขอรหัสจากเพื่อนที่สร้างห้อง</p>
          <div class="row">
            <input name="code" inputmode="text" maxlength="6" placeholder="ABC123" aria-label="รหัสห้อง"
                   style="font-family:var(--mono);letter-spacing:.2em" [ngModel]="code()" (ngModelChange)="onCode($event)" />
            <button class="btn" type="submit" [disabled]="code().length !== 6">เข้าห้อง</button>
          </div>
          @if (error()) { <div class="err" role="alert" style="margin-top:.6rem">{{ error() }}</div> }
        </form>
      } @else {
        <form (ngSubmit)="create()">
          <h2>ตั้งชื่อห้อง</h2>
          <p>เช่น ชื่อร้านหรือมื้อที่กินด้วยกัน</p>
          <label for="rn">ชื่อห้อง</label>
          <input id="rn" name="rn" maxlength="40" placeholder="หมูกระทะเย็นวันศุกร์" [(ngModel)]="roomName" />
          <button class="btn" type="submit" [disabled]="!roomName.trim()">สร้างห้อง</button>
          @if (error()) { <div class="err" role="alert" style="margin-top:.6rem">{{ error() }}</div> }
        </form>
      }
    </div>
    
     @if (tab() === 'join') {
    <div class="panel" style="margin-top:1rem">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h2 style="margin:0">ห้องของฉัน ({{ myRooms().length }})</h2>
        <button type="button" class="btn ghost small" (click)="refreshRooms()">รีเฟรช</button>
      </div>
      @if (myRooms().length === 0) {
        <p>ยังไม่มีห้องที่คุณสร้าง</p>
      } @else {
        <ul class="members">
          @for (r of myRooms(); track r.roomCode) {
            <li style="display:flex;justify-content:space-between;align-items:center;gap:.5rem">
              <div>
                <strong>{{ r.name }}</strong>
                <span class="tag" style="margin-left:.4rem">ห้องของเรา</span>
                <div style="font-family:var(--mono);font-size:.85rem">รหัส: {{ r.roomCode }}</div>
              </div>
              <button type="button" class="btn small" (click)="openRoom(r.roomCode)">เข้าห้อง</button>
            </li>
          }
        </ul>
      }
    </div>

    <div class="panel" style="margin-top:1rem">
      <h2 style="margin-top:0">ห้องทั้งหมด ({{ allRooms().length }})</h2>
      @if (allRooms().length === 0) {
        <p>ยังไม่มีห้องในระบบ</p>
      } @else {
        <ul class="members">
          @for (r of allRooms(); track r.roomCode) {
            <li style="display:flex;justify-content:space-between;align-items:center;gap:.5rem">
              <div>
                <strong>{{ r.name }}</strong>
                @if (isMyRoom(r)) {
                  <span class="tag" style="margin-left:.4rem">ห้องของเรา</span>
                }
                <div style="font-family:var(--mono);font-size:.85rem">รหัส: {{ r.roomCode }}</div>
              </div>
              @if (isMyRoom(r)) {
                <button type="button" class="btn ghost small" (click)="openRoom(r.roomCode)">เปิดห้อง</button>
              } @else {
                <button type="button" class="btn small" (click)="joinByCode(r.roomCode)">เข้าร่วม</button>
              }
            </li>
          }
        </ul>
      }
    </div>
    }
             
  `,
})


export class LobbyComponent {
  private rooms = inject(RoomService);
  private auth = inject(AuthService);
  private router = inject(Router);

  me = this.auth.user;
  private tick = signal(0);

  tab = signal<'join' | 'create'>('join');
  code = signal(''); error = signal(''); roomName = '';

private roomsResponse = toSignal(
  toObservable(this.tick).pipe(
    switchMap(() =>
      this.rooms.getAllRooms().pipe(
        catchError(() =>
          of({ getAllRooms: [] as Room[], getMyOwnedRooms: [] as Room[] })
        )
      )
    )
  ),
  { initialValue: { getAllRooms: [] as Room[], getMyOwnedRooms: [] as Room[] } }
);

  allRooms = computed(() => this.roomsResponse().getAllRooms);
  myRooms = computed(() => this.roomsResponse().getMyOwnedRooms);

  isMyRoom(room: Room): boolean {
    return room.userId === this.me()?.id;
  }

  refreshRooms() {
    this.tick.update(n => n + 1);
  }

  setTab(t: 'join' | 'create') { this.tab.set(t); this.error.set(''); }
  onCode(v: string) {
    this.code.set(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
    this.error.set('');
  }

  openRoom(code: string) {
    this.router.navigate(['/room', code]);
  }

  joinByCode(code: string) {
    this.error.set('');
    this.rooms.joinRoom(code).subscribe({
      next: () => this.router.navigate(['/room', code]),
      error: () => this.error.set('เข้าร่วมห้องไม่สำเร็จ')
    });
  }

  join() {
    const code = this.code();
    this.rooms.joinRoom(code).subscribe({
      next: () => this.router.navigate(['/room', code]),
      error: () => this.error.set('เข้าห้องไม่สำเร็จ กรุณาตรวจสอบรหัสห้อง')
    });
  }

  create() {
    this.error.set('');
    this.rooms.createRoom(this.roomName.trim()).subscribe({
      next: room => {
        this.tick.update(n => n + 1);
        this.router.navigate(['/room', room.roomCode]);
      },
      error: () => this.error.set('สร้างห้องไม่สำเร็จ')
    });
  }
}