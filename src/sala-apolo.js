import { chair } from './butacas.js'
import { letters } from './lettering.js'
import { clamp, offset, pose, TAU } from './math.js'
import { M, tint } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'
import { escenaApolo, funcionApolo } from './telon-apolo.js'

const nacar=0xffedd4,marfil=0xeddfc9,cal=0xfbf0dc,laton=0xd49548,cobre=0x875338
const oscuro=0x31201f,miel=0xc17e44,carmin=0xaa1d32,rubi=0x822334,foco=0xffdfa3
const lados=[-1,1],w=7.141,d=15.662,h=8.352
// Del antepecho del escenario a las puertas del patio hay 18,65 m.
// La caja escénica y el vestíbulo quedan fuera de ese rectángulo.
const frente=-6.903,puertas=frente+18.65,tablas=1.032
const borde=5.291,voladizo=6.911,alto=3.762,inicio=14.034,fin=8.361
const peldaños=22,huella=(inicio-fin)/peldaños,derecha=x=>x>borde
const escalera=z=>z>fin && z<inicio
const grada=z=>clamp(Math.floor((inicio-z)/huella)+1,0,peldaños)*alto/peldaños
const gradaEscena=z=>clamp(Math.floor((frente+1.878-z)/.313)+1,0,6)*tablas/6
function nivel(x,z,ultimo=0){
  if(derecha(x) && escalera(z))return grada(z)
  if(ultimo>2.65 && (z>voladizo || Math.abs(x)>borde))return alto
  if(z<frente)return tablas
  return Math.abs(x)<1.186?gradaEscena(z):0
}

function techo(x,z,y){
  if(y>2.65 || derecha(x) && escalera(z))return h
  return z>voladizo || Math.abs(x)>borde?alto-.312:h
}

function moldura(m,x,y,z,w,h,c,b=.038){
  for(const s of lados){
    m.box(x+s*w/2,y,z,b,h+b,.029,c,M.iroko)
    m.box(x,y+s*h/2,z,w,b,.029,c,M.iroko)
  }
}

function lampara(m,x,y,z){
  m.tube([x,y,z],[x,y,z+.064],.276,.276,cobre,M.metal,16)
  m.tube([x,y,z+.064],[x,y,z+.091],.241,.22,laton,M.metal,16)
  m.tube([x,y,z+.091],[x,y,z+.209],.193,.123,foco,M.light,16)
}

function asientos(m,r){
  // Dos bloques de butacas con un pasillo por el centro. El zócalo de
  // madera bordea el respaldo y la chapa va en el lado del pasillo.
  for(const y of [0,alto]){
    r.storey=y
    const n=y?3:15
    for(let i=0;i<n;i++)for(const s of lados){
      const z=y?9.152+i*1.013:-3.513+i*.925
      const color=tint(carmin,1+.083*Math.cos(1.46*i+s))
      for(let j=0;j<7;j++){
        const x=s*(1.046+j*.581)
        chair(m,x,y,z,0,color)
        m.box(x,y+.954,z+.236,.102,.049,.008,laton,M.metal)
      }
      r.block(s*2.789,z-.049,4.145,.627,1.016)
    }
  }
  r.storey=null
}

function escalones(m,r){
  const paso=w-borde,centro=borde+paso/2
  for(let i=0;i<peldaños;i++){
    const z=inicio-(i+.5)*huella,y=grada(z)
    m.box(centro,y*.5,z,paso,y,huella+.002,miel,M.iroko)
    m.box(centro,y-.031,z,paso,.064,huella+.012,rubi,M.cloth)
    m.box(centro,y-.045,z+huella*.5,paso,.034,.027,laton,M.metal)
    if(i%3===0)m.box(centro,y-.101,z+huella*.5,paso*.614,.017,.024,foco,M.light)
  }
  // Las dos plantas comparten el mismo hueco de escalera.
  m.box(borde,alto/2+.496,(inicio+fin)/2,.12,alto+1.019,inicio-fin,marfil,M.plaster)
  r.block(borde,(inicio+fin)/2,.137,inicio-fin)
  for(const x of [borde+.097,w-.123]){
    m.tube([x,.945,inicio],[x,alto+.945,fin],.043,.043,cobre,M.iroko,8)
    for(let i=0;i<=6;i++){
      const z=inicio+(fin-inicio)*i/6
      m.post(x,alto*i/6,z,.943,.014,laton,M.metal,6)
    }
  }
  m.box(centro,alto+.436,inicio,paso,.897,.116,nacar,M.plaster)
  r.storey=alto
  r.block(centro,inicio,paso,.116,1.069)
  r.storey=null
  m.box(centro,2.788,inicio-.137,paso,.412,.092,oscuro,M.plaster)
  letters(m,'ANFITEATRO',[centro,2.788,inicio-.081],[1,0],1.484,.224,nacar)
}

