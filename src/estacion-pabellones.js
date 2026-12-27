import { masonry } from './architecture.js'
import { aro, flor, hierro, oscuro, pletina, rombo, verde } from './estacion-forja.js'
import { bay } from './estacion-vidriera.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

export const half=27,end=20.178,front=2.732,back=6.881,tower=6.924
const ladrillo=0xffc583,barro=0xc5744d,ocre=0xc48759,albero=0xe6b77f
const piedra=0xf5dfbd,caliza=0xcfad8c,sombra=0xb28c69,azulejo=0x217362,azul=0x2d4153
const cornisa=9.776

// Los huecos inferiores son de medio punto. En la planta alta el arco
// rebajado y el antepecho de cruces quedan bajo el friso cerámico.
function hueco(m,x,alto,puerta,detalle){
  const r=alto?.641:.818,arranque=alto?7.585:2.974,bajo=alto?5.348:puerta?-.141:1.524
  const p=(j,d,z)=>[x+d*Math.cos(j*Math.PI/14),arranque+d*Math.sin(j*Math.PI/14)*(alto?.556:1),z]
  // Desde el otro lado del barrio bastan el hueco, el arco y el zócalo.
  if(!detalle){
    panel(m,x,bajo,.009,r*2,arranque-bajo,alto?0x47546c:0x344342,M.window)
    if(puerta)panel(m,x,bajo,.059,r*2,1.424-bajo,hierro)
    for(let i=0;i<14;i++){
      m.tri([x,arranque,.009],p(i,r,.009),p(i+1,r,.009),0x445556,M.window)
      m.quad(p(i,r,.143),p(i,r+.252,.143),p(i+1,r+.252,.143),p(i+1,r,.143),i%2?albero:ocre,M.plaster)
    }
    return
  }
  for(let i=0;i<14;i++){
    m.quad(p(i,r,.008),p(i,r,.142),p(i+1,r,.142),p(i+1,r,.008),sombra,M.plaster)
    m.quad(p(i,r+.252,.142),p(i,r+.314,.142),p(i+1,r+.314,.142),p(i+1,r+.252,.142),azulejo,M.plaster)
  }
  for(const s of [-1,1]){
    const y=(arranque+bajo)/2
    m.box(x+s*(r+.096),y,.065,.201,arranque-bajo,.161,albero,M.plaster)
    m.box(x+s*(r+.144),arranque-.031,.133,.411,.151,.239,piedra,M.plaster)
    panel(m,x+s*(r-.04),bajo,.043,.082,arranque-bajo,hierro)
  }
  panel(m,x,bajo,.04,.091,arranque-bajo+(alto?.349:r),hierro)
  m.box(x,arranque-.131,.051,2*r,.146,.094,hierro,M.metal)
  const h=arranque+(alto?.472:1.069)
  m.quad([x-.084,h-.171,.221],[x+.084,h-.171,.221],[x+.192,h+.173,.221],[x-.192,h+.173,.221],piedra,M.plaster)
  if(alto){
    m.box(x,5.646,.061,1.399,.582,.089,oscuro,M.plaster)
    for(const s of [-1,1]){
      const u=x+s*.342
      for(const k of [-1,1])pletina(m,u-.299,5.651+k*.272,u+.299,5.651-k*.272,.167,.112,barro)
    }
    for(const y of [5.381,5.908])m.box(x,y,.111,1.469,.113,.155,barro,M.plaster)
    for(const u of [-.684,0,.684])panel(m,x+u,5.401,.169,.102,.557,barro)
  }else{
    for(const y of [1.731,2.218,2.714])panel(m,x,y,.048,2*r,.052,verde)
    for(const s of [-1,1])panel(m,x+s*.392,bajo,.049,.043,3.664-bajo,verde)
    if(puerta){
      for(const s of [-1,1]){
        panel(m,x+s*.402,.192,.076,.624,.899,verde)
        panel(m,x+s*.402,.243,.086,.525,.789,hierro)
        panel(m,x+s*.087,1.052,.085,.042,.28,0xffdb94)
      }
    }else{
      panel(m,x,.383,.033,1.662,1.119,piedra)
      m.box(x,1.462,.09,1.914,.143,.299,piedra,M.plaster)
      for(const s of [-1,1]){
        panel(m,x+s*.443,.539,.075,.723,.735,barro)
        rombo(m,x+s*.443,.915,.082,.313,0xa5573d)
        rombo(m,x+s*.443,.915,.091,.245,0xd18c60)
        flor(m,x+s*.443,.915,.099,.174,barro)
      }
    }
  }
}

function friso(m,x,w){
  const l=x-w/2,r=x+w/2
  m.quad([x-.427,7.621,.045],[x+.427,7.621,.045],[r,8.326,.045],[l,8.326,.045],azulejo,M.plaster)
  for(const s of [-1,1]){
    m.tri([x+s*.437,7.689,.058],[x+s*.435,8.284,.058],[x+s*w*.463,8.284,.058],azul,M.plaster,[0,0,1])
    for(let i=0;i<3;i++)rombo(m,x+s*(.482+i*.228),7.89+i*.127,.069,.083,0xc79950)
  }
  rombo(m,x,8.016,.057,.453,azul)
  aro(m,x,8.016,.064,.305,.039,0xcf9d54)
  letters(m,'A',[x,8.011,.075],[1,0],.37,.464,piedra)
}

