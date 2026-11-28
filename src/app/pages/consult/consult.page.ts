import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { Title } from '@angular/platform-browser';

export interface ConsultDevice {
  id: string;
  label: string;
  ariaLabel: string;
  abbrTitle?: string;
  prefixText?: string;
  abbrText?: string;
}

export interface ConsultCategory {
  id: string;
  title: string;
  abbrTitle?: string;
  abbrText?: string;
  suffixText?: string;
  devices: ConsultDevice[];
  emptyMessage?: string;
}

@Component({
  selector: 'app-consult',
  templateUrl: './consult.page.html',
  styleUrls: ['./consult.page.scss'],
})
export class ConsultPage implements OnInit {

  showOption: any;
  showClass: string;
  filterTerm: string = '';

  readonly categories: ConsultCategory[] = [
    {
      id: 'anotadores',
      title: 'Anotadores Electrónicos',
      devices: [
        { id: 'orbit reader 20', label: 'Orbit Reader 20', ariaLabel: 'Orbit Reader 20, pulsa para consultar incidencias' },
        { id: 'braille hablado', label: 'Braille Hablado', ariaLabel: 'Braille Hablado, pulsa para consultar incidencias' },
        { id: 'brailliant bi', label: 'Brailliant BI', ariaLabel: 'Brailliant BI, pulsa para consultar incidencias' },
        { id: 'braille lite', label: 'Braille Lite', ariaLabel: 'Braille Lite, pulsa para consultar incidencias' },
        { id: 'braille sense', label: 'Braille Sense', ariaLabel: 'Braille Sense, pulsa para consultar incidencias' },
        { id: 'braille note touch', label: 'BrailleNote Touch', ariaLabel: 'BrailleNote Touch, pulsa para consultar incidencias' },
      ],
    },
    {
      id: 'comunicadores',
      title: 'Comunicadores personas con Sordoceguera',
      devices: [],
      emptyMessage: 'No se ha reportado ninguna consulta sobre Comunicadores para Sordoceguera.',
    },
    {
      id: 'conversores',
      title: 'Conversores',
      devices: [],
      emptyMessage: 'No se ha reportado ninguna consulta sobre Conversores.',
    },
    {
      id: 'impresoras',
      title: 'Impresoras Braille',
      devices: [
        { id: 'portathiel', label: 'PortaThiel', ariaLabel: 'PortaThiel, pulsa para consultar incidencias' },
        { id: 'index everest-d v5', label: 'Everest', ariaLabel: 'Index Everest-D V5, pulsa para consultar incidencias' },
        { id: 'impacto', label: 'Impacto', ariaLabel: 'Impacto, pulsa para consultar incidencias' },
      ],
    },
    {
      id: 'lectores',
      title: 'Lectores de Pantalla',
      devices: [
        { id: 'jaws', label: 'JAWS', abbrText: 'JAWS', abbrTitle: 'Job Access With Speech', ariaLabel: 'JAWS, pulsa para consultar incidencias' },
        { id: 'narrador', label: 'Narrador', ariaLabel: 'Narrador, pulsa para consultar incidencias' },
        { id: 'nvda', label: 'NVDA', abbrText: 'NVDA', abbrTitle: 'NonVisual Desktop Access', ariaLabel: 'NVDA, pulsa para consultar incidencias' },
        { id: 'talkback', label: 'TalkBack', ariaLabel: 'TalkBack, pulsa para consultar incidencias' },
        { id: 'voiceassistant', label: 'VoiceAssistant', ariaLabel: 'VoiceAssistant, pulsa para consultar incidencias' },
        { id: 'voiceview', label: 'VoiceView', ariaLabel: 'VoiceView, pulsa para consultar incidencias' },
        { id: 'voiceover', label: 'VoiceOver', ariaLabel: 'VoiceOver, pulsa para consultar incidencias' },
      ],
    },
    {
      id: 'linea-braille',
      title: 'Línea / Teclado Braille',
      devices: [
        { id: 'alva', label: 'Alva', ariaLabel: 'Alva, pulsa para consultar incidencias' },
        { id: 'eco', label: 'ECO', ariaLabel: 'ECO, pulsa para consultar incidencias' },
        { id: 'focus', label: 'Focus', ariaLabel: 'Focus, pulsa para consultar incidencias' },
        { id: 'varioultra', label: 'VarioUltra', ariaLabel: 'VarioUltra, pulsa para consultar incidencias' },
      ],
    },
    {
      id: 'magnificadores',
      title: 'Magnificadores de pantalla',
      devices: [
        { id: 'ampliación android', label: 'Android', ariaLabel: 'Ampliación Android, pulsa para consultar incidencias' },
        { id: 'ampliación ios', label: 'iOS', abbrText: 'iOS', abbrTitle: 'iPhone Operating System', ariaLabel: 'Ampliación iOS, pulsa para consultar incidencias' },
        { id: 'ampliación linux', label: 'Linux', ariaLabel: 'Ampliación Linux, pulsa para consultar incidencias' },
        { id: 'ampliación macos', label: 'MacOS', abbrText: 'MacOS', abbrTitle: 'Macintosh Operating System', ariaLabel: 'Ampliación MacOS, pulsa para consultar incidencias' },
        { id: 'lupa windows', label: 'Lupa de Windows', ariaLabel: 'Lupa de Windows, pulsa para consultar incidencias' },
        { id: 'zoomtext', label: 'ZoomText', ariaLabel: 'ZoomText, pulsa para consultar incidencias' },
      ],
    },
    {
      id: 'telefonos',
      title: 'Teléfonos Adaptados',
      devices: [
        { id: 'blindshell', label: 'BlindShell', ariaLabel: 'BlindShell, pulsa para mostrar incidencias' },
        { id: 'kapsys', label: 'Kapsys', ariaLabel: 'Kapsys, pulsa para mostrar incidencias' },
      ],
    },
    {
      id: 'didactico',
      title: 'Software de Apoyo Didáctico',
      devices: [
        { id: 'bme', label: 'BME', abbrText: 'BME', abbrTitle: 'Braille Music Editor', ariaLabel: 'BME, pulsa para mostrar incidencias' },
        { id: 'ebrai', label: 'Ebrai', abbrText: 'Ebrai', abbrTitle: 'Editor Braille', ariaLabel: 'Ebrai, pulsa para mostrar incidencias' },
        { id: 'edico', label: 'Edico', abbrText: 'Edico', abbrTitle: 'Editor Científico ONCE', ariaLabel: 'Edico, pulsa para mostrar incidencias' },
      ],
    },
    {
      id: 'asistente',
      title: 'Asistente Inteligente',
      devices: [
        { id: 'alexa', label: 'Alexa', ariaLabel: 'Alexa, pulsa para mostrar incidencias' },
        { id: 'google assistant', label: 'Google Assistant', ariaLabel: 'Google Assistant, pulsa para mostrar incidencias' },
        { id: 'siri', label: 'Siri', ariaLabel: 'Siri, pulsa para mostrar incidencias' },
      ],
    },
    {
      id: 'mecanografia',
      title: 'Mecanografía',
      devices: [
        { id: 'dio', label: 'DIO', abbrText: 'DIO', abbrTitle: 'Dactilografía Interactiva ONCE', ariaLabel: 'DIO, pulsa para mostrar incidencias' },
        { id: 'mecanet', label: 'Mecanet', ariaLabel: 'Mecanet, pulsa para mostrar incidencias' },
        { id: 'mekanta', label: 'Mekanta', ariaLabel: 'Ir a consultas de Mekanta' },
        { id: 'mio', label: 'MIO', abbrText: 'MIO', abbrTitle: 'Mecanografía Interactiva ONCE', ariaLabel: 'MIO, pulsa para mostrar incidencias' },
        { id: 'teclado 2.0', label: 'Teclado 2.0', ariaLabel: 'Teclado 2.0, pulsa para mostrar incidencias' },
      ],
    },
    {
      id: 'ocr',
      title: 'OCR',
      abbrText: 'OCR',
      abbrTitle: 'Reconocedores Ópticos de Caracteres',
      devices: [
        { id: 'finereader', label: 'FineReader', ariaLabel: 'FineReader, pulsa para mostrar incidencias' },
        { id: 'omnipage', label: 'OmniPage', ariaLabel: 'OmniPage, pulsa para mostrar incidencias' },
      ],
    },
    {
      id: 'reproductores',
      title: 'Reproductores / Grabadoras Digitales',
      devices: [
        { id: 'gestor once libros digitales', label: 'GOLD', abbrText: 'GOLD', abbrTitle: 'Gestor ONCE Libros Digitales', ariaLabel: 'GOLD, Gestor ONCE Libros Digitales, pulsa para mostrar incidencias' },
        { id: 'milestone', label: 'Milestone', ariaLabel: 'Milestone, pulsa para mostrar incidencias' },
        { id: 'plextalk', label: 'PlexTalk', ariaLabel: 'PlexTalk, pulsa para mostrar incidencias' },
        { id: 'victor reader stratus', label: 'Stratus', ariaLabel: 'Victor Reader Stratus, pulsa para mostrar incidencias' },
        { id: 'victor reader stream 2', label: 'Stream 2', ariaLabel: 'Victor Reader Stream 2, pulsa para mostrar incidencias' },
      ],
    },
    {
      id: 'telelupas',
      title: 'Lupas Televisión',
      devices: [
        { id: 'student', label: 'Student', ariaLabel: 'Student, pulsa para mostrar incidencias' },
        { id: 'transformer', label: 'Transformer', ariaLabel: 'Transformer, pulsa para mostrar incidencias' },
      ],
    },
    {
      id: 'software-once',
      title: 'Software ONCE',
      suffixText: 'Software ',
      abbrText: 'ONCE',
      abbrTitle: 'Organización Nacional de Ciegos Españoles',
      devices: [
        { id: 'club once', label: 'ClubONCE', ariaLabel: 'ClubONCE, pulsa para mostrar incidencias' },
        { id: 'portal once', label: 'PortalONCE', ariaLabel: 'PortalONCE, pulsa para mostrar incidencias' },
        { id: 'apolo', label: 'Apolo ONCE', prefixText: 'Apolo ', abbrText: 'ONCE', abbrTitle: 'Organización Nacional de Ciegos Españoles', ariaLabel: 'Apolo ONCE, pulsa para mostrar incidencias' },
        { id: 'cti', label: 'CTI', abbrText: 'CTI', abbrTitle: 'Centro de Tecnología e Innovación', ariaLabel: 'CTI, pulsa para mostrar incidencias' },
        { id: 'fichapp', label: 'FichApp', ariaLabel: 'FichApp, pulsa para mostrar incidencias' },
      ],
    },
    {
      id: 'cajon-sastre',
      title: 'Cajón de Sastre',
      devices: [
        { id: 'aplicaciones', label: 'Aplicaciones', ariaLabel: 'Aplicaciones, pulsa para mostrar incidencias' },
        { id: 'dispositivos', label: 'Dispositivos', ariaLabel: 'Dispositivos, pulsa para mostrar incidencias' },
        { id: 'repositorio', label: 'Repositorio', ariaLabel: 'Repositorio, pulsa para mostrar incidencias' },
      ],
    },
  ];

