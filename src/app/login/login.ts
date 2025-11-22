import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmailValidator, FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {

  username: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private router: Router) {}

  onLogin() {
    this.errorMessage = '';

    // 1. Semak Admin (Hardcoded)
    if (this.username === 'admin' && this.password === '12345') {
      const adminSession = { email: 'admin', role: 'admin'};
      sessionStorage.setItem('currentUser', JSON.stringify(adminSession));
      
      alert('Welcome back, Admin!');
      this.router.navigate(['/admin']);
      // Navigate...
      return;
    }

    // 2. Semak dalam Local Storage (Array)
    const existingUsersString = localStorage.getItem('users');
    
    if (existingUsersString) {
      // Tukar string kembali ke Array
      const usersArray = JSON.parse(existingUsersString);

      // Cari user yang sepadan dengan email DAN password yang dimasukkan
      const foundUser = usersArray.find((u: any) => 
        u.email === this.username && u.password === this.password
      );

      if (foundUser) {
        const userSession = { email: foundUser.email, role: 'user'};
        sessionStorage.setItem('currentUser', JSON.stringify(userSession));
        alert('Login Berjaya! Welcome ' + foundUser.email);
        // Navigate ke dashboard...
        this.router.navigate(['/booking']);
      } else {
        this.errorMessage = 'Incorrect email or password.';
      }

    } else {
      // Jika local storage kosong langsung
      this.errorMessage = 'Incorrect email or password.';
    }
  }
}