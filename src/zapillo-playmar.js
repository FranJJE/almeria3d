import { M } from './mesh.js'
import { pose } from './math.js'
import { letrero } from './zapillo-barrio-escaparates.js'
import { edificio } from './fincas.js'
import { paño, volumen } from './levante-arquitectura.js'
import { drawFronts } from './tiendas.js'
import { elevationUV } from './balcones.js'

const cal=0xfff5dd,gris=0xb7b8b9,metal=0xf1f0e9,hueco=0x516875

function balcon(m,x,y,w,h,d,k,detalle){
  const montante=x+w*.457
  const persiana=k%5===0
  m.box(x,y-.106,d*.5,w,.212,d,cal,M.plaster)
  if(!detalle){
    paño(m,x,y+.55,d-.024,w-.084,1.076,k%4?gris:cal,M.rail,[0,0,2,1])
    return
  }
  paño(m,x,y+1.279,.049,w-.329,2.473,hueco,M.window)
  for(const s of [-1,0,1])paño(m,x+w*.261*s,y+1.28,.074,.062,2.561,metal,M.metal)
  paño(m,x,y+h-.439,.082,w-.312,.407,cal,M.shutter)
  if(k%6===0){
    paño(m,x,y+h*.477,d-.044,w-.088,h-.228,metal,M.veranda,[0,(k%4)/4,.5,(k%4+1)/4])
  }else{
    paño(m,x,y+.538,d-.034,w-.091,1.057,persiana?gris:metal,M.rail,[0,0,w/1.49,1])
    m.box(x,y+1.055,d-.042,w,.084,.093,metal,M.metal)
    for(const s of [-1,1]){
      const u=x+s*(w*.5-.056)
      m.box(u,y+1.02,d*.5,.063,.071,d,metal,M.metal)
      m.box(u,y+.513,d-.057,.072,1.04,.074,metal,M.metal)
    }
    if(persiana)paño(m,x,y+.548,d-.062,w-.147,.896,0xa0aaa4,M.shutter)
  }
  if(k%4===0){
    const c=k%3?0x32766a:0xdfdbb2,t=y+h-.296,l=x-w*.482,r=x+w*.482
    const a=t-.797-(k%7)*.133
    m.quad([l,a,d+.131],[r,a,d+.131],[r,t,.147],[l,t,.147],c,M.cloth)
    paño(m,x,a-.085,d+.131,w*.964,.177,c,M.cloth)
  }
  if(k%11===0){
    m.box(montante-.45,y+1.978,.254,.79,.502,.394,0xd1d2c2,M.metal)
    paño(m,montante-.53,y+1.978,.459,.494,.391,0x596366,M.shutter)
  }
}

function ventanas(m,x,y,w,h,k,detalle,d=0){
  paño(m,x,y,d+.048,w,h,metal,M.metal)
  if(k%4)paño(m,x,y,d+.063,w-.133,h-.124,hueco,M.window)
  if(!detalle)return
  if(k%4===0)paño(m,x,y,d+.078,w-.067,h-.082,0xe3ded3,M.shutter)
  else paño(m,x,y,d+.077,.064,h,metal,M.metal)
  paño(m,x,y-h*.5,d+.062,w+.107,.067,cal,M.marble)
}

// Cada ala tiene dos balcones, uno más profundo que el otro. Se dibujan
// desde el quiebro del centro, incluso donde el lindero corta el último vano.
function mar(m,w,base,alto,h,i,centro,semilla,detalle){
  const eje=i===centro,ala=i<centro?-1:1,grisAzul=0x778490
  const n=Math.max(1,Math.round(w/4.253)),a=w/n
  paño(m,0,(base+alto)*.5,.018,w,alto-base,eje?cal:grisAzul)
  paño(m,0,.628,.023,w,1.766,0xc0ad94,M.ashlar,[0,0,w/2.5,.754])
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*a,k=semilla+13*j
    ventanas(m,x,base*.714,a*.733,1.535,k,detalle)
    paño(m,x,.846,.037,a*.674,.47,0x4a5154,M.rail,[0,0,a,.471])
  }
  if(w<2.74)return
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*a*ala,extremo=!eje && (j===2 || n===1)
    if(extremo){
      paño(m,x,(base+alto)*.5,.028,a,alto-base,gris,M.paving,[0,0,1.57,9.7])
      if(detalle)for(let k=-2;k<=2;k++)paño(m,x+k*a/5,(base+alto)*.5,.037,.036,alto-base,cal)
    }
    const d=j===0?1.626:.935
    for(let k=0;k<8;k++){
      const y=base+h*k,t=semilla+j*17+13*k
      if(eje || extremo)ventanas(m,x,y+h*.541,1.685,1.317,t,detalle)
      else balcon(m,x,y,a,h,d,t,detalle)
    }
    if(eje || extremo)continue
    m.box(x,alto-.102,d*.5,a,.206,d,cal,M.plaster)
    if(detalle){
      paño(m,x,alto+.438,d-.078,a,.876,metal,M.rail,[0,0,a,.81])
      m.box(x,alto+.893,d-.076,a,.086,.084,metal,M.metal)
    }
  }
}

