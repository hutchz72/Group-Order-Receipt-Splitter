import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { Room, RoomService } from '../core/room.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (room(); as r) {
      <section class="ticket">
        <span class="tag">รหัสห้อง ส่งให้เพื่อนเพื่อเข้าห้อง</span>
        <div class="code" [attr.aria-label]="'รหัสห้อง ' + r.roomCode">{{ r.roomCode }}</div>
        <button class="btn ghost small" (click)="copy(r.roomCode)">{{ copied() ? 'คัดลอกแล้ว' : 'คัดลอกรหัส' }}</button>
      </section>

      <section class="panel">
        @if (!editing()) {
          <div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem">
            <h1 style="margin:0">{{ r.name }}</h1>
            @if (isOwner()) { <button class="btn ghost small" (click)="startEdit(r)">เปลี่ยนชื่อ</button> }
          </div>
        } @else {
          <form (ngSubmit)="saveName(r)">
            <label for="en">ชื่อห้อง</label>
            <div class="row">
              <input id="en" name="en" maxlength="40" [(ngModel)]="draft" />
              <button class="btn" type="submit" [disabled]="!draft.trim()">บันทึกชื่อ</button>
              <button class="btn ghost" type="button" (click)="editing.set(false)">ยกเลิก</button>
            </div>
            @if (error()) { <div class="err" role="alert" style="margin-top:.6rem">{{ error() }}</div> }
          </form>
        }
      </section>

      <section class="panel">
        <h2>คนในห้อง ({{ r.members.length }})</h2>
        <ul class="members">
          @for (m of r.members; track m.id) {
            <li><span>{{ m.name }}@if (m.id === me()?.id) { (คุณ) }</span>
                @if (m.id === r.userId) { <span class="tag">เจ้าของห้อง</span> }</li>
          }
        </ul>
      </section>

      <button class="btn danger" (click)="confirmLeave.set(true)">ออกจากห้อง</button>

      @if (confirmLeave()) {
        <div class="modal-bg" (click)="confirmLeave.set(false)">
          <div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
            <h2>ออกจากห้อง "{{ r.name }}"?</h2>
            <p>ต้องใส่รหัส {{ r.roomCode }} อีกครั้งถึงจะกลับเข้ามาได้</p>
            <div class="row">
              <button class="btn ghost" (click)="confirmLeave.set(false)">อยู่ต่อ</button>
              <button class="btn danger" (click)="leave(r.roomCode)">ออกจากห้อง</button>
            </div>
          </div>
        </div>
      }
    } @else {
      <div class="panel"><h2>ไม่พบห้องนี้</h2><p>ห้องอาจถูกลบแล้ว</p>
        <button class="btn" (click)="router.navigate(['/'])">กลับหน้าหลัก</button></div>
    }`,
})
export class RoomComponent {
  private rooms = inject(RoomService);
  private auth = inject(AuthService);
  router = inject(Router);
  private code = inject(ActivatedRoute).snapshot.paramMap.get('roomCode')!;

  me = this.auth.user;
  private tick = signal(0); // รีเฟรชข้อมูลห้องหลังแก้ไข

  // 1. แปลง Observable จาก getRoomsByRoomCode ให้เป็น Signal
  room = toSignal<Room | undefined>(
    toObservable(this.tick).pipe(
      switchMap(() =>
        this.rooms.getRoomsByRoomCode(this.code).pipe(
          catchError(() => of(undefined))
        )
      )
    ),
    { initialValue: undefined }
  );

  isOwner = computed(() => this.room()?.userId === this.me()?.id);

  editing = signal(false); draft = ''; error = signal('');
  confirmLeave = signal(false); copied = signal(false);

  startEdit(r: Room) { this.draft = r.name; this.error.set(''); this.editing.set(true); }
  
  saveName(r: Room) {
  this.rooms.editRoomName(r.roomCode, this.draft).subscribe({
    next: () => {
      this.editing.set(false);
      this.tick.update(n => n + 1);
    },
    error: (err) => {
      console.error('Failed to edit room name:', err);
    }
  });
  }
  
  leave(code: string) { this.rooms.leaveRoom(code); this.router.navigate(['/']); }
  async copy(code: string) {
    try { await navigator.clipboard.writeText(code); this.copied.set(true); setTimeout(() => this.copied.set(false), 1500); } catch {}
  }
}
