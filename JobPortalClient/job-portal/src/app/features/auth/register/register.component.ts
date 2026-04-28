import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="auth-shell">

      <!-- Left panel -->
      <div class="auth-left">
        <div class="auth-left-inner">
          <a routerLink="/" class="auth-logo">
            <div class="logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M20 7H4C2.9 7 2 7.9 2 9V19C2 20.1 2.9 21 4 21H20C21.1 21 22 20.1 22 19V9C22 7.9 21.1 7 20 7Z" fill="white" opacity="0.9"/>
                <path d="M16 7V5C16 3.9 15.1 3 14 3H10C8.9 3 8 3.9 8 5V7" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
                <circle cx="12" cy="14" r="2" fill="#0f172a" opacity="0.6"/>
              </svg>
            </div>
            <span>JobPortal Enterprise</span>
          </a>

          <div class="auth-left-content">
            <h1>Start your journey<br><span class="left-accent">today.</span></h1>
            <p>Join 50,000+ professionals and companies who trust JobPortal to make great career connections happen.</p>

            <div class="stats-grid">
              <div *ngFor="let stat of stats" class="stat-box">
                <div class="stat-val">{{ stat.value }}</div>
                <div class="stat-lbl">{{ stat.label }}</div>
              </div>
            </div>
          </div>

          <div class="auth-trust">
            <div class="trust-label">Trusted by companies like</div>
            <div class="trust-logos">
              <div *ngFor="let c of companies" class="trust-logo">{{ c }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right panel -->
      <div class="auth-right">
        <div class="auth-form-wrap">
          <div class="form-header">
            <h2>Create your account</h2>
            <p>Get started in under 2 minutes</p>
          </div>

          <!-- Role selector -->
          <div class="role-selector">
            <button type="button" class="role-btn" [class.active]="selectedRole() === 'JobSeeker'" (click)="selectRole('JobSeeker')">
              <div class="role-btn-icon seeker-icon">
                <mat-icon>person_search</mat-icon>
              </div>
              <div class="role-btn-text">
                <div class="role-btn-title">Job Seeker</div>
                <div class="role-btn-desc">Find & apply for jobs</div>
              </div>
              <mat-icon class="role-check" *ngIf="selectedRole() === 'JobSeeker'">check_circle</mat-icon>
            </button>
            <button type="button" class="role-btn" [class.active]="selectedRole() === 'Recruiter'" (click)="selectRole('Recruiter')">
              <div class="role-btn-icon recruiter-icon">
                <mat-icon>business_center</mat-icon>
              </div>
              <div class="role-btn-text">
                <div class="role-btn-title">Recruiter</div>
                <div class="role-btn-desc">Post jobs & hire talent</div>
              </div>
              <mat-icon class="role-check" *ngIf="selectedRole() === 'Recruiter'">check_circle</mat-icon>
            </button>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <!-- Email -->
            <div class="field-group">
              <label class="field-label">Email address</label>
              <div class="field-wrap" [class.field-error]="form.get('email')?.invalid && form.get('email')?.touched">
                <mat-icon class="field-icon">email</mat-icon>
                <input type="email" placeholder="you@company.com" formControlName="email" class="field-input" autocomplete="email">
              </div>
              <span class="error-msg" *ngIf="form.get('email')?.hasError('required') && form.get('email')?.touched">Email is required</span>
              <span class="error-msg" *ngIf="form.get('email')?.hasError('email') && form.get('email')?.touched">Enter a valid email</span>
            </div>

            <!-- Password -->
            <div class="field-group">
              <label class="field-label">Password</label>
              <div class="field-wrap" [class.field-error]="form.get('password')?.invalid && form.get('password')?.touched">
                <mat-icon class="field-icon">lock</mat-icon>
                <input [type]="showPwd ? 'text' : 'password'" placeholder="Min 6 characters" formControlName="password" class="field-input" autocomplete="new-password">
                <button type="button" class="pwd-toggle" (click)="showPwd = !showPwd">
                  <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
              <span class="error-msg" *ngIf="form.get('password')?.hasError('required') && form.get('password')?.touched">Password is required</span>
              <span class="error-msg" *ngIf="form.get('password')?.hasError('minlength') && form.get('password')?.touched">Minimum 6 characters required</span>
            </div>

            <!-- Terms -->
            <p class="terms-text">
              By creating an account, you agree to our
              <a href="#" class="terms-link">Terms of Service</a> and
              <a href="#" class="terms-link">Privacy Policy</a>.
            </p>

            <!-- Submit -->
            <button type="submit" class="submit-btn" [disabled]="loading || form.invalid">
              <mat-spinner diameter="18" *ngIf="loading"></mat-spinner>
              <mat-icon *ngIf="!loading">rocket_launch</mat-icon>
              {{ loading ? 'Creating account...' : 'Create Free Account' }}
            </button>
          </form>

          <div class="auth-switch">
            Already have an account?
            <a routerLink="/auth/login" class="auth-switch-link">Sign in</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-shell { display: flex; min-height: 100vh; }

    /* Left */
    .auth-left {
      flex: 1; display: flex;
      background: linear-gradient(155deg, #f0f4ff 0%, #ede9fe 40%, #e0f2fe 100%);
      position: relative; overflow: hidden;
    }
    .auth-left::before {
      content: ''; position: absolute; inset: 0;
      background-image:
        radial-gradient(ellipse at 80% 20%, rgba(99,102,241,0.12) 0%, transparent 50%),
        radial-gradient(ellipse at 20% 80%, rgba(56,189,248,0.10) 0%, transparent 50%);
    }
    .auth-left-inner {
      position: relative; z-index: 1; padding: 40px;
      display: flex; flex-direction: column; justify-content: space-between; width: 100%;
    }
    .auth-logo {
      display: flex; align-items: center; gap: 10px;
      text-decoration: none; color: #0f172a; font-weight: 800; font-size: 1rem;
    }
    .logo-icon {
      width: 36px; height: 36px; border-radius: 9px;
      background: linear-gradient(135deg, #6366f1, #38bdf8);
      display: flex; align-items: center; justify-content: center;
    }
    .auth-left-content { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 40px 0; }
    .auth-left-content h1 {
      font-size: 2.4rem; font-weight: 900; color: #0f172a;
      letter-spacing: -1px; line-height: 1.15; margin-bottom: 16px;
      font-family: 'Poppins', sans-serif;
    }
    .left-accent {
      background: linear-gradient(135deg, #6366f1, #a855f7);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .auth-left-content p { color: #475569; font-size: 1rem; margin-bottom: 32px; line-height: 1.6; }

    .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .stat-box {
      background: rgba(255,255,255,0.7); border: 1px solid rgba(99,102,241,0.12);
      border-radius: 12px; padding: 16px; text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .stat-val { font-size: 1.5rem; font-weight: 800; color: #6366f1; font-family: 'Poppins', sans-serif; }
    .stat-lbl { font-size: 0.75rem; color: #64748b; margin-top: 3px; }

    .auth-trust { }
    .trust-label { font-size: 0.75rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 10px; }
    .trust-logos { display: flex; gap: 10px; flex-wrap: wrap; }
    .trust-logo {
      background: rgba(255,255,255,0.75); border: 1px solid rgba(99,102,241,0.12);
      color: #64748b; padding: 5px 12px; border-radius: 8px;
      font-size: 0.78rem; font-weight: 600;
    }

    /* Right */
    .auth-right {
      width: 540px; background: #fff;
      display: flex; align-items: center; justify-content: center;
      padding: 40px 32px;
    }
    .auth-form-wrap { width: 100%; max-width: 440px; }
    .form-header { margin-bottom: 28px; }
    .form-header h2 { font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
    .form-header p { color: #64748b; font-size: 0.9rem; }

    /* Role selector */
    .role-selector { display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }
    .role-btn {
      display: flex; align-items: center; gap: 14px;
      padding: 14px 16px; border-radius: 12px;
      border: 2px solid #e2e8f0; background: #fff;
      cursor: pointer; transition: all 0.2s; text-align: left;
      font-family: 'Inter', sans-serif;
    }
    .role-btn:hover { border-color: #93c5fd; background: #f8fafc; }
    .role-btn.active { border-color: #2563eb; background: #eff6ff; }
    .role-btn-icon {
      width: 40px; height: 40px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .seeker-icon { background: #eff6ff; }
    .seeker-icon mat-icon { color: #2563eb; font-size: 20px; width: 20px; height: 20px; }
    .recruiter-icon { background: #f0fdf4; }
    .recruiter-icon mat-icon { color: #16a34a; font-size: 20px; width: 20px; height: 20px; }
    .role-btn-text { flex: 1; }
    .role-btn-title { font-size: 0.9rem; font-weight: 700; color: #0f172a; }
    .role-btn-desc { font-size: 0.78rem; color: #64748b; margin-top: 1px; }
    .role-check { font-size: 20px; width: 20px; height: 20px; color: #2563eb; }

    /* Fields */
    .field-group { margin-bottom: 18px; }
    .field-label { display: block; font-size: 0.8rem; font-weight: 600; color: #374151; margin-bottom: 6px; }
    .field-wrap {
      display: flex; align-items: center;
      border: 1.5px solid #e2e8f0; border-radius: 10px;
      background: #f8fafc; transition: all 0.2s; overflow: hidden;
    }
    .field-wrap:focus-within { border-color: #2563eb; background: #fff; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
    .field-wrap.field-error { border-color: #ef4444; }
    .field-icon { font-size: 18px; width: 18px; height: 18px; color: #94a3b8; padding: 0 12px; flex-shrink: 0; }
    .field-input {
      flex: 1; border: none; outline: none; background: transparent;
      font-size: 0.9rem; color: #0f172a; padding: 13px 12px 13px 0;
      font-family: 'Inter', sans-serif;
    }
    .field-input::placeholder { color: #94a3b8; }
    .pwd-toggle {
      background: none; border: none; cursor: pointer; padding: 0 12px;
      color: #94a3b8; display: flex; align-items: center;
    }
    .pwd-toggle mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .error-msg { display: block; font-size: 0.75rem; color: #ef4444; margin-top: 4px; }

    .terms-text { font-size: 0.78rem; color: #94a3b8; margin-bottom: 16px; line-height: 1.5; }
    .terms-link { color: #2563eb; text-decoration: none; }
    .terms-link:hover { text-decoration: underline; }

    .submit-btn {
      width: 100%; height: 50px; border-radius: 12px;
      background: linear-gradient(135deg, #1d4ed8, #2563eb);
      color: #fff; border: none; font-size: 0.95rem; font-weight: 700;
      cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
      font-family: 'Inter', sans-serif; transition: all 0.2s;
      box-shadow: 0 4px 14px rgba(37,99,235,0.35); margin-bottom: 20px;
    }
    .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(37,99,235,0.45); }
    .submit-btn:disabled { opacity: 0.65; cursor: not-allowed; }
    .submit-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }

    .auth-switch { text-align: center; font-size: 0.875rem; color: #64748b; }
    .auth-switch-link { color: #2563eb; font-weight: 700; text-decoration: none; }
    .auth-switch-link:hover { text-decoration: underline; }

    @media (max-width: 900px) { .auth-left { display: none; } .auth-right { width: 100%; } }
    @media (max-width: 480px) { .auth-right { padding: 24px 16px; } }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  loading = false; showPwd = false;
  selectedRole = signal<'JobSeeker' | 'Recruiter'>('JobSeeker');

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['JobSeeker', Validators.required]
  });

  stats = [
    { value: '50K+', label: 'Professionals' },
    { value: '10K+', label: 'Live Jobs' },
    { value: '500+', label: 'Companies' },
    { value: '95%', label: 'Placed' },
  ];
  companies = ['Google', 'Stripe', 'Zomato', 'Swiggy'];

  selectRole(role: 'JobSeeker' | 'Recruiter') {
    this.selectedRole.set(role);
    this.form.patchValue({ role });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.auth.register(this.form.value as any).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          // Redirect to email verification page with the registered email
          const email = this.form.value.email ?? '';
          this.router.navigate(['/auth/verify-email'], { queryParams: { email } });
        }
      },
      error: err => {
        this.loading = false;
        this.snack.open(err.error?.message ?? 'Registration failed', 'Close', { duration: 4000 });
      }
    });
  }
}
