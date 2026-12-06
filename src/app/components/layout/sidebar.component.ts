import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

interface MenuItem {
  icon: string;
  label: string;
  route: string;
  badge?: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="16" fill="url(#gradient)"/>
            <path d="M16 8L22 14L16 20L10 14L16 8Z" fill="white"/>
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="32" y2="32">
                <stop offset="0%" stop-color="#667eea"/>
                <stop offset="100%" stop-color="#764ba2"/>
              </linearGradient>
            </defs>
          </svg>
          <span class="logo-text">Imobiliária</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section">
          <span class="section-title">MENU</span>
          <a *ngFor="let item of menuItems"
             [routerLink]="item.route"
             routerLinkActive="active"
             class="nav-item">
            <span class="nav-icon" [innerHTML]="item.icon"></span>
            <span class="nav-label">{{ item.label }}</span>
            <span *ngIf="item.badge" class="nav-badge">{{ item.badge }}</span>
          </a>
        </div>
      </nav>

      <div class="sidebar-footer">
        @if (currentUser) {
          <div class="user-info">
            <div class="user-avatar">
              <img [src]="'https://ui-avatars.com/api/?name=' + currentUser.nome + '&background=667eea&color=fff'" [alt]="currentUser.nome" />
            </div>
            <div class="user-details">
              <div class="user-name">{{ currentUser.nome }}</div>
              <div class="user-role">{{ getRoleLabel(currentUser.role) }}</div>
            </div>
            <button class="logout-icon" (click)="logout()" title="Sair">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd"></path>
              </svg>
            </button>
          </div>
        }
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background: white;
      box-shadow: var(--shadow-lg);
      display: flex;
      flex-direction: column;
      position: fixed;
      left: 0;
      top: 0;
      z-index: 100;
    }

    .sidebar-header {
      padding: var(--spacing-xl);
      border-bottom: 1px solid var(--gray-200);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
    }

    .logo-text {
      font-size: var(--font-lg);
      font-weight: 700;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .sidebar-nav {
      flex: 1;
      padding: var(--spacing-lg);
      overflow-y: auto;
    }

    .nav-section {
      margin-bottom: var(--spacing-xl);
    }

    .section-title {
      font-size: var(--font-xs);
      font-weight: 600;
      color: var(--gray-500);
      letter-spacing: 0.05em;
      padding: 0 var(--spacing-md);
      margin-bottom: var(--spacing-md);
      display: block;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      padding: var(--spacing-md) var(--spacing-md);
      border-radius: var(--radius-lg);
      color: var(--gray-700);
      font-size: var(--font-sm);
      font-weight: 500;
      margin-bottom: var(--spacing-xs);
      transition: all var(--transition-base);
      position: relative;
      cursor: pointer;
    }

    .nav-item:hover {
      background: var(--gray-100);
      color: var(--primary-600);
    }

    .nav-item.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .nav-item.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 20px;
      background: white;
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    }

    .nav-icon {
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .nav-icon :global(svg) {
      width: 20px;
      height: 20px;
      fill: currentColor;
    }

    .nav-label {
      flex: 1;
    }

    .nav-badge {
      background: var(--danger-500);
      color: white;
      font-size: var(--font-xs);
      font-weight: 600;
      padding: 2px 8px;
      border-radius: var(--radius-full);
      min-width: 20px;
      text-align: center;
    }

    .sidebar-footer {
      padding: var(--spacing-lg);
      border-top: 1px solid var(--gray-200);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      padding: var(--spacing-md);
      border-radius: var(--radius-lg);
      transition: background var(--transition-base);
      cursor: pointer;
    }

    .user-info:hover {
      background: var(--gray-100);
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
      overflow: hidden;
      flex-shrink: 0;
    }

    .user-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .user-details {
      flex: 1;
      min-width: 0;
    }

    .user-name {
      font-size: var(--font-sm);
      font-weight: 600;
      color: var(--gray-900);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-role {
      font-size: var(--font-xs);
      color: var(--gray-500);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .logout-icon {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      border-radius: var(--radius-md);
      color: var(--gray-500);
      cursor: pointer;
      transition: all var(--transition-base);
      flex-shrink: 0;
    }

    .logout-icon:hover {
      background: var(--danger-50);
      color: var(--danger-600);
    }

    .logout-icon svg {
      width: 18px;
      height: 18px;
    }
  `]
})
export class SidebarComponent implements OnInit {
  currentUser: User | null = null;

  menuItems: MenuItem[] = [
    {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>',
      label: 'Dashboard',
      route: '/dashboard'
    },
    {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
      label: 'Imóveis',
      route: '/imoveis'
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'ADMIN': 'Administrador',
      'CORRETOR': 'Corretor',
      'USUARIO': 'Usuário'
    };
    return labels[role] || role;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