// Detalles policromos del frente de la plaza en una malla de cercanía.
// El listón verde se repite a ambos lados de los montantes de ladrillo.
function cenefas(m,x,w,puerta){
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const y=.516+j*.355
      panel(m,x+s*(w/4+.463),y,.016,w/2-.918,.089,barro)
      panel(m,x+s*.927,y+.113,.157,.194,.082,azulejo)
    }
    for(let j=0;j<5;j++){
      panel(m,x+s*.747,5.716+j*.397,.153,.213,.093,azulejo)
      panel(m,x+s*.747,5.832+j*.397,.154,.213,.092,barro)
    }
    for(let j=0;j<4;j++)panel(m,x+s*.594*(j+.5)/4,5.99,.049,.016,1.38,verde)
    if(!puerta)for(let j=0;j<3;j++)
      panel(m,x+s*(.274+j*.251),1.566,.057,.029,1.202,hierro)
  }
  for(let j=-4;j<=4;j++){
    const u=x+j*w/9
    rombo(m,u,4.637,.159,.119,azul)
    rombo(m,u,4.637,.168,.055,ocre)
  }
  m.box(x,4.637,.152,.398,.399,.121,sombra,M.plaster)
  rombo(m,x,4.637,.221,.208,azulejo)
  flor(m,x,4.637,.229,.141,piedra)
  m.box(x,8.721,.157,.343,.605,.298,piedra,M.plaster)
}

function frente(m,w,n,esquina,anden,detalle){
  const paso=(w-(esquina?.831:.128))/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*paso
    const puerta=anden?i===0:esquina?i===1 || n===1:i===0 || i===n-1
    hueco(m,x,false,puerta,detalle)
    hueco(m,x,true,false,detalle)
    if(detalle){
      cenefas(m,x,paso,puerta)
      if(i && !anden)friso(m,x-paso*.5,paso)
      if(i)for(let j=0;j<3;j++){
        const u=x-paso*.5,y=6.084+j*.514
        panel(m,u,y,.051,.178,.199,0xe2a437)
        for(const s of [-1,1])panel(m,u,y+.063+s*.144,.054,.093,.074,azulejo)
      }
    }
  }
  if(detalle){
    if(esquina)for(const s of [-1,1]){
      const x=(w/2-.168)*s
      for(let j=0;j<20;j++)panel(m,x,.596+j*.426,.298,.453,.086,caliza,M.plaster)
    }
    return
  }
  panel(m,0,-.372,.005,w,.764,0xd9bf9f)
  for(const [y,h,d,c] of [[3.971,.078,.157,barro],[4.289,.174,.391,piedra],
    [4.628,.522,.209,piedra],[5.042,.193,.294,albero],[5.241,.123,.451,piedra],
    [8.46,.197,.26,piedra],[8.984,.717,.247,piedra],
    [9.283,.174,.419,caliza],[9.463,.089,.605,piedra],[9.638,.221,.718,piedra]])
    m.box(0,y,.041,w+.025,h,d,c,M.plaster)
  for(let i=0;i<2*n;i++)
    m.box((i+.5-n)*paso/2,9.101,.179,.235,.467,.334,0xe9cc9e,M.plaster)
  for(const y of [9.852,10.911])m.box(0,y,.022,w+.192,.205,.317,barro,M.plaster)
  const count=Math.ceil(w/.614)
  for(let i=0;i<count;i++){
    const x=(i+.5)*w/count-w/2
    m.box(x,10.384,.024,.191,.889,.239,barro,M.plaster)
  }
  if(!esquina)return
  for(const s of [-1,1]){
    const x=(w/2-.168)*s
    m.box(x,4.787,.111,.453,9.788,.347,piedra,M.plaster)
  }
}

// Dos pabellones extremos, cada uno con un retorno hacia la marquesina.
// La trasera del andén conserva el revoco claro de la planta superior.
export function ala(m,s,detalle){
  const w=end-bay,t=half-end,d=back+tower,x=s*(end+bay)/2,u=s*(end+half)/2
  if(!detalle){
    masonry(m,x,-.74,(back-front)/2,w,cornisa+.74,back+front,ladrillo,M.buffBrick,3.514)
    masonry(m,u,-.74,(back-tower)/2,t,cornisa+.74,d,ladrillo,M.buffBrick,3.514)
    m.floor(x,cornisa+.016,(back-front)/2,w,back+front,0xbe9470,M.tile,[0,0,4,3])
    m.floor(u,cornisa+.016,(back-tower)/2,t,d,0xbe9470,M.tile,[0,0,2,4])
    for(const i of [-1,1])for(const v of [-tower,back]){
      const l=u+i*(t/2-.173)
      m.box(l,10.432,v,.443,1.171,.437,barro,M.plaster)
      m.post(l,10.968,v,.276,.261,ocre,M.plaster,6,.136)
      m.post(l,11.241,v,.542,.193,barro,M.plaster,6,.094)
      m.ellipsoid(l,11.806,v,.147,.124,.147,ocre,M.plaster,8,4)
    }
  }
  for(const [c,f,yaw,l,n,torre] of [[x,-front,Math.PI,w,4,false],[u,-tower,Math.PI,t,2,true],
    [x,back,0,w,4,false],[u,back,0,t,2,true],[s*half,(back-tower)/2,-s*Math.PI/2,d,4,true],
    [s*end,-(front+tower)/2,s*Math.PI/2,tower-front,1,true]]){
    const anden=f===back
    m.at(pose(c,0,f,yaw),()=>{
      if(anden && !detalle)panel(m,0,5.244,.006,l,3.69,0xfff2d4,M.plaster)
      frente(m,l,n,torre,anden,detalle)
    })
  }
}
