import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { ProfileService } from '../../services/profile.service';
import { NotiflowService } from 'ngx-notiflow';

@Component({
  selector: 'app-profile-header',
  imports: [],
  templateUrl: './profile-header.component.html',
})
export class ProfileHeaderComponent {
  @Input() userProfile: any;
  @Input() postsCount: number = 0;
  
  @Output() photoUpdated = new EventEmitter<string>();

  private readonly profileService = inject(ProfileService);
  private readonly notiflow = inject(NotiflowService); 
  
  isUploading = false;

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    this.isUploading = true;

    this.profileService.uploadPhoto(formData).subscribe({
      next: (res: any) => {
        this.isUploading = false;
        const newPhotoUrl = res.data.photo;
        this.photoUpdated.emit(newPhotoUrl); 
        this.notiflow.success('Profile photo updated!');
      },
      error: (err: any) => {
        this.isUploading = false;
        console.error(err);
        this.notiflow.error('Failed to upload photo');
      }
    });
  }
}