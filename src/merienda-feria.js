import { porLaPortada } from './accesos-feria.js'
import { cotaCalle } from './casetas-calle.js'
import { breakfast } from './churreria.js'
import { forecourt } from './forecourt.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { churreriaEntrada } from './puestos-feria.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'

const barrio='La Goleta'

// Entre las dos primeras arcadas de la calle. La plataforma de la
// churrería queda algo más baja al descender hacia Ciudad Jardín.
// Cada velador apoya por separado en la rasante de las losas.
function terraza(site){
  const {m,p,h,y,city,rect}=site
  let asiento
  for(const u of [-1.663,1.663]){
    const suelo=h(u,0)+cotaCalle+.036
    m.at(pose(u,suelo,0),()=>{
      m.box(0,-.091,0,1.466,.182,2.218,0xb06548,M.tile)
      breakfast(m)
    })
    city.addStep(...p(u,0),1.466,2.218,0,y+suelo)
    rect(u,0,.934,2.045,.982)
    asiento=freeTable(city,p(u,0),y+suelo,0,{order:'churros',side:-1})
  }
  const access=asiento.cafe.stand
  const aliases=['churrería','Feria de Almería','merienda','recinto ferial','café con churros']
  const mesa={key:'ChurrosFeria',description:'Churros bajo las luces de la Feria',access,
    seat:asiento,face:p(8.27,4.812),pitch:.121,hour:21.531,aliases,
    activityInfo:{id:'ChurrosFeria',group:'cafe',icon:'cafe',title:'Tomar churros en la Feria',
      venue:'Recinto Ferial · La Goleta',aliases:aliases.join(' '),
      hint:'Cruza la portada y gira a la derecha tras el primer arco de luces. La mesa está frente a la churrería.'}}
  porLaPortada(city,mesa,[2902.151,236],[access[0],236])
  vistaBarrio(city,barrio,mesa)
}

export function meriendaFeria(world){
  const {city,fair}=world
  const [x,z]=churreriaEntrada
  if(!fair.objects.some(o=>o.x===x && Math.abs(o.z-z)<.02))return
  forecourt(world,[x,z-4.865,0],terraza,4,91)
  const puestos={key:'PuestosFeria',description:'Puestos de dulces de la Feria',
    access:[2904.661,235.526],face:[2919,230.171],hour:21.531,pitch:-.054,
    aliases:['turrón','turrones','gofres','algodón de azúcar','helados','puestos','patatas asadas']}
  porLaPortada(city,puestos,[2902.151,236])
  vistaBarrio(city,barrio,puestos)
}
