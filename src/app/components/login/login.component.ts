import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models/user.model';
import { WHATSAPP_URL } from '../../constants/app.constants';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  credentials: LoginRequest = {
    username: '',
    password: ''
  };
  loading = false;
  error: string | null = null;
  showPassword = false;
  rememberMe = true;
  readonly currentYear = new Date().getFullYear();
  readonly whatsappUrl = WHATSAPP_URL;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onSubmit(): void {
    if (!this.credentials.username || !this.credentials.password) {
      this.error = 'Por favor, preencha todos os campos';
      return;
    }

    this.loading = true;
    this.error = null;

    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.loading = false;

        // Extrai a mensagem de erro do backend
        if (error.error && typeof error.error === 'object' && error.error.message) {
          this.error = error.error.message;
        } else if (error.error && typeof error.error === 'string') {
          this.error = error.error;
        } else if (error.message) {
          this.error = error.message;
        } else {
          this.error = 'Erro ao realizar login. Verifique suas credenciais.';
        }

        // Força a detecção de mudanças
        this.cdr.detectChanges();
      }
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}
