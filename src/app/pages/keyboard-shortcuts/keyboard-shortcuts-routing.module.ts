import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { KeyboardShortcutsPage } from './keyboard-shortcuts.page';

const routes: Routes = [
  {
    path: '',
    component: KeyboardShortcutsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class KeyboardShortcutsPageRoutingModule {}
