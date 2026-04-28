import { Component, inject, HostListener, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatRippleModule } from '@angular/material/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatMenuModule, MatDividerModule, MatRippleModule],
  template: `
    <header class="navbar" [class.scrolled]="scrolled()">
      <div class="nav-inner">

        <!-- Animated Brand Logo -->
        <a routerLink="/" class="brand">
          <div class="brand-logo-wrap">
            <svg class="brand-svg" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#6366f1"/>
                  <stop offset="100%" stop-color="#06b6d4"/>
                </linearGradient>
                <linearGradient id="lg2" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#8b5cf6"/>
                  <stop offset="100%" stop-color="#06b6d4"/>
                </linearGradient>
              </defs>
              <!-- Hexagon base -->
              <path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5L20 3Z" fill="url(#lg1)" opacity="0.15"/>
              <path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5L20 3Z" stroke="url(#lg1)" stroke-width="1.5"/>
              <!-- N letter paths -->
              <path d="M13 28V12L27 28V12" stroke="url(#lg2)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <!-- Glow dot -->
              <circle cx="20" cy="20" r="2.5" fill="url(#lg1)" opacity="0.9"/>
            </svg>
            <div class="logo-pulse"></div>
          </div>
          <div class="brand-text">
            <span class="brand-name">Talent<span class="brand-accent">Nexus</span></span>
            <span class="brand-tag">Enterprise Platform</span>
          </div>
        </a>

        <!-- Center Nav Links -->
        <nav class="nav-links">
          <a routerLink="/jobs" routerLinkActive="active" [routerLinkActiveOptions]="{exact:false}" class="nav-link">
            <mat-icon>explore</mat-icon> Explore Jobs
          </a>

          <ng-container *ngIf="auth.isLoggedIn">
            <a *ngIf="auth.role === 'JobSeeker'" routerLink="/seeker/dashboard" routerLinkActive="active" class="nav-link">
              <mat-icon>dashboard</mat-icon> Dashboard
            </a>
            <a *ngIf="auth.role === 'JobSeeker'" routerLink="/seeker/resumes" routerLinkActive="active" class="nav-link">
              <mat-icon>description</mat-icon> Resumes
            </a>
            <a *ngIf="auth.role === 'Recruiter'" routerLink="/recruiter/dashboard" routerLinkActive="active" class="nav-link">
              <mat-icon>business_center</mat-icon> Studio
            </a>
            <a *ngIf="auth.role === 'Admin'" routerLink="/admin/dashboard" routerLinkActive="active" class="nav-link">
              <mat-icon>admin_panel_settings</mat-icon> Admin
            </a>
          </ng-container>
        </nav>

        <div class="nav-spacer"></div>

        <!-- Right Actions -->
        <div class="nav-actions">
          <ng-container *ngIf="!auth.isLoggedIn">
            <a routerLink="/auth/login" class="nav-link sign-in-link">Sign In</a>
            <a routerLink="/auth/register" class="cta-btn" matRipple>
              <span class="cta-inner">
                Join Free <mat-icon>arrow_forward</mat-icon>
              </span>
            </a>
          </ng-container>

          <ng-container *ngIf="auth.isLoggedIn">
            <span class="role-badge role-{{ auth.role | lowercase }}">
              <span class="role-dot"></span>{{ auth.role }}
            </span>

            <button class="avatar-btn" [matMenuTriggerFor]="userMenu">
              <div class="nav-avatar">
                {{ (auth.user$ | async)?.email?.charAt(0)?.toUpperCase() ?? 'U' }}
              </div>
              <mat-icon class="chevron">expand_more</mat-icon>
            </button>

            <mat-menu #userMenu="matMenu" xPosition="before" class="user-dropdown">
              <div class="dropdown-header">
                <div class="dropdown-avatar">
                  {{ (auth.user$ | async)?.email?.charAt(0)?.toUpperCase() ?? 'U' }}
                </div>
                <div>
                  <div class="dropdown-name">
                    {{ (auth.user$ | async)?.displayName || (auth.user$ | async)?.email?.split('@')?.[0] }}
                  </div>
                  <div class="dropdown-email">{{ (auth.user$ | async)?.email }}</div>
                </div>
              </div>
              <mat-divider></mat-divider>
              <a mat-menu-item routerLink="/profile">
                <mat-icon>manage_accounts</mat-icon> My Profile
              </a>
              <a mat-menu-item *ngIf="auth.role === 'JobSeeker'" routerLink="/seeker/resumes">
                <mat-icon>description</mat-icon> My Resumes
              </a>
              <a mat-menu-item *ngIf="auth.role === 'Recruiter'" routerLink="/recruiter/wallet">
                <mat-icon>account_balance_wallet</mat-icon> Wallet
              </a>
              <mat-divider></mat-divider>
              <button mat-menu-item class="logout-item" (click)="auth.logout()">
                <mat-icon>logout</mat-icon> Sign Out
              </button>
            </mat-menu>
          </ng-container>
        </div>

        <!-- Mobile toggle -->
        <button class="mobile-toggle" (click)="mobileOpen.set(!mobileOpen())" [attr.aria-label]="mobileOpen() ? 'Close menu' : 'Open menu'">
          <mat-icon>{{ mobileOpen() ? 'close' : 'menu' }}</mat-icon>
        </button>
      </div>

      <!-- Mobile Drawer -->
      <div class="mobile-drawer" [class.open]="mobileOpen()">
        <div class="mobile-drawer-inner">
          <a routerLink="/jobs" class="mobile-link" (click)="mobileOpen.set(false)">
            <mat-icon>explore</mat-icon> Explore Jobs
          </a>
          <ng-container *ngIf="!auth.isLoggedIn">
            <a routerLink="/auth/login" class="mobile-link" (click)="mobileOpen.set(false)">
              <mat-icon>login</mat-icon> Sign In
            </a>
            <a routerLink="/auth/register" class="mobile-link mobile-cta" (click)="mobileOpen.set(false)">
              <mat-icon>rocket_launch</mat-icon> Join Free
            </a>
          </ng-container>
          <ng-container *ngIf="auth.isLoggedIn">
            <a *ngIf="auth.role === 'JobSeeker'" routerLink="/seeker/dashboard" class="mobile-link" (click)="mobileOpen.set(false)">
              <mat-icon>dashboard</mat-icon> Dashboard
            </a>
            <a *ngIf="auth.role === 'JobSeeker'" routerLink="/seeker/resumes" class="mobile-link" (click)="mobileOpen.set(false)">
              <mat-icon>description</mat-icon> My Resumes
            </a>
            <a *ngIf="auth.role === 'Recruiter'" routerLink="/recruiter/dashboard" class="mobile-link" (click)="mobileOpen.set(false)">
              <mat-icon>business_center</mat-icon> Recruiter Studio
            </a>
            <a *ngIf="auth.role === 'Recruiter'" routerLink="/recruiter/wallet" class="mobile-link" (click)="mobileOpen.set(false)">
              <mat-icon>account_balance_wallet</mat-icon> Wallet
            </a>
            <div class="mobile-sep"></div>
            <button class="mobile-link mobile-logout" (click)="auth.logout()">
              <mat-icon>logout</mat-icon> Sign Out
            </button>
          </ng-container>
        </div>
      </div>
    </header>
  `,
  styles: [`
    @keyframes logo-spin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }
    @keyframes pulse-ring {
      0%   { transform: scale(0.9); opacity: 0.6; }
      100% { transform: scale(1.8); opacity: 0; }
    }
    @keyframes gradient-border {
      0%, 100% { background-position: 0% 50%; }
      50%       { background-position: 100% 50%; }
    }

    /* ── Base ── */
    .navbar {
      position: sticky; top: 0; z-index: 200;
      background: rgba(255,255,255,0.82);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border-bottom: 1px solid rgba(0,0,0,0.07);
      transition: background 0.3s ease, box-shadow 0.3s ease;
    }
    .navbar.scrolled {
      background: rgba(255,255,255,0.97);
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
    }

    .nav-inner {
      max-width: 1280px; margin: 0 auto;
      padding: 0 24px; height: 70px;
      display: flex; align-items: center; gap: 8px;
    }

    /* ── Brand ── */
    .brand {
      display: flex; align-items: center; gap: 12px;
      text-decoration: none; flex-shrink: 0;
    }
    .brand-logo-wrap {
      position: relative; width: 42px; height: 42px;
      display: flex; align-items: center; justify-content: center;
    }
    .brand-svg {
      width: 40px; height: 40px;
      filter: drop-shadow(0 0 8px rgba(99,102,241,0.5));
      transition: filter 0.3s ease, transform 0.3s ease;
    }
    .brand:hover .brand-svg {
      filter: drop-shadow(0 0 16px rgba(99,102,241,0.8));
      transform: scale(1.05);
    }
    .logo-pulse {
      position: absolute; inset: 0;
      border-radius: 50%;
      border: 1px solid rgba(99,102,241,0.4);
      animation: pulse-ring 2.5s cubic-bezier(0,0,0.2,1) infinite;
    }
    .brand-text { display: flex; flex-direction: column; line-height: 1.15; }
    .brand-name {
      font-size: 1.1rem; font-weight: 800; color: #0f172a;
      letter-spacing: -0.5px;
      font-family: 'Poppins', sans-serif;
    }
    .brand-accent {
      background: linear-gradient(90deg, #6366f1, #06b6d4);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .brand-tag {
      font-size: 0.57rem; font-weight: 600;
      color: rgba(99,102,241,0.8); text-transform: uppercase; letter-spacing: 1.5px;
    }

    /* ── Nav Links ── */
    .nav-links {
      display: flex; align-items: center; gap: 2px; margin-left: 16px;
    }
    .nav-link {
      display: flex; align-items: center; gap: 6px;
      padding: 8px 14px; border-radius: 10px;
      font-size: 0.875rem; font-weight: 600; color: #475569;
      text-decoration: none;
      transition: all 0.2s ease;
      white-space: nowrap; position: relative;
    }
    .nav-link mat-icon { font-size: 17px; width: 17px; height: 17px; }
    .nav-link:hover {
      color: #0f172a;
      background: rgba(99,102,241,0.06);
      text-decoration: none;
    }
    .nav-link.active {
      color: #6366f1;
      background: rgba(99,102,241,0.08);
    }
    .nav-link.active::after {
      content: '';
      position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
      width: 20px; height: 2px;
      background: linear-gradient(90deg, #6366f1, #8b5cf6);
      border-radius: 2px;
      opacity: 0.8;
    }

    .nav-spacer { flex: 1; }
    .nav-actions { display: flex; align-items: center; gap: 10px; }

    /* Sign-in link */
    .sign-in-link {
      padding: 8px 14px; border-radius: 10px;
      font-size: 0.875rem; font-weight: 600;
      color: #475569;
      text-decoration: none; transition: all 0.2s;
    }
    .sign-in-link:hover { color: #0f172a; background: rgba(99,102,241,0.06); text-decoration: none; }

    /* CTA button */
    .cta-btn {
      display: inline-flex;
      padding: 2px; border-radius: 12px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4);
      background-size: 200% 200%;
      animation: gradient-border 3s ease infinite;
      text-decoration: none; cursor: pointer;
      transition: box-shadow 0.2s ease, transform 0.2s ease;
      box-shadow: 0 4px 15px rgba(99,102,241,0.35);
    }
    .cta-btn:hover {
      box-shadow: 0 8px 25px rgba(99,102,241,0.6);
      transform: translateY(-1px);
      text-decoration: none;
    }
    .cta-inner {
      display: flex; align-items: center; gap: 6px;
      padding: 7px 18px; border-radius: 10px;
      background: #ffffff;
      color: #6366f1; font-size: 0.875rem; font-weight: 700;
      transition: background 0.2s, color 0.2s;
    }
    .cta-btn:hover .cta-inner { background: transparent; color: #fff; }
    .cta-inner mat-icon { font-size: 16px; width: 16px; height: 16px; }

    /* Role badge */
    .role-badge {
      display: flex; align-items: center; gap: 5px;
      padding: 4px 10px; border-radius: 20px;
      font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .role-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: 0.8; }
    .role-jobseeker { background: #ede9fe; color: #7c3aed; border: 1px solid rgba(124,58,237,0.2); }
    .role-recruiter  { background: #dcfce7; color: #15803d; border: 1px solid rgba(21,128,61,0.2); }
    .role-admin      { background: #fef3c7; color: #b45309; border: 1px solid rgba(180,83,9,0.2); }

    /* Avatar */
    .avatar-btn {
      display: flex; align-items: center; gap: 4px;
      background: none; border: none; cursor: pointer;
      padding: 4px 8px; border-radius: 12px; transition: background 0.2s;
    }
    .avatar-btn:hover { background: rgba(99,102,241,0.06); }
    .nav-avatar {
      width: 36px; height: 36px; border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #38bdf8);
      color: #fff; font-weight: 700; font-size: 0.9rem;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }
    .chevron { font-size: 18px; width: 18px; height: 18px; color: #94a3b8; }

    /* Dropdown */
    .dropdown-header {
      display: flex; align-items: center; gap: 12px;
      padding: 14px 16px 12px;
    }
    .dropdown-avatar {
      width: 40px; height: 40px; border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #06b6d4);
      color: #fff; font-weight: 700; font-size: 1rem;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .dropdown-name  { font-weight: 700; font-size: 0.9rem; color: #0f172a; }
    .dropdown-email { font-size: 0.78rem; color: #64748b; margin-top: 1px; }
    .logout-item { color: #dc2626 !important; }
    .logout-item mat-icon { color: #dc2626 !important; }

    /* Mobile toggle */
    .mobile-toggle {
      display: none; background: none; border: none; cursor: pointer;
      padding: 8px; border-radius: 10px; color: rgba(240,244,255,0.7);
      transition: background 0.2s;
    }
    .mobile-toggle:hover { background: rgba(99,102,241,0.06); }

    /* Mobile Drawer */
    .mobile-drawer {
      display: none; background: #ffffff;
      border-top: 1px solid rgba(0,0,0,0.07);
      overflow: hidden; max-height: 0;
      transition: max-height 0.4s cubic-bezier(0.4,0,0.2,1);
      box-shadow: 0 8px 24px rgba(0,0,0,0.08);
    }
    .mobile-drawer.open { max-height: 600px; }
    .mobile-drawer-inner { padding: 10px 16px 24px; display: flex; flex-direction: column; gap: 2px; }
    .mobile-link {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 14px; border-radius: 10px;
      font-size: 0.9rem; font-weight: 600; color: #475569;
      text-decoration: none; background: none; border: none;
      cursor: pointer; width: 100%; text-align: left;
      transition: all 0.2s;
    }
    .mobile-link mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .mobile-link:hover { background: rgba(99,102,241,0.06); color: #0f172a; text-decoration: none; }
    .mobile-cta { background: rgba(99,102,241,0.08); color: #6366f1; margin-top: 4px; }
    .mobile-cta:hover { background: rgba(99,102,241,0.14); }
    .mobile-logout { color: #dc2626; }
    .mobile-sep { height: 1px; background: #f1f5f9; margin: 6px 0; }

    /* Responsive */
    @media (max-width: 900px) { .nav-links { display: none; } }
    @media (max-width: 768px) {
      .nav-actions { display: none; }
      .mobile-toggle { display: flex; margin-left: auto; }
      .mobile-drawer { display: block; }
    }
  `]
})
export class NavbarComponent {
  auth = inject(AuthService);
  scrolled = signal(false);
  mobileOpen = signal(false);

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 10); }
}
