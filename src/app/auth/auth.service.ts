import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface Doctor {
  id?: string;
  email: string;
  password?: string;
  name: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  telefono?: string;
  token?: string;
}

export interface AuthResponse {
  token: string;
  doctor: Doctor;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/auth';
  
  private currentDoctorSubject = new BehaviorSubject<Doctor | null>(this.getDoctorFromStorage());
  public currentDoctor$ = this.currentDoctorSubject.asObservable();
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(!!this.getDoctorFromStorage());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Registro de nuevo médico - Consume API
   */
  register(doctor: Omit<Doctor, 'id' | 'token'>): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, {
      email: doctor.email,
      password: doctor.password,
      name: doctor.name,
      apellidoPaterno: doctor.apellidoPaterno,
      apellidoMaterno: doctor.apellidoMaterno,
      telefono: doctor.telefono
    }).pipe(
      tap(response => {
        this.setCurrentDoctor(response.doctor, response.token);
      })
    );
  }

  /**
   * Login de médico - Consume API
   */
  login(email: string, password: string, recaptchaToken?: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
      email,
      password,
      recaptchaToken
    }).pipe(
      tap(response => {
        this.setCurrentDoctor(response.doctor, response.token);
      })
    );
  }

  /**
   * Logout del médico actual
   */
  logout(): void {
    localStorage.removeItem('doctor');
    localStorage.removeItem('authToken');
    this.currentDoctorSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  /**
   * Obtener médico actual
   */
  getCurrentDoctor(): Doctor | null {
    return this.currentDoctorSubject.value;
  }

  /**
   * Verificar si está autenticado
   */
  isAuthenticated(): boolean {
    return !!this.currentDoctorSubject.value;
  }

  /**
   * Obtener token actual
   */
  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  /**
   * Guardar médico y token en sesión
   */
  private setCurrentDoctor(doctor: Doctor, token: string): void {
    localStorage.setItem('doctor', JSON.stringify(doctor));
    localStorage.setItem('authToken', token);
    this.currentDoctorSubject.next(doctor);
    this.isAuthenticatedSubject.next(true);
  }

  /**
   * Recuperar médico del localStorage
   */
  private getDoctorFromStorage(): Doctor | null {
    const doctor = localStorage.getItem('doctor');
    return doctor ? JSON.parse(doctor) : null;
  }
}
