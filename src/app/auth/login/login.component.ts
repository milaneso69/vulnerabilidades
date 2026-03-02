import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

declare var grecaptcha: any;

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  loading: boolean = false;
  error: string = '';
  recaptchaToken: string = '';
  siteKey: string = '6LdTxHwsAAAAAMybrJwgZ9DpPClAkH4cY-KOAGXx'; // Tu Site Key de reCAPTCHA v2

  @ViewChild('captcha') captchaElement!: ElementRef;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login(): void {
    if (!this.email || !this.password) {
      this.error = 'Por favor completa todos los campos';
      return;
    }

    // Obtener el token del reCAPTCHA v2
    const captchaResponse = grecaptcha.getResponse();
    
    if (!captchaResponse || captchaResponse.length === 0) {
      this.error = 'Por favor verifica el reCAPTCHA';
      return;
    }

    this.recaptchaToken = captchaResponse;
    this.loading = true;
    this.error = '';

    // Enviar login con token del CAPTCHA
    this.authService.login(this.email, this.password, this.recaptchaToken).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.router.navigate(['/dashboard/home']);
      },
      error: (err: any) => {
        this.loading = false;
        this.error = 'Error en el login: ' + err;
        // Resetear reCAPTCHA para intentar de nuevo
        grecaptcha.reset();
        this.recaptchaToken = '';
      }
    });
  }

  goToRegister(): void {
    this.router.navigate(['/register']);
  }
}

