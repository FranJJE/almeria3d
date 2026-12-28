import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { cornisa, puertaBalcon } from './purchena-vanos.js'
import { alzado, balcon, cristalera, porteria, ventana } from './sebastian-fachadas.js'

const cal=0xfff6e2,hueso=0xefdaba,arena=0xddba8d,siena=0xe6a24d,oro=0xffcf19,teja=0xa23d2b
const hierro=0x353236,roble=0x693e2f,verde=0x14422a,botica=0x36c851,vidrio=0x485561,acero=0xd6cfc0

// La barra improvisada en la ventana y la puerta se distinguen también
// desde la otra acera, con las dos cancelas recogidas en los laterales.
function mostrador(m,x,d,alto,detalle){
  const luz=d-.254
  paño(m,x,alto/2,.055,luz,alto,hierro)
  paño(m,x,alto/2,.071,luz-.147,alto-.165,0x56372b)
  m.box(x,alto-.136,.131,luz-.26,.05,.106,0xffd692,M.lamp)
  if(x>0){
    paño(m,x,1.361,.087,luz-.302,2.573,0x413038,M.window)
    m.box(x,.096,.126,luz-.283,.176,.287,hueso,M.marble)
    m.box(x,1.373,.174,luz-.258,.061,.092,acero,M.chrome)
    m.box(x+.442,1.464,.22,.038,.512,.064,acero,M.chrome)
    return
  }
  m.box(x,1.108,.211,d-.354,.099,.441,acero,M.chrome)
  m.box(x,.512,.127,d-.31,1.023,.209,teja,M.porcelain)
  if(!detalle)return
  for(let i=0;i<2;i++){
    const y=1.469+i*.512
    m.box(x,y,.134,d-.456,.059,.145,hueso,M.marble)
    for(let j=-3;j<=3;j++){
      const u=x+j*.162,c=[teja,hueso,verde,arena][(i+j+3)%4]
      m.post(u,y+.031,.156,.223,.061,c,M.glass,7)
      m.post(u,y+.239,.156,.102,.029,hueso,M.metal,7)
    }
  }
  for(const s of [-1,1]){
    const u=x+.297*s
    m.post(u,1.162,.289,.158,.067,oro,M.glass,9)
    m.post(u,1.318,.289,.022,.069,cal,M.porcelain,9)
  }
}

function escaparate(m,x,d,alto,fondo,detalle,farmacia,puerta){
  paño(m,x,alto/2,.058,d,alto,fondo,M.metal)
  paño(m,x,alto/2,.076,d-.152,alto-.178,vidrio,M.window)
  m.box(x,alto-.415,.113,d,.076,.083,acero,M.chrome)
  if(puerta){
    m.box(x,alto/2,.127,.062,alto,.093,acero,M.chrome)
    if(detalle)for(const s of [-1,1])m.box(x+s*.124,1.21,.201,.039,.517,.084,acero,M.chrome)
  }else if(farmacia){
    m.box(x,.302,.109,d-.172,.624,.154,cal,M.porcelain)
    if(detalle)for(let i=0;i<4;i++){
      const y=.62+i*.422
      m.box(x,y,.147,d-.17,.048,.224,cal,M.porcelain)
      for(let j=-3;j<=3;j++){
        const u=x+j*d*.114,h=.143+.041*((i+j+3)%4)
        m.box(u,y+h/2+.033,.168,d*.089,h,.131,cal)
        paño(m,u,y+.087,.243,d*.089,.05,[0x7dacbd,botica,teja,oro][(i+j+3)%4])
      }
    }
  }else{
    m.box(x,.344,.108,d,.689,.143,roble,M.iroko)
    letters(m,'SEVILLA',[x,.912,.113],[1,0],d-.298,.239,cal)
  }
}

