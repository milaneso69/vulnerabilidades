import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-dashboard-home',
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class DashboardHomeComponent {
  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  createPatient(): void {
    this.router.navigate(['/dashboard/patient-form']);
  }
}
