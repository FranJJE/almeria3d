import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const ladrillo=0xd69070,blanco=0xf5f2e9,azul=0x14355c,aluminio=0xc8cdcd
const tinta=0x182a3a,rojo=0xc3293c,cristal=0x587584,gris=0x434a4b
const zocalo=5.56,azotea=10.72,torre=16.48

// Las dos carteleras del torreón miran a la avenida y a la glorieta de
// Lentisco. El pie de cada una descansa en la albardilla de ladrillo.
function cabecera(m,w,detalle){
  const k=Math.min(w-.321,5.876)
  m.box(0,torre+1.046,0,k,2.088,.128,blanco,M.metal)
  letters(m,'La',[-k*.256,torre+1.467,.091],[1,0],k*.264,1.231,tinta)
  letters(m,'Voz',[k*.108,torre+1.467,.091],[1,0],k*.492,1.379,rojo)
  letters(m,'de Almería',[0,torre+.514,.091],[1,0],k*.961,1.054,tinta)
  m.box(0,torre-.713,.052,2.986,1.034,.107,blanco,M.metal)
  letters(m,'SER',[0,torre-.693,.123],[1,0],2.628,1.112,azul)
  if(!detalle)return
  for(const s of [-1,1]){
    const x=s*k*.433
    m.box(x,torre+1.028,-.116,.068,2.127,.075,gris,M.metal,false)
    m.tube([x,torre+1.925,-.116],[x,torre,-1.147],.041,.041,gris,M.metal,5)
  }
  for(const i of [-1,0,1]){
    m.tube([i*k*.391,torre+2.057,0],[i*k*.391,torre+2.304,.663],.027,.027,gris,M.metal,5)
    m.at(pose(i*k*.391,torre+2.278,.657,0,.532),()=>{
      m.box(0,0,0,.284,.094,.138,gris,M.metal)
      m.box(0,-.056,0,.227,.026,.13,blanco,M.lamp)
    })
  }
}

// La colgadura rojiblanca de abril de 2026 cuelga en la pared sur, entre
// las dos guías. El escudo y el balón se resuelven con paños de color.
function bandera(m,detalle){
  const alto=9.162,y=torre-1.304-alto/2
  for(let i=0;i<5;i++)paño(m,(i-2)*.832,y,.054,.834,alto,i%2?blanco:rojo,M.cloth)
  for(const s of [-1,1])m.box(0,y+s*alto/2,.055,4.35,.052,.065,aluminio,M.metal)
  const oro=0xf4c143
  for(const [w,z,color] of [[1.275,.076,oro],[1.144,.083,blanco]]){
    m.tri([-w,y+.705,z],[0,y-1.688*w,z],[w,y+.705,z],color,M.plain)
    paño(m,0,y+.758,z,2*w,.943,color)
  }
  paño(m,0,y+.166,.123,2.624,.656,azul,M.metal)
  letters(m,'ALMERÍA',[0,y+.17,.134],[1,0],2.425,.512,blanco)
  if(!detalle)return
  for(const s of [-1,1]){
    letters(m,s===1?'D':'U',[s*.725,y+.836,.121],[1,0],.57,.745,rojo)
    m.tri([s*.721,y-.193,.091],[s*.318,y-.193,.091],[0,y-1.734,.091],rojo,M.plain)
  }
  m.tube([0,y+1.287,.081],[0,y+1.287,.133],.461,.461,oro,M.plain,16)
  m.tube([0,y+1.287,.135],[0,y+1.287,.142],.366,.366,blanco,M.plain,16)
  m.tube([-.263,y+1.268,.181],[.264,y+1.268,.181],.038,.038,rojo,M.plain,5)
  m.tube([0,y+.997,.181],[0,y+1.562,.181],.038,.038,rojo,M.plain,5)
}

function mirador(m,x,y,h,detalle){
  paño(m,x,y,.016,2.194,h+.116,0x523c30)
  paño(m,x+.114,y-.021,.031,1.845,h-.096,aluminio,M.metal)
  paño(m,x+.114,y-.021,.052,1.737,h-.196,cristal,M.window)
  if(!detalle)return
  m.box(x+.093,y-h/2,.096,2.103,.063,.238,blanco,M.marble)
  m.box(x+.079,y,.081,.069,h,.064,blanco,M.metal)
  m.box(x-.954,y,.065,.185,h+.127,.117,0xa3644b,M.buffBrick)
  if(y<12)paño(m,x+.55,y+.019,.062,.77,h-.292,y<9?0xd4cac0:0xb8c3c4,M.linen)
}

