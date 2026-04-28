import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { JobService } from '../../../core/services/job.service';
import { ApplicationService } from '../../../core/services/application.service';
import { WalletService } from '../../../core/services/wallet.service';
import { ResumeService } from '../../../core/services/resume.service';

const COMPANY_ID_KEY = 'recruiter_company_id';

@Component({
  selector: 'app-recruiter-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule],  template: `
    <div class="recruiter-layout">

      <!-- Sidebar -->
      <aside class="recruiter-sidebar">
        <div class="sidebar-brand">
          <mat-icon>business_center</mat-icon>
          <span>Recruiter Portal</span>
        </div>
        <nav>
          <button class="sidebar-item" [class.active]="tab() === 'jobs'" (click)="tab.set('jobs')">
            <mat-icon>work</mat-icon> My Jobs
          </button>
          <button class="sidebar-item" [class.active]="tab() === 'applicants'" (click)="tab.set('applicants'); loadAllApplicants()">
            <mat-icon>people</mat-icon> All Applicants
            <span class="badge" *ngIf="totalApplicants > 0">{{ totalApplicants }}</span>
          </button>
          <a class="sidebar-item" routerLink="/recruiter/wallet">
            <mat-icon>account_balance_wallet</mat-icon> Wallet
          </a>
          <a class="sidebar-item" routerLink="/recruiter/jobs/new">
            <mat-icon>add_circle</mat-icon> Post New Job
          </a>
        </nav>
      </aside>

      <!-- Main -->
      <main class="recruiter-main">

        <!-- Stats -->
        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-icon jobs-icon"><mat-icon>work</mat-icon></div>
            <div class="stat-value">{{ jobs.length }}</div>
            <div class="stat-label">Total Jobs Posted</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon approved-icon"><mat-icon>check_circle</mat-icon></div>
            <div class="stat-value">{{ approvedJobs }}</div>
            <div class="stat-label">Live / Approved</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon pending-icon"><mat-icon>pending</mat-icon></div>
            <div class="stat-value">{{ pendingJobs }}</div>
            <div class="stat-label">Pending Review</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon applicants-icon"><mat-icon>people</mat-icon></div>
            <div class="stat-value">{{ totalApplicants }}</div>
            <div class="stat-label">Total Applicants</div>
          </div>
        </div>

        <!-- ── MY JOBS TAB ── -->
        <div *ngIf="tab() === 'jobs'">
          <div class="section-header">
            <h2><mat-icon>work</mat-icon> My Job Listings</h2>
            <a mat-raised-button color="primary" routerLink="/recruiter/jobs/new">
              <mat-icon>add</mat-icon> Post New Job
            </a>
          </div>

          <div *ngIf="loadingJobs" class="loading-center"><mat-spinner diameter="36"></mat-spinner></div>

          <div *ngIf="!loadingJobs && jobs.length === 0" class="empty-state">
            <div class="empty-icon"><mat-icon>work_off</mat-icon></div>
            <h3>No jobs posted yet</h3>
            <p>Post your first job to start receiving applications</p>
            <a mat-raised-button color="primary" routerLink="/recruiter/jobs/new">
              <mat-icon>add</mat-icon> Post a Job
            </a>
          </div>

          <div class="jobs-list" *ngIf="!loadingJobs && jobs.length > 0">
            <div *ngFor="let job of jobs" class="job-card">
              <div class="job-card-left">
                <div class="job-icon">{{ job.title?.charAt(0) ?? 'J' }}</div>
                <div class="job-info">
                  <h3>{{ job.title }}</h3>
                  <div class="job-meta">
                    <span><mat-icon>location_on</mat-icon>{{ job.location }}</span>
                    <span><mat-icon>work</mat-icon>{{ job.jobType }}</span>
                    <span *ngIf="job.salaryMin"><mat-icon>payments</mat-icon>₹{{ job.salaryMin | number }} – ₹{{ job.salaryMax | number }}</span>
                    <span><mat-icon>schedule</mat-icon>{{ job.createdAt | date:'mediumDate' }}</span>
                  </div>
                </div>
              </div>
              <div class="job-card-right">
                <span class="status-chip" [class]="'status-' + job.moderationStatus?.toLowerCase()">
                  {{ job.moderationStatus }}
                </span>
                <button mat-stroked-button color="primary"
                  (click)="viewApplicants(job)"
                  [disabled]="job.moderationStatus !== 'Approved'">
                  <mat-icon>people</mat-icon>
                  View Applicants
                  <span class="applicant-count" *ngIf="applicantCounts[job.id] !== undefined">
                    ({{ applicantCounts[job.id] }})
                  </span>
                </button>
                <button mat-icon-button color="warn" title="Delete job listing"
                  (click)="deleteJob(job)" [disabled]="job._deleting">
                  <mat-spinner diameter="18" *ngIf="job._deleting"></mat-spinner>
                  <mat-icon *ngIf="!job._deleting">delete</mat-icon>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- ── APPLICANTS TAB ── -->
        <div *ngIf="tab() === 'applicants'">
          <div class="section-header">
            <h2><mat-icon>people</mat-icon> Applicants</h2>
            <div class="filter-row">
              <button mat-stroked-button [class.active-filter]="statusFilter === ''" (click)="statusFilter = ''; filterApplicants()">All</button>
              <button mat-stroked-button [class.active-filter]="statusFilter === 'Submitted'" (click)="statusFilter = 'Submitted'; filterApplicants()">New</button>
              <button mat-stroked-button [class.active-filter]="statusFilter === 'Shortlisted'" (click)="statusFilter = 'Shortlisted'; filterApplicants()">Shortlisted</button>
              <button mat-stroked-button [class.active-filter]="statusFilter === 'Rejected'" (click)="statusFilter = 'Rejected'; filterApplicants()">Rejected</button>
            </div>
          </div>

          <!-- Wallet balance + cost legend -->
          <div class="applicants-toolbar">
            <div class="wallet-badge" *ngIf="walletBalance !== null">
              <mat-icon>account_balance_wallet</mat-icon> {{ walletBalance }} pts
            </div>
            <div class="cost-legend">
              <span><mat-icon>visibility</mat-icon> View = 5 pts</span>
              <span><mat-icon>download</mat-icon> PDF = 15 pts</span>
              <span><mat-icon>phone</mat-icon> Phone = 10 pts</span>
            </div>
          </div>

          <div *ngIf="loadingApplicants" class="loading-center"><mat-spinner diameter="36"></mat-spinner></div>

          <div *ngIf="!loadingApplicants && filteredApplicants.length === 0" class="empty-state">
            <div class="empty-icon"><mat-icon>inbox</mat-icon></div>
            <h3>No applicants yet</h3>
            <p>Applications will appear here once candidates apply to your jobs</p>
          </div>

          <div class="applicants-list" *ngIf="!loadingApplicants && filteredApplicants.length > 0">
            <div *ngFor="let app of filteredApplicants" class="applicant-card">

              <!-- Top row: avatar + info + status badge -->
              <div class="applicant-top">
                <div class="applicant-avatar">{{ app.jobSeekerEmail?.charAt(0)?.toUpperCase() ?? 'A' }}</div>

                <div class="applicant-info">
                  <div class="applicant-email">{{ app.jobSeekerEmail || 'Applicant #' + (app.jobSeekerId | slice:0:8) }}</div>
                  <div class="applicant-meta">
                    <span><mat-icon>schedule</mat-icon> Applied {{ app.appliedAt | date:'mediumDate' }}</span>
                    <span *ngIf="app.jobTitle"><mat-icon>work</mat-icon> {{ app.jobTitle }}</span>
                  </div>

                  <!-- Unlocked phone -->
                  <div class="phone-unlocked" *ngIf="app._phoneUnlocked">
                    <mat-icon>phone</mat-icon> {{ app._phone }}
                  </div>

                  <!-- Status timeline -->
                  <div class="status-timeline">
                    <div class="timeline-step" [class.done]="isStatusReached(app.status, 'Submitted')" [class.active]="app.status === 'Submitted'">
                      <div class="tl-dot"></div><span>Submitted</span>
                    </div>
                    <div class="tl-line"></div>
                    <div class="timeline-step" [class.done]="isStatusReached(app.status, 'Reviewed')" [class.active]="app.status === 'Reviewed'">
                      <div class="tl-dot"></div><span>Reviewed</span>
                    </div>
                    <div class="tl-line"></div>
                    <div class="timeline-step" [class.done]="isStatusReached(app.status, 'Shortlisted')" [class.active]="app.status === 'Shortlisted'">
                      <div class="tl-dot"></div><span>Shortlisted</span>
                    </div>
                    <div class="tl-line" *ngIf="app.status === 'Rejected' || app.status === 'Withdrawn'"></div>
                    <div class="timeline-step rejected-step"
                         *ngIf="app.status === 'Rejected' || app.status === 'Withdrawn'"
                         [class.active]="true">
                      <div class="tl-dot"></div>
                      <span>{{ app.status }}</span>
                    </div>
                  </div>
                </div>

                <div class="applicant-badge-col">
                  <span class="status-chip" [class]="'status-' + app.status?.toLowerCase()">
                    {{ app.status }}
                  </span>
                  <mat-spinner diameter="18" *ngIf="app._loading" style="margin-top:6px;"></mat-spinner>
                </div>
              </div>

              <!-- Cover letter (expandable) -->
              <div class="cover-preview" *ngIf="app.coverLetter && app._showCover">
                <mat-icon>format_quote</mat-icon> {{ app.coverLetter }}
              </div>

              <!-- Bottom row: resume/phone actions + status actions -->
              <div class="applicant-bottom">

                <!-- Left: resume & contact actions -->
                <div class="resource-actions">
                  <!-- View Resume (5 pts every time) -->
                  <button class="res-btn view-btn"
                    [disabled]="app._loading || !app.resumeId"
                    [title]="app.resumeId ? 'View resume — 5 pts each time' : 'No resume attached'"
                    (click)="app.resumeId && viewResume(app)">
                    <mat-icon>visibility</mat-icon>
                    <span>View Resume</span>
                    <span class="pts-badge">5 pts</span>
                  </button>

                  <!-- Download PDF (15 pts first time, free after) -->
                  <button class="res-btn dl-btn"
                    [disabled]="app._loading || !app.resumeId"
                    [title]="app.resumeId ? (app._pdfDownloaded ? 'Re-download — free' : 'Download PDF — 15 pts') : 'No resume attached'"
                    (click)="app.resumeId && downloadResume(app)">
                    <mat-icon>download</mat-icon>
                    <span>Download PDF</span>
                    <span class="pts-badge" [class.free-badge]="app._pdfDownloaded">
                      {{ app._pdfDownloaded ? 'Free' : '15 pts' }}
                    </span>
                  </button>

                  <!-- Unlock Phone (10 pts, permanent) -->
                  <button class="res-btn phone-btn" *ngIf="!app._phoneUnlocked"
                    [disabled]="app._loading"
                    title="Unlock phone number — 10 pts (permanent)"
                    (click)="unlockPhone(app)">
                    <mat-icon>phone_locked</mat-icon>
                    <span>Unlock Phone</span>
                    <span class="pts-badge">10 pts</span>
                  </button>
                  <div class="phone-chip" *ngIf="app._phoneUnlocked">
                    <mat-icon>phone</mat-icon> {{ app._phone }}
                  </div>

                  <!-- Cover letter toggle -->
                  <button class="res-btn cover-btn" *ngIf="app.coverLetter"
                    (click)="app._showCover = !app._showCover">
                    <mat-icon>{{ app._showCover ? 'expand_less' : 'notes' }}</mat-icon>
                    <span>{{ app._showCover ? 'Hide Letter' : 'Cover Letter' }}</span>
                  </button>
                </div>

                <!-- Right: status-transition actions -->
                <div class="status-actions">

                  <!-- SUBMITTED state: can Review or Reject -->
                  <ng-container *ngIf="app.status === 'Submitted'">
                    <button class="action-btn review-btn" [disabled]="app._loading" (click)="markReviewed(app)">
                      <mat-icon>rate_review</mat-icon> Mark Reviewed
                    </button>
                    <button class="action-btn shortlist-btn" [disabled]="app._loading" (click)="shortlist(app)">
                      <mat-icon>star</mat-icon> Shortlist
                    </button>
                    <button class="action-btn reject-btn" [disabled]="app._loading" (click)="reject(app)">
                      <mat-icon>cancel</mat-icon> Reject
                    </button>
                  </ng-container>

                  <!-- REVIEWED state: can Shortlist or Reject -->
                  <ng-container *ngIf="app.status === 'Reviewed'">
                    <button class="action-btn shortlist-btn" [disabled]="app._loading" (click)="shortlist(app)">
                      <mat-icon>star</mat-icon> Shortlist
                    </button>
                    <button class="action-btn reject-btn" [disabled]="app._loading" (click)="reject(app)">
                      <mat-icon>cancel</mat-icon> Reject
                    </button>
                  </ng-container>

                  <!-- SHORTLISTED state: can only Reject -->
                  <ng-container *ngIf="app.status === 'Shortlisted'">
                    <div class="shortlisted-badge">
                      <mat-icon>star</mat-icon> Shortlisted
                    </div>
                    <button class="action-btn reject-btn" [disabled]="app._loading" (click)="reject(app)">
                      <mat-icon>cancel</mat-icon> Reject
                    </button>
                  </ng-container>

                  <!-- REJECTED / WITHDRAWN: terminal, no actions -->
                  <ng-container *ngIf="app.status === 'Rejected' || app.status === 'Withdrawn'">
                    <div class="terminal-badge" [class.rejected-badge]="app.status === 'Rejected'" [class.withdrawn-badge]="app.status === 'Withdrawn'">
                      <mat-icon>{{ app.status === 'Rejected' ? 'cancel' : 'undo' }}</mat-icon>
                      {{ app.status }}
                    </div>
                  </ng-container>

                </div>
              </div>

            </div>
          </div>
        </div>

      </main>
    </div>
  `,
  styles: [`
    /* Layout */
    .recruiter-layout { display: flex; min-height: calc(100vh - 64px); }

    /* Sidebar */
    .recruiter-sidebar { width: 240px; min-width: 240px; background: #ffffff; color: #0f172a; display: flex; flex-direction: column; border-right: 1px solid #f1f5f9; box-shadow: 1px 0 8px rgba(0,0,0,0.04); }
    .sidebar-brand { display: flex; align-items: center; gap: 10px; padding: 20px; font-size: 1rem; font-weight: 700; border-bottom: 1px solid #f1f5f9; color: #0f172a; }
    .sidebar-brand mat-icon { color: #6366f1; }
    .sidebar-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 12px 20px; background: none; border: none; color: #64748b; font-size: 0.875rem; font-weight: 500; cursor: pointer; text-align: left; text-decoration: none; transition: all 0.15s; position: relative; }
    .sidebar-item mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .sidebar-item:hover { background: rgba(99,102,241,0.06); color: #0f172a; text-decoration: none; }
    .sidebar-item.active { background: rgba(99,102,241,0.08); color: #6366f1; border-right: 3px solid #6366f1; }
    .badge { margin-left: auto; background: #ef4444; color: white; border-radius: 10px; padding: 1px 7px; font-size: 0.7rem; font-weight: 700; }

    /* Main */
    .recruiter-main { flex: 1; padding: 28px 32px; background: #f8fafc; overflow-x: hidden; }

    /* Stats */
    .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
    .stat-card { background: white; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 14px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .stat-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .stat-icon mat-icon { font-size: 22px; width: 22px; height: 22px; }
    .jobs-icon { background: #dbeafe; color: #2563eb; }
    .approved-icon { background: #dcfce7; color: #16a34a; }
    .pending-icon { background: #fef3c7; color: #d97706; }
    .applicants-icon { background: #f3e8ff; color: #9333ea; }
    .stat-value { font-size: 1.8rem; font-weight: 800; color: #111827; line-height: 1; }
    .stat-label { font-size: 0.75rem; color: #6b7280; margin-top: 2px; }

    /* Section header */
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .section-header h2 { display: flex; align-items: center; gap: 8px; font-size: 1.2rem; font-weight: 700; }
    .section-header mat-icon { color: #1976d2; }

    /* Jobs list */
    .jobs-list { display: flex; flex-direction: column; gap: 12px; }
    .job-card { background: white; border-radius: 12px; padding: 18px 22px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); display: flex; justify-content: space-between; align-items: center; gap: 16px; border: 1px solid #e5e7eb; transition: box-shadow 0.2s; }
    .job-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .job-card-left { display: flex; align-items: center; gap: 14px; flex: 1; }
    .job-icon { width: 48px; height: 48px; border-radius: 12px; background: linear-gradient(135deg, #1565c0, #42a5f5); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.2rem; flex-shrink: 0; }
    .job-info h3 { font-size: 1rem; font-weight: 700; margin-bottom: 4px; }
    .job-meta { display: flex; flex-wrap: wrap; gap: 10px; }
    .job-meta span { display: flex; align-items: center; gap: 3px; font-size: 0.78rem; color: #6b7280; }
    .job-meta mat-icon { font-size: 13px; width: 13px; height: 13px; }
    .job-card-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    .applicant-count { font-weight: 700; }

    /* Status chips */
    .status-chip { padding: 4px 12px; border-radius: 20px; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.3px; }
    .status-approved   { background: #dcfce7; color: #15803d; }
    .status-pending    { background: #fef3c7; color: #b45309; }
    .status-flagged    { background: #fee2e2; color: #dc2626; }
    .status-submitted  { background: #dbeafe; color: #1d4ed8; }
    .status-shortlisted{ background: #dcfce7; color: #15803d; }
    .status-rejected   { background: #fee2e2; color: #dc2626; }
    .status-reviewed   { background: #fef3c7; color: #b45309; }
    .status-withdrawn  { background: #f3f4f6; color: #6b7280; }

    /* Applicants */
    .filter-row { display: flex; gap: 8px; }
    .active-filter { background: #eff6ff !important; color: #1976d2 !important; border-color: #1976d2 !important; }
    .applicants-list { display: flex; flex-direction: column; gap: 12px; }

    /* Applicant card */
    .applicant-card {
      background: white; border-radius: 14px; padding: 18px 20px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.06); border: 1px solid #e5e7eb;
      display: flex; flex-direction: column; gap: 14px;
      transition: box-shadow 0.2s;
    }
    .applicant-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); }

    /* Top row */
    .applicant-top { display: flex; align-items: flex-start; gap: 14px; }
    .applicant-avatar {
      width: 44px; height: 44px; border-radius: 50%;
      background: linear-gradient(135deg, #1565c0, #42a5f5);
      color: white; display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 1rem; flex-shrink: 0;
    }
    .applicant-info { flex: 1; min-width: 0; }
    .applicant-email { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin-bottom: 4px; }
    .applicant-meta { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 10px; }
    .applicant-meta span { display: flex; align-items: center; gap: 3px; font-size: 0.78rem; color: #64748b; }
    .applicant-meta mat-icon { font-size: 13px; width: 13px; height: 13px; }
    .applicant-badge-col { display: flex; flex-direction: column; align-items: flex-end; flex-shrink: 0; }

    /* Status timeline */
    .status-timeline { display: flex; align-items: center; gap: 0; margin-top: 4px; }
    .timeline-step { display: flex; flex-direction: column; align-items: center; gap: 3px; }
    .timeline-step span { font-size: 0.65rem; font-weight: 600; color: #94a3b8; white-space: nowrap; }
    .tl-dot {
      width: 10px; height: 10px; border-radius: 50%;
      background: #e2e8f0; border: 2px solid #cbd5e1;
      transition: all 0.2s;
    }
    .timeline-step.done .tl-dot { background: #22c55e; border-color: #16a34a; }
    .timeline-step.done span { color: #16a34a; }
    .timeline-step.active .tl-dot { background: #3b82f6; border-color: #1d4ed8; box-shadow: 0 0 0 3px rgba(59,130,246,0.2); }
    .timeline-step.active span { color: #1d4ed8; font-weight: 700; }
    .timeline-step.rejected-step.active .tl-dot { background: #ef4444; border-color: #dc2626; box-shadow: 0 0 0 3px rgba(239,68,68,0.2); }
    .timeline-step.rejected-step.active span { color: #dc2626; }
    .tl-line { width: 28px; height: 2px; background: #e2e8f0; margin-bottom: 14px; flex-shrink: 0; }

    /* Cover letter */
    .cover-preview {
      display: flex; align-items: flex-start; gap: 8px;
      background: #f8fafc; border-left: 3px solid #6366f1;
      border-radius: 0 8px 8px 0; padding: 10px 14px;
      font-size: 0.85rem; color: #475569; font-style: italic;
    }
    .cover-preview mat-icon { font-size: 16px; width: 16px; height: 16px; color: #6366f1; flex-shrink: 0; margin-top: 1px; }

    /* Bottom row */
    .applicant-bottom {
      display: flex; justify-content: space-between; align-items: center;
      gap: 12px; flex-wrap: wrap;
      padding-top: 12px; border-top: 1px solid #f1f5f9;
    }

    /* Resource action buttons (resume/phone) */
    .resource-actions { display: flex; flex-wrap: wrap; gap: 6px; }
    .res-btn {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 12px; border-radius: 8px; border: 1.5px solid;
      font-size: 0.78rem; font-weight: 600; cursor: pointer;
      background: white; transition: all 0.15s; font-family: 'Inter', sans-serif;
    }
    .res-btn mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .res-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .view-btn  { color: #1d4ed8; border-color: #93c5fd; }
    .view-btn:hover:not(:disabled)  { background: #eff6ff; }
    .dl-btn    { color: #7c3aed; border-color: #c4b5fd; }
    .dl-btn:hover:not(:disabled)    { background: #faf5ff; }
    .phone-btn { color: #15803d; border-color: #86efac; }
    .phone-btn:hover:not(:disabled) { background: #f0fdf4; }
    .cover-btn { color: #64748b; border-color: #cbd5e1; }
    .cover-btn:hover:not(:disabled) { background: #f8fafc; }

    .pts-badge {
      background: #f1f5f9; color: #64748b;
      padding: 1px 6px; border-radius: 4px; font-size: 0.68rem; font-weight: 700;
    }
    .free-badge { background: #dcfce7 !important; color: #15803d !important; }

    .phone-chip {
      display: inline-flex; align-items: center; gap: 5px;
      background: #f0fdf4; color: #15803d; border: 1.5px solid #86efac;
      padding: 5px 12px; border-radius: 8px; font-size: 0.82rem; font-weight: 600;
    }
    .phone-chip mat-icon { font-size: 14px; width: 14px; height: 14px; }

    /* Status action buttons */
    .status-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .action-btn {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 8px 16px; border-radius: 9px; border: none;
      font-size: 0.82rem; font-weight: 700; cursor: pointer;
      transition: all 0.15s; font-family: 'Inter', sans-serif;
    }
    .action-btn mat-icon { font-size: 15px; width: 15px; height: 15px; }
    .action-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .review-btn   { background: #fef3c7; color: #b45309; }
    .review-btn:hover:not(:disabled)   { background: #fde68a; }
    .shortlist-btn { background: #dbeafe; color: #1d4ed8; }
    .shortlist-btn:hover:not(:disabled) { background: #bfdbfe; }
    .reject-btn   { background: #fee2e2; color: #dc2626; }
    .reject-btn:hover:not(:disabled)   { background: #fecaca; }

    .shortlisted-badge {
      display: inline-flex; align-items: center; gap: 6px;
      background: #dcfce7; color: #15803d;
      padding: 7px 14px; border-radius: 9px;
      font-size: 0.82rem; font-weight: 700;
    }
    .shortlisted-badge mat-icon { font-size: 15px; width: 15px; height: 15px; }

    .terminal-badge {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 7px 14px; border-radius: 9px;
      font-size: 0.82rem; font-weight: 700;
    }
    .terminal-badge mat-icon { font-size: 15px; width: 15px; height: 15px; }
    .rejected-badge  { background: #fee2e2; color: #dc2626; }
    .withdrawn-badge { background: #f1f5f9; color: #64748b; }

    .phone-unlocked { display: flex; align-items: center; gap: 4px; color: #16a34a; font-size: 0.85rem; font-weight: 600; margin-top: 4px; }
    .phone-unlocked mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .applicants-toolbar { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
    .wallet-badge { display: flex; align-items: center; gap: 5px; background: #eff6ff; color: #1976d2; padding: 6px 14px; border-radius: 20px; font-weight: 700; font-size: 0.85rem; }
    .wallet-badge mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .cost-legend { display: flex; gap: 14px; flex-wrap: wrap; }
    .cost-legend span { display: flex; align-items: center; gap: 4px; font-size: 0.78rem; color: #6b7280; background: #f9fafb; padding: 4px 10px; border-radius: 6px; border: 1px solid #e5e7eb; }
    .cost-legend mat-icon { font-size: 13px; width: 13px; height: 13px; }

    /* Shared */    .loading-center { display: flex; justify-content: center; padding: 60px; }
    .empty-state { text-align: center; padding: 60px 24px; }
    .empty-icon { width: 72px; height: 72px; border-radius: 18px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
    .empty-icon mat-icon { font-size: 36px; width: 36px; height: 36px; color: #94a3b8; }
    .empty-state h3 { font-size: 1.1rem; font-weight: 700; margin-bottom: 6px; }
    .empty-state p { color: #6b7280; margin-bottom: 20px; }
    .fw-600 { font-weight: 600; }
    .text-muted { color: #6b7280; }
    .text-sm { font-size: 0.8rem; }

    @media (max-width: 900px) {
      .recruiter-sidebar { display: none; }
      .stats-row { grid-template-columns: repeat(2, 1fr); }
      .recruiter-main { padding: 16px; }
      .job-card { flex-direction: column; align-items: flex-start; }
    }
  `]
})
export class RecruiterDashboardComponent implements OnInit {
  private jobService = inject(JobService);
  private appService = inject(ApplicationService);
  private walletService = inject(WalletService);
  private resumeService = inject(ResumeService);
  private snack = inject(MatSnackBar);

  tab = signal<'jobs' | 'applicants'>('jobs');

  jobs: any[] = [];
  allApplicants: any[] = [];
  filteredApplicants: any[] = [];
  applicantCounts: Record<string, number> = {};
  expandedApp: string | null = null;
  statusFilter = '';
  walletBalance: number | null = null;

  loadingJobs = false;
  loadingApplicants = false;

  get approvedJobs() { return this.jobs.filter(j => j.moderationStatus === 'Approved').length; }
  get pendingJobs()  { return this.jobs.filter(j => j.moderationStatus === 'Pending').length; }
  get totalApplicants() { return this.allApplicants.length; }

  ngOnInit(): void {
    this.loadJobs();
    this.walletService.getWalletBalance().subscribe({
      next: res => { this.walletBalance = res.data?.balance ?? 0; }
    });
  }

  loadJobs(): void {
    const companyId = localStorage.getItem('recruiter_company_id');
    if (!companyId) return;

    this.loadingJobs = true;
    this.jobService.getJobsByCompany(companyId).subscribe({
      next: res => {
        this.loadingJobs = false;
        this.jobs = res.data ?? [];
        // Load applicant counts for each approved job
        this.jobs.filter(j => j.moderationStatus === 'Approved').forEach(job => {
          this.appService.getJobApplicants(job.id).subscribe({
            next: r => { this.applicantCounts[job.id] = (r.data ?? []).length; }
          });
        });
      },
      error: () => { this.loadingJobs = false; }
    });
  }

  viewApplicants(job: any): void {
    this.tab.set('applicants');
    this.loadApplicantsForJob(job.id);
  }

  loadApplicantsForJob(jobId: string): void {
    this.loadingApplicants = true;
    this.appService.getJobApplicants(jobId).subscribe({
      next: res => {
        this.loadingApplicants = false;
        this.allApplicants = res.data ?? [];
        this.filterApplicants();
      },
      error: () => { this.loadingApplicants = false; }
    });
  }

  loadAllApplicants(): void {
    if (this.jobs.length === 0) return;
    this.loadingApplicants = true;
    this.allApplicants = [];

    const approvedJobs = this.jobs.filter(j => j.moderationStatus === 'Approved');
    if (approvedJobs.length === 0) { this.loadingApplicants = false; return; }

    let completed = 0;
    approvedJobs.forEach(job => {
      this.appService.getJobApplicants(job.id).subscribe({
        next: res => {
          const apps = (res.data ?? []).map((a: any) => ({ ...a, jobTitle: job.title }));
          this.allApplicants = [...this.allApplicants, ...apps];
          completed++;
          if (completed === approvedJobs.length) {
            this.loadingApplicants = false;
            this.filterApplicants();
            this.restoreUnlockState();
          }
        },
        error: () => {
          completed++;
          if (completed === approvedJobs.length) {
            this.loadingApplicants = false;
            this.filterApplicants();
          }
        }
      });
    });
  }

  restoreUnlockState(): void {
    const resumeIds = this.allApplicants
      .filter(a => a.resumeId)
      .map(a => a.resumeId);
    const seekerIds = this.allApplicants.map(a => a.jobSeekerId);
    const allIds = [...new Set([...resumeIds, ...seekerIds])];
    if (allIds.length === 0) return;

    this.walletService.checkUnlockStatus(allIds).subscribe({
      next: res => {
        const statusMap: Record<string, string[]> = res.data ?? {};
        this.allApplicants.forEach(app => {
          // ResumeView is NOT restored — it's pay-per-view every time
          const phoneTypes = statusMap[app.jobSeekerId] ?? [];
          if (phoneTypes.includes('ContactUnlock')) {
            app._phoneUnlocked = true;
            app._phone = app.phoneNumber || 'Contact via email';
          }
          // ResumePdfDownload IS permanent — restore it
          const resumeTypes = statusMap[app.resumeId] ?? [];
          if (resumeTypes.includes('ResumePdfDownload')) {
            app._pdfDownloaded = true;
          }
        });
        this.filterApplicants();
      }
    });
  }

  filterApplicants(): void {
    this.filteredApplicants = this.statusFilter
      ? this.allApplicants.filter(a => a.status === this.statusFilter)
      : this.allApplicants;
  }

  shortlist(app: any): void {
    // State machine: Submitted → Reviewed → Shortlisted
    // If still Submitted, must move to Reviewed first, then Shortlist
    const doShortlist = () => {
      this.appService.updateStatus(app.id, 'Shortlisted').subscribe({
        next: () => { app.status = 'Shortlisted'; this.filterApplicants(); this.snack.open('Shortlisted!', 'OK', { duration: 2000 }); },
        error: err => this.snack.open(err.error?.message ?? 'Failed', 'Close', { duration: 3000 })
      });
    };

    if (app.status === 'Submitted') {
      // Must go Submitted → Reviewed → Shortlisted
      this.appService.updateStatus(app.id, 'Reviewed').subscribe({
        next: () => { app.status = 'Reviewed'; doShortlist(); },
        error: err => this.snack.open(err.error?.message ?? 'Failed to review', 'Close', { duration: 3000 })
      });
    } else {
      doShortlist();
    }
  }

  reject(app: any): void {
    this.appService.updateStatus(app.id, 'Rejected').subscribe({
      next: () => { app.status = 'Rejected'; this.filterApplicants(); this.snack.open('Rejected', 'OK', { duration: 2000 }); },
      error: err => this.snack.open(err.error?.message ?? 'Failed', 'Close', { duration: 3000 })
    });
  }

  /** Returns true if the given status has been reached in the pipeline order */
  isStatusReached(currentStatus: string, checkStatus: string): boolean {
    const order = ['Submitted', 'Reviewed', 'Shortlisted'];
    const currentIdx = order.indexOf(currentStatus);
    const checkIdx   = order.indexOf(checkStatus);
    if (currentIdx === -1 || checkIdx === -1) return false;
    return currentIdx > checkIdx;
  }

  markReviewed(app: any): void {
    this.appService.updateStatus(app.id, 'Reviewed').subscribe({
      next: () => { app.status = 'Reviewed'; this.filterApplicants(); this.snack.open('Marked as Reviewed', 'OK', { duration: 2000 }); },
      error: err => this.snack.open(err.error?.message ?? 'Failed', 'Close', { duration: 3000 })
    });
  }

  viewResume(app: any): void {
    app._loading = true;
    this.walletService.deductResumeView(app.resumeId).subscribe({
      next: res => {
        app._loading = false;
        this.walletBalance = res.data?.balance ?? this.walletBalance;
        this.snack.open('5 points deducted — opening resume', 'OK', { duration: 3000 });
        // Open PDF in new tab every time
        this.resumeService.downloadPdf(app.resumeId).subscribe({
          next: (blob: Blob) => {
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          },
          error: () => this.snack.open('Could not open resume PDF', 'Close', { duration: 3000 })
        });
      },
      error: (err: any) => {
        app._loading = false;
        const msg = err.status === 402 ? 'Insufficient points to view resume (need 5)' : (err.error?.message ?? 'Failed');
        this.snack.open(msg, 'Close', { duration: 4000 });
      }
    });
  }

  downloadResume(app: any): void {
    app._loading = true;
    this.walletService.deductResumeDownload(app.resumeId).subscribe({
      next: res => {
        this.walletBalance = res.data?.balance ?? this.walletBalance;
        const alreadyUnlocked = res.data?.alreadyUnlocked;
        const msg = alreadyUnlocked ? 'Already downloaded — no charge' : '15 points deducted for PDF download';
        this.resumeService.downloadPdf(app.resumeId).subscribe({
          next: (blob: Blob) => {
            app._loading = false;
            app._pdfDownloaded = true;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = `resume-${app.resumeId}.pdf`; a.click();
            URL.revokeObjectURL(url);
            this.snack.open(msg, 'OK', { duration: 3000 });
          },
          error: (err: any) => {
            app._loading = false;
            this.snack.open(err.error?.message ?? 'Failed to download', 'Close', { duration: 4000 });
          }
        });
      },
      error: (err: any) => {
        app._loading = false;
        const msg = err.status === 402 ? 'Insufficient points (need 15)' : (err.error?.message ?? 'Failed');
        this.snack.open(msg, 'Close', { duration: 4000 });
      }
    });
  }

  unlockPhone(app: any): void {
    app._loading = true;
    this.walletService.unlockContact(app.jobSeekerId).subscribe({
      next: (res: any) => {
        app._loading = false;
        app._phoneUnlocked = true;
        app._phone = app.phoneNumber || 'Contact via email';
        const alreadyUnlocked = res.data?.alreadyUnlocked;
        if (!alreadyUnlocked) this.walletBalance = (this.walletBalance ?? 0) - 10;
        const msg = alreadyUnlocked ? 'Phone already unlocked — no charge' : 'Phone unlocked — 10 points deducted';
        this.snack.open(msg, 'OK', { duration: 3000 });
      },
      error: (err: any) => {
        app._loading = false;
        const msg = err.status === 402 ? 'Insufficient points (need 10)' : (err.error?.message ?? 'Failed');
        this.snack.open(msg, 'Close', { duration: 4000 });
      }
    });
  }

  deleteJob(job: any): void {    if (!confirm(`Delete "${job.title}"? This cannot be undone and the job will no longer appear to job seekers.`)) return;
    job._deleting = true;
    this.jobService.deleteJob(job.id).subscribe({
      next: () => {
        this.jobs = this.jobs.filter(j => j.id !== job.id);
        this.snack.open(`"${job.title}" has been removed`, 'OK', { duration: 4000 });
      },
      error: err => {
        job._deleting = false;
        this.snack.open(err.error?.message ?? 'Failed to delete job', 'Close', { duration: 4000 });
      }
    });
  }
}
