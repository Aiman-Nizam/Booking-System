import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { SignupComponent } from './signup/signup'; // <-- 1. Import komponen baru
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { Booking } from './booking/booking';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  
  // 2. Tambah laluan baru ini
  { path: 'signup', component: SignupComponent },
  { path: 'admin' , component: AdminDashboard },
  { path: 'booking' , component: Booking },
];