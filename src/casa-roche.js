import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { M } from './mesh.js'
import { farolDePared, oculo } from './portadas.js'
import { ventana } from './ventanas.js'

const cal=0xfffaeb,crema=0xefe1cd,piedra=0xdbc7af,castaño=0x53392f,acero=0x383435,vidrio=0x554b49

function portal(m,t,w,h,detalle){
  paño(m,0,h*.5,.024,w,h,piedra,M.ashlar)
  paño(m,0,h*.486,.064,2.573,h*.979,0x231e21,M.iroko)
  for(const s of [-1,1]){
    m.box(s*.637,1.721,.088,1.219,3.407,.139,acero,M.iroko)
    if(detalle){
      for(let j=0;j<4;j++)paño(m,s*.637,.574+j*.789,.161,1.017,.676,j<1?castaño:0x292a30,M.window)
      m.box(s*.096,1.373,.174,.064,.827,.095,0xcaa776,M.metal)
    }
  }
  if(detalle)letters(m,'1',[0,h-.413,.122],[1,0],.269,.283,cal)
  return true
}

function restaurante(m,t,w,h,detalle){
  const d=w/3,negro=0x261d1e
  for(let i=0;i<3;i++){
    const x=(i-1)*d
    paño(m,x,h*.49,.04,d-.322,h*.984,negro,M.iroko)
    paño(m,x,1.792,.074,d-.52,2.37,0xffdca8,M.grocers,[.089,.007,.555,.244])
    if(detalle){
      m.box(x,.394,.084,d-.545,.414,.153,castaño,M.iroko)
      m.box(x,1.753,.145,.041,2.48,.073,negro,M.metal)
      for(let j=0;j<6;j++)m.box(x,2.323+j*.108,.109,d-.59,.042,.053,0x9b785d,M.iroko)
      for(const s of [-1,1]){
        m.post(x+s*.835,2.617,.182,.325,.022,0xd4a469,M.chrome,5)
        m.post(x+s*.835,2.388,.178,.234,.192,0xfedb99,M.lamp,7,.081)
        paño(m,x+s*1.268,.938,.132,.276,.472,cal)
      }
    }
  }
  letters(m,'STANLEY & DE MARCO',[0,h-.644,.143],[1,0],d-.443,.294,cal,null,M.backlit)
  if(detalle)for(const x of [-d,d]){
    const p=a=>[x+.583*Math.sin(a),h-.654+.216*Math.sin(a*2),.12]
    for(let i=0;i<16;i++)m.tube(p(i*.393),p((i+1)*.393),.023,.023,cal,M.lamp,4,false)
  }
  return true
}

function balaustrada(m,x,y,d,w,detalle){
  m.box(x,y-.061,d*.5,w,.154,d+.156,piedra,M.marble)
  m.box(x,y+.809,d,w,.148,.212,cal,M.marble)
  if(!detalle){
    paño(m,x,y+.392,d,w,.744,piedra,M.rail,[0,0,w,1])
    return
  }
  const n=Math.round(w/.276)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    if(i===0 || i===n || i===n/2)m.box(u,y+.393,d,.227,.793,.228,crema,M.marble)
    else m.post(u,y,d,.773,.084,crema,M.marble,5,.058)
  }
}

function balconCurvo(m,x,y,detalle){
  const n=detalle?8:4
  const p=(j,h)=>[x+1.113*Math.cos(Math.PI*j/n),y+h,.102+.643*Math.sin(Math.PI*j/n)]
  for(let j=0;j<n;j++){
    m.tri(p(j,0),[x,y,.04],p(j+1,0),crema,M.marble)
    m.quad(p(j+1,-.116),p(j,-.116),p(j,0),p(j+1,0),piedra,M.marble)
    m.quad(p(j+1,0),p(j,0),p(j,.837),p(j+1,.837),acero,M.rail,[0,0,4/n,1])
    if(detalle)m.tube(p(j,.834),p(j+1,.834),.032,.032,acero,M.metal,5,false)
  }
}

function mirador(m,x,b,cima,detalle){
  m.box(x,(b+cima)/2,.312,3.978,cima-b,.791,crema,M.ashlar)
  m.box(x,b-.128,.398,4.031,.247,.993,piedra,M.marble)
  for(const j of [0,1]){
    const y=b+.545+j*3.952,h=j===0?2.585:1.923
    ventana(m,x,y+h*.5,.724,2.841,h,castaño,vidrio,detalle,4,true)
    if(!j)balaustrada(m,x,b+.047,.828,3.57,detalle)
    if(detalle){
      for(const s of [-1,1])m.box(x+s*1.684,y+h*.5,.772,.213,h+.515,.232,cal,M.marble)
      const z=y+h+.113
      for(const s of [-1,1])m.tube([x+1.483*s,z,.827],[x,z+.516,.827],.104,.104,cal,M.marble,6)
    }
  }
  m.box(x,cima-.033,.412,4.146,.223,1.138,cal,M.ashlar)
}

