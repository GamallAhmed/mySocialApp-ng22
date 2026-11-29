

import { Component, inject, signal } from '@angular/core';
import { FlowbiteServiceService } from '../../../core/services/flowbite/flowbite-service.service';
import { SideRightComponent } from './components/side-right/side-right.component';
import { SideLeftComponent } from './components/side-left/side-left.component';
import { PostsComponent } from './components/posts/posts.component'; 

@Component({
  imports: [SideRightComponent, SideLeftComponent, PostsComponent],
  selector: 'app-timeline',
  styleUrl: './timeline.component.css',
  templateUrl: './timeline.component.html',
})
export class TimelineComponent {
  private readonly flowbiteService = inject(FlowbiteServiceService);

  ngAfterViewInit(): void {
    // بنشغل Flowbite بعد ما الصفحة تخلص رسم
    this.flowbiteService.loadFlowbite((flowbite) => {
      flowbite.initFlowbite();
    });
  }
 // التحكم في القوايم
  openMenuId = signal<string | null>(null);
  openPrivacyId = signal<string | null>(null);

  // دالة تفتح وتقفل الـ 3 نقط
  toggleMenu(id: string, event: Event) {
    event.stopPropagation();
    this.openMenuId.set(this.openMenuId() === id ? null : id);
    this.openPrivacyId.set(null);
  }

  // دالة تفتح وتقفل البرايفسي
  togglePrivacy(id: string, event: Event) {
    event.stopPropagation();
    this.openPrivacyId.set(this.openPrivacyId() === id ? null : id);
    this.openMenuId.set(null);
  }

  // قفل القوايم لو دوسنا في أي حتة
  closeAll() {
    this.openMenuId.set(null);
    this.openPrivacyId.set(null);
  }

  // دالة تجريبية عشان نتأكد إن الزرار شغال (هتستبدلها بالـ API بعدين)
  executeAction(action: string) {
    alert('You clicked on: ' + action);
    this.closeAll();
  }
}
