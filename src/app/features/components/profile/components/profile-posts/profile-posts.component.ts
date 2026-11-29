import { Component, Input } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-profile-posts',
  imports: [DatePipe],
  templateUrl: './profile-posts.component.html',
  styleUrl: './profile-posts.component.css',
})
export class ProfilePostsComponent {
  @Input() posts: any[] = [];
  @Input() userProfile: any;
  @Input() isLoading: boolean = false;

}