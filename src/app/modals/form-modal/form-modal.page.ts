import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ModalController, NavController, NavParams } from '@ionic/angular';

import { ItemService } from 'src/app/services/item.service';
import { FirebaseUpdateService } from 'src/app/services/firebase-update.service';
import { InteractionService } from 'src/app/services/interaction.service';

@Component({
  selector: 'app-form-modal',
  templateUrl: './form-modal.page.html',
  styleUrls: ['./form-modal.page.scss'],
})
export class FormModalPage implements OnInit {

  id:             string;
  category:       string;
  item:           string;
  classification: string;
  consult:        string;
  answer:         string;
  comments:       string;
  historic:       boolean;
  isUpdate:       boolean;

  public formItem: FormGroup;

  constructor(
    private fbBuilder: FormBuilder,
    private itemSrvc: ItemService,
    private updateSrvc: FirebaseUpdateService,
    private navCtrl: NavController,
    private route: ActivatedRoute, 
    private navParams: NavParams,
    private modalCtrl: ModalController,
    private interactionSrvc: InteractionService
  ) {
    this.id = navParams.get('iid');
    this.category = navParams.get('category');  
    this.item = navParams.get('item');
      this.classification = navParams.get('classification');
      this.consult = navParams.get('consult');
      this.answer = navParams.get('answer');
      this.comments = navParams.get('comments');
      this.historic = navParams.get('historic');
      this.isUpdate = navParams.get('isUpdate') || false;

      this.formItem = new FormGroup({});
   }

  ngOnInit() {
    this.formItem = this.fbBuilder.group({
      category: new FormControl(this.category, ),
      item: new FormControl(this.item, ),
      classification: new FormControl(this.classification, ),
      consult: new FormControl(this.consult, ),
      answer: new FormControl(this.answer, ),
      comments: new FormControl(this.comments, ),
      historic: new FormControl(this.historic, )
    });
  }

  dismiss(){
    this.modalCtrl.dismiss({
      'dismissed': true,
    });
  }

  async success(){
    if (this.isUpdate) {
      try {
        await this.updateSrvc.updateItem(this.id, this.formItem.value);
        this.interactionSrvc.presentToast('Registro actualizado correctamente.', 2000);
      } catch (error) {
        this.interactionSrvc.presentToast('Error al actualizar el registro.', 2000);
        return;
      }
    } else {
      await this.itemSrvc.addItem(this.formItem.value);
      this.interactionSrvc.presentToast('Registro subido correctamente.', 2000);
    }
    
    this.navCtrl.navigateForward('/index');
    this.dismiss();
  }
}
