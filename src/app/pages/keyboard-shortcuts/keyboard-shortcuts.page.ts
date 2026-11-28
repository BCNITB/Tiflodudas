import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

export interface ShortcutItem {
  keys: string[];
  action: string;
  scope: string;
}

export interface ShortcutGroup {
  id: string;
  title: string;
  description: string;
  items: ShortcutItem[];
}

@Component({
  selector: 'app-keyboard-shortcuts',
  templateUrl: './keyboard-shortcuts.page.html',
  styleUrls: ['./keyboard-shortcuts.page.scss'],
})
export class KeyboardShortcutsPage implements OnInit {

  readonly groups: ShortcutGroup[] = [
    {
      id: 'nav-sections',
      title: 'Navegación entre secciones',
      description: 'Accesos rápidos desde cualquier pantalla de la aplicación mediante Shift + Alt.',
      items: [
        { keys: ['Shift', 'Alt', 'I'], action: 'Ir a Inicio', scope: 'Global' },
        { keys: ['Shift', 'Alt', 'C'], action: 'Ir a Consultar base de datos', scope: 'Global' },
        { keys: ['Shift', 'Alt', 'B'], action: 'Ir a Buscar en base de datos', scope: 'Global' },
        { keys: ['Shift', 'Alt', 'A'], action: 'Ir a Preguntar a Tiflo IA', scope: 'Global' },
        { keys: ['Shift', 'Alt', 'E'], action: 'Ir a Enviar una consulta', scope: 'Global' },
        { keys: ['Shift', 'Alt', 'S'], action: 'Ir a Configuración', scope: 'Global' },
        { keys: ['Shift', 'Alt', 'K'], action: 'Abrir esta página de Comandos de teclado', scope: 'Global' },
      ],
    },
    {
      id: 'landmarks-menu',
      title: 'Menú lateral, regiones y retroceso',
      description: 'Comandos para saltar entre bloques de la interfaz y moverte dentro del menú.',
      items: [
        { keys: ['Alt', 'F6'], action: 'Saltar del menú lateral al contenido principal y viceversa', scope: 'Global' },
        { keys: ['Shift', 'Alt', 'O'], action: 'Mostrar u ocultar el menú lateral', scope: 'Global' },
        { keys: ['↑', '↓'], action: 'Desplazarse entre los enlaces del menú lateral', scope: 'Menú lateral' },
        { keys: ['Inicio', 'Fin'], action: 'Ir al primer o último enlace del menú lateral', scope: 'Menú lateral' },
        { keys: ['Esc'], action: 'Cerrar el menú en móvil o volver desde el listado/detalle de incidencias', scope: 'Menú móvil / Subpáginas' },
        { keys: ['Alt', 'Retroceso'], action: 'Volver a la pantalla anterior desde subpáginas', scope: 'Subpáginas' },
      ],
    },
    {
      id: 'forms-tools',
      title: 'Búsqueda, apariencia y formularios',
      description: 'Atajos para filtrar resultados, cambiar el contraste visual y agilizar el envío de formularios.',
      items: [
        { keys: ['Shift', 'Alt', 'F'], action: 'Enfocar el campo de filtro o búsqueda (o abrir Buscar si estás en otra vista)', scope: 'Global' },
        { keys: ['Shift', 'Alt', 'T'], action: 'Alternar el tema visual (Sistema, Claro y Oscuro)', scope: 'Global' },
        { keys: ['Enter'], action: 'Pulsar automáticamente el botón «Enviar» del formulario activo', scope: 'Formularios' },
        { keys: ['Shift', 'Enter'], action: 'Insertar un salto de línea sin enviar el formulario', scope: 'Campos de texto multilínea' },
      ],
    },
  ];

  constructor(private title: Title) {
    this.title.setTitle('Comandos de teclado — Tiflodudas');
  }

  ngOnInit() {}
}
