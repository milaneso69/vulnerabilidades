import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface Patient {
  id?: string;
  name: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  email?: string;
  phone?: string;
  dateOfBirth: string;
  address?: string;
  medicalHistory?: string; // Aquí va el género
  createdAt?: Date;
  doctorId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private apiUrl = 'http://localhost:3000/api/patients';
  private patientsSubject = new BehaviorSubject<Patient[]>([]);
  public patients$ = this.patientsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadPatients();
  }

  /**
   * Cargar todos los pacientes del médico actual
   */
  private loadPatients(): void {
    this.getPatients$().subscribe(
      patients => this.patientsSubject.next(patients)
    );
  }

  /**
   * Obtener todos los pacientes como Observable
   */
  getPatients$(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.apiUrl).pipe(
      tap(patients => this.patientsSubject.next(patients))
    );
  }

  /**
   * Obtener todos los pacientes como array
   */
  getPatients(): Patient[] {
    return this.patientsSubject.value;
  }

  /**
   * Obtener un paciente por ID
   */
  getPatientById(id: string): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/${id}`);
  }

  /**
   * Crear nuevo paciente
   */
  createPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(this.apiUrl, patient).pipe(
      tap(newPatient => {
        const currentPatients = this.patientsSubject.value;
        this.patientsSubject.next([...currentPatients, newPatient]);
      })
    );
  }

  /**
   * Actualizar paciente
   */
  updatePatient(id: string, patient: Partial<Patient>): Observable<Patient> {
    return this.http.put<Patient>(`${this.apiUrl}/${id}`, patient).pipe(
      tap(updatedPatient => {
        const currentPatients = this.patientsSubject.value;
        const index = currentPatients.findIndex(p => p.id === id);
        if (index !== -1) {
          const updated = [...currentPatients];
          updated[index] = updatedPatient;
          this.patientsSubject.next(updated);
        }
      })
    );
  }

  /**
   * Eliminar paciente
   */
  deletePatient(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const currentPatients = this.patientsSubject.value;
        const updated = currentPatients.filter(p => p.id !== id);
        this.patientsSubject.next(updated);
      })
    );
  }
}
