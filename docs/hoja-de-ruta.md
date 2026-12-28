# Hoja de ruta de Almería · A tu aire

[Volver al proyecto](../README.md) · [Guía del juego](../GUIA.md)

Queremos que recorrer Almería resulte fluido en un móvil de gama media y en un PC con pocos recursos. Cada mejora debe conservar la partida, el juego sin conexión y los controles de teclado, mando y pantalla táctil.

El objetivo de referencia son **30 fotogramas por segundo mientras se juega**. A ese ritmo disponemos de 33,3 ms para un fotograma completo. Importa especialmente lo que pasa al doblar una esquina, al entrar en un barrio o al cambiar de cámara.

| Orden | Objetivo | Cómo reconoceremos el avance |
| --- | --- | --- |
| 1 | [Rendimiento](#1-rendimiento) | Menos tirones al conducir, menos memoria retenida y menos espera al entrar. |
| 2 | [Jugabilidad](#2-jugabilidad) | Al terminar una actividad se puede continuar la historia o volver al paseo libre. |
| 3 | [Controles y conducción](#3-controles-y-conducción) | Girar, frenar, mirar e interactuar resulta cómodo con cada dispositivo. |
| 4 | [Gráficos](#4-gráficos) | Más detalle visible con el mismo presupuesto de dibujo. |
| 5 | [Vida y realismo de la ciudad](#5-vida-y-realismo-de-la-ciudad) | Cada zona se reconoce desde la calle y ofrece algo propio que hacer. |

Las casillas recogen trabajo comprobable. Al cerrar una, anotar en el [registro](#registro-de-mediciones) la versión, el equipo, el recorrido, los resultados y lo que quede por verificar. Si una mejora gana tiempo a costa de perder suelo, dejar huecos en primer plano o empeorar la respuesta de los controles, hay que revisarla antes de integrarla.

## 1. Rendimiento

### 1.1. Evitar tirones en movimiento

- [x] Repetir trayectos sobre la cartografía incluida. Separar el coste de preparar calles, edificios, horizonte y reflejos del tiempo de dibujar el fotograma.
- [ ] Localizar las tareas que se pasan de tiempo y repartirlas entre fotogramas. Mantener el suelo bajo el jugador y la última versión completa de cada malla mientras se construye la siguiente.
- [ ] Comprobar giros, cambios de sentido, marcha atrás, cambios de cámara, viajes rápidos y una foto durante la carga. Verificar que la escena termina de cargar al parar.
- [x] Preparar una copia portátil que permita medir una partida en el dispositivo sin instalar un depurador.
- [ ] Medir una partida en un teléfono físico y en un PC modesto. Incluir tráfico, faros, retrovisores y un giro hacia una calle que aún no se ha visto.

#### Cómo repetir las mediciones

Desde la raíz del proyecto, con Node.js 22.23 o posterior y las dependencias instaladas, ejecutar una prueba cada vez.

```bash
npm run fluidez
npm run fluidez -- --calidad 1
npm run fluidez -- --sin-reflejos
```

[La prueba](../tools/fluidez.mjs) usa el mapa incluido y tres tramos consecutivos de cada línea a partir de las paradas indicadas. Avanza medio metro por muestra, equivalente a 54 km/h a 30 fps. Omite la llegada inicial, prepara la ciudad con un presupuesto fijo de 3 ms y espera a que se complete la vista al parar. La cámara mantiene la proporción de 1357 × 627 y las 17 h.

| Recorrido | Línea | Parada inicial | Qué vigilar |
| --- | --- | --- | --- |
| Alcazaba | L1 | 408 | Pendiente, terreno de un metro de resolución y calles estrechas. |
| Centro | L1 | 273 | Cambios de sentido, cruces y edificios singulares. |
| Zapillo | L11 | 134 | Avenidas largas, playa y vistas abiertas. |
| Montserrat | L19 | 460 | Cambios de barrio y de nivel de detalle. |

El perfil predeterminado es Fluido. El valor `1` selecciona Equilibrado. Por defecto se prepara también el entorno de los espejos en cada muestra. Para conservar una tabla en JSON se puede ejecutar `npm run --silent fluidez -- --json`.

Los tiempos están en milisegundos. `p50`, `p95` y `p99` describen el tiempo total de preparación. `ciudad99` y `reflejos99` muestran sus componentes por separado. Sus picos pueden ocurrir en momentos distintos. `cpu99` mide el trabajo del hilo principal y `pendientes99` cuenta las tareas que quedan por terminar. Los umbrales de 33,3 y 50 ms cuentan muestras. La prueba excluye la simulación, la interfaz y el dibujo en la gráfica, así que los resultados no se pueden convertir en fps.

#### Cómo probarlo en un móvil o PC

1. Ejecutar `npm run medir` y abrir **Almeria-fluidez.html** en el navegador del dispositivo. La copia contiene el mapa, las texturas y el juego. El medidor queda fuera del HTML normal y de la web. Usar el mismo dispositivo, recorrido, hora, calidad y límite de fotogramas en ambas versiones.
2. Elegir destino y ajustar los gráficos antes de empezar. En la pausa, pulsar **Medir 30 s de juego**. La partida se reanuda. Conducir desde la calle de la Reina hacia la Alcazaba, girar, mirar atrás y cambiar de cámara. Mantener el tráfico y los faros encendidos en una segunda pasada nocturna.
3. Esperar al aviso y volver a la pausa. Apuntar los fps, la mediana, los percentiles, el máximo y los intervalos de más de 50 ms. El perfil y la resolución corresponden al final de la prueba. En modo Automático pueden cambiar durante la partida. Los datos se muestran en el dispositivo y se pierden al cerrar la página.
4. Repetir tras un viaje rápido al Zapillo. Una prueba interrumpida por un menú o un cambio de aplicación se cancela. Para probar una foto mientras carga el barrio, hacer una pasada aparte.

El medidor registra el intervalo entre dos llamadas completadas al motor de dibujo. Incluye la simulación, la espera del limitador y los retrasos del navegador. La GPU puede seguir trabajando al volver de la llamada, así que no mide el instante exacto en que la pantalla presenta la imagen.

Para comprobar la imagen desde el servidor local, abrir `?real&offline&webgl` y repetir con `?real&offline&cpu`. Cambiar de cámara con **V** y guardar una foto con **K**. Comparar las imágenes ya cargadas y observar durante el movimiento si faltan fachadas próximas o persisten huecos en los espejos.

### 1.2. Acotar la memoria

- [x] Añadir `npm run fluidez -- --dos-vueltas` para repetir los trayectos sin reiniciar la ciudad. La columna `mallasMiB` estima el máximo de vértices e índices en memoria al terminar cada muestra. Quedan fuera las texturas, las copias del controlador y la memoria de JavaScript.
- [ ] Hacer dos vueltas por el mismo recorrido y alternar entre el garaje, interiores, la calle y la vista aérea. Registrar por separado la memoria de JavaScript, las mallas y los recursos de la gráfica.
- [ ] Revisar qué teselas y modelos siguen en memoria al alejarse. Reutilizar los búferes de trabajo y comprobar que cambiar de mapa libera los anteriores.
- [ ] Comparar el pico y la memoria retenida tras cada vuelta. Aceptar cambios cuando la memoria se estabilice y volver a una zona visitada siga siendo fluido.

### 1.3. Entrar antes en la partida

- [ ] Medir el tiempo hasta que se puede mover el personaje en la primera apertura y al repetir con caché. Separar descarga, lectura del mapa, texturas, construcción de la ciudad y primera vista.
- [ ] Dividir las etapas de arranque que bloqueen el hilo más de 50 ms. Dar prioridad a lo visible desde la posición inicial o recuperada.
- [ ] Validar el HTML portátil y la versión web, el mapa incluido y el plano aproximado. Comprobar que se puede actuar en cuanto desaparece la pantalla de carga.

### 1.4. Ajustar la calidad automática

- [ ] Medir cómo responde Automático al entrar en una escena costosa y al salir. Separar una carga puntual de una bajada sostenida de rendimiento.
- [ ] Ensayar una recuperación gradual del detalle cuando sobre tiempo de forma sostenida. Evitar cambios repetidos entre dos niveles. Respetar los perfiles manuales y el ahorro al quedarse quieto.
- [ ] Comparar la legibilidad de señales y caras y el tiempo de respuesta de los controles durante una sesión larga.

### 1.5. Tráfico, peatones y edificios lejanos

- [ ] Medir por separado la simulación, la animación y el dibujo en un cruce concurrido y en una calle vacía.
- [ ] Reutilizar poses o reducir la frecuencia de actualización de detalles lejanos solo si se conserva el movimiento cercano, las colisiones, los semáforos y los horarios.
- [ ] Repetir recorridos en autobús y taxi, con y sin tráfico. Comprobar que los vehículos y peatones que se acercan siguen apareciendo a tiempo.

## 2. Jugabilidad

- [ ] **Planes encadenados.** Probar un recorrido corto que empiece en tierra y termine en la faluca del Zapillo. Ofrecer el paso siguiente al acabar cada tramo, sin obligar a abrir el mapa. Permitir abandonar el plan y seguir explorando.
- [ ] **Progresión.** Conectar el álbum, los lugares descubiertos y las marcas personales. Probar una recompensa opcional por completar la ruta y comprobar que no se concede dos veces al recargar.
- [ ] **Vecinos y acontecimientos.** Dar a un vecino conocido una invitación corta que dependa de la zona y la hora. Comprobar qué ocurre al aceptar, ignorar, alejarse o regresar.
- [ ] **Continuidad.** Retomar el recorrido después de cerrar el juego, cambiar de vehículo o usar transporte público. Leer partidas antiguas sin perder los logros previos.

## 3. Controles y conducción

- [ ] Probar con dos dedos girar y frenar, mirar y acelerar, y cambiar de cámara en una pantalla pequeña. Revisar botones que se solapan y pulsaciones involuntarias.
- [ ] Recorrer una curva, una rotonda y una maniobra de aparcamiento con teclado, mando y pantalla táctil. Comparar a 15, 30 y 60 fps antes de ajustar la dirección.
- [ ] Revisar transiciones a pie, en bicicleta, en patinete y en coche. Mantener la opción de cámara tranquila. Confirmar que al perder el foco o desconectar el mando se sueltan los controles.

## 4. Gráficos

- [ ] Suavizar los cambios de detalle de árboles, palmeras y fachadas al acercarse. Comparar en movimiento desde el paseo marítimo y desde una calle estrecha.
- [ ] Revisar el apoyo de los pies y las ruedas en pendientes y bordillos, y la posición de las manos al usar objetos.
- [ ] Mejorar la variedad de fachadas y los gestos cercanos con las mallas y texturas disponibles. Comparar de día y de noche en Fluido y Equilibrado, con WebGL 2 y por software.

## 5. Vida y realismo de la ciudad

- [ ] Elegir una manzana piloto y recorrerla a pie desde dos accesos. Corregir primero cruces, entradas y escalones que impidan orientarse o llegar al destino.
- [ ] Diferenciar la actividad de la calle según la hora con los personajes y objetos que ya se dibujan. Medir el coste en el cruce más concurrido.
- [ ] Documentar las referencias y atribuciones de cada zona. Conservar la navegación sin conexión y la correspondencia entre lo que se ve y lo que se puede visitar.

## Registro de mediciones

Anotar el perfil, la resolución de dibujo, la hora, el mapa y si había tráfico. Repetir el mismo recorrido antes y después, distinguiendo la primera visita de las siguientes. Comparar la mediana, los percentiles 95 y 99 y el número de fotogramas de más de 50 ms. El percentil 99 es el tiempo que no supera el 99 % de las muestras.

### Punto de partida

El cambio de gráficos integrado en `858dfd1` sirve de referencia. En 14 vistas fijas, el tiempo medio de dibujo bajó un 6,4 % en WebGL Fluido y un 10,1 % por software en Fluido. Se usó un PC con gráfica Intel integrada y una pantalla táctil simulada.
