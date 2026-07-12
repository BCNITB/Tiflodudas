import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ModalController, NavParams } from '@ionic/angular';
import { Items } from 'src/app/interfaces/items';
import { Categories } from 'src/app/interfaces/categories';
import { CATEGORIES } from 'src/app/data/data';
import { FirebaseUpdateService } from 'src/app/services/firebase-update.service';
import { InteractionService } from 'src/app/services/interaction.service';

@Component({
  selector: 'app-edit-entry-modal',
  templateUrl: './edit-entry-modal.page.html',
  styleUrls: ['./edit-entry-modal.page.scss'],
})
export class EditEntryModalPage implements OnInit {

  public formItem: FormGroup;
  categories: Categories[];
  category: any;

  counter1: number = 0;
  counter2: number = 0;
  counter3: number = 0;
  counter4: number = 0;

  constructor(
    private fbBuilder: FormBuilder,
    private modalCtrl: ModalController,
    private navParams: NavParams,
    private updateSrvc: FirebaseUpdateService,
    private interactionSrvc: InteractionService
  ) {
    this.categories = CATEGORIES.filter((category): category is Categories => category !== undefined);
  }

  ngOnInit() {
    const item = this.navParams.get('item') as Items;
    this.category = item.category;

    this.formItem = this.fbBuilder.group({
      category: new FormControl(item.category, Validators.required),
      item: new FormControl(item.item, Validators.required),
      classification: new FormControl(item.classification, [Validators.required, Validators.minLength(3), Validators.maxLength(150)]),
      consult: new FormControl(item.consult, [Validators.required, Validators.minLength(5), Validators.maxLength(300)]),
      answer: new FormControl(item.answer),
      comments: new FormControl(item.comments),
      historic: new FormControl(item.historic)
    });
  }

  onKey(event: any, pos: number) {
    if (pos === 1) this.counter1 = event.target.value.length;
    if (pos === 2) this.counter2 = event.target.value.length;
    if (pos === 3) this.counter3 = event.target.value.length;
    if (pos === 4) this.counter4 = event.target.value.length;
  }

  async onSubmit() {
    const id = this.navParams.get('id');
    const data = this.formItem.value;

    try {
      await this.updateSrvc.updateItem(id, data);
      this.interactionSrvc.presentToast('Registro actualizado correctamente.', 2000);
      this.modalCtrl.dismiss();
    } catch (error) {
      this.interactionSrvc.presentToast('Error al actualizar el registro.', 2000);
    }
  }

  dismiss() {
    this.modalCtrl.dismiss();
  }
}
