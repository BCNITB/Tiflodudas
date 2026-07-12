import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DetailsPageRoutingModule } from './details-routing.module';

import { DetailsPage } from './details.page';
import { EditEntryModalModule } from 'src/app/modals/edit-entry-modal/edit-entry-modal.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DetailsPageRoutingModule,
    EditEntryModalModule
  ],
  declarations: [DetailsPage]
})
export class DetailsPageModule {}
