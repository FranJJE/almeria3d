import { M } from './mesh.js'
import { letters } from './lettering.js'
import { panel, windowFrame } from './viviendas.js'
import { contorno, volumen } from './levante-arquitectura.js'
import { paredesPaso, tramosCerrados } from './pasajes.js'
import { alta, colocar } from './locales-centro.js'

const cal=0xfff0d7,arena=0xefd6b5,marmol=0xd7b59d,granito=0xbe9a86,teja=0xad644e
const vidrio=0x536673,negro=0x373b41,azul=0x174d96,blanco=0xf5f2e7

// Los bajos comparten el dintel pero no la rasante. El vidrio, el tirador
// y el umbral se colocan a la cota del portal, incluso en la calle lateral.
function tienda(m,u,y,w,alto,texto,color,letra,detalle){
  const n=Math.max(2,Math.round(w/1.316))
  panel(m,u,y-.173,.048,w,alto+.182,color,M.marble)
  panel(m,u,y+.152,.062,w-.326,alto-.812,vidrio,M.window)
  for(let j=0;j<=n;j++)panel(m,u+(w-.324)*(j/n-.5),y+.115,.087,.062,alto-.713,letra,M.metal)
  panel(m,u,y+alto-.681,.095,w,.661,color,M.metal)
  if(!detalle)return
  if(texto)letters(m,texto,[u,y+alto-.351,.135],[1,0],w-.192,Math.min(.46,w/Math.max(3,texto.length)*1.346),letra)
  if(!texto && w>3){
    panel(m,u,y+.213,.098,w-.251,alto-.923,0x9e9a94,M.shutter,[0,0,w/2.6,.89])
    m.box(u,y+.257,.115,w-.219,.041,.045,negro)
  }else{
    for(const k of [-1,1])m.box(u+.096*k,y+1.215,.137,.039,.452,.053,letra,M.metal)
    for(const h of [.172,1.129,alto-.727])panel(m,u,y+h,.101,w-.306,.053,letra,M.metal)
  }
}

function acristalado(m,w,i,y,k,este,detalle){
  const retranqueado=!este && ((k===2 && i===2) || k===4 || k===5 || k===1 && i===1)
  const an=w+.216,z=retranqueado?.253:.699
  const persiana=!retranqueado && (k+i*7)%4===2
  const color=este?0xebe0cb:arena
  m.box(0,y+.061,.427,an,.221,.873,color,M.marble)
  m.box(0,y+.532,.784,an,.749,.16,color,M.marble)
  panel(m,0,y+.897,z,w+.133,1.969,retranqueado?0x483e3b:vidrio,M.window)
  panel(m,0,y+2.812,.822,an,.155,color)
  const n=Math.max(4,Math.round(w/.551))
  if(persiana)panel(m,0,y+1.173,z+.022,w+.041,1.659,0xd7cbb4,M.shutter,[0,0,w/.956,1])
  if(!detalle){
    if(!retranqueado){
      for(let j=0;j<n;j+=2)panel(m,w*(j/n-.5),y+.927,z+.039,.082,1.922,blanco,M.metal)
      panel(m,0,y+2.274,z+.054,an,.058,blanco,M.metal)
    }
    return
  }
  if(!retranqueado){
    for(let j=0;j<n;j++){
      const u=w*(j/n-.5)
      panel(m,u,y+.927,z+.039,j%3===0?.077:.039,1.922,blanco,M.metal)
    }
    for(const d of [1.046,2.273,2.714])panel(m,0,y+d,z+.054,an,.053,blanco,M.metal)
    m.box(0,y+2.772,.751,an,.115,.214,cal,M.metal)
  }
  for(const d of [.216,.887,1.176])m.box(0,y+d,.912,an,.038,.049,0x756859,M.metal)
  for(let j=0;j<4;j++)panel(m,w*(j/4-.5),y+.88,.911,.037,.302,0x706860,M.metal)
  if(retranqueado){
    m.box(0,y+2.939,.465,an,.115,.965,0xa6896a,M.marble)
    for(let j=-1;j<2;j++)panel(m,j*w/3,y+.869,.319,.087,1.951,cal)
  }
}

function pergola(m,w,i,detalle){
  const y=22.311
  m.box(0,y,.307,w+.234,.174,1.171,cal,M.marble)
  m.box(0,y+.423,.774,w+.16,.861,.164,arena,M.marble)
  m.box(0,y+2.598,.741,w+.159,.317,.348,cal)
  m.box(-w/2,y+1.605,.706,.23,1.953,.263,cal)
  if(detalle){
    m.box(-w/2,y+2.491,-.057,.162,.291,1.851,cal)
    m.box(0,y+1.099,.761,w+.18,.042,.058,negro,M.metal)
    for(let j=0;j<4;j++)m.box(w*(j/4-.5),y+.969,.771,.044,.251,.049,negro,M.metal)
    if(i%2===0)m.box(0,y+1.494,.084,1.689,1.811,.326,vidrio,M.window)
  }
}

