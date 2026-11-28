import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ModalController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';

import { Categories } from 'src/app/interfaces/categories';
import { CATEGORIES } from 'src/app/data/data';
import { ContactModalPage } from 'src/app/modals/contact-modal/contact-modal.page';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.page.html',
  styleUrls: ['./contact.page.scss'],
})
export class ContactPage implements OnInit {

  public formItem: FormGroup;
  categories: Categories[];
  category: any;

  counter1: number = 0;
  counter2: number = 0;
  submitAttempted: boolean = false;

  constructor(
    private fbBuilder: FormBuilder,
    private modalCtrl: ModalController,
    private route: ActivatedRoute,
    private title: Title
  ) {
    title.setTitle('Contacto — Tiflodudas');
    this.formItem = new FormGroup({});
    this.categories = CATEGORIES.filter((category): category is Categories => category !== undefined);
  }

  ngOnInit() {
    this.initForm();
  }

  onKey(event: any, pos: number) {
    this.updateCounter(pos, event?.target?.value ?? '');
  }

  updateCounter(pos: number, value: string) {
    const len = (value || '').length;
    if (pos === 1) this.counter1 = len;
    if (pos === 2) this.counter2 = len;
  }

  initForm() {
    this.submitAttempted = false;
    this.formItem = this.fbBuilder.group({
      category: new FormControl('contacto'),
      mail: new FormControl('', [Validators.required, Validators.minLength(5), Validators.maxLength(150), Validators.email]),
      msg: new FormControl('', [Validators.required, Validators.minLength(5), Validators.maxLength(1500)]),
      consent: new FormControl(false, [Validators.requiredTrue])
    });
  }

  onReset() {
    this.submitAttempted = false;
    this.counter1 = 0;
    this.counter2 = 0;
    this.formItem.reset({
      category: 'contacto',
      mail: '',
      msg: '',
      consent: false
    });
  }

  focusField(event: Event, elementId: string) {
    event.preventDefault();
    const el = document.getElementById(elementId);
    if (el) {
      el.focus();
    }
  }

  async onSubmit() {
    this.submitAttempted = true;
    this.formItem.markAllAsTouched();
    if (this.formItem.invalid) {
      // Lleva el foco al resumen de errores, que enlaza con cada campo
      setTimeout(() => (document.querySelector('app-contact .error-summary') as HTMLElement | null)?.focus());
      return;
    }
    await this.presentModal();
  }

  async presentModal() {
    const modal = await this.modalCtrl.create({
      component: ContactModalPage,
      htmlAttributes: { 'aria-label': 'Confirmar mensaje' },
      componentProps: {
        'category': this.formItem.get('category')?.value,
        'mail': this.formItem.get('mail')?.value,
        'msg': this.formItem.get('msg')?.value,
        'consent': this.formItem.get('consent')?.value,
      }
    });

    return await modal.present();
  }
}
