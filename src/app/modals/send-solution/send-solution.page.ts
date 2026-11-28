import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NavController, NavParams, ModalController } from '@ionic/angular';

import { InteractionService } from 'src/app/services/interaction.service';
import { ItemService } from 'src/app/services/item.service';
import { Items } from 'src/app/interfaces/items';

@Component({
  selector: 'app-send-solution',
  templateUrl: './send-solution.page.html',
  styleUrls: ['./send-solution.page.scss'],
})
export class SendSolutionPage implements OnInit {

  logged: string;
  items: Items[] = [];

  id: string;
  category: string = '';
  item: string = '';
  classification: string = '';
  consult: string = '';
  answer: string = '';
  comments: string = '';
  historic: boolean = false;

  public formItem: FormGroup;

  constructor(
    private fbBuilder: FormBuilder,
    private itemsSrvc: ItemService,
    private navCtrl: NavController,
    private navParams: NavParams,
    private modalCtrl: ModalController,
    private interactionSrvc: InteractionService
  ) {
    this.logged = String(localStorage.getItem('state'));
    this.id = navParams.get('id');
    this.formItem = new FormGroup({});
  }

  ngOnInit() {
    this.initForm();

    this.itemsSrvc.getItems().subscribe(items => {
      this.items = items;
      const found = items.find(i => i.id == this.id);
      if (found) {
        this.category = found.category || '';
        this.item = found.item || '';
        this.classification = found.classification || '';
        this.consult = found.consult || '';
        this.answer = found.answer || '';
        this.comments = found.comments || '';
        this.historic = !!found.historic;

        if (this.logged === 'connected') {
          this.formItem.patchValue({
            category: this.category,
            item: this.item,
            classification: this.classification,
            consult: this.consult,
            answer: this.answer,
            comments: this.comments
          });
        }
      }
    });
  }

  initForm() {
    if (this.logged === 'connected') {
      this.formItem = this.fbBuilder.group({
        category: new FormControl('', Validators.required),
        item: new FormControl('', Validators.required),
        classification: new FormControl(''),
        consult: new FormControl('', Validators.required),
        answer: new FormControl(''),
        comments: new FormControl('')
      });
    } else {
      this.formItem = this.fbBuilder.group({
        answer: new FormControl('', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]),
        comments: new FormControl('')
      });
    }
  }

  dismiss() {
    this.modalCtrl.dismiss({
      'dismissed': true,
    });
  }

  onSubmit() {
    if (this.formItem.invalid) {
      this.formItem.markAllAsTouched();
      setTimeout(() => (document.querySelector('app-send-solution [aria-invalid="true"]') as HTMLElement | null)?.focus());
      return;
    }

    const payload = {
      category: 'Solución Propuesta',
      item: this.item,
      classification: this.classification,
      consult: this.consult,
      answer: this.formItem.get('answer')?.value,
      comments: this.formItem.get('comments')?.value,
      historic: this.historic,
    };

    this.success(payload);
  }

  modify() {
    if (this.formItem.invalid) {
      this.formItem.markAllAsTouched();
      setTimeout(() => (document.querySelector('app-send-solution [aria-invalid="true"]') as HTMLElement | null)?.focus());
      return;
    }

    const payload = {
      category: this.formItem.get('category')?.value,
      item: this.formItem.get('item')?.value,
      classification: this.formItem.get('classification')?.value,
      consult: this.formItem.get('consult')?.value,
      answer: this.formItem.get('answer')?.value,
      comments: this.formItem.get('comments')?.value,
      historic: this.historic,
    };

    this.edit(payload);
  }

  async success(payload: any) {
    await this.itemsSrvc.addItem(payload);
    this.interactionSrvc.presentToast('Registro subido correctamente.', 2000);
    this.navCtrl.navigateForward('/tabs/index');
    this.dismiss();
  }

  async edit(payload: any) {
    try {
      await this.itemsSrvc.updateItem(this.id, payload);
      this.interactionSrvc.presentToast('Registro modificado correctamente.', 2000);
      this.navCtrl.navigateForward('/tabs/login');
      this.dismiss();
    } catch (error) {
      console.error('Error updating item: ', error);
    }
  }
}
