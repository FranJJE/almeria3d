import { azoteaUlpiano, casaUlpiano, esquinaDiaz, ochoUlpiano, sobreElDiez } from './casas-ulpiano.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { bajoUlpiano } from './tiendas-ulpiano.js'

const calle='Calle Circunvalación Ulpiano Díaz',orbera='Calle Rambla Obispo Orberá'
const carbon=0x323136,teja=0xa9604b,papel=0xf9eedc,laton=0xd8ae5c

function registrar(city,b,i,l,r,kind,nombre,numero,datos,nombres,direccion=calle){
  const t=alta(city,b,i,l,r,kind,nombre,numero,bajoUlpiano(datos),direccion)
  if(t){
    t.nombres=nombres
    t.aliases='Mercado Central Circunvalación del Mercado'
  }
  return t
}

function pintar(b,i,modelo){
  const tipos=b.frentesCentro??=[]
  if(typeof tipos[i]!=='function')tipos[i]=modelo
}

function aguilar(city,finca){
  const uno=finca(76.295,-41.31),tres=finca(57.58,-48.475)
  if(uno && !uno.facades && contorno(uno).length===4){
    uno.height=7.858
    uno.levels=2
    pintar(uno,2,casaUlpiano(2,1,0xf2e5d6,0xc0a587,''))
    pintar(uno,1,casaUlpiano(1,1,0xf2e5d6,0xc0a587))
    registrar(city,uno,2,.119,4.729,'fashion','Maldita Rita','1',
      {color:0xf1dfd5,letras:0x472e2c,clase:'joyas',tramos:2,entrada:1},['Maldita Rita bisutería'])
  }
  // Sólo la vuelta al mercado de la parcela del paseo de Almería 11.
  if(tres && !tres.facades?.has(5) && contorno(tres).length===12){
    pintar(tres,5,azoteaUlpiano)
    registrar(city,tres,5,.095,7.506,'pub','Santa Madonna','3',
      {color:carbon,techo:true,tela:0x403b40,letras:0xedd4a3,tramos:2,clase:'santa'},['Santa Madonna Club'])
  }
  const cuatro=finca(79.965,-14.705)
  if(cuatro && !cuatro.facades && contorno(cuatro).length===4){
    cuatro.height=7.971
    cuatro.levels=2
    pintar(cuatro,2,casaUlpiano(3,1,0xe3c4aa,0xb17f68))
  }
}

function impares(city,finca){
  const siete=finca(80.725,-64.535)
  if(siete && !siete.facades && contorno(siete).length===14){
    pintar(siete,10,casaUlpiano(2,2,0xf6e5d5,teja))
    pintar(siete,11,casaUlpiano(4,2,0xf6e5d5,teja,''))
    registrar(city,siete,11,3.239,11.704,'food','La Bodeguilla del Medio de la Calle','7',
      {color:0x74503b,techo:true,tela:0x444243,letras:0xe49387,tramos:2,entrada:1,clase:'bodeguilla'},
      ['La Bodeguilla del Medio','Antigua juguetería Don Pipo'])
  }
  const nueve=finca(93.4,-64.305)
  if(nueve && !nueve.facades && contorno(nueve).length===5){
    pintar(nueve,0,casaUlpiano(2,1,0xe9c9ae,0xad6a56))
    registrar(city,nueve,0,.117,6.464,'pub','Plaza Market','9',
      {color:0x353639,letras:carbon,tramos:2,clase:'market'},['Bar Plaza Market'])
  }
  const once=finca(105.09,-65.76)
  if(once && !once.facades && contorno(once).length===4){
    pintar(once,1,casaUlpiano(5,1,0xd7bd9a,0xc0a181,''))
    pintar(once,2,casaUlpiano(1,1,0xd7bd9a,0xc0a181))
    registrar(city,once,1,.161,16.712,'food','Bar Tomate','11',
      {color:0x35584d,tela:0x414446,techo:true,tramos:5,rotulo:'TOMATE',clase:'tomate'},
      ['El Tomate','Tomate','Casa de Ulpiano Díaz','Antiguo Spar'])
  }
}

