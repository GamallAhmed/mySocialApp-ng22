import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProfileService } from '../../../profile/services/profile.service';

@Component({
  selector: 'app-side-right',
  imports: [RouterLink],
  templateUrl: './side-right.component.html',
  styleUrl: './side-right.component.css',
})
export class SideRightComponent implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly platformId = inject(PLATFORM_ID);

  suggestions = signal<any[]>([]);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.getSuggestions();
    }
  }

  getSuggestions() {
    this.profileService.getFollowSuggestions().subscribe({
      next: (res: any) => {
        this.suggestions.set(res.data.suggestions || res.data.users || []);
      },
      error: (err: any) => console.error(err)
    });
  }

  followUser(userId: string, event: Event) {
    event.stopPropagation();
    this.profileService.followUser(userId).subscribe({
      next: () => {
        this.suggestions.update(users => users.filter(u => u._id !== userId));
      },
      error: (err: any) => console.error(err)
    });
  }
}