function local(m,t,w,h,detalle){
  const bar=t.title==='Café Bar Bonillo',farmacia=t.kind==='pharmacy',hotel=t.title==='Hotel Sevilla'
  const alto=h-.68
  paño(m,0,h/2-.229,.034,w,h+.458,hueso,M.marble)
  if(bar){
    const d=w/2
    for(const s of [-1,1]){
      const x=s*d/2
      mostrador(m,x,d,alto,detalle)
      for(const k of [-1,1]){
        const u=x+k*(d/2-.242)
        paño(m,u,alto/2,.154,.181,alto,0x939698,M.shutter)
        if(detalle)for(let i=0;i<8;i++){
          const a=alto*(i+.1)/8
          m.tube([u-.09,a,.171],[u+.09,a+alto/8,.171],.016,.016,hierro,M.metal,5)
          m.tube([u+.09,a,.171],[u-.09,a+alto/8,.171],.016,.016,hierro,M.metal,5)
        }
      }
    }
    m.box(0,alto+.318,.193,w+.215,.716,.392,oro,M.metal)
    letters(m,'CAFÉ BAR BONILLO',[0,alto+.423,.405],[1,0],w-.094,.366,verde)
    if(detalle)letters(m,'ESPECIALIDAD PATATAS A LA BRAVA',[0,alto+.129,.409],[1,0],w-.38,.121,hierro)
    const u=w*.51
    m.box(u,alto+.327,.875,.111,.684,1.179,oro,M.metal)
    for(const s of [-1,1])m.at(pose(u+s*.064,alto+.349,.894,-s*Math.PI/2),()=>{
      letters(m,'CAFÉ BAR',[0,.124,0],[1,0],1.049,.214,verde)
      letters(m,'BONILLO',[0,-.139,0],[1,0],1.081,.268,verde)
    })
    return true
  }
  const fondo=farmacia?verde:hotel?0x88442d:t.kind==='clinic'?0xefeadc:hierro
  const texto=farmacia?'FARMACIA':t.title
  const n=Math.max(2,Math.round(w/2.755))
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w/n
    if(farmacia||hotel)escaparate(m,x,w/n-.195,alto,fondo,detalle,farmacia,i===1)
    else{
      cristalera(m,x,.092,w/n-.282,alto-.092,detalle,fondo,M.showcase,i%4)
      if(detalle && i===1)m.box(x,1.324,.147,.081,.695,.085,oro,M.metal)
    }
  }
  m.box(0,alto+.34,.127,w,.613,.267,fondo,M.metal)
  letters(m,texto,[0,alto+.364,.276],[1,0],Math.min(w-.172,texto.length*.453),.432,
    t.kind==='clinic'?teja:farmacia?0xf9dc94:cal,null,M.backlit)
  if(farmacia){
    const x=w*.376
    m.box(x,alto+.343,.516,.133,.118,.982,hierro,M.metal)
    m.box(x,alto+.343,1.115,.186,1.013,.366,botica,M.lamp)
    m.box(x,alto+.343,1.115,.194,.366,1.016,botica,M.lamp)
  }
  if(hotel){
    const x=-w*.397
    m.box(x,alto+1.575,.722,.21,2.658,.813,cal,M.metal)
    for(const s of [-1,1]){
      m.at(pose(x+s*.115,alto+1.575,.722,-s*Math.PI/2),()=>{
        for(const [i,t] of [...'HOTEL'].entries())letters(m,t,[0,1.012-i*.496,0],[1,0],.517,.424,teja)
      })
    }
  }
  return true
}

// La acera sube hacia Cruz. Los dinteles y balcones mantienen la misma
// horizontal mientras las portadas apoyan en la rasante de cada local.
function hueco(m,x,y,w,h,detalle,reja=false){
  paño(m,x,y+h/2,.061,w+.186,h+.12,hueso,M.marble)
  paño(m,x,y+h/2,.092,w,h,roble,M.iroko)
  paño(m,x,y+h*.581,.108,w-.183,h*.781,vidrio,M.window)
  if(reja)paño(m,x,y+h*.5,.17,w,h,hierro,M.rail,[0,0,w,h*.807])
  if(!detalle)return
  m.box(x,y+h*.788,.123,w,.076,.087,roble,M.iroko)
  m.box(x,y+h*.5,.128,.071,h,.091,roble,M.iroko)
  m.box(x,y+h+.063,.135,w+.324,.128,.286,hueso,M.marble)
}