function portal(m,t,w,h,detalle){
  const gris=0x8c8780
  paño(m,0,h*.5-.193,.031,w,h+.391,gris,M.marble)
  paño(m,0,1.959,.047,w-.215,2.788,metal,M.metal)
  paño(m,0,1.952,.064,w-.343,2.622,0x293941,M.window)
  if(detalle){
    for(let i=-1;i<=1;i++)paño(m,i*w*.219,1.946,.077,.067,2.638,metal,M.metal)
    for(const y of [1.029,2.909])paño(m,0,y,.09,w-.24,.059,metal,M.metal)
    for(const s of [-1,1])m.box(.085*s,1.736,.144,.033,.587,.097,metal,M.chrome)
    for(let j=0;j<5;j++){
      const d=.303-j*.051
      m.box(0,.044+.146*j,d*.5,w-.069,.147,d,gris,M.marble)
      paño(m,0,.088+.146*j,d+.003,w-.069,.041,cal,M.marble)
    }
  }
  paño(m,0,3.682,.047,.414,.226,0x1d3d5f,M.metal)
  letrero(m,t.number,0,3.679,.054,.368,.273)
  return true
}

function playmar(m,b,city,detalle,centro){
  const top=b.height,base=4.414,h=(top-base)/8
  const color=centro===5?0xf9dfb1:centro===6?0xf4eee1:0xe9d2b5
  volumen(m,b,city,color,({i,w,wall,low,yaw})=>{
    const costa=Math.abs(yaw-.66)<.095
    const k=17*i+centro
    wall()
    if(centro===8 && i===10){
      // Los dos trozos coplanarios de levante alojan una sola pareja.
      m.at(pose(.949,0,.021),()=>mar(m,w+1.898,base,top,h,i,centro,k,detalle))
    }else if(costa && !(centro===8 && i===11))mar(m,w,base,top,h,i,centro,k,detalle)
    else if(w>2.66){
      wall(-w*.5,w*.5,low,base,centro===6?0xa9a39c:0xeddbb8,M.marble)
      const n=Math.round(w/4.262)
      for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*w/n
        if(Math.abs(x)<2.842 && b.facades?.has(i))continue
        paño(m,x,1.023,.024,w/n*.63,.488,0x4d504a,M.rail,[0,0,1.15,.571])
        paño(m,x,3.257,.024,w/n*.693,.909,0x585852,M.rail,[0,0,1.19,.935])
      }
      paño(m,0,(base+top)*.5,.022,w,top-base,color,M.lime,elevationUV(M.lime,w,8,k))
      if(w>20){
        const x=centro===6?-1.997:0
        for(let j=0;j<8;j++){
          const y=base+h*j
          m.box(x,y+1.483,.327,3.332,h-.058,.677,color,M.plaster)
          ventanas(m,x,y+1.771,2.817,1.497,k+j,false,.677)
          paño(m,x,y+.543,.681,3.322,.982,cal,M.rejilla,[0,0,13,4])
        }
      }
    }
    m.box(0,top-.134,.046,w,.283,.137,cal,M.marble)
  },top,0xe4c6a9)
  const y=city.land.base(b.cx,b.cz)
  for(const rows of b.facades?.values()||[])drawFronts(m,rows,city,y+top,y+base,detalle)
  return true
}

export function primeraLinea(city){
  if(!city.survey)return
  for(const [ala,x,z,i] of [['Poniente',1268.35,1523.4,5],['Centro',1295.33,1543.26,6],['Levante',1322.5,1563.3,8]]){
    const b=edificio(city,{nombre:'Playmar '+ala,real:[x,z,i],portalPropio:true,dibuja:playmar})
    for(const rows of b?.facades?.values()||[])for(const t of rows)
      if(!t.modelo && t.kind==='door')t.modelo=portal
  }
}
