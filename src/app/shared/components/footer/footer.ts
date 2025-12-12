import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [MatToolbarModule, MatIconModule, RouterLink],
  templateUrl: './footer.html',
  standalone: true
})
export class Footer {
  currentYear = new Date().getFullYear();
}
