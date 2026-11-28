import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { KeyboardShortcutsPageRoutingModule } from './keyboard-shortcuts-routing.module';
import { KeyboardShortcutsPage } from './keyboard-shortcuts.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    KeyboardShortcutsPageRoutingModule
  ],
  declarations: [KeyboardShortcutsPage]
})
export class KeyboardShortcutsPageModule {}
