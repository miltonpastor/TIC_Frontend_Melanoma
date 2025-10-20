import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { UserMenuComponent } from '../user-menu/user-menu';

@Component({
  selector: 'app-header',
  imports: [
    MatToolbarModule,
    UserMenuComponent
  ],
  templateUrl: './header.html',
  standalone: true
})
export class Header {
  title = 'Detector Melanoma';
}
