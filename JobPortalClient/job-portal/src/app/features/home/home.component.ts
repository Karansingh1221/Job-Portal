import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule],
  template: `    <!-- ── Hero Section ── -->
    <div class="hero">
      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
      <div class="blob blob-3"></div>
      <div class="grid-overlay"></div>
      <div class="hero-inner">
        <div class="hero-badge animate-fade-in-up">
          <span class="badge-dot"></span>
          <span>Now Hiring · 10,000+ Live Opportunities</span>
        </div>
        <h1 class="hero-title animate-fade-in-up delay-100">
          Your Career.<br>
          <span class="title-gradient">Elevated.</span>
        </h1>
        <p class="hero-sub animate-fade-in-up delay-200">
          India's most powerful enterprise job platform. Connect with top-tier companies,
          unlock premium careers, and build your future — all in one place.
        </p>
        <div class="search-bar-wrap animate-fade-in-up delay-300">
          <div class="search-bar">
            <div class="search-field">
              <mat-icon>search</mat-icon>
              <input type="text" #searchInput placeholder="Job title, skill, or keyword..." />
            </div>
            <div class="search-divider"></div>
            <div class="search-field">
              <mat-icon>location_on</mat-icon>
              <input type="text" placeholder="City or remote..." />
            </div>
            <button class="search-btn" [routerLink]="['/jobs']" [queryParams]="{q: searchInput.value}">
              <mat-icon>arrow_forward</mat-icon>
              <span>Search</span>
            </button>
          </div>
          <div class="search-hints">
            <span>Popular:</span>
            <a routerLink="/jobs" [queryParams]="{q:'Software Engineer'}" class="hint-tag">Software Engineer</a>
            <a routerLink="/jobs" [queryParams]="{q:'Product Manager'}" class="hint-tag">Product Manager</a>
            <a routerLink="/jobs" [queryParams]="{q:'Data Scientist'}" class="hint-tag">Data Scientist</a>
            <a routerLink="/jobs" [queryParams]="{jobType:'Remote'}" class="hint-tag">Remote</a>
          </div>
        </div>
        <div class="stats-row animate-fade-in-up delay-400">
          <div class="stat-item" *ngFor="let s of stats">
            <span class="stat-number gradient-text">{{ s.value }}</span>
            <span class="stat-label">{{ s.label }}</span>
          </div>
        </div>
      </div>
      <div class="floating-cards">
        <div class="float-card fc1 animate-float">
          <mat-icon>verified</mat-icon>
          <div>
            <div class="fc-title">New Match</div>
            <div class="fc-sub">Senior Dev · ₹40 LPA</div>
          </div>
        </div>
        <div class="float-card fc2 animate-float delay-200">
          <mat-icon class="fc-check">check_circle</mat-icon>
          <div>
            <div class="fc-title">Application Sent</div>
            <div class="fc-sub">TechCorp · Just now</div>
          </div>
        </div>
        <div class="float-card fc3 animate-float delay-400">
          <mat-icon class="fc-star">stars</mat-icon>
          <div>
            <div class="fc-title">Profile Score</div>
            <div class="fc-sub">92% · Top 5%</div>
          </div>
        </div>
      </div>
    </div>
    <div class="partners-strip">
      <div class="partners-label">Trusted by teams at</div>
      <div class="marquee-wrap">
        <div class="marquee">
          <span *ngFor="let p of partners" class="partner-pill">{{ p }}</span>
          <span *ngFor="let p of partners" class="partner-pill" aria-hidden="true">{{ p }}</span>
        </div>
      </div>
    </div>
    <div class="page-wrap">
      <div class="section-header">
        <div>
          <p class="section-eyebrow">By Domain</p>
          <h2 class="section-title">Browse <span class="gradient-text">Top Categories</span></h2>
        </div>
        <a routerLink="/jobs" class="view-all-link">
          View all jobs <mat-icon>arrow_forward</mat-icon>
        </a>
      </div>
      <div class="cat-grid">
        <a *ngFor="let cat of categories; let i = index"
           routerLink="/jobs" [queryParams]="{q: cat.name}"
           class="cat-card animate-fade-in-up"
           [style.animation-delay]="i * 0.07 + 's'">
          <div class="cat-icon-wrap" [style.background]="cat.color">
            <mat-icon>{{ cat.icon }}</mat-icon>
          </div>
          <div class="cat-body">
            <h3>{{ cat.name }}</h3>
            <p>{{ cat.count }} open positions</p>
          </div>
          <mat-icon class="cat-arrow">arrow_forward</mat-icon>
        </a>
      </div>
    </div>
    <div class="how-section">
      <div class="page-wrap">
        <div class="text-center mb-32">
          <p class="section-eyebrow">Simple Process</p>
          <h2 class="section-title">How <span class="gradient-text">TalentNexus</span> Works</h2>
          <p class="section-desc">Three steps to your next big opportunity</p>
        </div>
        <div class="steps-row">
          <div class="step-card animate-fade-in-up" *ngFor="let s of steps; let i = index"
               [style.animation-delay]="i * 0.15 + 's'">
            <div class="step-num">{{ (i + 1).toString().padStart(2, '0') }}</div>
            <div class="step-icon"><mat-icon>{{ s.icon }}</mat-icon></div>
            <h3>{{ s.title }}</h3>
            <p>{{ s.desc }}</p>
            <div class="step-connector" *ngIf="i < steps.length - 1"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="page-wrap">
      <div class="cta-banner">
        <div class="cta-blob-1"></div>
        <div class="cta-blob-2"></div>
        <div class="cta-content">
          <p class="section-eyebrow">Ready to start?</p>
          <h2>Land your dream job <span class="gradient-text">today</span></h2>
          <p>Join thousands of professionals who found their next opportunity on TalentNexus.</p>
          <div class="cta-btns">
            <a routerLink="/auth/register" class="cta-primary-btn">
              <mat-icon>rocket_launch</mat-icon> Get Started Free
            </a>
            <a routerLink="/jobs" class="cta-secondary-btn">
              Browse Jobs <mat-icon>arrow_forward</mat-icon>
            </a>
          </div>
        </div>
      </div>
    </div>`,
  styles: [`    @keyframes blob-morph {
      0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; transform: translate(0, 0) scale(1); }
      33% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; transform: translate(30px, -20px) scale(1.05); }
      66% { border-radius: 50% 30% 60% 40% / 40% 70% 30% 60%; transform: translate(-20px, 20px) scale(0.95); }
    }
    @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    @keyframes float-anim {
      0%, 100% { transform: translateY(0) rotate(-2deg); }
      50% { transform: translateY(-18px) rotate(2deg); }
    }
    @keyframes gradient-x {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(28px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .hero {
      position: relative; overflow: hidden;
      min-height: 92vh; display: flex; align-items: center;
      padding: 80px 28px 60px;
    }
    .blob { position: absolute; pointer-events: none; filter: blur(80px); opacity: 0.35; }
    .blob-1 { width: 600px; height: 600px; top: -200px; left: -200px; background: radial-gradient(circle, #a5b4fc, transparent 70%); animation: blob-morph 12s ease-in-out infinite; opacity: 0.18; }
    .blob-2 { width: 500px; height: 500px; top: 100px; right: -100px; background: radial-gradient(circle, #7dd3fc, transparent 70%); animation: blob-morph 15s ease-in-out infinite reverse; opacity: 0.15; }
    .blob-3 { width: 400px; height: 400px; bottom: -100px; left: 40%; background: radial-gradient(circle, #c4b5fd, transparent 70%); animation: blob-morph 10s ease-in-out infinite 3s; opacity: 0.13; }
    .grid-overlay { position: absolute; inset: 0; background-image: linear-gradient(rgba(99,102,241,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.025) 1px, transparent 1px); background-size: 48px 48px; mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent); }
    .hero-inner { max-width: 700px; position: relative; z-index: 2; margin: 0 auto; text-align: center; }
    .hero-badge { display: inline-flex; align-items: center; gap: 8px; padding: 6px 16px; border-radius: 999px; background: rgba(99,102,241,0.08); border: 1px solid rgba(99,102,241,0.18); font-size: 0.82rem; font-weight: 600; color: #6366f1; margin-bottom: 24px; }
    .badge-dot { width: 8px; height: 8px; border-radius: 50%; background: #6366f1; box-shadow: 0 0 0 0 rgba(99,102,241,0.5); animation: pulse-ring 1.8s ease-out infinite; }
    @keyframes pulse-ring { 0% { box-shadow: 0 0 0 0 rgba(99,102,241,0.5); } 70% { box-shadow: 0 0 0 8px rgba(99,102,241,0); } 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0); } }
    .hero-title { font-size: clamp(3rem, 6vw, 5.5rem); font-weight: 800; line-height: 1.05; letter-spacing: -2px; margin-bottom: 24px; }
    .title-gradient { display: block; background: linear-gradient(135deg, #818cf8, #a78bfa, #67e8f9); background-size: 200% 200%; -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; animation: gradient-x 4s ease infinite; }
    .hero-sub { font-size: 1.15rem; color: #64748b; max-width: 560px; margin: 0 auto 40px; line-height: 1.7; }
    .search-bar-wrap { max-width: 660px; margin: 0 auto 40px; }
    .search-bar { display: flex; align-items: center; background: #ffffff; border: 1px solid rgba(0,0,0,0.09); border-radius: 16px; box-shadow: 0 8px 32px rgba(99,102,241,0.1), 0 1px 0 rgba(255,255,255,0.9); overflow: hidden; transition: border-color 0.2s, box-shadow 0.2s; }
    .search-bar:focus-within { border-color: rgba(99,102,241,0.4); box-shadow: 0 8px 32px rgba(99,102,241,0.18), 0 0 0 3px rgba(99,102,241,0.08); }
    .search-field { display: flex; align-items: center; gap: 10px; flex: 1; padding: 14px 18px; }
    .search-field mat-icon { color: #6366f1; font-size: 20px; width: 20px; height: 20px; flex-shrink: 0; }
    .search-field input { flex: 1; border: none; outline: none; background: transparent; font-size: 0.95rem; color: #0f172a; font-family: 'Inter', sans-serif; }
    .search-field input::placeholder { color: #94a3b8; }
    .search-divider { width: 1px; height: 30px; background: #e2e8f0; flex-shrink: 0; }
    .search-btn { display: flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; border: none; cursor: pointer; padding: 14px 24px; font-size: 0.9rem; font-weight: 700; font-family: 'Plus Jakarta Sans', sans-serif; transition: filter 0.2s; white-space: nowrap; }
    .search-btn:hover { filter: brightness(1.15); }
    .search-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .search-hints { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 14px; justify-content: center; font-size: 0.82rem; color: #64748b; }
    .hint-tag { padding: 4px 12px; border-radius: 999px; background: rgba(99,102,241,0.06); border: 1px solid rgba(99,102,241,0.12); color: #64748b; cursor: pointer; text-decoration: none; transition: all 0.2s; }
    .hint-tag:hover { background: rgba(99,102,241,0.10); border-color: rgba(99,102,241,0.25); color: #6366f1; text-decoration: none; }
    .stats-row { display: flex; justify-content: center; gap: 48px; flex-wrap: wrap; }
    .stat-item { text-align: center; }
    .stat-number { display: block; font-size: 2rem; font-weight: 800; font-family: 'Syne', sans-serif; }
    .stat-label { font-size: 0.8rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
    .floating-cards { display: none; position: absolute; right: 5%; top: 50%; transform: translateY(-50%); flex-direction: column; gap: 16px; z-index: 2; }
    @media (min-width: 1200px) { .floating-cards { display: flex; } }
    .float-card { display: flex; align-items: center; gap: 12px; background: #ffffff; border: 1px solid rgba(0,0,0,0.07); border-radius: 14px; padding: 14px 18px; box-shadow: 0 8px 24px rgba(0,0,0,0.08); min-width: 200px; }
    .float-card mat-icon { font-size: 28px; width: 28px; height: 28px; color: #6366f1; }
    .float-card .fc-check { color: #16a34a; }
    .float-card .fc-star  { color: #d97706; }
    .fc-title { font-size: 0.85rem; font-weight: 700; color: #0f172a; }
    .fc-sub   { font-size: 0.75rem; color: #94a3b8; }
    .fc1 { animation: float-anim 5s ease-in-out infinite; }
    .fc2 { animation: float-anim 5s ease-in-out infinite 1.7s; }
    .fc3 { animation: float-anim 5s ease-in-out infinite 3.4s; }
    .partners-strip { border-top: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9; padding: 20px 0; overflow: hidden; display: flex; align-items: center; gap: 24px; background: #ffffff; }
    .partners-label { flex-shrink: 0; padding: 0 28px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; }
    .marquee-wrap { flex: 1; overflow: hidden; }
    .marquee { display: flex; gap: 12px; width: max-content; animation: marquee 25s linear infinite; }
    .partner-pill { padding: 6px 20px; border-radius: 999px; background: #f8fafc; border: 1px solid #e2e8f0; font-size: 0.82rem; font-weight: 600; color: #94a3b8; white-space: nowrap; transition: all 0.2s; }
    .page-wrap { max-width: 1200px; margin: 0 auto; padding: 80px 28px; }
    .section-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 32px; }
    .section-eyebrow { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #6366f1; margin-bottom: 6px; }
    .section-title { font-size: 2.2rem; font-weight: 800; letter-spacing: -0.5px; }
    .section-desc { font-size: 1rem; color: #64748b; margin-top: 8px; max-width: 480px; margin-left: auto; margin-right: auto; }
    .view-all-link { display: flex; align-items: center; gap: 4px; font-size: 0.875rem; font-weight: 700; color: #6366f1; text-decoration: none; transition: gap 0.2s; }
    .view-all-link:hover { gap: 8px; text-decoration: none; }
    .cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
    .cat-card { display: flex; align-items: center; gap: 14px; padding: 20px; border-radius: 14px; background: #ffffff; border: 1px solid #f1f5f9; box-shadow: 0 2px 10px rgba(0,0,0,0.04); cursor: pointer; text-decoration: none; color: inherit; transition: all 0.25s ease; animation: fadeInUp 0.5s both; }
    .cat-card:hover { transform: translateY(-4px); border-color: rgba(99,102,241,0.25); box-shadow: 0 12px 32px rgba(99,102,241,0.10); text-decoration: none; }
    .cat-card:hover .cat-arrow { opacity: 1; transform: translateX(4px); color: #818cf8; }
    .cat-icon-wrap { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .cat-icon-wrap mat-icon { font-size: 24px; width: 24px; height: 24px; color: #6366f1; }
    .cat-body h3 { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin-bottom: 2px; }
    .cat-body p  { font-size: 0.78rem; color: #64748b; }
    .cat-arrow { font-size: 18px; width: 18px; height: 18px; color: #cbd5e1; opacity: 0; transition: all 0.2s; margin-left: auto; }
    .how-section { background: linear-gradient(180deg, #f0f4ff 0%, #f8fafc 100%); border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; padding: 80px 0; }
    .steps-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px; position: relative; }
    .step-card { padding: 36px 28px; border-radius: 20px; position: relative; background: #ffffff; border: 1px solid #f1f5f9; box-shadow: 0 4px 16px rgba(0,0,0,0.06); transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s; animation: fadeInUp 0.6s both; }
    .step-card:hover { transform: translateY(-6px); border-color: rgba(99,102,241,0.2); box-shadow: 0 16px 36px rgba(99,102,241,0.10); }
    .step-num { font-size: 4rem; font-weight: 800; line-height: 1; background: linear-gradient(135deg, #6366f1, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: 16px; font-family: 'Syne', sans-serif; opacity: 0.3; }
    .step-icon mat-icon { font-size: 32px; width: 32px; height: 32px; color: #818cf8; margin-bottom: 16px; }
    .step-card h3 { font-size: 1.2rem; margin-bottom: 10px; color: #0f172a; }
    .step-card p  { font-size: 0.9rem; color: #64748b; line-height: 1.65; }
    .cta-banner { position: relative; overflow: hidden; border-radius: 24px; padding: 72px 48px; background: #ffffff; border: 1px solid rgba(99,102,241,0.15); text-align: center; margin-bottom: 48px; box-shadow: 0 8px 40px rgba(99,102,241,0.08); }
    .cta-blob-1, .cta-blob-2 { position: absolute; pointer-events: none; filter: blur(80px); opacity: 0.3; }
    .cta-blob-1 { width: 400px; height: 400px; background: radial-gradient(circle, #6366f1, transparent); top: -100px; left: -100px; }
    .cta-blob-2 { width: 350px; height: 350px; background: radial-gradient(circle, #06b6d4, transparent); bottom: -100px; right: -80px; }
    .cta-content { position: relative; z-index: 2; }
    .cta-content h2 { font-size: 2.5rem; margin: 8px 0 16px; }
    .cta-content p { font-size: 1.05rem; color: #64748b; margin-bottom: 32px; }
    .cta-btns { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
    .cta-primary-btn { display: flex; align-items: center; gap: 10px; padding: 14px 32px; border-radius: 12px; background: linear-gradient(135deg, #6366f1, #a855f7); color: #fff; font-size: 1rem; font-weight: 700; text-decoration: none; box-shadow: 0 8px 24px rgba(99,102,241,0.30); transition: all 0.2s; }
    .cta-primary-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(99,102,241,0.45); text-decoration: none; }
    .cta-secondary-btn { display: flex; align-items: center; gap: 8px; padding: 14px 32px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; color: #1e293b; font-size: 1rem; font-weight: 700; text-decoration: none; transition: all 0.2s; }
    .cta-secondary-btn:hover { background: #f1f5f9; text-decoration: none; }
    .gradient-text { background: linear-gradient(135deg, #818cf8, #a78bfa, #67e8f9); background-size: 200% 200%; -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; animation: gradient-x 4s ease infinite; }
    .animate-fade-in-up { animation: fadeInUp 0.6s cubic-bezier(0.16,1,0.3,1) both; }
    .animate-float { animation: float-anim 5s ease-in-out infinite; }
    .delay-100 { animation-delay: 0.1s; } .delay-200 { animation-delay: 0.2s; }
    .delay-300 { animation-delay: 0.3s; } .delay-400 { animation-delay: 0.4s; }
    .text-center { text-align: center; } .mb-32 { margin-bottom: 32px; }`]
})
export class HomeComponent {
  stats = [
    { value: '10K+', label: 'Live Jobs' },
    { value: '500+', label: 'Companies' },
    { value: '95%', label: 'Placement Rate' },
    { value: '48h', label: 'Avg. Response' },
  ];
  partners = [
    'Google', 'Microsoft', 'Amazon', 'Flipkart', 'Infosys', 'Wipro',
    'TCS', 'Razorpay', 'Zepto', 'PhonePe', 'Swiggy', 'CRED', 'Meesho', 'Zomato'
  ];
  categories = [
    { name: 'Software Development', count: '3,240', icon: 'code', color: 'rgba(99,102,241,0.2)' },
    { name: 'Data & AI/ML', count: '1,850', icon: 'psychology', color: 'rgba(139,92,246,0.2)' },
    { name: 'Design & UX', count: '980', icon: 'brush', color: 'rgba(244,63,94,0.2)' },
    { name: 'Product Management', count: '720', icon: 'inventory_2', color: 'rgba(6,182,212,0.2)' },
    { name: 'Finance & Fintech', count: '1,120', icon: 'account_balance', color: 'rgba(16,185,129,0.2)' },
    { name: 'Marketing & Growth', count: '640', icon: 'campaign', color: 'rgba(245,158,11,0.2)' },
    { name: 'DevOps & Cloud', count: '890', icon: 'cloud', color: 'rgba(59,130,246,0.2)' },
    { name: 'Sales & BD', count: '540', icon: 'trending_up', color: 'rgba(251,146,60,0.2)' },
  ];
  steps = [
    { icon: 'person_add', title: 'Create Your Profile', desc: 'Sign up in seconds. Build a compelling profile that gets noticed by top recruiters worldwide.' },
    { icon: 'search', title: 'Discover Opportunities', desc: 'Use our AI-powered search to browse thousands of curated job listings that match your ambitions.' },
    { icon: 'send', title: 'Apply & Get Hired', desc: 'One-click apply with your tailored resume. Track all applications live from your dashboard.' },
  ];
}
