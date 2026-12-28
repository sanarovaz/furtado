# Furtado

App web para aprender portugués de Brasil desde el castellano, hermana de Gossen. Anda en el navegador de la compu y del celular. El curso es un viaje en bondinho, el tranvía amarillo de Santa Teresa: el mapa de Brasil arranca sin pintar, y cada unidad que se termina le pone color a una ciudad. La mascota es una ã que busca su palabra. El nombre es por Celso Furtado.

**Se usa en https://sanarovaz.github.io/furtado/**

Esta es la beta: seis unidades (Foz do Iguaçu, Florianópolis, São Paulo, Rio de Janeiro, Brasília y Salvador), que van de los saludos al pasado.

## Qué tiene

- **Viaje**: unas ocho lecciones por unidad y un control de 20 preguntas; con 80% se llega a la ciudad. Una ciudad que no se repasa se va despintando.
- **Teoría**: 26 puntos cortos, sólo sobre lo que cambia respecto del castellano: contracciones, «gostar de», palabras que cambian de género, falsos amigos y los sonidos que no tenemos.
- **Historias**: seis capítulos con audio. Tocar una palabra la traduce y la suma al repaso.
- **Practicar**: repaso de lo que está por olvidarse (FSRS-5), errores, escuchar y hablar.
- **Avance**: palabras que recordarías hoy y una prueba al terminar la sexta unidad. Leer y escuchar se corrigen solas; escribir y hablar las puntúa uno mismo, con una guía y un modelo.
- **Conversar**: abre Claude con la situación, el papel y el nivel ya escritos. La app no llama a ninguna API ni necesita clave.
- **Modo noche**, y todo se puede hacer con el teclado (`?` muestra la lista).

## Qué cambia respecto de Gossen

- Lo que Gossen le pide a Claude por dentro (explicar un error, corregir un texto, charlar) acá se abre en claude.ai.
- El habla la transcribe el navegador, que puede mandar el audio a su propio servicio. Donde no se puede, se escribe.
- «Eu» y «nós» al empezar una frase son optativos, y escribir sin acentos vale, salvo cuando cambia la palabra: «e» no es «é» y «avó» no es «avô».

## Publicarla

GitHub Pages sirve la rama `gh-pages`, que es una copia de `web/`. Ahí está la app entera: archivos sueltos, sin nada que compilar.

Después de cambiar algo en `web/`, correr `python3 armar_sw.py`, que actualiza la lista de archivos para usarla sin internet, y volver a publicar:

    git push origin main
    git push origin $(git subtree split --prefix=web):gh-pages --force

## Archivos

En `web/`:

- `curso.js`, `vocabulario.js`, `glosas.js`, `teoria.js`, `historias.js`, `pruebas.js` y `lugares.js`: el contenido. Para corregir una frase, se cambia ahí. Para sumar una unidad hay que agregarla en `curso.js`, `vocabulario.js`, `teoria.js`, `historias.js` y `lugares.js`, traducir sus palabras en `glosas.js` y dibujar su ciudad.
- `nucleo.js` y `ejercicios.js`: la memoria, cómo se arma cada lección y la corrección.
- `puente.js`: lo que depende del aparato (voz, micrófono, guardado). `claude.js`: los pedidos que se abren en Claude.
- `app.js`, `leccion.js`, `teorias.js`, `historia.js`, `prueba.js`, `viaje.js` y `estilo.css`: las pantallas.
- `voz-….bin` y `voces.js`: todo lo que dice la app, grabado. Salen de `voces/grabar.py`, que graba sólo lo que falta.
- `mundo/`, `posiciones.js` y los íconos: salen de `dibujos/`. `mundo.js` describe el mundo en 3D, `dibujar.py` lo convierte en imágenes (con `noche`, las del modo oscuro) y `mapa.py` arma el mapa.
- `sw.js`: el uso sin internet. Sale de `sw.plantilla.js`.

## Datos

El avance queda en el navegador de cada aparato, con una copia del día anterior de uso. Para pasarlo a otro, en Ajustes se guarda un archivo y se abre allá.

## De terceros

Letra [TeX Gyre Heros](https://www.gust.org.pl/projects/e-foundry/tex-gyre/heros), una Helvetica libre (GUST Font License), recortada a los signos que se usan. Íconos de [Lucide](https://lucide.dev) (ISC). Voces hechas con [Piper](https://github.com/OHF-Voice/piper1-gpl), voz `faber` (CC0), y [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), voces `pf_dora` y `pm_alex` (Apache 2.0). Contorno de Brasil de [Natural Earth](https://www.naturalearthdata.com), vía [world-atlas](https://github.com/topojson/world-atlas). Para los dibujos, [three.js](https://threejs.org) (MIT).
