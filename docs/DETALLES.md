# DF: qué puedo leer — detalles técnicos

[← Volver a la portada](../README.md)

| | |
|---|---|
| Manifiesto | MV3, JavaScript sin dependencias ni compilación |
| Permisos | `storage`, y acceso a Google Noticias y Bing Noticias para buscar |
| Dónde corre | Solo en `df.cl` y en la ventana de invitación de DF (`buy.tinypass.com`) |
| Versión | 2.5 |

## Cómo decide la etiqueta

1. Si la tarjeta del titular trae el candado de DF (`image-locked`), es **CERRADA**.
2. Si no lo trae, no basta para decir que es libre: en una misma página, 12 de 192 notas aparecían con candado en una tarjeta y sin
   candado en otra. Entonces pide la nota sin cookies y lee dos datos de su encabezado: `dfc-acceso` y `dfc-fid`.
3. `dfc-acceso` distinto de `libre`: **CERRADA**. `libre` con `dfc-fid` de opinión o video: **LIBRE**. `libre` con otro `dfc-fid`:
   **GASTA CUPO**, porque DF la corta al acabarse las lecturas gratis.
4. Al abrir una nota de cupo, si DF muestra su oferta dentro del texto, la marca **SIN CUPO** durante 12 horas y busca en otros medios.
   Solo mira si la oferta está; no la quita ni cambia el cupo.

Como DF cierra algunas notas después de publicarlas, recuerda las que abren solo 2 horas y las cerradas 2 días.

Medido el 17-12-2026, sin cuenta: se abrieron las 26 notas marcadas LIBRE en seis páginas de df.cl y ninguna salió cortada. De 7 notas
GASTA CUPO abiertas seguidas, DF cortó 2, y las 2 pasaron a SIN CUPO.

## Cómo busca

1. `busqueda.js` elige entre 2 y 6 palabras del titular y del resumen de DF: prefiere nombres propios, siglas, temas de mercado
   (dólar, Ipsa, cobre…), cifras y sustantivos antes que verbos. La primera palabra del titular cuenta como nombre si aparece con
   mayúscula en el resumen, o si los otros medios la escriben con mayúscula y nunca con minúscula. Una de las dos primeras búsquedas
   la incluye («Avla aumento capital…»). No parte nombres («Buenos Aires») ni toma una dirección («Av. Santa María 5542») por un
   nombre. «Ley», «Seremi» o «Navidad» cuentan como palabras comunes.
2. `fondo.js` las consulta en los RSS de Google Noticias y Bing Noticias, en un rango de días que depende de la edad de la nota. Si no
   aparece la misma noticia, prueba consultas más amplias. Bing da la hora de California como si fuera la universal: se le suman 8 horas.
   Google corta si se le pide mucho seguido (unas 40 búsquedas): cuando responde «espera», `fondo.js` busca solo en Bing por
   15 minutos. Si Bing falla una vez, lo prueba de nuevo a los 2,5 segundos.
3. `busqueda.js` compara los titulares (iguala plurales y sinónimos), les pone nota y separa «la misma noticia» de «el mismo tema».
   Para ser la misma debe compartir nombres y palabras clave del titular de DF (el resumen solo ayuda a encontrar el tema) y haber
   salido como mucho dos días y medio antes, salvo que se parezca mucho. Además, compartir un solo nombre no basta: hace falta una
   palabra útil más, dos nombres distintos o cuatro palabras del titular. Así «Concha y Toro gana un premio» no pasa por «Los planes
   de Concha y Toro». Para «el mismo tema» basta un nombre o dos palabras útiles en común; lo demás se descarta como ruido.
4. Las notas diarias del mercado («Dólar cierra a la baja…») solo se emparejan con notas del mismo día de Santiago y del mismo
   sentido (sube o baja). Si el tema es el dólar, el medio debe ser chileno o hablar de Chile, para no mezclar el dólar en Perú o México.
5. `pagina.js` muestra el botón (verde, azul o «Seguir en Google Noticias») y el panel. El azul solo lleva a una nota que comparte
   un nombre con la de DF. Si ningún buscador respondió, el botón ofrece probar de nuevo. Guarda los resultados 3 horas para no repetir
   la consulta.

## Límites

- No siempre encuentra la misma. Medido el 17-12-2026 con 137 titulares de DF (68 para ajustar y 69 de control, que no se usaron
  para ajustar): misma noticia en 103, mismo tema en 22, nada en 12. En el grupo de control la 2.3 daba 52 y 7 sin nada; la 2.4, 54 y 5.
  Al revisar a mano los 54 aciertos del control, unos 4 eran parecidos pero no la misma. Mira el titular antes de abrirla.
- Medido el 18-12-2026 con 57 titulares nuevos (Google pidió esperar a mitad de la prueba, así que muchas consultas fueron a Bing):
  la 2.4 dio «misma noticia» en 30, con 2 equivocadas a mano (una ley de arriendos de México por la «Ley del 5%», y un premio de
  Concha y Toro por sus planes de crecimiento); la 2.5, en 29, con 1 (otro premio de Concha y Toro). En los 69 titulares de control
  de la 2.4: 52 contra 51; la que perdió era otra noticia de Inditex.
- Las entrevistas, columnas y exclusivas casi nunca están en otra parte.
- Depende de cómo está hecha la página de DF: si la cambian, algo puede dejar de funcionar.

## Solo quitar el anuncio, sin la extensión (Brave en Linux)

`reglas-brave.txt` trae tres reglas para los filtros de Brave. Con Brave cerrado:

```bash
python3 poner-reglas.py
```

Antes de cambiar nada deja un respaldo de la configuración. Para quitarlas: `python3 poner-reglas.py --quitar`.

A mano: en `brave://settings/shields/filters`, enciende el **Modo desarrollador**, pega el contenido de `reglas-brave.txt` en
**Crear filtros personalizados** y guarda los cambios.

## Archivos

| Archivo | Para qué |
|---|---|
| `extension/manifest.json` | Permisos y páginas donde corre |
| `extension/pagina.js`, `pagina.css` | Marcas, panel, botón y anuncio |
| `extension/busqueda.js` | Elegir palabras y ordenar resultados |
| `extension/fondo.js` | Consultas a Google y Bing |
| `extension/invitacion.js` | Cerrar la invitación con su X |
| `extension/menu.html`, `menu.js` | Menú del icono |
| `poner-reglas.py`, `reglas-brave.txt` | Reglas de Brave, opcionales |

## Créditos

La comparación de titulares toma ideas, sin copiar código, de [JavFuentes/sibylla](https://github.com/JavFuentes/sibylla) y
[Just-Rice/groundish-news](https://github.com/Just-Rice/groundish-news).
