![DF: qué puedo leer. Marca qué notas de df.cl son libres y busca las cerradas en otros medios](docs/portada.png)

# DF: qué puedo leer

**Extensión para Brave y Chrome que te dice qué notas de [df.cl](https://www.df.cl) puedes leer gratis, y busca las demás en otros medios.**
También quita el anuncio que tapa la página.

[**⬇ Descargar**](https://github.com/camiloceacarvajal/df-que-puedo-leer/archive/refs/heads/main.zip) · [Instalar](#instalar) · [Preguntas](#preguntas) · [Detalles técnicos](docs/DETALLES.md)

> **Importante:** no abre las notas para suscriptores. Si una está cerrada, te lleva a otro medio que publicó la misma noticia.

## Qué hace

### 1. Marca cada titular

![Cuatro titulares de ejemplo, dos con la etiqueta LIBRE y dos con la etiqueta CERRADA](docs/etiquetas.png)

**LIBRE** se puede leer. **CERRADA** es para suscriptores: púlsala para buscar esa noticia en otros medios.

### 2. Busca las cerradas en otros medios

![Nota de ejemplo con el botón verde «Leer en Diario Ejemplo» y el panel «En otros medios»](docs/otros-medios.png)

Al abrir una nota cerrada aparece un **botón verde** que lleva al mejor resultado, y un panel con el resto. Primero van los medios que no piden suscripción.

### 3. Quita lo que tapa la página

Oculta el anuncio emergente y cierra la ventana «Sigue leyendo con DF» con su propia ×.

<sub>Las imágenes usan noticias y medios inventados.</sub>

## Instalar

1. [**Descarga el ZIP**](https://github.com/camiloceacarvajal/df-que-puedo-leer/archive/refs/heads/main.zip) y descomprímelo en una carpeta que no vayas a borrar.
2. Escribe `brave://extensions` en la barra de direcciones (en Chrome, `chrome://extensions`).
3. Enciende **Modo de desarrollador**, arriba a la derecha.
4. Pulsa **Cargar descomprimida** y elige la carpeta `extension`, que está dentro de `df-que-puedo-leer-main`.

Listo. Recarga df.cl.

Con el icono de la extensión puedes ver **solo las notas libres**, apagar la búsqueda automática u ocultar el botón «Asistente DF».

## Preguntas

<details>
<summary><b>¿Siempre encuentra la noticia?</b></summary>

No. En una prueba con 50 notas cerradas propuso «la misma noticia» en 28, y unas 20 lo eran claramente. Las entrevistas, columnas y exclusivas casi nunca están en otra parte. Mira el titular antes de abrirla.
</details>

<details>
<summary><b>¿Qué datos envía?</b></summary>

Solo entre 2 y 6 palabras del titular, a Google Noticias y Bing Noticias, sin cookies ni cuenta. Lo demás queda en tu navegador.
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