function bajos({m,w,nivel,filas,cota,detalle},nombre){
  const tramos=[],l=-w/2
  let inicio=0
  for(const t of filas||[]){
    tramos.push([inicio,t.l])
    inicio=t.r
  }
  tramos.push([inicio,w])
  for(const [a,b] of tramos){
    if(b-a<1.098)continue
    const n=Math.max(1,Math.round((b-a)/2.881)),d=(b-a)/n
    for(let i=0;i<n;i++){
      const x=l+a+d*(i+.5),base=cota(x),h=nivel-base-.479
      if(nombre==='sanchez'){
        cristalera(m,x,base+.068,d-.344,h-.236,detalle,verde,M.showcase,3)
      }else hueco(m,x,base+.034,Math.min(d-.337,1.745),h,detalle,i%2===0)
    }
  }
  if(nombre==='sanchez'){
    m.box(0,nivel-.355,.168,w-.163,.641,.363,roble,M.iroko)
    letters(m,'SÁNCHEZ CAZORLA',[0,nivel-.34,.369],[1,0],w-.966,.477,cal)
  }
}

function mirador(m,x,y,w,h,detalle){
  m.box(x,y+h/2,.34,w,h,.72,hueso,M.marble)
  for(const s of [-1,1]){
    paño(m,x+s*w*.221,y+h*.542,.72,w*.391,h*.704,vidrio,M.window)
    if(detalle)for(let i=0;i<4;i++)m.box(x+s*w*.221,y+.154+i*.052,.726,w*.329,.024,.044,roble,M.iroko)
  }
  m.box(x,y+h+.088,.39,w+.211,.166,.984,hueso,M.marble)
}

function balcones(datos){
  const {m,b,i,w,y,nivel,top,detalle}=datos
  const [nombre,n,plantas,color]=b.granada[i]
  paño(m,0,(y+top)/2,0,w,top-y,color)
  const bar=nombre==='bonillo',esquina=nombre==='triunfo'
  if(b.barraLocal){
    const servicios=[{title:'Farmacia',kind:'pharmacy',l:.341,r:w*.357},
      {kind:'door',number:'14',l:w*.394,r:w*.549},
      {title:'Café Bar Bonillo',l:w*.75-2.027,r:w*.75+2.027}]
    for(const t of servicios){
      const x=(t.l+t.r-w)/2,base=datos.cota(x)
      const mostrar=t.kind==='door'?porteria:local
      m.at(pose(x,base,0),()=>mostrar(m,t,t.r-t.l,nivel-base-.068,detalle))
    }
    bajos({...datos,filas:servicios},nombre)
  }else if(!b.minHeight)bajos(datos,nombre)
  if(!plantas)return
  const h=(top-nivel-.456)/plantas,d=w/n
  for(let j=0;j<plantas;j++){
    const z=nivel+j*h+.09,vuelo=(bar||nombre==='deco'||nombre==='nacar'||esquina)&&!j
    if(vuelo)balcon(m,0,z,w-.129,.741,detalle,hierro,hueso)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*d,luz=Math.min(1.448,d-.633)
      if(nombre==='cruz' && k!==1){
        mirador(m,x,z,d-.204,h-.388,detalle)
        continue
      }
      puertaBalcon(m,x,z,luz,h-.77,detalle,esquina?cal:roble,hueso)
      if(!vuelo)balcon(m,x,z,d-.324,esquina?.426:.529,detalle,hierro,hueso)
      if(esquina && !j && detalle){
        for(let l=-3;l<=3;l++){
          m.post(x+l*d*.123,z+.032,.683,.356,.049,cal,M.marble,7,.099)
          m.post(x+l*d*.123,z+.381,.683,.456,.097,cal,M.marble,7,.045)
        }
      }
      if(detalle && !j && !esquina && !bar){
        for(const s of [-1,1])m.box(x+s*.552,z-.327,.241,.179,.451,.475,hueso,M.marble)
      }
    }
    m.box(0,z-.171,.064,w,.174,.262,hueso,M.marble)
  }
  cornisa(m,w,top,detalle,hueso)
}

