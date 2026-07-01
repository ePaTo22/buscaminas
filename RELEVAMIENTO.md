# Relevamiento de mejoras

## Puntos flojos detectados

- La primera jugada solo evitaba una mina en la celda clickeada. Eso puede abrir partidas pobres, sin espacio inicial despejado.
- Cada click reconstruye todo el tablero. Para 20x20 funciona, pero no escala bien si se suman tableros más grandes, animaciones o historial.
- Faltaban accesibilidad y etiquetas: los botones eran solo emoji y las celdas eran `div`, por lo que el teclado y lectores de pantalla tenían poca información.
- No había apertura rápida alrededor de números revelados cuando las banderas coinciden con el número, una interacción esperada en Buscaminas.
- El tamaño de celda se calculaba inyectando un `<style>` nuevo y solo en render, no al cambiar orientación o tamaño de ventana.
- El manifest apuntaba a íconos PNG que no estaban en el proyecto, generando referencias rotas para PWA/favicon.
- El estado de partida dependía casi solo de la cara. Ganar, perder o activar banderas no quedaba anunciado como texto.

## Mejoras aplicadas

- Primera jugada más amable: ahora la celda inicial y sus vecinas quedan libres de minas.
- Apertura rápida: al tocar un número revelado, si la cantidad de banderas vecinas coincide, se revelan las casillas restantes alrededor.
- Celdas convertidas a botones con labels dinámicos para mejorar teclado y accesibilidad.
- Mensaje de estado con `aria-live` para inicio, banderas, victoria y derrota.
- Resize responsive con variables CSS, sin inyectar estilos repetidos.
- Manifest e ícono SVG local corregidos.

## Próximas mejoras recomendadas

- Render incremental: actualizar solo celdas modificadas en vez de recrear todo el DOM.
- Dificultad personalizada con filas, columnas y minas validadas.
- Persistir mejor tiempo por dificultad en `localStorage`.
- Agregar pruebas de lógica para colocación de minas, victoria, banderas y apertura recursiva.
- Marcar visualmente banderas equivocadas al perder.
- Soportar gesto largo en móvil para colocar bandera sin activar el modo bandera global.
