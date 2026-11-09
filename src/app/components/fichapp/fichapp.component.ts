import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-fichapp',
  templateUrl: './fichapp.component.html',
  styleUrls: ['./fichapp.component.scss'],
})
export class FichappComponent  implements OnInit {

  category: string;

  constructor(private title: Title) { 
    title.setTitle('FichApp');
    this.category = 'all';
  }

  ngOnInit() {}

  selection(e:string){
    this.category=e;
  }

}
