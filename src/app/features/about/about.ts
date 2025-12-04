import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-about',
  templateUrl: './about.html',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule
  ]
})
export class AboutComponent {
}
