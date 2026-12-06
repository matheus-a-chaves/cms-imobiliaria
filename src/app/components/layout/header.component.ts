import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="container">
        <div class="logo">
          <span class="logo-icon">🏢</span>
          <span class="logo-text">CMS Imobiliária</span>
        </div>
        <nav class="nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
            Dashboard
          </a>
          <a routerLink="/imoveis" routerLinkActive="active" class="nav-link">
            Imóveis
          </a>
        </nav>
        @if (currentUser) {
          <div class="user-section">
            <div class="user-info">
              <svg class="user-icon" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
              </svg>
              <div class="user-details">
                <span class="user-name">{{ currentUser.nome }}</span>
                <span class="user-role">{{ getRoleLabel(currentUser.role) }}</span>
              </div>
            </div>
            <button class="logout-button" (click)="logout()" title="Sair do sistema">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd"></path>
              </svg>
              <span class="logout-text">Sair</span>
            </button>
          </div>
        }
      </div>
    </header>
  `,
  styles: [`
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.25rem;
      font-weight: bold;
    }

    .logo-icon {
      font-size: 1.75rem;
    }

    .nav {
      display: flex;
      gap: 1.5rem;
      flex: 1;
      justify-content: center;
    }

    .nav-link {
      color: white;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 0.375rem;
      transition: background-color 0.2s;
      font-weight: 500;

      &:hover {
        background-color: rgba(255, 255, 255, 0.1);
      }

      &.active {
        background-color: rgba(255, 255, 255, 0.2);
      }
    }

    .user-section {
      position: relative;
    }

    .profile-dropdown {
      position: relative;
    }

    .profile-button {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      background-color: rgba(255, 255, 255, 0.1);
      border: none;
      border-radius: 0.5rem;
      color: white;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 0.875rem;
      font-weight: 500;

      &:hover {
        background-color: rgba(255, 255, 255, 0.2);
      }

      .user-icon {
        width: 20px;
        height: 20px;
      }

      .dropdown-icon {
        width: 16px;
        height: 16px;
        transition: transform 0.2s;
      }
    }

    .dropdown-menu {
      position: absolute;
      top: calc(100% + 0.5rem);
      right: 0;
      min-width: 220px;
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
      overflow: hidden;
      z-index: 9999;
      animation: slideDown 0.2s ease-out;
    }

    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .dropdown-header {
      padding: 1rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .dropdown-user-name {
      font-weight: 600;
      font-size: 0.95rem;
      margin-bottom: 0.25rem;
    }

    .dropdown-user-role {
      font-size: 0.75rem;
      opacity: 0.9;
    }

    .dropdown-divider {
      height: 1px;
      background-color: #e2e8f0;
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      width: 100%;
      padding: 0.75rem 1rem;
      background: none;
      border: none;
      color: #4a5568;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.2s;
      text-align: left;

      &:hover {
        background-color: #f7fafc;
        color: #667eea;
      }

      svg {
        width: 18px;
        height: 18px;
      }
    }

    @media (max-width: 768px) {
      .container {
        padding: 1rem;
      }

      .logo-text {
        display: none;
      }

      .nav {
        gap: 0.5rem;
      }

      .nav-link {
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
      }

      .user-name {
        display: none;
      }

      .user-section {
        gap: 0.5rem;
      }
    }
  `]
})
export class HeaderComponent implements OnInit {
  currentUser: User | null = null;
  showDropdown = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  toggleDropdown(): void {
    this.showDropdown = !this.showDropdown;
    console.log('Dropdown toggled:', this.showDropdown);
  }

  goToProfile(): void {
    this.showDropdown = false;
    // TODO: Implementar rota de perfil
    console.log('Navegar para perfil');
  }

  logout(): void {
    this.showDropdown = false;
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'ADMIN': 'Administrador',
      'CORRETOR': 'Corretor',
      'USUARIO': 'Usuário'
    };
    return labels[role] || role;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const clickedInside = target.closest('.profile-dropdown');

    if (!clickedInside && this.showDropdown) {
      this.showDropdown = false;
    }
  }
}
