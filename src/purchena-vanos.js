import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'

const hierro=0x323236,cal=0xf9eedc,piedra=0xe0caac

// El dintel sigue la fachada de la manzana. Los escaparates y los
// portales toman su propio nivel de acera, también detrás del quiosco.
export function bajos(m,b,city,{i,x,z,w,yaw,low,wall},nivel,detalle,color,filas=b.facades.get(i)){
  const y=city.land.base(b.cx,b.cz)
  let l=-w/2
  for(const t of filas){
    const u=t.u-w/2,d=t.r-t.l,f=city.land.base(...t.wall)-y
    wall(l,u-d/2,low,nivel,color,M.marble)
    m.at(pose(u,f,0),()=>{
      const suelo=k=>walkLevel(city,...offset([x,z],u+k,.114,yaw))-y-f
      t.modelo(m,t,d,nivel-f,detalle,suelo)
    })
    l=u+d/2
  }
  wall(l,w/2,low,nivel,color,M.marble)
}

// Hueco abierto en el zócalo. El plano de fondo queda detrás de las
// jambas y la repisa, sin sacar el mostrador a la franja peatonal.
export function vitrina(m,x,w,h,base,c,mat,fila,detalle,puerta=false,d=.437){
  const recorte=Math.max(.014,.5-w/12)
  paño(m,x,(base+h)/2,detalle?-d:.006,w,h-base,0xeee7d9,mat,[recorte,fila*.25+.006,1-recorte,fila*.25+.244])
  paño(m,x,base-.354,.057,w,.709,c,M.marble)
  if(!detalle)return
  const l=x-w/2,r=x+w/2
  m.quad([l,base,.059],[r,base,.059],[r,base,-d],[l,base,-d],piedra,M.marble)
  m.quad([l,h,-d],[r,h,-d],[r,h,.059],[l,h,.059],c,M.plaster)
  for(const s of [-1,1]){
    const u=x+s*w/2
    m.quad([u,base,-d],[u,base,.057],[u,h,.057],[u,h,-d],c,M.marble,undefined,[-s,0,0])
  }
  m.box(x,h-.084,-d*.53,w*.78,.042,.076,0xffe6bc,M.lamp)
  for(const u of [l,r])paño(m,u,(h+base)/2,.082,.061,h-base,c,M.metal)
  if(puerta){
    m.box(x,(h+base)/2,-.112,.064,h-base,.099,hierro,M.metal)
    paño(m,x,Math.min(h-.116,2.273),-.059,w,.062,hierro,M.metal)
    for(const s of [-1,1])m.box(x+s*.107,base+1.092,-.041,.033,.582,.058,piedra,M.chrome)
  }
}

// Tramos de piedra entre huecos de la misma crujía.
export function jamba(m,x,w,h,c,detalle,despiece=false){
  paño(m,x,h/2-.304,.021,w,h+.609,c,M.marble,[0,0,w/3,h/3])
  if(detalle && despiece)for(let y=h-.483;y>-.4;y-=.483)
    paño(m,x,y,.034,w,.021,0xb39f89,M.marble)
}

export function portal(m,t,w,h,detalle,suelo){
  const universal=t.number==='3',ancho=w-.339,alto=h-.684
  const c=universal?0x733e29:hierro,base=suelo(0)
  vitrina(m,0,ancho,alto,base+.061,c,M.window,0,detalle)
  paño(m,0,alto*.5-.124,detalle?-.21:.016,ancho,alto+.263,c,universal?M.iroko:M.metal)
  for(const s of [-1,1]){
    const u=s*(w-.169)/2
    jamba(m,u,.17,h,piedra,detalle,true)
    if(detalle){
      paño(m,s*ancho*.25,1.572,-.189,ancho*.417,1.958,universal?0x5d3523:0x46525b,universal?M.iroko:M.window)
      paño(m,s*ancho*.25,1.572,-.175,ancho*.329,1.791,universal?0x854d37:hierro,universal?M.iroko:M.rail)
      m.box(s*.081,1.216,-.119,.047,.473,.086,0xc09758,M.chrome)
    }
  }
  paño(m,0,h-.341,.028,ancho,.684,piedra,M.marble)
  if(universal){
    m.box(0,alto+.121,.093,w-.022,.472,.217,c,M.metal)
    letters(m,'CH UNIVERSAL',[0,alto+.119,.215],[1,0],w-.173,.374,cal)
  }
  m.box(w/2-.106,2.38,.074,.222,.242,.109,hierro,M.metal)
  letters(m,t.number,[w/2-.105,2.382,.144],[1,0],.181,.242,cal)
  return true
}

export function cornisa(m,w,y,detalle,c=piedra){
  m.box(0,y-.123,.115,w+.091,.241,.453,c,M.marble)
  if(!detalle)return
  m.box(0,y-.356,.083,w+.077,.076,.246,c,M.marble)
  m.box(0,y-.041,.167,w+.162,.084,.564,cal,M.marble)
  const n=Math.floor(w/.362)
  for(let k=0;k<n;k++)paño(m,w*((k+.5)/n-.5),y-.23,.359,.137,.131,cal,M.marble)
}

// La carpintería queda al fondo del recercado. El resalto del dintel
// y los dos canes se ven de perfil desde las calles laterales.
export function puertaBalcon(m,x,y,w,h,detalle,hoja=0xfaf2e2,cerco=piedra){
  paño(m,x,y+h/2,.055,w+.326,h+.142,cerco,M.marble)
  paño(m,x,y+h/2,.081,w,h,hoja,M.iroko)
  paño(m,x,y+h/2,.103,w-.14,h-.139,0x40505b,M.window)
  if(!detalle)return
  paño(m,x,y+h*.791,.12,w,.064,hoja,M.iroko)
  paño(m,x,y+h*.5,.123,.065,h,hoja,M.iroko)
  for(const s of [-1,1]){
    paño(m,x+s*(w+.169)*.5,y+h/2,.124,.114,h,cerco,M.marble)
    m.box(x+s*(w+.173)*.5,y+h-.018,.128,.203,.214,.224,cerco,M.marble)
  }
  m.box(x,y+h+.157,.146,w+.493,.126,.31,cerco,M.marble)
}
