import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { DashboardLayoutComponent } from './dashboard/layout/layout.component';
import { DashboardHomeComponent } from './dashboard/home/home.component';
import { PatientsComponent } from './dashboard/patients/patients.component';
import { PatientFormComponent } from './dashboard/patient-form/patient-form.component';
import { AuthGuard } from './auth/auth.guard';

export const routes: Routes = [
  // Rutas públicas (sin autenticación)
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    component: RegisterComponent
  },

  // Rutas del dashboard (protegidas)
  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'home',
        component: DashboardHomeComponent
      },
      {
        path: 'patients',
        component: PatientsComponent
      },
      {
        path: 'patient-form',
        component: PatientFormComponent
      },
      {
        path: 'patient-form/:id',
        component: PatientFormComponent
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      }
    ]
  },

  // Redireccionar a login por defecto
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },

  // Ruta para páginas no encontradas
  {
    path: '**',
    redirectTo: '/login'
  }
];