  constructor(
    private navCtrl: NavController,
    private title: Title
  ) {
    title.setTitle('Consultar base de datos — Tiflodudas');
    this.showOption = 1;
    this.showClass = '';
  }

  ngOnInit() {}

  get filteredCategories(): ConsultCategory[] {
    const term = this.filterTerm.trim().toLowerCase();
    if (!term) {
      return this.categories;
    }

    return this.categories
      .map(cat => {
        const catMatches = cat.title.toLowerCase().includes(term);
        const matchingDevices = cat.devices.filter(
          d => d.label.toLowerCase().includes(term) || d.id.toLowerCase().includes(term)
        );
        if (catMatches) {
          return cat;
        }
        if (matchingDevices.length > 0) {
          return { ...cat, devices: matchingDevices };
        }
        return null;
      })
      .filter((cat): cat is ConsultCategory => cat !== null);
  }

  clearFilter() {
    this.filterTerm = '';
    // El botón «Limpiar» desaparece: el foco vuelve al campo
    document.getElementById('consult-filter')?.focus();
  }

  showOptions(opt: any, i: string) {
    this.showOption = opt;
    document.querySelector('.expand-btn')?.setAttribute('class', 'contract-btn');
    document.querySelector('.expand-btn')?.setAttribute('aria-expanded', 'false');
    document.getElementById(i)?.setAttribute('aria-expanded', 'true');
    document.getElementById(i)?.setAttribute('class', 'expand-btn');
  }

  navigateTo(page: string) {
    this.navCtrl.navigateForward('/items-list/' + page);
  }

  trackByCategory(_: number, category: ConsultCategory): string {
    return category.id;
  }

  trackByDevice(_: number, device: ConsultDevice): string {
    return device.id;
  }
}
