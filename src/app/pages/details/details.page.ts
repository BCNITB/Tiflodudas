import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ItemService } from 'src/app/services/item.service';
import { Items } from 'src/app/interfaces/items';
import { AlertController, ModalController, NavController, ToastController } from '@ionic/angular';

import { SendSolutionPage } from 'src/app/modals/send-solution/send-solution.page';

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
    private router: Router,
    private itemsSrvc: ItemService,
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

  async edit(id: any){
    this.router.navigate(['/tabs/new-entry/admin'], { queryParams: { editId: id } });
  }

  async erase(item: Items){
    const alert = await this.alertCtrl.create({
      header: 'Eliminar registro',
      message: '¿Quieres eliminar este registro?',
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
      htmlAttributes: { 'aria-label': this.logged === 'connected' ? 'Editar entrada' : 'Proponer solución' },
      componentProps: {
        'id': this.cat
      }
    });

    return await modal.present();
  }

  async update(item: Items){
    const alert = await this.alertCtrl.create({
      header: 'Actualizar registro',
      message: '¿Quieres actualizar este registro?',
      buttons: [
        {
          text: 'No',
        },
        {
          text: 'Sí',
          handler: () => {
            this.itemsSrvc.updateCollection(item, { state: 'solved' });
          }
        }
      ]
    });

    await alert.present();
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
      duration: 6000,
      color: color,
      buttons: [{ text: 'Cerrar', role: 'cancel' }],
    });
    toast.present();
  }
}