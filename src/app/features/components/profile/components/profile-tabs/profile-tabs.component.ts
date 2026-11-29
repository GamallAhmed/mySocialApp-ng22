import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-profile-tabs',
  imports: [],
  templateUrl: './profile-tabs.component.html',
  styleUrl: './profile-tabs.component.css',
})
export class ProfileTabsComponent {
  @Input() activeTab: string = 'posts';
  @Output() tabChanged = new EventEmitter<string>();

  changeTab(tab: string) {
    this.tabChanged.emit(tab);
  }
}