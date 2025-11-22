import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboard implements OnInit {

  users: any[] = []; // Senarai semua user
  
  // Model untuk form tambah user baru
  newUser = {
    email: '',
    password: '',
    role: 'user' // Default role
  };

// --- DATA BOOKING (BARU) ---
  bookings: any[] = [];
  
  // Definisi Bilik (Sama macam dalam booking.ts)
  roomTypes = [
    { name: 'Single Bed', price: 80, totalRooms: 5 },
    { name: 'Double Bed', price: 100, totalRooms: 5 },
    { name: 'Family Suite', price: 150, totalRooms: 2 }
  ];

  // Model untuk Admin tambah booking manual
  newBooking = {
    userEmail: '',
    roomType: 'Single Bed',
    checkIn: '',
    checkOut: ''
  };

  // Untuk tukar paparan antara 'users' dan 'bookings'
  activeTab: string = 'users'; 

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkAdminAccess();
    this.loadUsers();
    this.loadBookings();
  }

  // 1. Keselamatan: Pastikan hanya Admin boleh masuk
  checkAdminAccess() {
    const session = sessionStorage.getItem('currentUser');
    if (!session) {
      this.router.navigate(['/login']);
      return;
    }
    const user = JSON.parse(session);
    if (user.role !== 'admin') {
      alert('Akses Ditolak! Anda bukan Admin.');
      this.router.navigate(['/login']);
    }
  }

  // 2. Baca data dari Local Storage
  loadUsers() {
    const data = localStorage.getItem('users');
    this.users = data ? JSON.parse(data) : [];
  }

  // 3. Simpan perubahan ke Local Storage
  saveUsers() {
    localStorage.setItem('users', JSON.stringify(this.users));
  }

  // 4. Tambah User Baru (Create)
  addUser() {
    if (!this.newUser.email || !this.newUser.password) {
      alert('Sila isi semua maklumat');
      return;
    }

    // Cek jika email dah wujud
    const exist = this.users.find(u => u.email === this.newUser.email);
    if (exist) {
      alert('Email ini sudah wujud!');
      return;
    }

    // Tambah ke array
    this.users.push({ ...this.newUser }); // Guna spread operator untuk copy data
    this.saveUsers();
    
    // Reset form
    this.newUser = { email: '', password: '', role: 'user' };
    alert('User berjaya ditambah!');
  }

  // 5. Buang User (Delete)
  deleteUser(index: number) {
    const confirmDelete = confirm('Adakah anda pasti mahu membuang user ini?');
    if (confirmDelete) {
      this.users.splice(index, 1); // Buang 1 item pada index tersebut
      this.saveUsers();
    }
  }

  // 6. Jadikan Admin (Update)
  toggleAdmin(index: number) {
    const user = this.users[index];
    // Jika user, jadi admin. Jika admin, jadi user.
    user.role = (user.role === 'admin') ? 'user' : 'admin';
    this.saveUsers();
  }
  
// --- FUNGSI BOOKING (BARU) ---

  // 1. Load Booking
  loadBookings() {
    const data = localStorage.getItem('bookings');
    this.bookings = data ? JSON.parse(data) : [];
  }

  // 2. Save Booking
  saveBookings() {
    localStorage.setItem('bookings', JSON.stringify(this.bookings));
  }

  // 3. Delete Booking
  deleteBooking(index: number) {
    if(confirm('Adakah anda pasti mahu membatalkan tempahan ini?')) {
      this.bookings.splice(index, 1); // Buang dari array
      this.saveBookings(); // Simpan ke storage
    }
  }

  // 4. Admin Tambah Booking Manual (Dengan Availability Check)
  addBookingByAdmin() {
    if (!this.newBooking.userEmail || !this.newBooking.checkIn || !this.newBooking.checkOut) {
      alert('Sila isi semua maklumat tempahan.');
      return;
    }

    // --- LOGIK Availability Check (Sama macam booking.ts) ---
    const reqStart = new Date(this.newBooking.checkIn);
    const reqEnd = new Date(this.newBooking.checkOut);

    if (reqStart >= reqEnd) {
      alert('Tarikh Check-Out mesti selepas Check-In');
      return;
    }

    const overlapping = this.bookings.filter(b => {
      if (b.roomType !== this.newBooking.roomType) return false;
      const existStart = new Date(b.checkIn);
      const existEnd = new Date(b.checkOut);
      return (reqStart < existEnd && reqEnd > existStart);
    });

    const roomInfo = this.roomTypes.find(r => r.name === this.newBooking.roomType);
    
    if (roomInfo && overlapping.length >= roomInfo.totalRooms) {
      alert(`GAGAL: Bilik ${this.newBooking.roomType} PENUH pada tarikh tersebut!`);
      return;
    }
    // --- Tamat Check ---

    // Kira Harga
    const diffTime = Math.abs(reqEnd.getTime() - reqStart.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    const totalPrice = totalDays * (roomInfo ? roomInfo.price : 0);

    // Simpan
    const finalBooking = {
      id: Date.now(),
      userEmail: this.newBooking.userEmail, // Admin kena taip email user
      roomType: this.newBooking.roomType,
      checkIn: this.newBooking.checkIn,
      checkOut: this.newBooking.checkOut,
      totalPrice: totalPrice,
      status: 'Confirmed (Admin)'
    };

    this.bookings.push(finalBooking);
    this.saveBookings();
    alert('Tempahan Manual Berjaya!');
    
    // Reset form
    this.newBooking.checkIn = '';
    this.newBooking.checkOut = '';
  }

  // Keluar
  logout() {
    sessionStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }
}