function hotel(datos){
  const {m,w,y,nivel,top,detalle}=datos
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  const h=(top-nivel)/4
  for(let j=0;j<4;j++){
    for(let k=-1;k<=1;k++){
      const x=w*k/3,z=nivel+h*j
      ventana(m,x,z+h*.24,1.535,h*.453,12+j*4+k,detalle,acero)
      if(j===0 && detalle && k!==0){
        m.box(x,z+.416,.301,.842,.588,.591,acero,M.metal)
        m.tube([x,z+.421,.584],[x,z+.421,.615],.227,.227,hierro,M.metal,12)
      }
    }
  }
  m.box(0,nivel+h,.094,w,.189,.292,roble,M.iroko)
  m.box(0,top-.099,.143,w,.2,.377,hueso,M.marble)
}

const fachadas=[
  [51.115,-264.08,[18,19],'nueve',3,2,arena],
  [67.975,-264.55,[10],'deco',3,1,cal],
  [76.94,-272.04,[11],'dentista',6,1,0xf2e5d7],
  [93.735,-279.57,[1],'nacar',3,1,0xe89a93],
  [91.385,-296.29,[22],'moda',5,1,arena],
  [106.585,-298.39,[2],'cruz',3,1,0xdbc29b],
  [109.4,-270.055,[0,1],'triunfo',5,2,0xefcf9e],
  [120.765,-274.975,[4],'sanchez',3,1,0xefd9bb],
  [125.805,-283.61,[1],'bonillo',4,2,arena],
  [131.7,-289.445,[0,5],'carmelo',3,1,siena]
]
const plano=[
  [76.939,-261.012,[3],'deco',6,1,cal],
  [79.125,-279.344,[3],'moda',6,1,arena],
  [77.063,-298.07,[3],'cruz',5,1,0xe89a93],
  [112.821,-294.756,[3],'bonillo',6,2,arena],
  [116.359,-312.963,[3],'carmelo',6,1,siena]
]
export function* casasGranada(city){
  const real=city.survey,casa=fincasCentro(city)
  let bar
  for(const [x,z,caras,nombre,n,plantas,color] of real?fachadas:plano){
    const b=casa(x,z)
    if(!b)continue
    const p=contorno(b)
    if(caras.some(i=>i>=p.length || frente(p,i).w<5.786))continue
    const fila=b.facades?.get(caras[0])
    const t=fila?.find(t=>t.title==='Café Bar Bonillo')
    if(nombre==='bonillo' && real && !t)continue
    Object.assign(b,{granada:{},height:plantas===1?8.145:11.839,levels:plantas+1,rise:0})
    for(const i of caras){
      const {w}=frente(p,i)
      b.granada[i]=[nombre,Math.min(n,Math.floor(w/2)),plantas,color]
      alzado(city,b,i,balcones,3.789)
      for(const t of b.facades?.get(i)||[])t.modelo=t.kind==='door'?porteria:local
    }
    if(nombre==='bonillo'){
      const {x,z,yaw,w}=frente(p,caras[0])
      const pared=t?.wall||offset([x,z],w*.25,0,yaw)
      if(t){
        t.nombres=['Bar Bonillo','El Bonillo','Patatas bravas del Bonillo']
        t.aliases='Calle Granada 12 especialidad patatas a la brava tapas'
      }else b.barraLocal=true
      bar={pared,yaw,t}
    }
    yield
  }
  if(real){
    const b=casa(112.645,-303.65)
    const fila=b?.facades?.get(1)
    if(fila?.some(t=>t.title==='Hotel Sevilla')){
      alzado(city,b,1,hotel,3.913)
      for(const t of fila)t.modelo=local
    }
    yield
  }
  return bar
}
