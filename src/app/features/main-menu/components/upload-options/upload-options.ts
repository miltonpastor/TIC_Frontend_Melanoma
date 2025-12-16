import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-upload-options',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './upload-options.html'
})
export class UploadOptionsComponent {
  @Input() selectedOption: string = 'upload';
  @Output() optionSelected = new EventEmitter<string>();

  selectOption(option: string) {
    this.optionSelected.emit(option);
  }
}
