import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, Doctor } from '../auth.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  doctor: Doctor = {
    name: '',
    email: '',
    password: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    telefono: ''
  };
  passwordConfirm: string = '';
  loading: boolean = false;
  error: string = '';
  success: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  register(): void {
    // Validaciones
    if (!this.doctor.name || !this.doctor.email || !this.doctor.password || !this.doctor.apellidoPaterno) {
      this.error = 'Por favor completa todos los campos obligatorios';
      return;
    }

    if (this.doctor.password !== this.passwordConfirm) {
      this.error = 'Las contraseñas no coinciden';
      return;
    }

    if (this.doctor.password.length < 6) {
      this.error = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.authService.register(this.doctor).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = '¡Registro exitoso! Redirigiendo...';
        setTimeout(() => {
          this.router.navigate(['/dashboard/home']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Error en el registro: ' + (err.error?.message || err.error);
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