function mastil(m,x,z){
  m.post(x,azotea,z,9.24,.062,gris,M.metal,7)
  const patas=[[0,.37],[.32,-.185],[-.32,-.185]]
  for(let i=0;i<3;i++){
    const [u,v]=patas[i],[l,r]=patas[(i+1)%3]
    m.post(x+u,azotea,z+v,6.195,.044,aluminio,M.metal,5)
    m.tube([x+u,azotea+6.195,z+v],[x,azotea+7.343,z],.044,.034,aluminio,M.metal,5)
    for(let j=0;j<8;j++){
      const y=azotea+j*.771
      m.tube([x+u,y,z+v],[x+l,y+.771,z+r],.025,.025,aluminio,M.metal,4,false)
    }
  }
  for(const y of [6.8,7.63,8.48])m.box(x,azotea+y,z+.185,1.214,.051,.056,gris,M.metal)
  m.post(x,azotea+9.231,z,.17,.078,rojo,M.lamp,6)
}

// La huella escalonada tiene dos alturas catastrales. La caja de las
// escaleras sobresale del antepecho y tiene un tercer tramo de ventanas.
function cajaLaura(b,real){
  const p=contorno(b),i=real?2:3,{x,z,yaw,w}=frente(p,i)
  const ancho=real?w:5.299,fondo=real?10.98:8.245
  const punto=(u,v)=>offset([x,z],u+(ancho-w)*.5,v,yaw)
  const base=punto(0,-fondo/2)
  return {x:base[0],z:base[1],ancho,fondo,yaw}
}

// La galería de la avenida se extiende hasta el escaparate. Prolongar
// solo la planta alta dentro de la huella del zócalo. El contorno de
// origen se conserva para el mapa, el portal y el resto de la manzana.
export function prepararLaura(city,bajo,planta){
  bajo.modelo=bajosLaura
  bajo.height=city.survey?zocalo:azotea
  if(city.survey){
    const {x,z,w,yaw}=frente(contorno(bajo),4)
    const p=contorno(planta).slice()
    const a=offset([x,z],.581-w/2,-.25,yaw),b=offset([x,z],w/2-.489,-.25,yaw)
    city.solidShape([a,b,p[5],p[4]],azotea)
    p[4]=a;p[5]=b
    planta.frenteLaura=p
    planta.minHeight=zocalo
    planta.height=azotea
    planta.modelo=plantaLaura
  }
  const {x,z,ancho,fondo,yaw}=cajaLaura(planta,city.survey)
  city.solid(x,z,ancho,fondo,yaw,torre)
  // Las dos baterías de focos sobre la cabecera se registran una sola
  // vez, aunque el motor reconstruya la escalera al cambiar de detalle.
  const alto=city.land.base(...(planta.datum||[planta.cx,planta.cz]))+torre+2.23
  city.fixture(offset([x,z],0,fondo/2+.707,yaw),alto,1.52)
  city.fixture(offset([x,z],-ancho/2-.707,0,yaw),alto,1.52)
  return ancho
}

function escalera(m,b,real,y,detalle){
  const {x,z,ancho:w,fondo:d,yaw}=cajaLaura(b,real)
  const h=torre-zocalo
  m.at(pose(x,y,z,yaw),()=>{
    for(const i of [0,1,2,3]){
      const ancho=i%2?d:w
      m.at(pose(0,0,0,i*Math.PI/2),()=>{
        const v=(i%2?w:d)/2+.021
        paño(m,0,zocalo+h/2,v,ancho+.044,h,ladrillo,M.buffBrick,[0,0,ancho/3.6,h/3.6])
        m.box(0,torre-.022,v,ancho+.153,.094,.164,0xc3b3a5,M.metal,false)
        m.at(pose(0,0,v,0),()=>{
          if(i===0){
            mirador(m,-.226,7.816,1.284,detalle)
            mirador(m,-.226,11.38,1.284,detalle)
            mirador(m,-.226,14.412,.645,detalle)
            cabecera(m,ancho,detalle)
          }
          if(i===1){
            cabecera(m,ancho,detalle)
            bandera(m,detalle)
          }
        })
      })
    }
    m.floor(0,torre,0,w,d,0xc7bdb0,M.rooftop)
  })
}