function balcon(m,r){
  const ancho=w-borde
  for(const s of lados){
    const x=(borde+ancho/2)*s,a=s>0?fin:d
    m.box(x,alto-.163,(a+frente)*.5,ancho,.326,a-frente,nacar,M.plaster)
    // Cortinas de los palcos laterales, columnas finas y antepecho
    // crema. Los soportes se repiten con el ritmo de los apliques.
    r.block(s*(w-.119),.042,.292,14.116)
    for(const y of [0,alto]){
      m.at(pose(s*(w-.094),y,.042,s*Math.PI/2),()=>{
        for(let i=0;i<88;i++){
          const u=(i-43.5)*.16
          m.box(u,1.672,0,.162,3.349,i%2?.334:.224,i%2?carmin:rubi,M.cloth)
        }
        m.box(0,3.271,.244,13.916,.061,.092,foco,M.light)
      })
    }
    for(let k=0;k<6;k++){
      const z=frente+(voladizo-frente)*k/5
      m.post(s*borde,0,z,h-.36,.082,miel,M.iroko,10)
      for(const y of [.034,3.198,4.891,7.823]){
        m.post(s*borde,y,z,.188,.132,laton,M.metal,10)
        m.post(s*borde,y+.17,z,.058,.164,cobre,M.metal,10)
      }
      r.block(s*borde,z,.254,.254)
    }
    for(const y of [0,alto]){
      const elevado=y>0
      r.storey=y
      const t=elevado?1.006:.613
      m.box(s*borde,y+t/2,.006,.12,t,voladizo-frente,marfil,M.plaster)
      r.block(s*borde,.006,.129,voladizo-frente,t)
      m.box(s*borde,y+t,.006,.176,.064,voladizo-frente,laton,M.metal)
      if(!elevado){
        m.box(s*borde,.824,.006,.042,.049,voladizo-frente,laton,M.metal)
        for(let i=-6;i<=6;i++)m.post(s*borde,.597,i,.22,.022,laton,M.metal,6)
      }
    }
    r.storey=null
    m.at(pose(s*(borde-.091),alto,0,s*Math.PI/2),()=>{
      for(let k=-2;k<=2;k++){
        if(k%2===0)lampara(m,k*2.746,.427,.021)
        else moldura(m,k*2.746,.411,.013,1.966,.613,cobre)
      }
    })
  }
  m.box(0,alto-.163,(d+voladizo)/2,borde*2,.326,d-voladizo,nacar,M.plaster)
  m.box(w-ancho/2,alto-.163,(inicio+d)/2,ancho,.326,d-inicio,nacar,M.plaster)
  m.box(0,alto+.361,voladizo,borde*2,1.281,.135,marfil,M.plaster)
  m.box(0,alto+1.025,voladizo,borde*2,.082,.186,laton,M.metal)
  r.storey=alto
  r.block(0,voladizo,borde*2,.14,1.063)
  r.storey=null
  m.at(pose(0,alto,voladizo-.098,Math.PI),()=>{
    for(let i=-3;i<=3;i++)
      if(i%2===0)moldura(m,1.444*i,.391,0,1.161,.636,cobre)
      else lampara(m,1.444*i,.391,.025)
  })
}

function escenario(m,r){
  m.box(0,tablas/2,(frente-d)/2,2*w,tablas,d+frente,miel,M.iroko)
  m.box(0,tablas-.076,frente,2*w,.146,.094,cobre,M.iroko)
  for(let i=0;i<6;i++){
    const z=frente+1.878-(i+.5)*.313,y=gradaEscena(z)
    m.box(0,y/2,z,2.372,y,.314,oscuro,M.iroko)
    m.box(0,y-.025,z,2.363,.048,.329,miel,M.iroko)
    m.box(0,y-.046,z+.164,2.375,.034,.02,laton,M.metal)
  }
  for(const s of lados){
    // El borde de las tablas y los laterales del tramo de madera
    // sólo dejan acceso por el frente de la escalera.
    r.block(s*(w+1.186)/2,frente,w-1.186,.097,tablas)
    r.block(s*1.186,frente+.939,.056,1.878,tablas)
    m.box(s*5.734,4.382,frente-.362,2.978,6.706,.338,marfil,M.plaster)
    r.block(s*5.734,frente-.362,3,.342)
    m.box(s*4.273,3.459,frente-.239,.273,5.024,.259,cobre,M.iroko)
    m.box(s*4.294,3.459,frente-.091,.117,5.024,.052,laton,M.metal)
    for(const y of [1.124,5.684])m.box(s*4.295,y,frente-.221,.416,.246,.498,nacar,M.plaster)
    moldura(m,s*5.654,3.537,frente-.144,1.619,3.836,miel,.059)
    lampara(m,s*5.654,3.635,frente-.133)
  }
  m.box(0,6.952,frente-.414,8.721,1.615,.434,marfil,M.plaster)
  for(const y of [6.232,7.672])m.box(0,y,frente-.21,9.027,.127,.259,miel,M.iroko)
  escenaApolo(m,r)
}

