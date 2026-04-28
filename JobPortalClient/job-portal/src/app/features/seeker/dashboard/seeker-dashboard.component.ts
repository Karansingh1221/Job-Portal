import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { ApplicationService } from '../../../core/services/application.service';
import { JobService } from '../../../core/services/job.service';

@Component({
  selector: 'app-seeker-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="seeker-shell">

      <!-- ── Sidebar ── -->
      <aside class="seeker-sidebar">
        <div class="sidebar-top">
          <a routerLink="/" class="sidebar-logo">
            <div class="sidebar-logo-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M20 7H4C2.9 7 2 7.9 2 9V19C2 20.1 2.9 21 4 21H20C21.1 21 22 20.1 22 19V9C22 7.9 21.1 7 20 7Z" fill="white" opacity="0.9"/>
                <path d="M16 7V5C16 3.9 15.1 3 14 3H10C8.9 3 8 3.9 8 5V7" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
            <span class="sidebar-logo-text">JobPortal</span>
          </a>

          <!-- User info -->
          <div class="sidebar-user">
            <div class="sidebar-avatar">
              {{ (auth.user$ | async)?.email?.charAt(0)?.toUpperCase() ?? 'U' }}
            </div>
            <div class="sidebar-user-info">
              <div class="sidebar-user-name">{{ (auth.user$ | async)?.displayName || ((auth.user$ | async)?.email?.split('@')?.[0]) }}</div>
              <div class="sidebar-user-role">
                <span class="role-dot"></span> Job Seeker
              </div>
            </div>
          </div>
        </div>

        <!-- Nav -->
        <nav class="sidebar-nav">
          <div class="sidebar-section-label">Main</div>
          <button class="sidebar-item" [class.sidebar-active]="activeTab === 'overview'" (click)="activeTab = 'overview'">
            <mat-icon>dashboard</mat-icon> <span>Overview</span>
          </button>
          <button class="sidebar-item" [class.sidebar-active]="activeTab === 'applications'" (click)="activeTab = 'applications'">
            <mat-icon>send</mat-icon> <span>My Applications</span>
            <span class="sidebar-badge" *ngIf="applications.length > 0">{{ applications.length }}</span>
          </button>
          <button class="sidebar-item" [class.sidebar-active]="activeTab === 'saved'" (click)="activeTab = 'saved'">
            <mat-icon>bookmark</mat-icon> <span>Saved Jobs</span>
          </button>

          <div class="sidebar-section-label">Tools</div>
          <a class="sidebar-item" routerLink="/seeker/resumes">
            <mat-icon>description</mat-icon> <span>My Resumes</span>
          </a>
          <a class="sidebar-item" routerLink="/jobs">
            <mat-icon>search</mat-icon> <span>Find Jobs</span>
          </a>
          <a class="sidebar-item" routerLink="/profile">
            <mat-icon>manage_accounts</mat-icon> <span>Profile</span>
          </a>
        </nav>

        <div class="sidebar-bottom">
          <a class="sidebar-item sidebar-logout" routerLink="/auth/login" (click)="auth.logout()">
            <mat-icon>logout</mat-icon> <span>Sign Out</span>
          </a>
        </div>
      </aside>

      <!-- ── Main ── -->
      <main class="seeker-main">

        <!-- Top bar -->
        <div class="seeker-topbar">
          <div>
            <h1 class="topbar-title">
              Good {{ getGreeting() }}, {{ (auth.user$ | async)?.displayName || 'there' }}! 👋
            </h1>
            <p class="topbar-sub">Here's what's happening with your job search today.</p>
          </div>
          <div class="topbar-actions">
            <a routerLink="/jobs" class="topbar-btn topbar-btn-ghost">
              <mat-icon>search</mat-icon> Browse Jobs
            </a>
            <a routerLink="/seeker/resumes/new" class="topbar-btn topbar-btn-primary">
              <mat-icon>add</mat-icon> New Resume
            </a>
          </div>
        </div>

        <!-- ── Stats cards ── -->
        <div class="stats-grid">
          <div *ngFor="let stat of statsCards" class="stat-card stat-card-dark">
            <div class="stat-icon-wrap" [style.background]="stat.bg">
              <mat-icon [style.color]="stat.color">{{ stat.icon }}</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
              <div class="stat-trend" [class.stat-up]="stat.trendUp">
                <mat-icon>{{ stat.trendUp ? 'trending_up' : 'trending_flat' }}</mat-icon>
                {{ stat.trend }}
              </div>
            </div>
          </div>
        </div>

        <!-- ── OVERVIEW TAB ── -->
        <div *ngIf="activeTab === 'overview'">
          <!-- Application Pipeline -->
          <div class="content-card">
            <div class="content-card-header">
              <h3><mat-icon>timeline</mat-icon> Application Pipeline</h3>
              <button class="view-all-link" (click)="activeTab = 'applications'">View all →</button>
            </div>
            <div class="pipeline">
              <div *ngFor="let stage of pipeline; let last = last" class="pipeline-item">
                <div class="pipeline-stage">
                  <div class="pipeline-count" [style.color]="stage.color">{{ stage.count }}</div>
                  <div class="pipeline-label">{{ stage.label }}</div>
                  <div class="pipeline-bar" [style.background]="stage.color + '22'">
                    <div class="pipeline-fill" [style.background]="stage.color" [style.width]="(stage.count / 10 * 100) + '%'"></div>
                  </div>
                </div>
                <mat-icon class="pipeline-arrow" *ngIf="!last">chevron_right</mat-icon>
              </div>
            </div>
          </div>

          <!-- Recommended Jobs -->
          <div class="content-card">
            <div class="content-card-header">
              <h3><mat-icon>auto_awesome</mat-icon> Recommended Jobs</h3>
              <a routerLink="/jobs" class="view-all-link">View all →</a>
            </div>
            <div class="job-recommendations">
              <div *ngFor="let job of recommendedJobs" class="rec-job-card">
                <div class="rec-job-logo">{{ job.company.charAt(0) }}</div>
                <div class="rec-job-info">
                  <div class="rec-job-title">{{ job.title }}</div>
                  <div class="rec-job-meta">
                    <span>{{ job.company }}</span>
                    <span class="dot">·</span>
                    <span>{{ job.location }}</span>
                    <span class="dot">·</span>
                    <span>{{ job.salary }}</span>
                  </div>
                  <div class="rec-job-tags">
                    <span class="tag-chip" *ngFor="let tag of job.tags">{{ tag }}</span>
                  </div>
                </div>
                <div class="rec-job-right">
                  <span class="match-badge">{{ job.match }}% match</span>
                  <a routerLink="/jobs" class="apply-btn">Apply <mat-icon>arrow_forward</mat-icon></a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ── APPLICATIONS TAB ── -->
        <div *ngIf="activeTab === 'applications'">
          <div class="content-card">
            <div class="content-card-header">
              <h3><mat-icon>send</mat-icon> My Applications</h3>
              <div class="tab-filters">
                <button class="tab-filter" [class.active]="appFilter === ''" (click)="filterApps('')">All</button>
                <button class="tab-filter" [class.active]="appFilter === 'Submitted'" (click)="filterApps('Submitted')">Submitted</button>
                <button class="tab-filter" [class.active]="appFilter === 'Shortlisted'" (click)="filterApps('Shortlisted')">Shortlisted</button>
                <button class="tab-filter" [class.active]="appFilter === 'Rejected'" (click)="filterApps('Rejected')">Rejected</button>
              </div>
            </div>

            <div *ngIf="loading" class="loading-center">
              <mat-spinner diameter="36" color="accent"></mat-spinner>
            </div>

            <div *ngIf="!loading && filteredApps().length === 0" class="empty-block">
              <div class="empty-icon-wrap">
                <mat-icon>send</mat-icon>
              </div>
              <h4>No applications yet</h4>
              <p>Start applying to jobs to track your progress here</p>
              <a routerLink="/jobs" class="topbar-btn topbar-btn-primary" style="display:inline-flex; margin-top:16px; width:auto;">
                <mat-icon>search</mat-icon> Find Jobs to Apply
              </a>
            </div>

            <div class="app-list" *ngIf="!loading && filteredApps().length > 0">
              <div *ngFor="let app of filteredApps()" class="app-row">
                <div class="app-logo">{{ (app.jobTitle || 'J').charAt(0).toUpperCase() }}</div>
                <div class="app-info">
                  <div class="app-title">{{ app.jobTitle || ('Position #' + app.jobId?.slice(0,8)) }}</div>
                  <div class="app-company" *ngIf="app.companyName">
                    <mat-icon>business</mat-icon> {{ app.companyName }}
                  </div>
                  <div class="app-meta">
                    <mat-icon>schedule</mat-icon>
                    Applied {{ app.appliedAt | date:'mediumDate' }}
                  </div>
                </div>
                <div class="app-status">
                  <span class="status-pill" [class]="getStatusClass(app.status)">
                    <span class="status-dot"></span>
                    {{ app.status }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ── SAVED TAB ── -->
        <div *ngIf="activeTab === 'saved'">
          <div class="content-card">
            <div class="content-card-header">
              <h3><mat-icon>bookmark</mat-icon> Saved Jobs</h3>
            </div>
            <div class="empty-block">
              <div class="empty-icon-wrap">
                <mat-icon>bookmark_border</mat-icon>
              </div>
              <h4>No saved jobs yet</h4>
              <p>Browse jobs and save the ones you're interested in</p>
              <a routerLink="/jobs" class="topbar-btn topbar-btn-primary" style="display:inline-flex; margin-top:16px; width:auto;">
                <mat-icon>search</mat-icon> Browse Jobs
              </a>
            </div>
          </div>
        </div>

      </main>
    </div>
  `,
  styles: [`
    /* ── Shell ── */
    .seeker-shell {
      display: flex; min-height: calc(100vh - 64px);
      background: #f8fafc;
    }

    /* ── Sidebar ── */
    .seeker-sidebar {
      width: 256px; min-width: 256px;
      background: #ffffff;
      border-right: 1px solid #f1f5f9;
      box-shadow: 1px 0 8px rgba(0,0,0,0.04);
      display: flex; flex-direction: column;
      position: sticky; top: 64px; height: calc(100vh - 64px);
      overflow-y: auto;
    }
    .sidebar-top { padding: 20px 16px; border-bottom: 1px solid #f1f5f9; }
    .sidebar-logo {
      display: flex; align-items: center; gap: 8px;
      text-decoration: none; margin-bottom: 20px;
    }
    .sidebar-logo-icon {
      width: 32px; height: 32px; border-radius: 8px;
      background: linear-gradient(135deg, #6366f1, #38bdf8);
      display: flex; align-items: center; justify-content: center;
    }
    .sidebar-logo-text { font-weight: 800; color: #0f172a; font-size: 0.9rem; }
    .sidebar-user { display: flex; align-items: center; gap: 10px; }
    .sidebar-avatar {
      width: 38px; height: 38px; border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #38bdf8);
      color: #fff; font-weight: 700; font-size: 0.9rem;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .sidebar-user-name { font-size: 0.85rem; font-weight: 700; color: #0f172a; }
    .sidebar-user-role { display: flex; align-items: center; gap: 5px; font-size: 0.72rem; color: #64748b; margin-top: 2px; }
    .role-dot { width: 5px; height: 5px; border-radius: 50%; background: #10b981; }

    /* ── Nav ── */
    .sidebar-nav { flex: 1; padding: 12px 10px; display: flex; flex-direction: column; gap: 2px; }
    .sidebar-section-label {
      font-size: 0.65rem; font-weight: 700; color: #94a3b8;
      text-transform: uppercase; letter-spacing: 1px;
      padding: 12px 10px 4px;
    }
    .sidebar-item {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 9px;
      background: none; border: none; cursor: pointer;
      color: #64748b; font-size: 0.875rem; font-weight: 500;
      text-decoration: none; transition: all 0.15s;
      position: relative; text-align: left; width: 100%;
      font-family: 'Inter', sans-serif;
    }
    .sidebar-item mat-icon { font-size: 18px; width: 18px; height: 18px; flex-shrink: 0; }
    .sidebar-item span { flex: 1; }
    .sidebar-item:hover { background: rgba(99,102,241,0.06); color: #0f172a; text-decoration: none; }
    .sidebar-active {
      background: rgba(99,102,241,0.08) !important;
      color: #6366f1 !important;
      border-right: 3px solid #6366f1;
    }
    .sidebar-badge {
      background: #ef4444; color: #fff;
      padding: 1px 6px; border-radius: 10px;
      font-size: 0.65rem; font-weight: 700;
    }
    .sidebar-bottom { padding: 10px; border-top: 1px solid #f1f5f9; }
    .sidebar-logout { color: #94a3b8 !important; }
    .sidebar-logout:hover { color: #ef4444 !important; background: rgba(239,68,68,0.06) !important; }

    /* ── Main ── */
    .seeker-main { flex: 1; overflow-x: hidden; }

    /* ── Topbar ── */
    .seeker-topbar {
      display: flex; justify-content: space-between; align-items: flex-start;
      padding: 28px 32px 0; gap: 16px; flex-wrap: wrap;
    }
    .topbar-title { font-size: 1.5rem; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
    .topbar-sub { color: #64748b; font-size: 0.875rem; }
    .topbar-actions { display: flex; gap: 10px; }
    .topbar-btn {
      display: flex; align-items: center; gap: 6px;
      padding: 9px 18px; border-radius: 9px;
      font-size: 0.875rem; font-weight: 600; text-decoration: none;
      transition: all 0.2s; cursor: pointer; border: none;
      font-family: 'Inter', sans-serif;
    }
    .topbar-btn mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .topbar-btn-ghost { background: #f1f5f9; border: 1px solid #e2e8f0; color: #475569; }
    .topbar-btn-ghost:hover { background: #e2e8f0; text-decoration: none; color: #0f172a; }
    .topbar-btn-primary { background: linear-gradient(135deg, #6366f1, #a855f7); color: #fff; box-shadow: 0 4px 12px rgba(99,102,241,0.25); }
    .topbar-btn-primary:hover { box-shadow: 0 6px 18px rgba(99,102,241,0.40); transform: translateY(-1px); text-decoration: none; color: #fff; }

    /* ── Stats Grid ── */
    .stats-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px,1fr));
      gap: 16px; padding: 24px 32px 0;
    }
    .stat-card-dark {
      background: #ffffff; border: 1px solid #f1f5f9;
      border-radius: 14px; padding: 20px;
      display: flex; align-items: center; gap: 16px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
      transition: box-shadow 0.2s, transform 0.2s;
    }
    .stat-card-dark:hover { box-shadow: 0 6px 20px rgba(99,102,241,0.10); transform: translateY(-2px); }
    .stat-icon-wrap {
      width: 46px; height: 46px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .stat-icon-wrap mat-icon { font-size: 22px; width: 22px; height: 22px; }
    .stat-number { font-size: 1.75rem; font-weight: 800; color: #0f172a; line-height: 1; font-family: 'Poppins', sans-serif; }
    .stat-label { font-size: 0.75rem; color: #64748b; margin-top: 3px; }
    .stat-trend { display: flex; align-items: center; gap: 3px; font-size: 0.72rem; color: #64748b; margin-top: 5px; }
    .stat-trend mat-icon { font-size: 13px; width: 13px; height: 13px; }
    .stat-up { color: #10b981; }

    /* ── Content Cards ── */
    .content-card {
      background: #ffffff; border: 1px solid #f1f5f9;
      border-radius: 16px; margin: 20px 32px 0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
      overflow: hidden;
    }
    .content-card-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 18px 20px; border-bottom: 1px solid #f1f5f9;
    }
    .content-card-header h3 {
      display: flex; align-items: center; gap: 8px;
      font-size: 1rem; font-weight: 700; color: #0f172a; margin: 0;
    }
    .content-card-header h3 mat-icon { font-size: 18px; width: 18px; height: 18px; color: #6366f1; }
    .view-all-link { color: #6366f1; font-size: 0.82rem; font-weight: 600; background: none; border: none; cursor: pointer; }

    /* ── Pipeline ── */
    .pipeline {
      display: flex; align-items: center; padding: 20px;
      gap: 4px; flex-wrap: wrap;
    }
    .pipeline-item { display: flex; align-items: center; gap: 4px; }
    .pipeline-stage { text-align: center; min-width: 90px; }
    .pipeline-count { font-size: 1.5rem; font-weight: 800; font-family: 'Inter Tight', sans-serif; margin-bottom: 4px; }
    .pipeline-label { font-size: 0.7rem; color: #64748b; margin-bottom: 8px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; }
    .pipeline-bar { height: 4px; border-radius: 2px; overflow: hidden; }
    .pipeline-fill { height: 100%; border-radius: 2px; transition: width 0.6s ease; }
    .pipeline-arrow { font-size: 16px; width: 16px; height: 16px; color: #334155; margin-top: -16px; }

    /* ── Recommended jobs ── */
    .job-recommendations { display: flex; flex-direction: column; }
    .rec-job-card {
      display: flex; align-items: flex-start; gap: 14px;
      padding: 16px 20px; border-bottom: 1px solid #f8fafc;
      transition: background 0.15s;
    }
    .rec-job-card:last-child { border-bottom: none; }
    .rec-job-card:hover { background: #f8fafc; }
    .rec-job-logo {
      width: 44px; height: 44px; border-radius: 10px;
      background: linear-gradient(135deg, #6366f1, #38bdf8);
      color: #fff; font-weight: 700; font-size: 1.1rem;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .rec-job-info { flex: 1; }
    .rec-job-title { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin-bottom: 4px; }
    .rec-job-meta { display: flex; align-items: center; gap: 6px; font-size: 0.78rem; color: #64748b; margin-bottom: 8px; }
    .dot { color: #cbd5e1; }
    .rec-job-tags { display: flex; gap: 6px; flex-wrap: wrap; }
    .tag-chip {
      background: rgba(99,102,241,0.07); color: #6366f1;
      padding: 2px 8px; border-radius: 6px; font-size: 0.72rem; font-weight: 500;
    }
    .rec-job-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0; }
    .match-badge {
      background: #dcfce7; color: #15803d;
      padding: 2px 10px; border-radius: 100px; font-size: 0.72rem; font-weight: 700;
    }
    .apply-btn {
      display: flex; align-items: center; gap: 4px;
      background: rgba(99,102,241,0.08); color: #6366f1;
      padding: 6px 12px; border-radius: 8px; font-size: 0.78rem; font-weight: 600;
      text-decoration: none; transition: all 0.15s;
    }
    .apply-btn mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .apply-btn:hover { background: rgba(99,102,241,0.15); color: #4f46e5; text-decoration: none; }

    /* ── Tab filters ── */
    .tab-filters { display: flex; gap: 6px; }
    .tab-filter {
      padding: 5px 12px; border-radius: 7px; border: none;
      background: #f1f5f9; color: #64748b;
      font-size: 0.78rem; font-weight: 600; cursor: pointer;
      font-family: 'Inter', sans-serif; transition: all 0.15s;
    }
    .tab-filter:hover { background: #e2e8f0; color: #0f172a; }
    .tab-filter.active { background: rgba(99,102,241,0.1); color: #6366f1; }

    /* ── App list ── */
    .app-list { display: flex; flex-direction: column; }
    .app-row {
      display: flex; align-items: center; gap: 14px;
      padding: 14px 20px; border-bottom: 1px solid #f8fafc;
      transition: background 0.15s;
    }
    .app-row:last-child { border-bottom: none; }
    .app-row:hover { background: #f8fafc; }
    .app-logo {
      width: 40px; height: 40px; border-radius: 10px;
      background: #f1f5f9;
      color: #6366f1; font-weight: 700; font-size: 1rem;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .app-info { flex: 1; }
    .app-title { font-size: 0.9rem; font-weight: 600; color: #0f172a; }
    .app-company { display: flex; align-items: center; gap: 4px; font-size: 0.78rem; color: #6366f1; font-weight: 500; margin-top: 2px; }
    .app-company mat-icon { font-size: 13px; width: 13px; height: 13px; }
    .app-meta { display: flex; align-items: center; gap: 4px; font-size: 0.75rem; color: #94a3b8; margin-top: 2px; }
    .app-meta mat-icon { font-size: 13px; width: 13px; height: 13px; }

    .status-pill {
      display: flex; align-items: center; gap: 5px;
      padding: 4px 10px; border-radius: 100px;
      font-size: 0.72rem; font-weight: 700;
    }
    .status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    .status-submitted  { background: #dbeafe; color: #1d4ed8; }
    .status-shortlisted { background: #dcfce7; color: #15803d; }
    .status-reviewed   { background: #fef3c7; color: #b45309; }
    .status-rejected   { background: #fee2e2; color: #dc2626; }
    .status-withdrawn  { background: #f1f5f9; color: #64748b; }

    /* ── Empty block ── */
    .empty-block {
      display: flex; flex-direction: column; align-items: center;
      text-align: center; padding: 60px 32px;
    }
    .empty-icon-wrap {
      width: 72px; height: 72px; border-radius: 18px;
      background: #f1f5f9;
      display: flex; align-items: center; justify-content: center; margin-bottom: 16px;
    }
    .empty-icon-wrap mat-icon { font-size: 36px; width: 36px; height: 36px; color: #6366f1; }
    .empty-block h4 { font-size: 1.1rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
    .empty-block p { color: #64748b; font-size: 0.875rem; }

    /* ── Loading ── */
    .loading-center { display: flex; justify-content: center; padding: 60px; }

    /* ── Responsive ── */
    @media (max-width: 900px) {
      .seeker-sidebar { display: none; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); padding: 16px; }
      .seeker-topbar { padding: 20px 16px 0; flex-direction: column; }
      .content-card { margin: 16px; }
    }
  `]
})
export class SeekerDashboardComponent implements OnInit {
  auth = inject(AuthService);
  private appService = inject(ApplicationService);
  private jobService = inject(JobService);

  activeTab = 'overview';
  applications: any[] = [];
  loading = false;
  appFilter = '';

  statsCards = [
    { label: 'Applications Sent', value: '0', icon: 'send', bg: 'rgba(37,99,235,0.15)', color: '#60a5fa', trend: 'This month', trendUp: true },
    { label: 'Interview Calls', value: '0', icon: 'call', bg: 'rgba(16,185,129,0.15)', color: '#34d399', trend: 'Active', trendUp: true },
    { label: 'Shortlisted', value: '0', icon: 'star', bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', trend: 'Pending review', trendUp: false },
    { label: 'Offers Received', value: '0', icon: 'celebration', bg: 'rgba(139,92,246,0.15)', color: '#a78bfa', trend: 'Lifetime', trendUp: true },
  ];

  pipeline = [
    { label: 'Applied', count: 0, color: '#60a5fa' },
    { label: 'Reviewed', count: 0, color: '#fbbf24' },
    { label: 'Shortlisted', count: 0, color: '#34d399' },
    { label: 'Interview', count: 0, color: '#a78bfa' },
    { label: 'Offered', count: 0, color: '#10b981' },
  ];

  recommendedJobs = [
    { title: 'Senior Frontend Engineer', company: 'Razorpay', location: 'Bangalore / Remote', salary: '₹25-40L', match: 95, tags: ['React', 'TypeScript', 'Node.js'] },
    { title: 'Product Designer', company: 'Swiggy', location: 'Bangalore', salary: '₹18-28L', match: 88, tags: ['Figma', 'UX Research', 'Prototyping'] },
    { title: 'Backend Developer', company: 'Zepto', location: 'Mumbai', salary: '₹20-35L', match: 82, tags: ['Go', 'Microservices', 'AWS'] },
  ];

  ngOnInit() {
    this.loading = true;
    this.appService.getMyApplications().subscribe({
      next: res => {
        const apps: any[] = res.data ?? [];

        if (apps.length === 0) {
          this.loading = false;
          this.applications = [];
          this.updateStats();
          this.updatePipeline();
          return;
        }

        // Fetch job details for each unique jobId in parallel
        const uniqueJobIds = [...new Set(apps.map((a: any) => a.jobId as string))];
        const jobRequests = uniqueJobIds.map(id =>
          this.jobService.getJob(id).pipe(catchError(() => of(null)))
        );

        forkJoin(jobRequests).subscribe(jobResults => {
          // Build a map: jobId → { title, companyName }
          const jobMap: Record<string, { title: string; companyName: string }> = {};
          jobResults.forEach((res: any, i) => {
            if (res?.data) {
              jobMap[uniqueJobIds[i]] = {
                title: res.data.title ?? '',
                companyName: res.data.company?.name ?? ''
              };
            }
          });

          // Merge job info into each application
          this.applications = apps.map((app: any) => ({
            ...app,
            jobTitle: jobMap[app.jobId]?.title ?? '',
            companyName: jobMap[app.jobId]?.companyName ?? ''
          }));

          this.loading = false;
          this.updateStats();
          this.updatePipeline();
        });
      },
      error: () => { this.loading = false; }
    });
  }

  filteredApps() {
    return this.appFilter
      ? this.applications.filter(a => a.status === this.appFilter)
      : this.applications;
  }

  filterApps(filter: string) { this.appFilter = filter; }

  updateStats() {
    this.statsCards[0].value = this.applications.length.toString();
    this.statsCards[1].value = '0';
    this.statsCards[2].value = this.applications.filter(a => a.status === 'Shortlisted').length.toString();
  }

  updatePipeline() {
    this.pipeline[0].count = this.applications.filter(a => a.status === 'Submitted').length;
    this.pipeline[1].count = this.applications.filter(a => a.status === 'Reviewed').length;
    this.pipeline[2].count = this.applications.filter(a => a.status === 'Shortlisted').length;
  }

  getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
  }

  getStatusClass(status: string) {
    const map: Record<string, string> = {
      'Submitted': 'status-submitted',
      'Reviewed': 'status-reviewed',
      'Shortlisted': 'status-shortlisted',
      'Rejected': 'status-rejected',
      'Withdrawn': 'status-withdrawn',
    };
    return map[status] ?? 'status-withdrawn';
  }
}
