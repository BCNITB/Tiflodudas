import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ItemService } from 'src/app/services/item.service';
import { FirebaseUpdateService } from 'src/app/services/firebase-update.service';
import { Items } from 'src/app/interfaces/items';
import { AlertController, ModalController, NavController, ToastController } from '@ionic/angular';

import { SendSolutionPage } from 'src/app/modals/send-solution/send-solution.page';
import { EditEntryModalPage } from 'src/app/modals/edit-entry-modal/edit-entry-modal.page';

@Component({
  selector: 'app-details',
  templateUrl: './details.page.html',
  styleUrls: ['./details.page.scss'],
})
export class DetailsPage implements OnInit {

  items:  Items[];
  cat:    string;
  logged: string;

  constructor(
    private route: ActivatedRoute,
    private itemsSrvc: ItemService,
    private updateSrvc: FirebaseUpdateService,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
    private modalCtrl: ModalController,
    private toastController: ToastController
  ) {
    this.items =[];
    this.cat = String(this.route.snapshot.paramMap.get('id'));
    this.logged = String(localStorage.getItem('state'));
   }


  ngOnInit() {
    this.itemsSrvc.getItems().subscribe(items =>{
      this.items = items;
    });
  }

  ionViewWillEnter(){
    this.logged = String(localStorage.getItem('state'));
  }

  goBack(){
    this.navCtrl.back();
  }

 async  edit(id: any){
   const item = this.items.find(i => i.id === id);
   if (!item) {
     this.presentToast('No se encontró el registro.', 'danger');
     return;
   }

   const modal = await this.modalCtrl.create({
     component: EditEntryModalPage,
     componentProps: {
       'id': id,
       'item': item
     }
   });

   return await modal.present();
 }

  async erase(item: Items){
    const alert = await this.alertCtrl.create({
      header: 'Eliminar registro',
      message: '¿Quieres elimnar este registro?',
      buttons: [
        {
          text: 'No',
        },
        {
          text: 'Sí',
          handler: () => {
            this.itemsSrvc.deleteItem(item);
          }
        }
      ]
    });

    await alert.present();
  }

  async sendSol(){
    const modal = await this.modalCtrl.create({
      component: SendSolutionPage,
      componentProps: {
        'id': this.cat
      }
    });

    return await modal.present();
  }

  async update(item: Items){
    const modal = await this.modalCtrl.create({
      component: EditEntryModalPage,
      componentProps: {
        'id': item.id,
        'item': item
      }
    });

    return await modal.present();
  }

  async shareItem() {
    const currentItem = this.items.find(item => item.id === this.cat);

    if (currentItem && navigator.share) {
      try {
        await navigator.share({
          title: `Consulta: ${currentItem.consult}`,
          text: `Solución: ${currentItem.answer || 'No hay solución disponible.'}`,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Error sharing:', error);
        // User cancelled share, or other error
      }
    } else {
      this.presentToast('La función de compartir no está disponible en este dispositivo/navegador.', 'warning');
    }
  }

  async presentToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      color: color,
    });
    toast.present();
  }
}