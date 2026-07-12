import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { EditEntryModalPage } from './edit-entry-modal.page';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [EditEntryModalPage],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ReactiveFormsModule
  ],
  exports: [EditEntryModalPage]
})
export class EditEntryModalModule {}