function galeria(m,w,detalle,n=0){
  const h=2.323,y=8.967
  paño(m,0,y,.033,w,h+.696,blanco,M.metal)
  paño(m,0,y,.054,w-.268,h,0x7d99a8,M.window)
  if(!detalle)return
  n||=Math.round(w/.853)
  for(let j=0;j<=n;j++){
    const u=(j/n-.5)*(w-.236)
    m.box(u,y,.085,j%5?.092:.162,h+.041,.135,blanco,M.metal,false)
    if(j<n && (j%7===1 || j%7===2)){
      const alto=j%7===1?1.286:.481
      paño(m,u+w/(2*n),y+(h-alto)/2,.072,w/n-.051,alto,0xc2cbcd,M.shutter)
    }
  }
  m.box(0,y-h*.5,.087,w,.108,.216,aluminio,M.metal,false)
}

function valsan(m,w,base,detalle){
  const alto=zocalo-base
  paño(m,0,base+alto*.5,.016,w,alto+.11,0x888a89,M.plaster)
  const letrero=zocalo-.921
  paño(m,0,letrero,.084,w-.252,1.641,0x244575,M.metal)
  letters(m,'Valsan',[-w*.126,letrero,.099],[1,0],w*.45,1.422,blanco)
  for(let j=-1;j<=1;j++){
    const x=w*.322*j
    paño(m,x,base+1.864,.041,w*.29,2.556,0x40525e,M.window)
    if(!detalle)continue
    for(const s of [-1,1])m.box(x+s*w*.046,base+1.84,.092,.093,2.671,.08,aluminio,M.metal,false)
    m.box(x,base+.562,.094,w*.305,.12,.199,aluminio,M.metal,false)
  }
  if(!detalle)return
  for(const [i,t] of ['FONTANERÍA','CLIMATIZACIÓN','BAÑOS'].entries())
    letters(m,t,[w*.272,letrero+.369-i*.382,.102],[1,0],w*.35,.357,blanco)
  for(const j of [-.437,-.2,0,.2,.437]){
    m.box(j*w,zocalo+.123,.332,.066,.071,.772,gris,M.metal)
    m.box(j*w,zocalo+.064,.72,.359,.105,.196,gris,M.metal)
    m.box(j*w,zocalo-.001,.719,.281,.02,.165,blanco,M.lamp)
  }
}

function entrada(m,w,base,detalle){
  const borde=w*.456
  paño(m,0,base+1.849,.034,w-.133,4.103,gris,M.metal)
  paño(m,0,base+1.585,.047,2*borde,3.257,0x3c545d,M.window)
  for(const u of [-borde,-1.022,0,1.022,borde])m.box(u,base+1.579,.089,.092,3.32,.128,gris,M.metal)
  m.box(0,base+2.51,.091,w,.114,.146,gris,M.metal)
  m.box(0,base+3.263,.604,w+.137,.166,1.345,gris,M.metal)
  m.box(0,base+2.877,.187,3.512,.547,.077,blanco,M.metal)
  letters(m,'La Voz de Almería',[0,base+2.885,.24],[1,0],3.367,.391,rojo)
  if(!detalle)return
  for(const s of [-1,1]){
    const x=s*.127
    m.box(x,base+1.211,.219,.044,.723,.049,aluminio,M.metal)
    for(const y of [.941,1.487])m.box(s*.521,base+y,.122,.915,.067,.017,blanco,M.plain)
    m.box(s*1.153,base+3.162,.772,.855,.038,.16,0xffefcf,M.lamp)
  }
  paño(m,-w*.31,base+1.612,.096,1.247,.975,aluminio,M.metal)
  letters(m,'Laura',[-w*.31,base+1.81,.119],[1,0],1.083,.277,tinta)
  letters(m,'159',[-w*.31,base+1.395,.119],[1,0],.893,.444,tinta)
  paño(m,w*.311,base+1.716,.095,1.389,.895,blanco,M.metal)
  letters(m,'Cadena',[w*.311,base+1.931,.111],[1,0],1.058,.214,azul)
  letters(m,'SER',[w*.311,base+1.57,.111],[1,0],1.186,.541,azul)
  m.box(1.116,base+1.328,.176,.173,.317,.082,aluminio,M.metal)
  for(const h of [1.352,1.26])m.box(1.116,base+h,.227,.103,.052,.031,tinta,M.plain)
}

