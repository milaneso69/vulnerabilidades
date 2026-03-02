import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientService, Patient } from '../../shared/services/patient.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-patient-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './patient-form.component.html',
  styleUrl: './patient-form.component.css'
})
export class PatientFormComponent implements OnInit {
  patient: Patient = {
    name: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
    medicalHistory: 'Otro'
  };

  isEditMode: boolean = false;
  loading: boolean = false;
  error: string = '';
  success: string = '';
  patientId: string | null = null;
  generos = ['Masculino', 'Femenino', 'Otro'];

  constructor(
    private patientService: PatientService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Verificar si estamos en modo edición
    this.patientId = this.route.snapshot.paramMap.get('id');
    if (this.patientId) {
      this.isEditMode = true;
      this.loadPatient(this.patientId);
    }
  }

  loadPatient(id: string): void {
    this.loading = true;
    this.patientService.getPatientById(id).subscribe({
      next: (patient) => {
        this.patient = patient;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Paciente no encontrado';
      }
    });
  }

  savePatient(): void {
    // Validaciones
    if (!this.patient.name || !this.patient.apellidoPaterno || !this.patient.dateOfBirth) {
      this.error = 'Por favor completa los campos obligatorios: Nombre, Apellido Paterno y Fecha de Nacimiento';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    if (this.isEditMode && this.patientId) {
      // Actualizar paciente existente
      this.patientService.updatePatient(this.patientId, this.patient).subscribe({
        next: (response) => {
          this.loading = false;
          this.success = 'Paciente actualizado exitosamente';
          setTimeout(() => {
            this.router.navigate(['/dashboard/patients']);
          }, 1500);
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Error al actualizar paciente: ' + (err.error?.message || err.error);
        }
      });
    } else {
      // Crear nuevo paciente
      this.patientService.createPatient(this.patient).subscribe({
        next: (response) => {
          this.loading = false;
          this.success = 'Paciente creado exitosamente';
          setTimeout(() => {
            this.router.navigate(['/dashboard/patients']);
          }, 1500);
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Error al crear paciente: ' + (err.error?.message || err.error);
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/dashboard/patients']);
  }
}