function ladrillo(m,w,h,detalle,centro=0,an=w){
  panel(m,centro,3.911,.066,an,h-3.928,teja,M.buffBrick,[0,0,an/3.496,(h-3.928)/3.261])
  for(let k=0;k<6;k++){
    const y=4.635+3.038*k
    if(detalle)windowFrame(m,centro,y,.109,1.472,1.434,76+k*51,true,blanco)
    else panel(m,centro,y,.081,1.45,1.399,vidrio,M.window)
  }
}

function galeria(m,lado,este,detalle){
  const {i,w}=lado
  if(este && (i===3 || i===9)){
    ladrillo(m,w,22.214,detalle)
    panel(m,0,20.884,.123,w,1.436,arena)
  }else{
    for(let k=0;k<6;k++)acristalado(m,w,i,4.089+3.038*k,k,este,detalle)
    pergola(m,w,i,detalle)
  }
  m.box(0,3.999,.286,w+.114,.172,.698,marmol,M.marble)
  m.box(0,3.827,.114,w+.038,.068,.313,cal,M.marble)
}

function bajos(m,lado,este,detalle){
  const {i,w,low,base}=lado
  panel(m,0,low,.022,w,3.964-low,este?marmol:granito,M.marble)
  const h=3.383-base
  if(este){
    if(i===3)tienda(m,0,base,w-.12,h,'VIAJES',negro,blanco,detalle)
    if(i===4)tienda(m,0,base,w-.078,h,'ORENES',0x222522,0x9ddb72,detalle)
    if(i===5 || i===6){
      panel(m,0,base-.162,.059,w-.025,3.519-base,0xedb52e,M.metal)
      panel(m,0,base+.102,.078,w-.804,2.112-base,vidrio,M.window)
      for(const s of [-1,1])panel(m,s*(w/2-.421),base+.104,.102,.069,2.09-base,negro)
      if(detalle && i===5){
        panel(m,0,base+.123,.129,.072,2.095-base,negro)
        for(const s of [-1,1])panel(m,s*.828,1.311,.123,.861,.604,blanco)
      }
      panel(m,0,2.667,.116,w+.01,.702,negro)
      if(detalle)letters(m,i===5?'MERIDIANO':'SEGUROS',[0,3.021,.151],[1,0],w-.343,.486,blanco)
      if(i===6){
        panel(m,0,.225,.101,1.642,2.381,blanco)
        panel(m,0,.273,.115,1.494,2.276,vidrio,M.window)
        panel(m,0,1.247,.137,1.49,.045,blanco)
      }
    }
    if(i>=7)tienda(m,0,base,w-.127,h,null,0x2a5590,blanco,detalle)
  }else{
    if(i<2){
      tienda(m,0,base,w-.034,h,'ASISA DENTAL',blanco,0x21535c,detalle)
      const u=i?.689:-.667
      panel(m,u,.258,.108,2.285,2.213,0xf2e5d8)
      panel(m,u,.286,.121,2.151,.422,0xc6433c)
      panel(m,u,2.036,.123,2.151,.34,0x306563)
      if(detalle)letters(m,'ASISA DENTAL',[u,2.202,.136],[1,0],1.911,.213,blanco)
    }else tienda(m,0,base,w-.09,h,i===3?'MODAS ILUSIÓN':null,azul,blanco,detalle)
  }
}

