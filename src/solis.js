import { leones } from './casa-leones.js'
import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { vuelo } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { cuarterones, paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { portalSolis, portalesSolis } from './portales-solis.js'
import { esquinasReal } from './real-solis.js'
import { ribbon } from './suelo.js'
import { torreBendicho } from './torre-bendicho.js'
import { ventana } from './ventanas.js'

const cal=0xfff1de,hierro=0x343338,gris=0x827d78

// La casa de tres alturas cierra la plaza entre Olmos y Solís. El zócalo
// cubre la pendiente del callejón. El recercado rojo gira en las dos esquinas.
function nueve({m,i,w,y,top,cota,detalle}){
  const moldura=0xc17a68,planta=top-7.821
  const n=i===14?7:i===16?5:i===13?2:0
  paño(m,0,(y+top)/2,0,w,top-y,0xf3e6d4)
  paño(m,0,(y+planta)/2,.022,w,planta-y,0xd1beb1,M.ashlar,[0,0,w/4.543,(planta-y)/4.846])
  for(const a of [planta-.113,planta+.083,top-.831,top-.068])
    m.box(0,a,.063,w,.128,.213,moldura,M.marble)
  const d=w/Math.max(1,n)
  for(const s of [-1,1])paño(m,(w/2-.353)*s,(planta+top-.812)/2,.049,.671,top-planta-.831,moldura)
  for(let j=0;j<n;j++){
    const x=(j+.5)*d-w/2
    const extremo=j===0 || j===n-1
    const puerta=i===14 && j===3
    if(puerta){
      const u=-1.755,b=cota(u),h=planta-b-.449
      m.box(u,b+h/2,.081,2.117,h+.372,.141,moldura,M.ashlar)
      cuarterones(m,u,b+.039,.154,1.719,h,0x694634,detalle)
      numeroPlaza(m,u+1.285,b+2.337,'9')
    }else if(i!==14 || j!==2){
      const b=planta-3.011
      paño(m,x,b+1.122,.051,1.599,2.662,moldura)
      ventana(m,x,b+1.122,.073,1.211,2.324,hierro,gris,detalle)
      paño(m,x,b+1.122,.162,1.263,2.391,hierro,M.rail,[0,0,1.257,2.391])
    }
    for(let k=0;k<2;k++){
      const v=planta+.24+3.356*k,h=2.618
      paño(m,x,v+h/2,.051,1.736,h+.356,moldura)
      ventana(m,x,v+h/2,.079,1.385,h,hierro,0x4c4946,detalle)
      const l=h*(extremo?.85:((j+3*k+1)%5)/5)
      if(l>0)paño(m,x,v+h-l/2,.184,1.281,l,0xb7aca1,M.shutter,[0,0,1.264,l])
      vuelo(m,x,v,1.889,extremo?.428:.244,moldura,detalle)
    }
  }
  if(i===14 && detalle){
    placaCalle(m,-w/2+.786,planta-.504,'BENDICHO','PLAZA')
    farolPared(m,2.261,planta-.716,0)
  }
}

function luque({m,i,w,y,top,cota,detalle}){
  const planta=top-15.425,frente=i!==2
  paño(m,0,(y+top)/2,0,w,top-y,0xe5b371)
  paño(m,0,(y+planta)/2,.027,w,planta-y,0xe3d3bd)
  m.box(0,planta,.105,w,.172,.364,0xc79757,M.marble)
  m.box(0,top-.121,.102,w,.218,.323,cal,M.marble)
  if(i===1)return
  const n=frente?2:7
  for(let k=0;k<n;k++){
    const x=w*((k+.5)/n-.5)
    if(i===2 && k===3){
      const b=cota(x),h=planta-b-.267
      cristalPuerta(m,x,b,1.899,h,detalle)
      numeroPlaza(m,x+1.357,b+2.228,'1')
    }else if(frente || k===0 || k===6){
      const h=planta-cota(x)-.362
      paño(m,x,planta-.353-h/2,.097,2.492,h+.041,0x655f59,M.shutter,[0,0,2.492,h])
    }else{
      paño(m,x,planta-.717,.066,1.636,.644,hierro)
      paño(m,x,planta-.717,.109,1.636,.644,gris,M.rail,[0,0,1.631,1])
    }
    for(let j=0;j<5;j++){
      const v=planta+.131+j*2.974,balcon=frente || k===5 || k===4
      ventana(m,x,v+1.252,.054,balcon?1.568:1.04,balcon?2.301:1.361,cal,0x4b5158,detalle)
      if(balcon)vuelo(m,x,v+.095,frente?2.916:2.516,.63,0xe9c690,detalle)
      if(!balcon || j===1)paño(m,x,v+1.463,.162,.956,.829,0xd6c6b7,M.shutter)
    }
  }
  if(i===2 && detalle){
    farolPared(m,-w/2+2.576,planta+.112,.098)
    placaCalle(m,-w/2+.641,planta-.512,'M. LUQUE')
  }
}

function cristalPuerta(m,x,y,w,h,detalle){
  ventana(m,x,y+h/2,.053,w,h,gris,0x323234,detalle,2,true)
  if(detalle)m.box(x,y+1.06,.169,.066,.542,.072,cal,M.chrome)
}

// Una banda de ladrillo acompaña al adoquín en toda la bajada. El
// ancho cambia al pasar los quiebros. Seguir las rasantes de la red.
function empedrado(site){
  const eje=[[-19.56,-4.78],[-14.024,-1.421],[-10.39,-.871],[17.31,1.69],[29.61,1.74],[51.991,5.921]]
  ribbon(site,eje,4.632,0x918c85,M.paving,-.007)
  for(const lado of [-1,1]){
    const banda=eje.map(([x,z])=>[x,z+lado*1.126])
    ribbon(site,banda,.213,0xae7350,M.tile,.012)
  }
  for(const [x,z] of [[-6.22,-1.11],[7.27,1.613],[22.347,2.746],[41.63,2.752]]){
    const p=site.city.prop('lamp',...site.p(x,z),0,.087,3.717)
    p.finish={family:'forja',paint:0x363537}
    p.y=site.y+site.h(x,z)-.009
  }
}

export function* casasSolis(world,finca){
  const city=world.city
  leones(city,finca)
  portalesSolis(city,finca)
  yield
  const b=portalSolis(city,finca,{parcela:[-251.5,278.975,20],caras:[13,14,15,16],modelo:nueve,
    altura:11.625,plantas:3,puerta:[14,21.93,-1.755,1.719,'9'],calle:'Plaza Bendicho'})
  portalSolis(city,finca,{parcela:[-227.98,294.44,17],caras:[0,1,2],modelo:luque,
    altura:19.165,plantas:6,puerta:[2,22.13,0,1.899,'1'],calle:'Calle Manuel Luque'})
  esquinasReal(city,finca)
  torreBendicho(world,finca)
  if(b)forecourt(world,[-220.58,282,0],empedrado,55,176)
  yield
}
