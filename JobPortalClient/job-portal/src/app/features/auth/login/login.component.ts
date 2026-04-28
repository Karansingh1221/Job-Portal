import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="auth-shell">
      <!-- Left Panel -->
      <div class="auth-left">
        <div class="auth-left-blob b1"></div>
        <div class="auth-left-blob b2"></div>

        <a routerLink="/" class="auth-logo">
          <svg class="logo-svg" viewBox="0 0 40 40" fill="none">
            <defs>
              <linearGradient id="alg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#06b6d4"/>
              </linearGradient>
            </defs>
            <path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5L20 3Z" fill="url(#alg)" opacity="0.15"/>
            <path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5L20 3Z" stroke="url(#alg)" stroke-width="1.5"/>
            <path d="M13 28V12L27 28V12" stroke="url(#alg)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span>Talent<span class="logo-accent">Nexus</span></span>
        </a>

        <div class="auth-left-content">
          <h1>Find work that<br><span class="gradient-text">moves you forward.</span></h1>
          <p>Access thousands of top-tier opportunities and build the career you deserve.</p>

          <div class="left-features">
            <div *ngFor="let f of leftFeatures" class="left-feature">
              <div class="lf-icon"><mat-icon>{{ f.icon }}</mat-icon></div>
              <div>
                <div class="lf-title">{{ f.title }}</div>
                <div class="lf-desc">{{ f.desc }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Panel -->
      <div class="auth-right">
        <div class="auth-form-wrap animate-scale-in">
          <div class="form-header text-center">
            <h2>Welcome back</h2>
            <p class="text-sub mt-8">Sign in to continue to TalentNexus</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="login()" class="auth-form">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Email address</mat-label>
              <input matInput type="email" formControlName="email" autocomplete="email" />
              <mat-icon matSuffix>mail_outline</mat-icon>
              <mat-error *ngIf="form.get('email')?.hasError('required')">Email is required</mat-error>
              <mat-error *ngIf="form.get('email')?.hasError('email')">Enter a valid email</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Password</mat-label>
              <input matInput [type]="showPw ? 'text' : 'password'" formControlName="password" autocomplete="current-password" />
              <button type="button" mat-icon-button matSuffix (click)="showPw = !showPw">
                <mat-icon>{{ showPw ? 'visibility' : 'visibility_off' }}</mat-icon>
              </button>
              <mat-error *ngIf="form.get('password')?.hasError('required')">Password is required</mat-error>
            </mat-form-field>

            <div class="form-row flex justify-between items-center">
              <a routerLink="/auth/forgot-password" class="forgot-link">Forgot password?</a>
            </div>

            <button mat-raised-button color="primary" class="submit-btn w-full" type="submit" [disabled]="loading || form.invalid">
              <mat-spinner *ngIf="loading" diameter="20" class="btn-spinner"></mat-spinner>
              <span *ngIf="!loading">Sign In Securely</span>
            </button>

            <div *ngIf="error" class="error-alert">
              <mat-icon>error_outline</mat-icon> {{ error }}
            </div>

            <p class="form-footer text-center">
              Don't have an account?
              <a routerLink="/auth/register" class="register-link">Create one</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes blob-morph {
      0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
      50% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.94) translateY(12px); }
      to   { opacity: 1; transform: scale(1) translateY(0); }
    }

    /* ── Shell ── */
    .auth-shell {
      min-height: 100vh; display: flex;
    }

    /* ── Left ── */
    .auth-left {
      flex: 1; position: relative; overflow: hidden;
      background: linear-gradient(135deg, #f0f4ff 0%, #ede9fe 50%, #e0f2fe 100%);
      display: flex; flex-direction: column; justify-content: center;
      padding: 48px 56px;
    }
    .auth-left-blob {
      position: absolute; pointer-events: none; filter: blur(80px); opacity: 0.25;
      animation: blob-morph 12s ease-in-out infinite;
    }
    .b1 { width: 500px; height: 500px; background: radial-gradient(circle, #a5b4fc, transparent); top: -150px; left: -150px; }
    .b2 { width: 400px; height: 400px; background: radial-gradient(circle, #7dd3fc, transparent); bottom: -100px; right: -100px; animation-delay: -6s; }

    .auth-logo {
      display: flex; align-items: center; gap: 10px;
      text-decoration: none; margin-bottom: 64px; position: relative; z-index: 2;
    }
    .logo-svg { width: 36px; height: 36px; filter: drop-shadow(0 0 8px rgba(99,102,241,0.5)); }
    .auth-logo span { font-size: 1.25rem; font-weight: 800; color: #0f172a; font-family: 'Poppins', sans-serif; }
    .logo-accent {
      background: linear-gradient(90deg, #6366f1, #06b6d4);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
    }

    .auth-left-content { position: relative; z-index: 2; }
    .auth-left-content h1 { font-size: 2.6rem; line-height: 1.1; margin-bottom: 16px; color: #0f172a; }
    .auth-left-content p { font-size: 1rem; color: #64748b; margin-bottom: 40px; line-height: 1.7; }

    .left-features { display: flex; flex-direction: column; gap: 20px; }
    .left-feature { display: flex; align-items: flex-start; gap: 14px; }
    .lf-icon {
      width: 44px; height: 44px; border-radius: 12px;
      background: rgba(99,102,241,0.10); border: 1px solid rgba(99,102,241,0.15);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .lf-icon mat-icon { color: #6366f1; font-size: 22px; width: 22px; height: 22px; }
    .lf-title { font-size: 0.9rem; font-weight: 700; color: #0f172a; margin-bottom: 2px; }
    .lf-desc  { font-size: 0.8rem; color: #64748b; }

    /* ── Right ── */
    .auth-right {
      width: 480px; background: #ffffff;
      border-left: 1px solid #f1f5f9;
      display: flex; align-items: center; justify-content: center;
      padding: 48px 40px;
    }
    .auth-form-wrap {
      width: 100%;
      animation: scaleIn 0.5s cubic-bezier(0.16,1,0.3,1) both;
    }
    .form-header h2 { font-size: 1.9rem; font-weight: 800; letter-spacing: -0.5px; color: #0f172a; }

    .auth-form { display: flex; flex-direction: column; gap: 8px; margin-top: 32px; }

    .form-row { margin-bottom: 8px; }
    .forgot-link { font-size: 0.82rem; color: #6366f1; text-decoration: none; }
    .forgot-link:hover { text-decoration: underline; }

    .submit-btn {
      height: 52px !important; font-size: 1rem !important; margin-top: 8px;
      letter-spacing: 0.3px;
    }
    .btn-spinner { display: inline-block; }

    .error-alert {
      display: flex; align-items: center; gap: 8px;
      padding: 12px 16px; border-radius: 10px;
      background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2);
      color: #f87171; font-size: 0.875rem; font-weight: 500;
    }
    .error-alert mat-icon { font-size: 18px; width: 18px; height: 18px; }

    .form-footer { font-size: 0.875rem; color: #64748b; margin-top: 16px; }
    .register-link { color: #6366f1; font-weight: 700; text-decoration: none; }
    .register-link:hover { text-decoration: underline; }

    @media (max-width: 900px) { .auth-left { display: none; } .auth-right { width: 100%; border: none; } }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snack = inject(MatSnackBar);

  loading = false;
  error = '';
  showPw = false;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  leftFeatures = [
    { icon: 'search', title: 'Smart Job Discovery', desc: 'AI-powered search across 10,000+ live openings.' },
    { icon: 'description', title: 'Resume Builder', desc: 'Create ATS-friendly resumes that stand out.' },
    { icon: 'track_changes', title: 'Real-time Tracking', desc: 'Monitor every application status in one dashboard.' },
  ];

  login() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const { email, password } = this.form.value;
    this.auth.login({ email: email!, password: password! }).subscribe({
      next: () => {
        this.loading = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/';
        this.router.navigateByUrl(returnUrl);
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Login failed. Please check your credentials.';
      }
    });
  }
}