function roche({m,w,nivel,y,top,detalle,cota}){
  paño(m,0,(y+top)/2,0,w,top-y,crema)
  const base=nivel+.226,medio=base+3.965,ultimo=base+7.962
  for(let i=0;i<3;i++){
    const x=4.231+i*3.566
    ventana(m,x,cota(x)+1.862,.064,3.135,3.597,acero,vidrio,detalle,2,true)
  }
  for(const x of [-13.155,-9.327,-5.623,-1.944,1.944,5.623,9.327,13.155]){
    m.box(x,(nivel+y)*.5,.095,.483,nivel-y,.25,piedra,M.ashlar)
    if(detalle)m.box(x,nivel-.348,.226,.643,.397,.222,cal,M.marble)
  }
  for(const h of [nivel,ultimo-.22,top-.691])m.box(0,h,.1,w,.214,.381,piedra,M.marble)
  // Los siete ejes se organizan por parejas. La tribuna central tiene
  // tres hojas y los dos miradores de esquina suben dos pisos.
  for(const s of [-1,1]){
    mirador(m,s*11.255,base,ultimo-.061,detalle)
    for(const x of [3.781*s,7.378*s]){
      for(const h of [base,medio]){
        ventana(m,x,h+1.515,.053,1.949,2.74,castaño,vidrio,detalle,2,true)
        paño(m,x,h+1.535,.156,1.815,2.582,0xb7aa96,M.shutter,[0,0,1.2,2.6])
        if(!detalle)continue
        for(const lado of [-1,1])m.box(x+lado*1.086,h+1.644,.087,.164,2.949,.25,cal,M.ashlar)
        m.box(x,h+3.021,.12,2.42,.193,.322,cal,M.marble)
        m.box(x,h+3.157,.19,.477,.317,.194,piedra,M.marble)
      }
      balconCurvo(m,x,medio+.121,detalle)
    }
    balaustrada(m,5.551*s,base+.113,.648,6.789,detalle)
    m.box(s*1.897,(base+ultimo)/2,.155,.224,ultimo-base,.376,cal,M.ashlar)
  }
  ventana(m,0,medio+.089,.103,3.098,1.762,castaño,vidrio,detalle,3)
  m.box(0,medio-.787,.194,3.542,.143,.44,cal,M.marble)
  if(detalle){
    ventana(m,0,base+1.438,.074,2.23,1.201,crema,vidrio,true,3)
    farolDePared(m,-2.047,nivel-.539,acero)
  }
  for(let i=-3;i<=3;i++){
    const x=i*3.738
    if(Math.abs(i)<3){
      ventana(m,x,ultimo+.986,.079,1.651,1.874,castaño,vidrio,detalle,2,true)
      oculo(m,x,ultimo+1.881,.102,.755,cal,vidrio,detalle,true)
    }else{
      ventana(m,x,ultimo+1.207,.073,2.313,2.323,castaño,vidrio,detalle,3,true)
      balaustrada(m,x,ultimo+.113,.619,3.767,detalle)
    }
    if(i%2!==0)oculo(m,x,top-.114,.061,.421,piedra,cal,detalle,true)
  }
  vuelo(m,0,ultimo+.098,18.271,.525,cal,detalle)
  m.box(0,top-.084,.056,w,.163,.325,cal,M.marble)
}

export function casaRoche(city,finca){
  const casa=finca(-88.26,-109.2),fila=casa?.facades?.get(4)
  const puerta=fila?.find(t=>t.kind==='door' && t.number==='1')
  if(!puerta || fila.length!==1)return
  casa.height=16.615
  casa.levels=4
  ;(casa.frentesCentro??=[])[4]=roche
  const street='Plaza de las Flores'
  Object.assign(colocar(puerta,casa,4,11.563,15.389),{street,modelo:portal,
    nombres:['Casa de Facundo Roche','Casa Roche','Edificio Plaza Flores']})
  return alta(city,casa,4,.361,11.303,'food','Stanley & de Marco','1',restaurante,street)
}