function lateral(m,w,detalle){
  const n=Math.floor(w/4.2),paso=w/n
  for(let j=0;j<n;j++){
    const u=(j+.5-n/2)*paso
    paño(m,u,3.55,.031,paso-.471,1.382,cristal,M.window)
    if(!detalle)continue
    m.box(u,3.55,.066,.094,1.381,.078,aluminio,M.metal,false)
    m.box(u,2.823,.082,paso-.359,.096,.193,0xbfb5ac,M.marble)
    m.box(u,4.217,.066,paso-.384,.072,.118,gris,M.metal)
    if(j%4===0){
      m.post(u-paso/2,-.182,.078,zocalo+.27,.061,0x89796a,M.metal,6)
      for(const h of [.578,2.31,4.8])m.post(u-paso/2,h,.078,.073,.079,gris,M.metal,6)
    }
  }
  if(detalle)m.box(0,.229,.031,w,.328,.085,0x866659,M.marble,false)
}

function bajosLaura(m,b,city,detalle){
  const real=city.survey
  const y=city.land.base(...(b.datum||[b.cx,b.cz]))
  volumen(m,b,city,ladrillo,({i,w,base,wall})=>{
    wall(undefined,undefined,undefined,zocalo,ladrillo,M.buffBrick)
    if(!real && i===3){
      const k=cajaLaura(b,false).ancho
      m.at(pose((k-w)*.5,0,0),()=>entrada(m,k,base,detalle))
      m.at(pose(k*.5,0,0),()=>valsan(m,w-k,base,detalle))
    }else if(real && i===2)entrada(m,w,base,detalle)
    else if(real && i===4)valsan(m,w,base,detalle)
    else if(real && i===3)paño(m,0,base+1.634,.031,w-.046,3.27,cristal,M.window)
    else if(w>12)lateral(m,w,detalle)
  },zocalo,0xaca99f)
  if(real)return true
  const {x,z,w,yaw}=frente(contorno(b),3)
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,(azotea+zocalo)/2,-5.82,w-.049,azotea-zocalo,10.531,ladrillo,M.buffBrick,false)
    m.at(pose(2.66,0,-.528),()=>galeria(m,w-5.31,detalle))
    if(detalle)mastil(m,1.7,-6.571)
  })
  escalera(m,b,false,y,detalle)
  return true
}

function plantaLaura(m,b,city,detalle){
  const y=city.land.base(...(b.datum||[b.cx,b.cz]))
  volumen(m,{...b,outer:b.frenteLaura},city,ladrillo,({i,w,wall})=>{
    wall(undefined,undefined,zocalo,azotea,ladrillo,M.buffBrick)
    if(i===4)galeria(m,w,detalle,23)
    if(i===5 || i===6 || i===9){
      const n=Math.round(w/3.77)
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*w/n
        paño(m,u,7.891,.034,2.576,1.812,blanco,M.metal)
        paño(m,u,7.894,.049,2.397,1.654,cristal,M.window)
        if(detalle)m.box(u,7.89,.083,.086,1.675,.127,blanco,M.metal,false)
      }
    }
    if(detalle && i>=4)m.box(0,azotea+.104,0,w,.263,.165,0xbfb8ab,M.marble,false)
  },azotea,0xb1a295)
  escalera(m,b,true,y,detalle)
  const {x,z,yaw}=frente(b.frenteLaura,4)
  m.at(pose(x,y,z,yaw),()=>{
    mastil(m,.593,-5.81)
    if(!detalle)return
    for(const u of [-5.68,6.62])for(const v of [-10.12,-17.155,-25.13]){
      m.box(u,azotea+.481,v,2.514,.954,1.266,aluminio,M.metal,false)
      paño(m,u,azotea+.496,v+.648,2.396,.797,gris,M.shutter)
    }
  })
  return true
}
