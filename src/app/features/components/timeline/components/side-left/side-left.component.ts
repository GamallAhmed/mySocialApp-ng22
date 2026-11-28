import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-side-left',
  styleUrl: './side-left.component.css',
  templateUrl: './side-left.component.html',
})
export class SideLeftComponent {}
