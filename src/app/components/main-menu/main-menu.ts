import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-main-menu',
  imports: [MatButtonModule, MatCardModule],
  templateUrl: './main-menu.html'
})
export class MainMenu {
  selectedOption: string = 'upload';

  selectOption(option: string) {
    this.selectedOption = option;
  }
}
