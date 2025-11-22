import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css']
})
export class SignupComponent {

  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  errorMessage: string = '';

  constructor(private router: Router) {}

  onSignup() {
    this.errorMessage = '';

    // 1. Validasi Input Kosong
    if (this.email === '' || this.password === '') {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    // 2. Validasi Password Sama
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match!';
      return;
    }

    // --- LOGIK BARU BERMULA SINI ---

    // 3. Ambil senarai user sedia ada dari Local Storage
    // Jika tiada (null), kita mulakan dengan array kosong '[]'
    const existingUsersString = localStorage.getItem('users');
    const usersArray = existingUsersString ? JSON.parse(existingUsersString) : [];

    // 4. (Pilihan) Semak jika email sudah wujud supaya tak daftar dua kali
    const userExists = usersArray.find((u: any) => u.email === this.email);
    if (userExists) {
      this.errorMessage = 'Email already registered!';
      return;
    }

    // 5. Tambah user baru ke dalam array
    const newUser = {
      email: this.email,
      password: this.password
    };
    usersArray.push(newUser);

    // 6. Simpan semula array yang dah dikemas kini ke Local Storage
    // Kita mesti tukar Array jadi String (JSON.stringify) sebab Local Storage cuma faham String
    localStorage.setItem('users', JSON.stringify(usersArray));

    console.log('Senarai User Terkini:', usersArray);

    // --- LOGIK BARU TAMAT SINI ---

    alert('Account created successfully! You can now login.');
    this.router.navigate(['/login']);
  }
}