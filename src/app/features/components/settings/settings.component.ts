import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { ProfileService } from '../profile/services/profile.service'; 
import { NotiflowService } from 'ngx-notiflow';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-settings',
  imports: [],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
})
export class SettingsComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly profileService = inject(ProfileService);
  private readonly notiflow = inject(NotiflowService);

  userName = signal<string>('');
  userEmail = signal<string>('');
  userPhoto = signal<string>('');

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUserData();
    }
  }

  loadUserData() {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      this.userName.set(userData.name);
      this.userEmail.set(userData.email);
      this.userPhoto.set(userData.photo || 'https://i.pravatar.cc/150?img=11');
    }
  }

  openChangePassword() {
    Swal.fire({
      title: 'Change Password',
      html: `
        <div class="flex flex-col gap-4 text-left mt-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Current Password</label>
            <div class="relative">
              <input id="swal-current" type="password" class="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 pr-10 focus:outline-none focus:border-mainColor focus:ring-1 focus:ring-mainColor">
              <i class="fa-solid fa-eye absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer hover:text-mainColor transition-colors" 
                 onclick="const input = document.getElementById('swal-current'); input.type = input.type === 'password' ? 'text' : 'password'; this.classList.toggle('fa-eye'); this.classList.toggle('fa-eye-slash');">
              </i>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">New Password</label>
            <div class="relative">
              <input id="swal-new" type="password" class="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 pr-10 focus:outline-none focus:border-mainColor focus:ring-1 focus:ring-mainColor">
              <i class="fa-solid fa-eye absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer hover:text-mainColor transition-colors" 
                 onclick="const input = document.getElementById('swal-new'); input.type = input.type === 'password' ? 'text' : 'password'; this.classList.toggle('fa-eye'); this.classList.toggle('fa-eye-slash');">
              </i>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Confirm New Password</label>
            <div class="relative">
              <input id="swal-repass" type="password" class="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 pr-10 focus:outline-none focus:border-mainColor focus:ring-1 focus:ring-mainColor">
              <i class="fa-solid fa-eye absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer hover:text-mainColor transition-colors" 
                 onclick="const input = document.getElementById('swal-repass'); input.type = input.type === 'password' ? 'text' : 'password'; this.classList.toggle('fa-eye'); this.classList.toggle('fa-eye-slash');">
              </i>
            </div>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Update Password',
      confirmButtonColor: '#00268D',
      cancelButtonColor: '#f3f4f6',
      customClass: {
        popup: 'rounded-2xl shadow-xl border border-gray-100',
        title: 'text-xl font-bold text-gray-800',
        cancelButton: 'px-6 py-2.5 rounded-xl font-bold text-gray-700 shadow-sm border border-gray-200 transition-colors',
        confirmButton: 'px-6 py-2.5 rounded-xl font-bold shadow-sm transition-colors'
      },
      buttonsStyling: false,
      focusConfirm: false,
      preConfirm: () => {
        const currentPassword = (document.getElementById('swal-current') as HTMLInputElement).value;
        const password = (document.getElementById('swal-new') as HTMLInputElement).value;
        const rePassword = (document.getElementById('swal-repass') as HTMLInputElement).value;
        
        if (!currentPassword || !password || !rePassword) {
          Swal.showValidationMessage('Please fill all fields');
          return false;
        }
        if (password !== rePassword) {
          Swal.showValidationMessage('New passwords do not match');
          return false;
        }
        
        return { 
          password: currentPassword, 
          newPassword: password 
        };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.profileService.changePassword(result.value).subscribe({
          next: () => {
            this.notiflow.success('Password updated! Please login again.');
            
            // مسح التوكن والبيانات عشان السيرفر يطلب تسجيل دخول جديد
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            // تحويل المستخدم لصفحة الـ Login بعد ثانيتين
            setTimeout(() => {
              this.router.navigate(['/login']);
            }, 2000);
          },
          error: (err: any) => {
            this.notiflow.error(err.error?.message || 'Failed to update password');
          }
        });
      }
    });
  }

  onPhotoUpload(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    this.profileService.uploadPhoto(formData).subscribe({
      next: (res: any) => {
        const newPhotoUrl = res.data.photo;
        this.userPhoto.set(newPhotoUrl);
        
        const localUser = localStorage.getItem('user');
        if (localUser) {
          const userObj = JSON.parse(localUser);
          userObj.photo = newPhotoUrl;
          localStorage.setItem('user', JSON.stringify(userObj));
        }
        
        this.notiflow.success('Profile photo updated!');
        setTimeout(() => window.location.reload(), 1000);
      },
      error: (err: any) => {
        this.notiflow.error('Failed to upload photo');
      }
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}