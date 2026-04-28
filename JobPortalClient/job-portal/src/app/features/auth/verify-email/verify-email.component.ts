import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="verify-shell">
      <div class="verify-card">

        <!-- Icon -->
        <div class="verify-icon">
          <mat-icon>mark_email_unread</mat-icon>
        </div>

        <h2>Verify your email</h2>
        <p class="verify-sub">
          We sent a 6-digit code to<br>
          <strong>{{ email }}</strong>
        </p>

        <!-- OTP input -->
        <form [formGroup]="form" (ngSubmit)="verify()">
          <div class="otp-row">
            <input *ngFor="let i of [0,1,2,3,4,5]"
              type="text" maxlength="1" inputmode="numeric" pattern="[0-9]"
              class="otp-box"
              [id]="'otp-' + i"
              (input)="onInput($event, i)"
              (keydown)="onKeydown($event, i)"
              (paste)="onPaste($event)"
              autocomplete="one-time-code">
          </div>

          <div class="error-msg" *ngIf="errorMsg">{{ errorMsg }}</div>

          <button type="submit" class="verify-btn" [disabled]="loading || code.length < 6">
            <mat-spinner diameter="18" *ngIf="loading"></mat-spinner>
            <mat-icon *ngIf="!loading">verified</mat-icon>
            {{ loading ? 'Verifying...' : 'Verify Email' }}
          </button>
        </form>

        <!-- Resend -->
        <div class="resend-row">
          <span class="resend-text">Didn't receive the code?</span>
          <button class="resend-btn" (click)="resend()" [disabled]="resendCooldown > 0 || resending">
            <mat-spinner diameter="14" *ngIf="resending"></mat-spinner>
            {{ resendCooldown > 0 ? 'Resend in ' + resendCooldown + 's' : 'Resend code' }}
          </button>
        </div>

        <a routerLink="/auth/login" class="back-link">
          <mat-icon>arrow_back</mat-icon> Back to login
        </a>
      </div>
    </div>
  `,
  styles: [`
    .verify-shell {
      min-height: calc(100vh - 64px);
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
      padding: 24px;
    }

    .verify-card {
      background: white; border-radius: 20px;
      padding: 48px 40px; width: 100%; max-width: 440px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.1);
      text-align: center;
    }

    .verify-icon {
      width: 72px; height: 72px; border-radius: 20px;
      background: linear-gradient(135deg, #dbeafe, #bfdbfe);
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 24px;
    }
    .verify-icon mat-icon { font-size: 36px; width: 36px; height: 36px; color: #1d4ed8; }

    h2 { font-size: 1.6rem; font-weight: 800; color: #0f172a; margin-bottom: 10px; }
    .verify-sub { color: #64748b; font-size: 0.9rem; line-height: 1.6; margin-bottom: 32px; }
    .verify-sub strong { color: #0f172a; }

    /* OTP boxes */
    .otp-row { display: flex; gap: 10px; justify-content: center; margin-bottom: 24px; }
    .otp-box {
      width: 52px; height: 60px; border-radius: 12px;
      border: 2px solid #e2e8f0; background: #f8fafc;
      font-size: 1.5rem; font-weight: 700; color: #0f172a;
      text-align: center; outline: none;
      transition: all 0.2s; font-family: 'Inter', monospace;
    }
    .otp-box:focus { border-color: #2563eb; background: #fff; box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }
    .otp-box.filled { border-color: #2563eb; background: #eff6ff; }

    .error-msg { color: #ef4444; font-size: 0.82rem; margin-bottom: 16px; }

    .verify-btn {
      width: 100%; height: 50px; border-radius: 12px;
      background: linear-gradient(135deg, #1d4ed8, #2563eb);
      color: #fff; border: none; font-size: 0.95rem; font-weight: 700;
      cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
      font-family: 'Inter', sans-serif; transition: all 0.2s;
      box-shadow: 0 4px 14px rgba(37,99,235,0.3); margin-bottom: 20px;
    }
    .verify-btn:hover:not(:disabled) { transform: translateY(-1px); }
    .verify-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .verify-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }

    .resend-row { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 20px; }
    .resend-text { font-size: 0.82rem; color: #94a3b8; }
    .resend-btn {
      background: none; border: none; cursor: pointer;
      font-size: 0.82rem; font-weight: 600; color: #2563eb;
      display: flex; align-items: center; gap: 4px;
      font-family: 'Inter', sans-serif;
    }
    .resend-btn:disabled { color: #94a3b8; cursor: not-allowed; }

    .back-link {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 0.82rem; color: #64748b; text-decoration: none;
    }
    .back-link:hover { color: #2563eb; }
    .back-link mat-icon { font-size: 16px; width: 16px; height: 16px; }
  `]
})
export class VerifyEmailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  email = '';
  code = '';
  loading = false;
  resending = false;
  resendCooldown = 0;
  errorMsg = '';
  form = this.fb.group({ code: [''] });

  private cooldownTimer: any;

  ngOnInit(): void {
    this.email = this.route.snapshot.queryParams['email'] ?? '';
    if (!this.email) this.router.navigate(['/auth/register']);
    // Start resend cooldown (60s after registration)
    this.startCooldown(60);
  }

  onInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '');
    input.value = val;

    // Move to next box
    if (val && index < 5) {
      const next = document.getElementById(`otp-${index + 1}`) as HTMLInputElement;
      next?.focus();
    }

    this.collectCode();
  }

  onKeydown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace') {
      const input = event.target as HTMLInputElement;
      if (!input.value && index > 0) {
        const prev = document.getElementById(`otp-${index - 1}`) as HTMLInputElement;
        prev?.focus();
        prev && (prev.value = '');
      }
      this.collectCode();
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const text = event.clipboardData?.getData('text') ?? '';
    const digits = text.replace(/\D/g, '').slice(0, 6);
    digits.split('').forEach((d, i) => {
      const box = document.getElementById(`otp-${i}`) as HTMLInputElement;
      if (box) box.value = d;
    });
    // Focus last filled box
    const lastIdx = Math.min(digits.length - 1, 5);
    (document.getElementById(`otp-${lastIdx}`) as HTMLInputElement)?.focus();
    this.collectCode();
  }

  private collectCode(): void {
    let code = '';
    for (let i = 0; i < 6; i++) {
      const box = document.getElementById(`otp-${i}`) as HTMLInputElement;
      code += box?.value ?? '';
      if (box) box.classList.toggle('filled', !!box.value);
    }
    this.code = code;
    this.errorMsg = '';
  }

  verify(): void {
    if (this.code.length < 6) return;
    this.loading = true;
    this.errorMsg = '';

    this.http.get<any>(`${environment.apiUrl}/auth/verify-email?token=${encodeURIComponent(this.code)}`).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.snack.open('Email verified! You can now sign in.', 'OK', { duration: 5000 });
          this.router.navigate(['/auth/login']);
        } else {
          this.errorMsg = res.message ?? 'Verification failed';
        }
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message ?? err.error?.error ?? 'Invalid or expired code. Please try again.';
      }
    });
  }

  resend(): void {
    if (this.resendCooldown > 0 || !this.email) return;
    this.resending = true;
    // Call forgot-password style resend — backend sends a new code
    this.http.post<any>(`${environment.apiUrl}/auth/resend-verification`, { email: this.email }).subscribe({
      next: () => {
        this.resending = false;
        this.snack.open('New verification code sent!', 'OK', { duration: 4000 });
        this.startCooldown(60);
        // Clear OTP boxes
        for (let i = 0; i < 6; i++) {
          const box = document.getElementById(`otp-${i}`) as HTMLInputElement;
          if (box) { box.value = ''; box.classList.remove('filled'); }
        }
        this.code = '';
        (document.getElementById('otp-0') as HTMLInputElement)?.focus();
      },
      error: () => {
        this.resending = false;
        this.snack.open('Failed to resend. Try again.', 'Close', { duration: 3000 });
      }
    });
  }

  private startCooldown(seconds: number): void {
    this.resendCooldown = seconds;
    clearInterval(this.cooldownTimer);
    this.cooldownTimer = setInterval(() => {
      this.resendCooldown--;
      if (this.resendCooldown <= 0) clearInterval(this.cooldownTimer);
    }, 1000);
  }
}
