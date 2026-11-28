import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-accessibility-statement',
  templateUrl: './accessibility-statement.page.html',
  styleUrls: ['./accessibility-statement.page.scss'],
})
export class AccessibilityStatementPage implements OnInit {

  constructor(private title: Title) {
    this.title.setTitle('Declaración de accesibilidad — Tiflodudas');
  }

  ngOnInit() {}
}
