![DF: qué puedo leer. Marca qué notas de df.cl abren y busca las cerradas en otros medios](docs/portada.png)

# DF: qué puedo leer

**Extensión para Brave, Chrome y Edge que te dice qué notas de [df.cl](https://www.df.cl) puedes abrir, y busca las demás en otros medios.**
También quita el anuncio que tapa la página.

[**⬇ Descargar**](https://github.com/camiloceacarvajal/df-que-puedo-leer/archive/refs/heads/main.zip) · [Instalar](#instalar) · [Preguntas](#preguntas) · [Detalles técnicos](docs/DETALLES.md)

> **Importante:** no abre las notas para suscriptores. Si una está cerrada, te lleva a otro medio que publicó la misma noticia.

## Qué hace

### 1. Marca cada titular

![Cuatro titulares de ejemplo con las etiquetas LIBRE, GASTA CUPO, CERRADA y SIN CUPO](docs/etiquetas.png)

| Etiqueta | Qué significa |
|---|---|
| **LIBRE** | Abre sin gastar lecturas: opinión y videos. |
| **GASTA CUPO** | Abre solo si te quedan lecturas gratis. DF da unas pocas cada cierto tiempo. |
| **CERRADA** | Es para suscriptores. |
| **SIN CUPO** | Intentaste abrirla y DF la cortó porque se acabaron tus lecturas gratis. |

Pulsa cualquiera de las tres últimas para buscar esa noticia en otros medios.

### 2. Busca las cerradas en otros medios

![Nota de ejemplo con el botón verde «Leer en Diario Ejemplo» y el panel «En otros medios»](docs/otros-medios.png)

Al abrir una nota cerrada, o una que DF corta por falta de cupo, aparece un botón bajo el titular. Siempre lleva a alguna parte:

| Botón | Qué encontró |
|---|---|
| **Verde: «Leer en …»** | La misma noticia en otro medio. |
| **Azul: «Sobre este tema en …»** | No la misma, pero sí una noticia del mismo tema. |
| **Azul: «Seguir en Google Noticias»** | Nada parecido. Abre Google Noticias con la búsqueda ya escrita. |

Un panel muestra el resto. Primero van los medios que no piden suscripción. Si Google pide esperar, algo que pasa tras unas 40 búsquedas seguidas, sigue buscando solo en Bing durante 15 minutos. En una nota que sí abre, usa el icono de la extensión y **Buscar esta nota en otros medios**.

### 3. Quita lo que tapa la página

Oculta el anuncio emergente y cierra la ventana «Sigue leyendo con DF» con su propia ×.

<sub>Las imágenes usan noticias y medios inventados.</sub>

## Instalar

1. [**Descarga el ZIP**](https://github.com/camiloceacarvajal/df-que-puedo-leer/archive/refs/heads/main.zip) y descomprímelo en una carpeta que no vayas a borrar (también hay un [ZIP listo para cargar](https://github.com/camiloceacarvajal/df-que-puedo-leer/releases/latest) en Releases).
2. Escribe `brave://extensions` en la barra de direcciones (en Chrome, `chrome://extensions`; en Edge, `edge://extensions`).
3. Enciende **Modo de desarrollador**, arriba a la derecha.
4. Pulsa **Cargar descomprimida** y elige la carpeta `extension` (donde está `manifest.json`).

> **En Windows:** si usas «Extraer todo…» sobre el ZIP del repositorio, Windows crea una carpeta `df-que-puedo-leer-main` dentro de otra; abre la interior y elige `extension`. Si bajas el ZIP desde [Releases](https://github.com/camiloceacarvajal/df-que-puedo-leer/releases/latest), `manifest.json` queda directo dentro de la carpeta descomprimida.

Listo. Recarga df.cl.

Con el icono de la extensión puedes **ocultar las notas cerradas**, apagar la búsqueda automática u ocultar el botón «Asistente DF».

## Preguntas

<details>
<summary><b>¿Siempre encuentra la noticia?</b></summary>

No siempre la misma. En una prueba del 17-12-2026 con 137 titulares de DF encontró la misma noticia en 103, algo del mismo tema en 22 y nada en 12. Al revisar a mano 54 de esos aciertos, unos 4 eran parecidos pero no la misma noticia. El 18-12-2026, con 57 titulares nuevos, la versión 2.5 encontró la misma noticia en 29 y solo 1 resultó equivocada; la 2.4 encontraba 30, con 2 equivocadas. Mira el titular antes de abrirla.

Las notas diarias del mercado («Dólar cierra a la baja…») solo se emparejan con notas del mismo día y del mismo sentido. Las entrevistas, columnas y exclusivas casi nunca están en otra parte: ahí el botón te deja la búsqueda escrita en Google Noticias.
</details>

<details>
<summary><b>¿Por qué «GASTA CUPO» y no «LIBRE»?</b></summary>

Porque DF llama «libres» a esas notas, pero las corta cuando se acaban tus lecturas gratis. La extensión no puede saber de antemano cuántas te quedan, y no cambia ese límite.
</details>

<details>
<summary><b>¿Qué datos envía?</b></summary>

A Google Noticias y Bing Noticias, solo entre 2 y 6 palabras del titular o de su resumen, sin cookies ni cuenta. A df.cl le pide las notas que no traen candado, para leer su tipo, y el resumen y la hora de la nota que buscas. Lo demás queda en tu navegador.
</details>

<details>
<summary><b>Dice «No se ha podido cargar el archivo de manifiesto»</b></summary>

Elegiste la carpeta equivocada. El navegador necesita la carpeta `extension` (la que contiene `manifest.json`), no `df-que-puedo-leer-main`. En Windows, «Extraer todo…» suele dejar una carpeta `df-que-puedo-leer-main` dentro de otra: entra a la interior y elige `extension`, o usa el ZIP de [Releases](https://github.com/camiloceacarvajal/df-que-puedo-leer/releases/latest).
</details>

<details>
<summary><b>Algo dejó de funcionar</b></summary>

Lo más probable es que DF haya cambiado su página. Abre un [issue](https://github.com/camiloceacarvajal/df-que-puedo-leer/issues) con una captura.
</details>

<details>
<summary><b>¿Cómo la actualizo o la quito?</b></summary>

Para actualizar, descarga el ZIP otra vez, reemplaza la carpeta y pulsa la flecha circular de la extensión en `brave://extensions`. Para quitarla, usa el botón **Quitar** en esa misma página.
</details>

## Para quien programa

JavaScript sin dependencias, Manifest V3. Cómo elige las palabras, cómo compara los titulares y cómo quitar el anuncio sin la extensión: [docs/DETALLES.md](docs/DETALLES.md).

## Licencia

[MIT](LICENSE). Proyecto personal, sin relación con Diario Financiero.
