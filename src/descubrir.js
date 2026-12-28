// Las misiones que enseñan a usar un juego pueden empezar en la propia
// actividad. Por el GPS se llega a su acceso, como en «Qué hacer».
const paso=(plan,tipo,texto)=>({plan,tipo,texto})
const pregunta=(texto,opciones,respuesta,pista)=>({
  ...paso(null,'elegir','Responde a la pregunta'),pregunta:texto,opciones,respuesta,pista
})
const actividad=(plan,...lista)=>({
  directa:true,pasos:lista.map(([tipo,texto],i)=>paso(i?null:plan,tipo,texto))
})

export const descubrir=[
  {
    id:'taxi',titulo:'¿Me lleva?',barrio:'Estación Intermodal',min:7,hora:11.2,
    historia:'Dos carreras seguidas. La primera sale de la Intermodal con un pasajero que va al Estadio.',
    ...actividad('taxi',['taxi','Lleva al primer pasajero a su destino'],
      ['taxi','Recoge a otro pasajero y completa la segunda carrera']),
    imagen:'Taxista',postal:'La parada de la Intermodal',
    dato:'En el juego, la distancia del taxímetro vuelve a cero con cada pasajero. La matrícula y la licencia son ficticias.'
  },{
    id:'piano',titulo:'Prueba de sonido',barrio:'Nueva Almería',min:2,hora:17,
    historia:'En el Maestro Padilla van a abrir las puertas. Antes de que entre el público, prueba el piano de cola.',
    ...actividad('Piano',['pianista','Siéntate al piano del Auditorio'],['teclas','Toca tres teclas distintas']),
    imagen:'PianoPadilla',postal:'El piano del Maestro Padilla',
    dato:'En este piano puedes cambiar de octava y usar el pedal para que las notas sigan sonando al soltar las teclas.'
  },{
    id:'ocho',titulo:'¡Que ruede la tabla!',barrio:'Nueva Andalucía',min:3,hora:17.2,
    historia:'Tu gente te espera en el parque de San Isidro. A ver quién se atreve con la primera rampa de El Ocho.',
    ...actividad('Monopatin',['skate','Súbete al monopatín en El Ocho'],['truco','Aterriza un salto puntuable en una rampa']),
    imagen:'Monopatin',postal:'El Ocho',
    dato:'Las rampas del circuito cuentan una vez cada una. Si vuelves a la misma puedes probar otro truco sin perder los puntos.'
  },{
    id:'xilofono',titulo:'Música de madera',barrio:'La Loma',min:2,hora:12,
    historia:'En el jardín del Cortijo Romero hay un instrumento de colores. Prueba cómo cambia el sonido de una punta a otra.',
    ...actividad('Xilofono',['baquetas','Coge las baquetas del xilófono'],['laminas','Toca tres láminas distintas']),
    imagen:'Xilofono',postal:'El xilófono de La Loma',
    dato:'El xilófono de La Loma tiene láminas de madera. En San Luis puedes comparar su sonido con el del metalófono.'
  },{
    id:'linea11',titulo:'Próxima parada',barrio:'Parque Carrefour',min:6,hora:10,callejero:true,
    historia:'Hoy conduces el articulado de la L11. El relevo llega cuando hayas atendido tres paradas.',
    ...actividad('conducir-56-11',['parada','Conduce la L11 y abre en la primera parada'],
      ['parada','Atiende la segunda parada de la L11'],['parada','Recoge y deja viajeros en la tercera parada']),
    imagen:'Cabina11',postal:'La L11 articulada',
    dato:'Desde la cabina del articulado puedes ver cómo el segundo cuerpo del autobús sigue la curva por los retrovisores.'
  },{
    id:'compra',titulo:'Pan con tomate',barrio:'Centro Comercial Mediterráneo',min:4,hora:12.4,
    historia:'Te toca preparar el desayuno. Entra en Alcampo con una lista corta y pasa por caja.',
    ...actividad('Frescos',['cesta','Coge tomates, aceite y pan'],['caja','Paga la compra en una caja']),
    imagen:'Frescos',postal:'Los frescos de Alcampo',
    dato:'La tienda del juego ocupa cinco vanos de la galería. En las nueve cajas puedes recoger el tique de tu compra.'
  },{
    id:'recta',titulo:'A sus puestos',barrio:'La Goleta',min:2,hora:9.6,
    historia:'Cien metros por la recta del Estadio. Sal cuando quieras, sin tiempo que batir.',
    ...actividad('carrera-36-100',['carrera','Arranca en la salida de los 100 metros'],['metaPista','Cruza la meta de los 100 metros']),
    imagen:'Recta',postal:'La recta del Estadio',
    dato:'El cronómetro del estadio se pone en marcha con tu primer paso. Puedes hacer la prueba andando.'
  },{
    id:'radio',titulo:'¡Estamos en el aire!',barrio:'Cortijo Grande',min:3,hora:12,
    historia:'En la redacción de La Voz necesitan una noticia para el próximo boletín de SER Almería.',
    ...actividad('PortadaVoz',['portada','Cambia la portada junto al panel de La Voz'],
      ['boletin','Entra en el estudio del fondo y emite el boletín']),
    imagen:'RadioAlmeria',postal:'El estudio de SER Almería',
    dato:'La noticia que se escucha en el estudio depende de la portada que dejes seleccionada en la redacción.'
  },{
    id:'bici',titulo:'A golpe de pedal',barrio:'Aparcabicis',min:2,hora:17.4,
    historia:'Saca una bicicleta de la fila. Elige el camino que quieras para tus primeros cien metros.',
    ...actividad('bici',['bici','Coge una bicicleta en un aparcabicis'],['pedalear','Recorre 100 metros en bicicleta']),
    imagen:'BiciLangle',postal:'En bici por Almería',
    dato:'Puedes dejar la bicicleta en otro aparcabicis. Si bajas fuera de una fila, la bici se queda apoyada junto a ti.'
  },{
    id:'rayuela',titulo:'De la tierra al cielo',barrio:'Nueva Andalucía',min:3,hora:16.5,
    historia:'En el patio del Padre Méndez aún queda una partida. Lanza la piedra y salta hasta el diez.',
    ...actividad('Rayuela',['piedra','Lanza la piedra en la rayuela'],['cielo','Llega a la casilla 10']),
    imagen:'Rayuela',postal:'El patio del Padre Méndez',
    dato:'Las casillas dobles de esta rayuela se pisan con los dos pies. A la vuelta puedes recoger la piedra.'
  },{
    id:'ensayo',titulo:'Una butaca en el ensayo',barrio:'Nueva Andalucía',min:2,hora:18,
    historia:'Te han dejado entrar al ensayo del cuarteto en el Julián Arcas. Elige desde dónde quieres verlo.',
    ...actividad('Ensayo',['oyente','Toma asiento para escuchar el ensayo'],['camara','Cambia de cámara durante el ensayo']),
    imagen:'Ensayo',postal:'Conservatorio Julián Arcas',
    dato:'En la sala puedes seguir a los cuatro músicos desde la butaca o subir al podio y marcar tú el pulso.'
  },{
    id:'lavado',titulo:'Fuera el polvo',barrio:'Gasolinera Carrefour',min:2,hora:13,callejero:true,
    historia:'Después de un día de poniente le toca un lavado al coche. Enfila los raíles y ve despacio.',
    ...actividad('parking-77',['lavar','Entra con el coche en el túnel de lavado'],['aclarar','Avanza hasta salir por el otro lado']),
    imagen:'Lavado',postal:'El túnel de lavado',
    dato:'Los rodillos del túnel del juego se separan al pasar la carrocería y vuelven a acercarse detrás del coche.'
  },{
    id:'escalada',titulo:'Tres presas más arriba',barrio:'Cortijo Grande',min:3,hora:18.2,
    historia:'Las colchonetas de Climbbox ya están puestas. Sigue las flechas de la pared para ganar altura.',
    ...actividad('Escalada',['via','Elige una vía en el rocódromo'],['presas','Completa tres movimientos en la pared']),
    imagen:'Escalada',postal:'Rocódromo Climbbox',
    dato:'En las cuatro vías puedes deshacer un movimiento para buscar un apoyo mejor antes de continuar.'
  },{
    id:'eco',titulo:'¿Quién canta en San Luis?',barrio:'San Luis',min:3,hora:10,
    historia:'Prueba el eco de los pájaros en el metalófono. Escucha al primero y contéstale a tu ritmo.',
    ...actividad('Metalofono',['eco','Activa el eco de los pájaros'],['respuesta','Repite el primer canto con las baquetas']),
    imagen:'Metalofono',postal:'El metalófono de San Luis',
    dato:'El mirlo, la alondra y el jilguero se turnan en el juego del eco de este parque.'
  },{
    id:'vial',titulo:'Ojo al stop',barrio:'Regiones Devastadas',min:3,hora:11,
    historia:'El parque infantil de tráfico tiene su propio circuito. Haz las dos primeras paradas con el patinete.',
    ...actividad('Autoescuela',['stop','Frena en el primer stop del circuito'],['stopDos','Respeta también el segundo stop']),
    imagen:'Autoescuela',postal:'El parque infantil de tráfico',
    dato:'En el circuito, la guía ayuda a acercarse al cruce. Para completar la parada hay que mantener el freno.'
  },{
    id:'pesas',titulo:'Una serie en O3',barrio:'Cortijo Grande',min:2,hora:17.8,
    historia:'En el box ya están entrenando. Busca tu puesto junto al grupo y prueba una serie corta.',
    ...actividad('CrossFit',['entrenar','Empieza un ejercicio en CrossFit O3'],['repetir','Completa tres repeticiones']),
    imagen:'CrossFit',postal:'El box de O3',
    dato:'Los puestos del box permiten hacer sentadillas, press de hombros, saltos al cajón y dominadas.'
  },{
    id:'batuta',titulo:'Tú llevas el compás',barrio:'Nueva Andalucía',min:3,hora:18.7,
    historia:'Esta vez el cuarteto te mira a ti. Sube al podio y acierta tres pulsos, aunque no sean seguidos.',
    ...actividad('Batuta',['dirigir','Toma la batuta del cuarteto'],['pulsos','Marca tres pulsos a tiempo']),
    imagen:'Batuta',postal:'El podio del Julián Arcas',
    dato:'En el podio puedes variar el tempo. Los arcos y el sonido de los instrumentos siguen el mismo reloj.'
  },{
    id:'columpio',titulo:'Un asiento de cine',barrio:'Cortijo Grande',min:2,hora:17,
    historia:'Junto al rollo de película del Parque de las Familias han dejado un columpio libre para ti.',
    ...actividad('ColumpioFamilias',['columpio','Siéntate en el columpio junto al rollo'],['balanceo','Balancéate durante ocho segundos']),
    imagen:'ColumpioFamilias',postal:'Almería de cine',
    dato:'El Parque de las Familias tiene una zona dedicada al cine. Busca el gran rollo de película entre los juegos.'
  },{
    id:'barra',titulo:'Tres en la barra',barrio:'Cortijo Grande',min:2,hora:9.5,
    historia:'Antes del desayuno, una parada en Bizet. Esta barra es para hacer dominadas.',
    ...actividad('Dominadas',['barra','Agárrate a la barra de Bizet'],['dominadas','Haz tres dominadas']),
    imagen:'DominadasBizet',postal:'Las barras de Bizet',
    dato:'En los aparatos de ejercicio al aire libre puedes cambiar el ritmo con el mismo control que usas para caminar.'
  },{
    id:'molino',titulo:'Que vuelva a correr el agua',barrio:'El Puche',min:3,hora:11.5,callejero:true,
    historia:'En la sala de molienda hay un volante rojo. Comprueba qué ocurre cuando cortas el agua y la dejas pasar de nuevo.',
    ...actividad('sala-1004',['cerrarAgua','Cierra la compuerta del Molino de la Torre'],['abrirAgua','Abre otra vez el paso del agua']),
    imagen:'Molino',postal:'Molino de la Torre',
    dato:'Al cerrar la compuerta, las muelas siguen girando por inercia antes de detenerse.'
  },{
    id:'trenecito',titulo:'Un vagón para dos',barrio:'Reina Regente',min:5,hora:16.3,
    historia:'El tren turístico está en Reina Regente. Sube al segundo vagón y quédate hasta la siguiente parada.',
    ...actividad('TrenTuristico',['vagon','Sube al tren turístico en Reina Regente'],['anden','Viaja hasta la parada de la Alcazaba']),
    imagen:'TrenTuristico',postal:'El tren turístico',
    dato:'Reina Regente, la Alcazaba y la Estación son las tres paradas de esta vuelta por Almería.'
  },{
    id:'campus',titulo:'De clase a la biblioteca',barrio:'Universidad',min:4,hora:11.4,
    historia:'Te esperan a la salida de clase. Envía una foto del patio para que sepan dónde encontrarte.',
    pasos:[paso('PaseoCampus','paseo','Camina desde el Aulario III hasta la Biblioteca'),
      paso(null,'foto','Fotografía el patio de la Biblioteca')],
    imagen:'Biblioteca',postal:'La Biblioteca de la UAL',
    dato:'En el campus puedes atravesar la biblioteca del juego por los vestíbulos, el patio y la escalinata.'
  },{
    id:'museo',titulo:'El metal de Los Millares',barrio:'Altamira',min:3,hora:10,
    historia:'En la primera planta del Museo de Almería tienes una pista para poner nombre a toda una época.',
    directa:true,pasos:[paso('LosMillares','visita','Visita la sala de Los Millares'),
      pregunta('¿Qué metal da nombre a la época de Los Millares?',['Hierro','Cobre','Aluminio'],1,'Tiene un color rojizo.')],
    imagen:'LosMillares',postal:'Los Millares',
    dato:'En la visita al museo puedes pasar de la Edad del Cobre, en Los Millares, a la Edad del Bronce, en El Argar.'
  },{
    id:'palco',titulo:'Dos entradas de palco',barrio:'Centro',min:2,hora:20.9,
    historia:'Esta noche hay función en el Cervantes. Antes de que se enciendan las luces, busca el mejor ángulo.',
    directa:true,pasos:[paso('Palco','visita','Entra en el palco del Teatro Cervantes'),
      paso(null,'foto','Haz una foto desde el palco')],
    imagen:'Palco',postal:'Teatro Cervantes',
    dato:'La función del teatro se repite en el juego. Desde el palco se ven a la vez el escenario y las butacas.'
  },{
    id:'depositos',titulo:'Bajo las bóvedas',barrio:'Barrio Alto',min:3,hora:12,
    historia:'Un vecino quiere recordar los depósitos de Santa Isabel. Busca un reflejo en el segundo vaso.',
    directa:true,pasos:[paso('SegundoVaso','visita','Asómate al segundo depósito de Santa Isabel'),
      paso(null,'foto','Fotografía el reflejo de las bóvedas')],
    imagen:'DepositosBovedas',postal:'Depósitos de Santa Isabel',
    dato:'La visita del juego recrea el vaciado de 2024. Un corte en la pared permite ver el agua en el segundo depósito.'
  },{
    id:'colombine',titulo:'La firma del paseo',barrio:'El Zapillo',min:3,hora:11.5,
    historia:'El paseo marítimo lleva el nombre de una escritora. En su ficha descubrirás con qué otro nombre firmaba.',
    pasos:[paso('Colombine','ficha','Lee el retrato de Carmen de Burgos'),
      pregunta('¿Qué firma utilizaba también Carmen de Burgos?',['Colombine','Azorín','Fígaro'],0,'Empieza por «Colom».')],
    imagen:'PasarelaBano',postal:'Carmen de Burgos',
    dato:'La periodista y escritora Carmen de Burgos, también conocida como Colombine, da nombre al paseo marítimo de Almería.'
  },{
    id:'torres',titulo:'El oficio de Antonio',barrio:'La Cañada',min:3,hora:12.5,
    historia:'En la calle Real de La Cañada hay una casa taller. Lee la historia de su dueño para descubrir qué construía allí.',
    pasos:[paso('AntonioTorres','ficha','Abre la ficha de Antonio de Torres en su casa taller'),
      pregunta('¿Qué instrumento construía Antonio de Torres?',['Flautas','Pianos','Guitarras'],2,'Tiene seis cuerdas.')],
    imagen:'Taller',postal:'Antonio de Torres',
    dato:'Después de visitar la casa de La Cañada puedes buscar el taller del Museo de la Guitarra, junto a la Catedral.'
  },{
    id:'puche',titulo:'Desde la grada',barrio:'El Puche',min:3,hora:17,inicio:'Itaca',
    historia:'Hay partido en la pista de El Puche. Acércate a la grada para sacar una foto del encuentro.',
    pasos:[paso('PartidoPuche','llegar','Ve hasta la grada de la pista de El Puche'),
      paso(null,'foto','Fotografía el partido desde la grada')],
    imagen:'PistaPuche',postal:'La pista de El Puche',
    dato:'El partido de El Puche también es noticia en el juego. En La Voz puedes elegir su portada y llevarla al estudio.'
  },{
    id:'aljibes',titulo:'Flamenco bajo tierra',barrio:'Centro',min:3,hora:20.4,callejero:true,
    historia:'Al fondo de los Aljibes de Jayrán hay un tablao. Acércate y busca el nombre de la peña.',
    directa:true,pasos:[paso('Tablao','visita','Busca el tablao en la última nave'),
      pregunta('¿Qué peña tiene aquí su tablao?',['El Taranto','El Indalo','El Palmeral'],0,'Su nombre empieza por «T».')],
    imagen:'Tablao',postal:'Peña El Taranto',
    dato:'Puedes recorrer las tres naves de los Aljibes de Jayrán desde la escalera de Tenor Iribarne hasta el tablao.'
  },{
    id:'vuelta',titulo:'Una vuelta al anillo',barrio:'Estadio de la Juventud',min:4,hora:18,
    historia:'En la pista Emilio Campra te han reservado la calle uno. Completa los 400 metros al ritmo que quieras.',
    ...actividad('carrera-70-400',['carrera','Sal en los 400 metros del Emilio Campra'],['metaPista','Completa la vuelta de 400 metros']),
    imagen:'Campra',postal:'La pista del Emilio Campra',
    dato:'En la prueba de 400 metros la guía del juego te mantiene en la calle uno durante toda la vuelta.'
  }
]