export function vueltaOrbera(city,b){
  if(!b || b.facades || contorno(b).length!==5)return
  registrar(city,b,0,.129,8.314,'fashion','Bazar Martínez','13',
    {color:0x2a553c,tela:0x316346,clase:'sombreros',rotulo:'SOMBRERERÍA MARTÍNEZ',tramos:2},
    ['Sombrerería Martínez','Sombreros Martínez','Bazar Martínez Sombrerería y Souvenirs'])
  registrar(city,b,0,8.392,14.347,'fashion','Joyería Bretones','13',
    {color:0xe8c283,letras:0x614330,clase:'joyas',tramos:2},['Bretones'])
  const arango={color:0x28272b,techo:true,rotulo:'ARANGO',tramos:1,clase:'arango'}
  registrar(city,b,1,.092,2.834,'food','Arango','20',arango,
    ['Arango Casa de Vinos','La Esquinica','Obispo Orberá 20'],orbera)
  registrar(city,b,3,.061,2.528,'pub','Camerino','20',
    {color:0x28232b,letras:laton,rotulo:'CAMERINO'},['El Camerino'],orbera)
}

function pares(city,finca){
  const seis=finca(89.27,-5.685),martina=seis?.facades?.get(0)
  if(martina?.length===1 && martina[0].title==='Dry Martina' && contorno(seis).length===4){
    pintar(seis,0,casaUlpiano(5,1,0xf2e1cf,teja,''))
    pintar(seis,1,casaUlpiano(1,1,0xf2e1cf,teja))
    const local=colocar(martina[0],seis,0,6.737,17.119)
    Object.assign(local,{number:'6',nombres:['Vermutería Dry Martina'],aliases:'Mercado Central antiguo Fermín',
      modelo:bajoUlpiano({color:0x822f28,techo:true,tramos:3,letras:papel})})
  }
  const ocho=finca(109.105,-8.24)
  if(ocho && !ocho.facades && contorno(ocho).length===7){
    pintar(ocho,3,esquinaDiaz)
    pintar(ocho,4,ochoUlpiano)
    registrar(city,ocho,4,.119,6.712,'fashion','Joyería Díaz','8',
      {color:carbon,clase:'joyas',tramos:2},['Relojería Díaz'])
    registrar(city,ocho,4,8.822,22.605,'pub','Sixtina 13','8',
      {color:0x422335,letras:laton,techo:true,tramos:4,clase:'sixtina'},['La Sixtina','La Sixtina 13','Sixtina'])
  }
}

// La fila 3 se convertirá en la 9 cuando se abra el soportal del palacio.
// Los locales siguen en el mismo contorno y usan la misma dirección al
// actualizar la ficha, el plano y la posición del rótulo.
function diez(city,finca){
  const b=finca(154.045,8.49)
  if(!b || b.name!=='Diputación de Almería' || contorno(b).length!==4 || !b.plinth)return
  const local=b.facades?.get(3),bar=b.facades?.get(2)?.find(t=>t.title==='Bar Habibi')
  if(local?.length!==1 || local[0].title!=='Jamoneria Cruz' || frente(contorno(b),3).w<39.91)return
  b.traseraMercado=sobreElDiez
  const cruz=colocar(local[0],b,3,3.719,7.618)
  Object.assign(cruz,{number:'10',nombres:['Charcutería Cruz'],modelo:bajoUlpiano({
    color:0x8e3333,rotulo:'JAMONERÍA CRUZ',tramos:2,clase:'jamones',techo:true})})
  if(bar)Object.assign(bar,{nombres:['Habibi','Churrería Habibi'],aliases:'Mercado Central Ulpiano Díaz 10',
    modelo:bajoUlpiano({color:0x196051,tela:0x316b5e,tramos:2,rotulo:'HABIBI'})})
  registrar(city,b,3,.194,3.622,'fresh','Grosella y Menta','10',
    {color:0x383331,letras:0xebcb90,tramos:1},['Grosella & Menta'])
  registrar(city,b,3,7.715,15.224,'fresh','Cafés Ortega Andújar','10',
    {color:0x442f26,letras:laton,clase:'cafe',tramos:2,rotulo:'ORTEGA ANDÚJAR',subtitulo:'TUESTE DIARIO'},
    ['Cafés Ortega','Mar de Café','Mar de Café Ortega'])
  registrar(city,b,3,18.447,28.548,'pub','Motel Club','10',
    {color:0x28262c,letras:0xe58a74,tramos:3},['Motel Club Almería'])
  registrar(city,b,3,28.675,39.824,'pub','Modas Maribel','10',
    {color:0x913a3c,clase:'modas',tramos:3,subtitulo:'ELEGANCIA Y ESTILO'},['Maribel Modas'])
}

export function localesUlpiano(city){
  const finca=fincasCentro(city)
  aguilar(city,finca)
  impares(city,finca)
  pares(city,finca)
  diez(city,finca)
}
