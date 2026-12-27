import { M } from './mesh.js'
import { letters } from './lettering.js'
import { aEscala, edificio } from './fincas.js'
import { cuarterones, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { puertaAlmeria, visitaPuerta } from './puerta-almeria.js'

const enlucido=0xffeed3,marfil=0xfff8e9,sillar=0xefd7bc,almendra=0xd6b896,metal=0x403531
const madera=0x72442c,cristal=0x29414a

// Balconada de cerrajería con montantes dobles y pequeños rombos.
function balcon(m,x,y,w,d,detalle){
  m.box(x,y-.131,d/2,w,.222,d,marfil,M.marble)
  m.box(x,y-.263,d*.427,w-.053,.099,d*.832,sillar,M.plaster)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.078)
    m.box(u,y+.453,d/2,.045,.953,.044,metal,M.metal)
    for(const dy of [.129,.911])m.box(u,y+dy,d/2,.048,.045,d-.051,metal,M.metal)
    if(detalle)m.box(x+s*w*.351,y-.389,d*.29,.194,.36,d*.546,almendra,M.ashlar)
  }
  const n=Math.max(2,Math.round(w/.65)),paso=(w-.137)/n
  for(const alto of [.146,.493,.885])m.box(x,y+alto,d-.052,w-.105,.044,.055,metal,M.metal)
  for(let i=0;i<=n;i++){
    const u=x+(i-n/2)*paso
    m.box(u,y+.451,d-.05,.037,.937,.041,metal,M.metal)
    if(!detalle || i===n)continue
    for(const k of [-1,1]){
      const v=d-.032,b=u+paso*.5
      m.tube([u,y+.499,v],[b,y+.506+k*.314,v],.019,.018,metal,M.metal,4,false)
      m.tube([u+paso,y+.499,v],[b,y+.506+k*.314,v],.019,.018,metal,M.metal,4,false)
    }
    m.ellipsoid(u+paso*.5,y+.506,d,.044,.069,.037,almendra,M.metal,6,3)
  }
}

function penacho(m,x,y){
  for(const k of [-1,1]){
    m.box(x+k*.5,y+.083,.167,1.121,.089,.222,sillar,M.ashlar)
    const p=t=>[x+k*(.167+.504*t),y+.096+.134*Math.sin(Math.PI*t),.243]
    for(let i=0;i<5;i++)m.tube(p(i/5),p((i+1)/5),.041,.039,sillar,M.marble,6)
    m.ellipsoid(x+k*.133,y+.307,.196,.134,.116,.093,sillar,M.marble,6,3)
  }
  m.ellipsoid(x,y+.246,.18,.144,.226,.139,marfil,M.marble,8,4)
  m.post(x,y+.414,.182,.199,.124,sillar,M.marble,7,.011)
}

function hueco(m,x,y,w,h,detalle,puerta=false,abierto=false){
  const j=.136
  m.box(x,y+h/2,.048,w+.243,h+.261,.148,sillar,M.ashlar)
  if(puerta)cuarterones(m,x,y,.148,w,h,madera,detalle)
  else{
    m.box(x,y+h/2,.109,w,h,.091,cristal,M.window)
    m.box(x,y+h/2,.168,.061,h,.063,marfil,M.plaster)
    m.box(x,y+h*.68,.161,w,.061,.055,marfil,M.plaster)
  }
  m.box(x,y+h+.129,.137,w+.469,.111,.227,marfil,M.marble)
  m.box(x,y-.033,.139,w+.328,.133,.244,marfil,M.marble)
  for(const sign of [-1,1]){
    m.box(x+sign*(w+j)*.5,y+h/2,.136,j,h+.03,.149,marfil,M.ashlar)
    if(puerta || !detalle)continue
    const ancho=abierto?w*.248:w*.384,u=x+sign*(w-ancho)*.498
    m.box(u,y+h/2,.196,ancho,h,.082,0xd1d2c0,M.plaster)
    for(let i=0;i<11;i++)m.box(u,y+(i+.72)*h/11.38,.238,ancho-.049,.052,.041,marfil,M.plaster)
  }
}

