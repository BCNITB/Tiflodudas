import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { Title } from '@angular/platform-browser';

import { Items } from 'src/app/interfaces/items';
import { ItemService } from 'src/app/services/item.service';
import { SearchService } from 'src/app/services/search.service';

@Component({
  selector: 'app-search',
  templateUrl: './search.page.html',
  styleUrls: ['./search.page.scss'],
})
export class SearchPage implements OnInit {

  items: Items[] = [];
  filteredItems: Items[] = [];
  searchValue: string = '';

  resultsCount: number = 0;
  page: number = 0;
  pageSize: number = 10;

  constructor(
    private title: Title,
    private searchService: SearchService,
    private itemSrvc: ItemService,
    private navCtrl: NavController,
  ) {
    this.title.setTitle('Buscar en base de datos — Tiflodudas');
  }

  ngOnInit() {
    this.itemSrvc.getItems().subscribe(items => {
      this.items = items;
      this.onSearch();
    });
  }

  onSearch() {
    const terms = this.searchValue.toLowerCase().split(' ').filter(t => t.trim() !== '');
    this.page = 0;
    if (terms.length === 0) {
      this.filteredItems = this.items;
      this.resultsCount = this.filteredItems.length;
      return;
    }
    this.filteredItems = this.items.filter(item => {
      const classification = (item.classification || item.consult || '').toLowerCase();
      return terms.every(term => classification.includes(term));
    });
    this.resultsCount = this.filteredItems.length;
  }

  clearSearch() {
    this.searchValue = '';
    this.onSearch();
    // El botón «Limpiar» desaparece: el foco vuelve al campo
    document.getElementById('search-input')?.focus();
  }

  get pagedItems(): Items[] {
    const start = this.page * this.pageSize;
    return this.filteredItems.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.resultsCount / this.pageSize));
  }

  nextPage() {
    if ((this.page + 1) * this.pageSize < this.filteredItems.length) {
      this.page++;
    }
  }

  prevPage() {
    if (this.page > 0) {
      this.page--;
    }
  }

  show(page: any) {
    this.navCtrl.navigateForward('/details/' + page);
  }

  trackByFn(_: number, item: Items): string {
    return String(item.id);
  }
}
