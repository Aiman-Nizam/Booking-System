import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.html',
  styleUrls: ['./booking.css']
})
export class Booking implements OnInit {

  // Data Bilik & Harga
  roomTypes = [
    { name: 'Single Bed', price: 80, totalRooms: 1 },   // Kita ada 5 bilik jenis ini
    { name: 'Double Bed', price: 100, totalRooms: 1 },  // Kita ada 5 bilik jenis ini
    { name: 'Family Suite', price: 150, totalRooms: 1 } // Kita cuma ada 2 bilik ini
  ];

  // Input User
  selectedRoom: string = 'Single Bed';
  checkInDate: string = '';
  checkOutDate: string = '';
  
  // Hasil Kiraan
  totalDays: number = 0;
  totalPrice: number = 0;
  currentUser: any = null;

  constructor(private router: Router) {}

  ngOnInit() {
    // 1. Semak jika user dah login
    const session = sessionStorage.getItem('currentUser');
    if (!session) {
      alert('Sila login dahulu!');
      this.router.navigate(['/login']);
    } else {
      this.currentUser = JSON.parse(session);
    }
  }

  // Fungsi Logout
  logout() {
    // 1. Tanya kepastian (Optional)
    const confirmLogout = confirm('Adakah anda pasti mahu keluar?');
    
    if (confirmLogout) {
      // 2. Buang sesi pengguna
      sessionStorage.removeItem('currentUser');
      
      // 3. Kembali ke login page
      this.router.navigate(['/login']);
    }
  }

  // 2. Fungsi Kira Harga Automatik bila tarikh berubah
  calculatePrice() {
    if (this.checkInDate && this.checkOutDate) {
      const start = new Date(this.checkInDate);
      const end = new Date(this.checkOutDate);
      
      // Kira beza masa (dalam milisaat)
      const diffTime = Math.abs(end.getTime() - start.getTime());
      // Tukar ke hari (1000ms * 60s * 60m * 24h)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      this.totalDays = diffDays;

      // Cari harga bilik yang dipilih
      const room = this.roomTypes.find(r => r.name === this.selectedRoom);
      if (room && this.totalDays > 0) {
        this.totalPrice = this.totalDays * room.price;
      } else {
        this.totalPrice = 0;
      }
    }
  }

  // 3. Fungsi Utama: Booking
  onBook() {
    // A. Validasi Asas
    if (!this.checkInDate || !this.checkOutDate) {
      alert('Sila pilih tarikh masuk dan keluar.');
      return;
    }

    if (this.totalDays <= 0) {
      alert('Tarikh keluar mesti selepas tarikh masuk!');
      return;
    }

    // B. Ambil semua booking sedia ada dari Local Storage
    const allBookingsString = localStorage.getItem('bookings');
    const allBookings = allBookingsString ? JSON.parse(allBookingsString) : [];

    // C. Kira berapa bilik jenis ini yang SUDAH DITEMPAH pada tarikh ini
    // Logik: Tarikh bertindih (Overlap)
    const reqStart = new Date(this.checkInDate);
    const reqEnd = new Date(this.checkOutDate);

    // Kita filter (tapis) booking lama untuk cari yang "kacau" tarikh baru
    const overlappingBookings = allBookings.filter((booking: any) => {
      
      // A. Pastikan jenis bilik sama (Cth: Dua-dua nak 'Single Bed')
      if (booking.roomType !== this.selectedRoom) {
        return false; // Kalau bilik lain, tak kacau. Abaikan.
      }

      // B. Ambil tarikh booking lama
      const existingStart = new Date(booking.checkIn);
      const existingEnd = new Date(booking.checkOut);

      // C. Formula Pertindihan Tarikh (Standard Antarabangsa)
      // Bertindih JIKA: (Mula Baru < Tamat Lama) DAN (Tamat Baru > Mula Lama)
      const isOverlapping = (reqStart < existingEnd && reqEnd > existingStart);

      return isOverlapping;
    });

    // Debugging: Lihat dalam Console (F12) untuk faham apa berlaku
    console.log(`Jenis Bilik: ${this.selectedRoom}`);
    console.log(`Jumlah orang dah tempah tarikh ini: ${overlappingBookings.length}`);

    // 4. Semak Ketersediaan (Availability Check)
    const roomInfo = this.roomTypes.find(r => r.name === this.selectedRoom);
    
    // Pastikan roomInfo wujud
    if (roomInfo) {
       // JIKA jumlah bertindih >= jumlah bilik yang hotel ada
       if (overlappingBookings.length >= roomInfo.totalRooms) {
         
         // --- BLOCK USER DI SINI ---
         alert(`MAAF! Bilik ${this.selectedRoom} telah PENUH pada tarikh pilihan anda (${this.checkInDate} hingga ${this.checkOutDate}). Sila pilih tarikh lain atau bilik lain.`);
         return; // Berhenti di sini. Jangan simpan.
         
       }
    }
    // E. Jika berjaya, Simpan Booking Baru
    const newBooking = {
      id: Date.now(), // ID unik
      userEmail: this.currentUser.email,
      roomType: this.selectedRoom,
      checkIn: this.checkInDate,
      checkOut: this.checkOutDate,
      totalPrice: this.totalPrice,
      status: 'Booked'
    };

    allBookings.push(newBooking);
    localStorage.setItem('bookings', JSON.stringify(allBookings));

    alert('Tempahan Berjaya! Bilik anda telah dikunci.');
    // Optional: Reset form atau navigate ke dashboard
     this.selectedRoom = 'Single Bed';
     this.checkInDate = '';
     this.checkOutDate = '';
     this.totalPrice = 0;
     this.totalDays = 0;
  }
}