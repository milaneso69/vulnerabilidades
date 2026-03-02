import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientService, Patient } from '../../shared/services/patient.service';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-patients',
  imports: [CommonModule],
  templateUrl: './patients.component.html',
  styleUrl: './patients.component.css'
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  loading: boolean = true;
  error: string = '';

  constructor(
    private patientService: PatientService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.error = '';
    
    this.patientService.getPatients$().subscribe({
      next: (patients) => {
        this.patients = patients;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar pacientes: ' + (err.error?.message || err.error);
        this.loading = false;
      }
    });
  }

  editPatient(patientId: string | undefined): void {
    if (patientId) {
      this.router.navigate(['/dashboard/patient-form', patientId]);
    }
  }

  deletePatient(patientId: string | undefined): void {
    if (!patientId) return;
    
    if (confirm('¿Estás seguro de que deseas eliminar este paciente?')) {
      this.patientService.deletePatient(patientId).subscribe({
        next: () => {
          this.loadPatients();
        },
        error: (err) => {
          this.error = 'Error al eliminar paciente: ' + (err.error?.message || err.error);
        }
      });
    }
  }

  viewDetails(patientId: string | undefined): void {
    if (patientId) {
      console.log('Ver detalles del paciente:', patientId);
    }
  }
}
