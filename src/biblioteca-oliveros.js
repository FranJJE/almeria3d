import { forecourt } from './forecourt.js'
import { replantear } from './fincas.js'
import { parcela } from './levante-arquitectura.js'
import { pose } from './math.js'
import { vistaBarrio } from './vistas-barrio.js'
import { formaBiblioteca } from './biblioteca-forma.js'
import { anexo, biblioteca } from './biblioteca-chapa.js'
import { entradaBiblioteca } from './biblioteca-entrada.js'
import { jardinBiblioteca } from './biblioteca-jardin.js'
import { paseoBiblioteca } from './biblioteca-paseo.js'
import { machado23 } from './biblioteca-machado.js'

const nombre='Biblioteca Francisco Villaespesa'
const barrio='Oliveros'

function edificio(city,forma){
  const {real,planta,origen,cota,mapa,trasera,oeste}=forma
  const b=real?parcela(city,298.18,454.04,nombre):parcela(city,298.61,460.6,'')
  if(!b)return
  const auxiliar=real && parcela(city,283.2,450.6,'')
  const matriz=pose(origen[0],cota+.473,origen[1],origen[2])
  // El pabellón de poniente linda con el volumen principal. Dibujarlo
  // con él para conservar el mismo límite de visibilidad en cada tesela.
  const modelo=dibuja=>(m,b,city,detalle)=>{
    m.at(matriz,()=>dibuja(m,detalle))
    return true
  }
  const principal=(m,detalle)=>{
    biblioteca(m,forma,detalle)
    if(auxiliar)anexo(m,oeste,detalle)
  }
  replantear(city,b,planta)
  Object.assign(b,{height:17.416,modelo:modelo(principal),name:nombre})
  if(auxiliar){
    replantear(city,auxiliar,mapa(trasera))
    city.solidShape(mapa(oeste),4.61)
    Object.assign(auxiliar,{height:4.372,modelo:modelo((m,detalle)=>anexo(m,trasera,detalle))})
  }
  return b
}

export function* bibliotecaProvincial(world){
  const {city}=world,forma=formaBiblioteca(city)
  if(!edificio(city,forma))return
  yield
  forecourt(world,forma.origen,s=>{
    entradaBiblioteca(s,forma)
    jardinBiblioteca(s,forma)
  },79,395)
  yield
  const {real,p,acceso,puerta,banco,asiento}=forma
  const carAccess=real?p(14.43,8.678):p(4.27,11.26)
  const ver=(key,description,access,face,pitch,extra)=>vistaBarrio(city,barrio,{
    key,description,access,face,pitch,carAccess,hour:13.717,...extra})
  ver('Villaespesa',nombre,real?p(14.47,18):p(4.27,18.43),p(...puerta),-.229,
    {aliases:['Biblioteca Pública Provincial','Hermanos Machado','Biblioteca Pública del Estado']})
  ver('EntradaVillaespesa','Entrada de la biblioteca',p(...acceso),p(...puerta),-.079)
  ver('BancoVillaespesa','Banco de lectura',banco,p(...puerta),-.11,{seat:asiento})
  ver('CurvaVillaespesa','Villaespesa · Salas de lectura',real?p(44.623,.98):p(21.86,2.14),
    real?p(37.615,-8.818):p(...forma.q(31.3,-7.39)),real?-.413:-.316)
  if(machado23(city))ver('Machado23','Hermanos Machado, 23 · Subdelegación',real?p(57.65,.855):p(45.65,1.435),
    real?p(57.65,-2.36):p(45.65,-2.347),-.237,{carAccess:real?p(57.67,6.99):p(45.65,11.26),
      aliases:['Subdelegación del Gobierno','Calle Hermanos Machado 23']})
  yield
  yield* paseoBiblioteca(city,forma)
}