function cubierta(m,roof){
  for(const s of lados){
    roof.box(s*(w+.109),h/2,0,.218,h,2*d,marfil,M.plaster)
    roof.box(0,h/2,s*(d+.109),2*w+.419,h,.218,s<0?oscuro:marfil,M.plaster)
  }
  roof.box(0,h+.087,0,w*2,.174,2*d,nacar,M.plaster)
  for(const y of [7.811,8.079]){
    for(const s of lados)m.box(s*4.709,y,0,.19,.172,14.416,y<8?miel:foco,y<8?M.iroko:M.light)
  }
  for(let i=0;i<64;i++){
    const p=(j,a,b)=>[a*Math.cos(TAU*j/64),8.248,b*Math.sin(TAU*j/64)]
    for(const [a,b,color,mat] of [[3.189,5.056,cobre,M.iroko],[2.744,4.484,foco,M.light],[2.466,4.134,miel,M.iroko]])
      m.quad(p(i,a,b),p(i+1,a,b),p(i+1,a-.159,b-.187),p(i,a-.159,b-.187),color,mat)
  }
  m.post(0,8.213,0,.101,.733,miel,M.iroko,36)
  m.post(0,8.163,0,.061,.574,nacar,M.marble,32)
  for(let i=-2;i<=2;i++)for(const x of [-3.6,3.6])
    m.post(x,8.217,i*2.614,.114,.137,foco,M.light,14)
}

function entrada(m,r){
  for(const y of [0,alto]){
    r.storey=y
    for(const s of lados){
      const x=s*2.984
      m.box(x,y+1.587,puertas,4.158,3.174,.146,nacar,M.plaster)
      r.block(x,puertas,4.169,.151,3.17)
      m.at(pose(x,y,puertas-.107,Math.PI),()=>{
        for(const t of lados){
          moldura(m,t*1.41,1.584,0,1,1.932,cobre)
          lampara(m,t*1.41,1.744,.022)
        }
        m.box(0,1.567,0,1.134,3.121,.153,cobre,M.iroko)
        m.box(0,1.757,.076,.746,1.185,.044,0x263942,M.glass)
      })
    }
    m.box(0,y+3.173,puertas,10.56,.536,.242,nacar,M.plaster)
    m.at(pose(0,y+2.691,puertas-.158,Math.PI),()=>{
      m.box(0,0,0,1.25,.281,.07,0x235548,M.paint)
      letters(m,y?'VESTÍBULO':'SALIDA',[0,0,.039],[1,0],1.05,.159,nacar)
    })
    for(const x of [-3.211,-1.641,0,1.641,3.211]){
      m.box(x,y+1.482,d-.052,1.397,2.912,.098,0x58312d,M.iroko)
      m.box(x,y+1.697,d-.115,1.216,1.988,.058,0x243543,M.window)
      for(const z of [-1,0,1])m.box(x+z*.631,y+1.44,d-.133,.053,2.829,.054,laton,M.metal)
    }
    r.block(0,d-.086,8.142,.19,2.975)
  }
  r.storey=null
}

function dibujar(m,r,roof){
  m.floor(0,0,0,w*2,d*2,0xb87948,M.iroko,[0,0,12,24])
  m.floor(0,.009,3.339,1.528,16.688,0xb47c55,M.iroko)
  for(const s of lados)m.floor(s*.771,.011,3.339,.042,16.682,cobre,M.iroko)
  cubierta(m,roof)
  balcon(m,r)
  escalones(m,r)
  asientos(m,r)
  entrada(m,r)
  escenario(m,r)
}

export function salaApolo(city,puerta,yaw){
  const centro=offset(puerta,0,-d-1.661,yaw)
  registerRoom(city,districtRooms.apolo,[...centro,1,yaw],city.land.base(...puerta)+.143,{
    name:'Teatro Apolo',label:'Teatro Apolo',title:'Patio de butacas del Apolo',w,d,h,stacked:true,
    aliases:'Obispo Orberá butacas telón escenario La Chanca',
    hint:'En el pasillo central puedes abrir el telón. Sube al escenario por los peldaños de madera.',
    doors:[[0,d+1.661,2.672]],entry:[0,5.963,0,-.094],exit:[0,d-.257],exitDistance:1.161,
    arrivals:{TelonApolo:[0,1.981,0,-.199],EscenarioApolo:[.092,-9.725,Math.PI,-.088,tablas],
      AnfiteatroApolo:[0,7.584,0,.165,alto]},
    exitAt:(x,z,y)=>y<.08 && z>13.381 && Math.abs(x)<3.172?0:null,
    exitLabels:['Salir a Obispo Orberá'],level:nivel,ceiling:techo,draw:dibujar,
    startAt:'TelonApolo',...funcionApolo
  })
  return city.rooms.get(districtRooms.apolo)
}
