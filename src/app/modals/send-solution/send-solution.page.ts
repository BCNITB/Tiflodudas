import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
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

  logged:   string;

  items:    Items[];

  id:             string;
  item:           string;
  classification: string;
  consult:        string;
  answer:         string;
  comments:       string;
  historic:       boolean;

  public formItem: FormGroup;

  constructor(
    private fbBuilder: FormBuilder,
    private itemsSrvc: ItemService,
    private navCtrl: NavController,
    private route: ActivatedRoute, 
    private navParams: NavParams,
    private modalCtrl: ModalController,
    private interactionSrvc: InteractionService
  ) {
      this.logged = String(localStorage.getItem('state'));
      this.items = [];

      this.id = navParams.get('id');

      this.formItem = new FormGroup({});

      this.item = "";
      this.classification = "";
      this.consult = "";
      this.answer = "";
      this.comments = "";
      this.historic = false;

   }

  ngOnInit() {
    this.itemsSrvc.getItems().subscribe(items =>{
      this.items = items;
      
      for(let i of items){
        if(i.id == this.id){
          this.item = i.item;
          this.classification = i.classification;
          this.consult = i.consult;
          this.historic = i.historic;

          this.formItem.patchValue({
            category: i.category,
            item: i.item,
            classification: i.classification,
            consult: i.consult,
            answer: i.answer,
            comments: i.comments,
            historic: i.historic
          });
        }
      }
    });

    this.initForm();

    //console.log("Valor del array:", this.consult);
  }

  initForm(){
    this.formItem = this.fbBuilder.group({
      category: new FormControl(''),
      item: new FormControl(''),
      classification: new FormControl(''),
      consult: new FormControl(''),
      answer: new FormControl('', [Validators.minLength(5), Validators.maxLength(300)]),
      comments: new FormControl(''),
      historic: new FormControl(false)
    });
  }

  dismiss(){
    this.modalCtrl.dismiss({
      'dismissed': true,
    });
  }

  onSubmit(){
    const data = { 
      ...this.formItem.value, 
      category: 'Solución Propuesta' 
    };
    this.success(data);
  }

  modify(){
    this.edit();
  }

  async success(data: any = this.formItem.value){
    const response = await this.itemsSrvc.addItem(data);

    this.interactionSrvc.presentToast('Registro subido correctamente.', 2000);
    this.navCtrl.navigateForward('/index');

    this.dismiss();
  }

  async edit(){
    const response = await this.itemsSrvc.updateItem(this.id, this.formItem.value).then(() => {
      console.log('Item updated successfully');
    }).catch(error => {
      console.error('Error updating item: ', error);
    });

    this.interactionSrvc.presentToast('Registro modificado correctamente.', 2000);
    this.navCtrl.navigateForward('/login');

    this.dismiss();
  }
}