function cruz(m,b,city,detalle,frente,s){
  const alto=b.height,entablamento=4.429,azotea=8.71
  return volumen(m,b,city,enlucido,({w,i,base,wall})=>{
    wall()
    m.box(0,azotea*s-.069,.085,w+.111,.208,.214,marfil,M.marble)
    m.box(0,entablamento*s-.129,.067,w,.274,.192,sillar,M.ashlar)
    m.box(0,base+.176,.049,w,.476,.16,almendra,M.ashlar)
    if(i===frente){
      aEscala(m,0,0,0,s,()=>{
        const ancho=16.253
        // El ático se eleva sólo en la crujía del parque. El patio y
        // las habitaciones laterales conservan el perfil de dos plantas.
        m.box(0,(azotea+alto/s)*.5,-2.628,ancho-.074,alto/s-azotea,5.263,enlucido,M.plaster)
        m.box(0,alto/s,-2.629,ancho+.169,.199,5.637,marfil,M.marble)
        for(const y of [azotea-.396,alto/s-.267,alto/s-.14])
          m.box(0,y,.144,ancho+.104,.126,.301,sillar,M.ashlar)
        for(const sign of [-1,1]){
          const x=sign*(ancho/2-.316)
          m.box(x,alto/s*.5,.135,.441,alto/s-.374,.286,marfil,M.ashlar)
          for(let j=0;j<8;j++)m.box(x,.512+j*.469,.155,.517,.433,.376,sillar,M.ashlar)
        }
        for(let i=-2;i<=2;i++){
          const x=i*3.018,puerta=i%2===0
          const y=puerta?base/s+.017:1.101
          hueco(m,x,y,i===0?2.104:1.575,3.664-y,detalle,puerta)
          if(!puerta && detalle)reja(m,x,y+1.238,.326,1.583,2.483)
          hueco(m,x,entablamento+.061,1.57,2.911,detalle,false,i===1 || i===-2)
          if(Math.abs(i)<2){
            hueco(m,x,azotea+.367,1.544,2.161,detalle,false,!!i)
            if(detalle)penacho(m,x,azotea+2.688)
          }
        }
        balcon(m,0,entablamento,8.336,.859,detalle)
        for(const sign of [-1,1]){
          balcon(m,sign*6.034,entablamento,2.275,.682,detalle)
          if(detalle)maceta(m,sign*6.296,entablamento-.006,.409,.143,0xdd4e4e)
        }
        m.box(0,3.671,.357,2.438,.409,.16,marfil,M.marble)
        letters(m,'CRUZ ROJA',[0,3.663,.45],[1,0],2.152,.26,0x842f2c)
      })
    }else if(w>7){
      const n=city.survey && w>20?6:Math.max(1,Math.floor(w/(3.607*s)))
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        aEscala(m,x,0,0,s,()=>{
          hueco(m,0,5.147,1.522,2.389,detalle,false,j%3===0)
          if(detalle && j===1){
            hueco(m,0,1.406,1.377,1.819,false)
            reja(m,0,2.312,.219,1.393,1.833,metal)
          }
        })
      }
    }
  },azotea*s,0xcc9e81)
}

export function parqueSalmeron(world){
  const {city}=world
  edificio(city,{barrio:'Casco histórico',key:'CruzRoja',nombre:'Sede de la Cruz Roja',
    descripcion:'Cruz Roja · fachada del Parque',dibuja:cruz,ancho:16.253,alto:12.388,hora:15.318,
    real:[-540.69,323.44,0,[-7.093,18.465,-.215]],local:[-532.86,308.57,3,[-4.62,12.3,-.137]]})
  const b=edificio(city,{barrio:'Casco histórico',key:'PuertaAlmeria',nombre:'Enclave Arqueológico Puerta de Almería',
    descripcion:'Puerta de Almería · enclave arqueológico',dibuja:puertaAlmeria,ancho:11.097,hora:15.346,portalPropio:true,
    aliases:['Enclave Arqueológico Puerta de Almería','Factoría de salazones','Muralla del mar','Parque Nicolás Salmerón 27'],
    real:[-523.39,324.77,4,[4.352,20.412,-.232,-.713]],local:[-523.34,313.85,3,[4.76,18.03,-.122,-1.436]]})
  if(b)visitaPuerta(world,b)
}