// En Montserrat hay un paso público de dos bocas que atraviesa la planta
// baja hacia la plaza de Carlos Cano. Se recorta el mismo hueco que al andar.
function bloque(m,b,city,detalle,este){
  const p=contorno(b),y=city.land.base(b.cx,b.cz),h=22.299
  if(b.passages){
    paredesPaso(m,b,city,y+b.clearance,marmol,detalle)
    m.polygon(p,y+b.clearance,0x93806f,M.plaster)
  }
  return volumen(m,b,city,arena,lado=>{
    const {w,i,low,base,wall}=lado
    const l=-w/2,r=w/2
    const paso=este && (i===2 || i===18)
    if(paso){
      wall(l,r,b.clearance)
      for(const [a,d] of tramosCerrados(b,p[i],p[(i+1)%p.length])){
        wall(a+l,d+l,low,b.clearance,marmol,M.marble)
        for(const x of [a+l+.107,d+l-.107])m.box(x,(b.clearance+low)/2,.039,.191,b.clearance-low,.135,cal)
      }
    }else wall()
    if(este?i>=3 && i<=9:i<=3){
      galeria(m,lado,este,detalle)
      bajos(m,lado,este,detalle)
      return
    }
    const calle=este?[2,10,16].includes(i):[4,12].includes(i)
    if(!calle){
      if(w>3.64)for(let k=0;k<6;k++){
        const n=Math.floor(w/3.032)
        for(let j=0;j<n;j++)panel(m,w*((j+.5)/n-.5),4.742+k*3.038,.052,1.319,1.503,vidrio,M.window)
      }
      return
    }
    const n=Math.ceil(w/3.63)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if((j+2*i)%6===1)ladrillo(m,w,h,detalle,x,w/n)
      else{
        const balcon=(j+i)%4===1 && w/n>2.91
        for(let k=0;k<6;k++){
          const y=4.185+3.038*k
          const an=balcon?1.905:1.55
          if(detalle)windowFrame(m,x,y+(balcon?.115:.721),.061,an,balcon?2.206:1.482,42*j+k*11,true,blanco)
          else panel(m,x,y+.743,.061,an,1.482,vidrio,M.window)
          if(balcon){
            m.box(x,y,.397,2.97,.146,.915,cal)
            panel(m,x,y,.833,2.957,.864,teja,M.buffBrick)
            m.box(x,y+.934,.818,2.989,.043,.082,cal)
          }
        }
      }
      if(!paso && !b.facades?.has(i))tienda(m,x,base,w/n-.25,3.176-base,null,marmol,negro,detalle)
    }
    if(este && i===2){
      // La agencia ocupa también el retorno del chaflán sobre la plaza.
      tienda(m,13.114,base,11.944,3.243,'VIAJES EL CORTE INGLÉS',negro,blanco,detalle)
      tienda(m,-6.111,base,6.627,3.263,null,arena,negro,detalle)
      if(detalle)for(let j=0;j<9;j++){
        const u=8.714+j*1.043
        panel(m,u,.598,.148,.821,1.343,blanco)
        panel(m,u,.943,.161,.723,.899,0x5ca7b4,M.window)
      }
    }
    if(este && i===10)for(const u of [-4.33,4.027])tienda(m,u,base,5.302,3.216,null,arena,negro,detalle)
    for(const t of b.facades?.get(i)||[]){
      if(t.kind!=='door')continue
      const u=t.u-w/2
      tienda(m,u,base,Math.max(1.727,t.r-t.l),3.124,t.number,marmol,negro,detalle)
    }
    m.box(0,3.969,.066,w,.174,.198,cal)
    m.box(0,22.279,.066,w,.143,.224,cal)
  },h,0xd2c1a8)
}

export function galeriasBarcelona(city,finca){
  const este=city.blocks.cell(723.52,404.84).find(b=>!b.modelo && !b.modelled && Math.hypot(b.cx-723.52,b.cz-404.84)<.1)
  const oeste=finca(649.23,412.18)
  if(este){
    este.height=22.299
    este.modelo=(m,b,city,detalle)=>bloque(m,b,city,detalle,true)
    const agencia=este.facades?.get(2)?.find(t=>t.title==='Viajes El Corte Inglés')
    if(agencia)colocar(agencia,este,2,26.399,38.2)
    const meridiano=alta(city,este,5,.251,3.712,'office','Seguros Meridiano','',null,'Plaza Juan del Águila Molina')
    if(meridiano)meridiano.aliases='Plaza de Barcelona'
    const orenes=alta(city,este,4,.187,3.406,'pub','Orenes','',null,'Plaza Juan del Águila Molina')
    if(orenes)orenes.aliases='Plaza de Barcelona'
    const portal=alta(city,este,10,6.539,8.666,'door','','48',null,'Carretera de Ronda')
    if(portal)portal.aliases='Plaza de Barcelona'
  }
  if(oeste){
    oeste.height=22.299
    oeste.modelo=(m,b,city,detalle)=>bloque(m,b,city,detalle,false)
    const asisa=oeste.facades?.get(0)?.find(t=>t.kind==='clinic')
    if(asisa)asisa.aliases='ASISA Dental Plaza Barcelona Guitarrista Julián Arcas 1'
    const moda=oeste.facades?.get(3)?.find(t=>t.title==="Modas Ilusi'on")
    if(moda)moda.title='Modas Ilusión'
  }
}
