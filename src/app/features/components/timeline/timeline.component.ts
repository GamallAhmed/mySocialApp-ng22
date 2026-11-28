import { PostComponent } from './components/post/post.component';
import { SideRightComponent } from './components/side-right/side-right.component';
import { SideLeftComponent } from './components/side-left/side-left.component';
import { Component } from '@angular/core';

@Component({
  imports: [SideLeftComponent, SideRightComponent, PostComponent],
  selector: 'app-timeline',
  styleUrl: './timeline.component.css',
  templateUrl: './timeline.component.html',
})
export class TimelineComponent {}
