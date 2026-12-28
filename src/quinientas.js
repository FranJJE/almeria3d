import { M, tint } from './mesh.js'
import { pose, TAU, along, distance } from './math.js'
import { letters } from './lettering.js'
import { edificio } from './fincas.js'
import { volumen, contorno, frente, paño, cuarterones } from './levante-arquitectura.js'
import { cruz, tejado } from './portadas.js'
import { ventana } from './ventanas.js'
import { forecourt } from './forecourt.js'
import { walkway, ribbon } from './suelo.js'

const albero=0xe6c184,teja=0xb3573f,blanco=0xf9eed5,rojo=0x8e4634,azul=0x486570
const vidrio=[0x398aa4,0xba4b2c,0x296573,0xc79946,0x90345b,0x618052,0xe29d3e]

function puertaSanPablo(m,base,w,detalle){
  const u=Math.min(3.681,w*.434)
  cuarterones(m,0,base-.137,.071,u,3.088,0x5c3122,detalle)
  for(const s of [-1,1]){
    m.box(s*(u/2+.24),base+1.481,.089,.415,3.339,.326,blanco,M.ashlar)
    ventana(m,s*w*.363,base+2.298,.062,.64,2.597,rojo,azul,detalle,1,true)
  }
  m.box(0,base+3.156,.289,u+1.867,.272,.939,rojo,M.iroko)
  letters(m,'SAN PABLO',[0,base+3.788,.047],[1,0],u+1.073,.768,0x633825)
}

function abanico(m,b,city,detalle){
  const p=contorno(b),y=city.land.base(b.cx,b.cz),h=b.height
  const borde=[p[0],p[12],p[11],p[10],p[9],p[8]]
  const arranque=[p[1][0],y+h+3.173,p[1][1]]
  const to=([x,z])=>[x,y+h+.021,z]
  for(let i=0;i<borde.length-1;i++){
    const a=to(borde[i]),c=to(borde[i+1])
    const color=tint(teja,i%2?1.06:.926)
    m.tri(a,arranque,c,color,M.plaster)
    m.tube(a,arranque,.162,.232,blanco,M.plaster,7)
    if(detalle){
      const n=Math.floor(distance(borde[i],borde[i+1])/.423)
      for(let j=1;j<n;j++){
        const d=to(along(borde[i],borde[i+1],j/n))
        m.tube(d,arranque,.061,.012,0xd38762,M.plaster,5,false)
      }
    }
  }
  const bajo=to(p[1])
  for(const q of [p[0],p[8]]){
    m.tri(to(q),bajo,arranque,albero,M.plaster)
    m.tube(to(q),arranque,.133,.154,blanco,M.plaster,7)
  }
  m.post(arranque[0],arranque[1]-.471,arranque[2],.573,.667,blanco,M.marble,10)
  cruz(m,arranque[0],arranque[1],arranque[2],2.373)
}

function sanPablo(m,b,city,detalle,puerta){
  const h=b.height
  volumen(m,b,city,albero,({i,w,low,base,wall})=>{
    const bajo=city.survey && i>=1 && i<=6
    const alto=bajo?4.897:h
    wall(-w/2,w/2,low,alto,bajo?0xf0d4a3:blanco)
    paño(m,0,(low+1.065)*.5,.024,w,1.065-low,0xc4a788,M.ashlar)
    m.box(0,alto-.059,.062,w,.324,.334,rojo,M.plaster)
    if(i===puerta){
      puertaSanPablo(m,base,w,detalle)
      if(!city.survey){
        tejado(m,0,h,-7.711,w,15.683,2.728,detalle)
        cruz(m,0,h+2.281,-7.65,2.11)
      }
    }else if(w>3.74){
      const n=Math.max(2,Math.floor(w/2.744))
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*w/n
        if(bajo)ventana(m,u,2.381,.031,1.431,1.74,rojo,azul,detalle)
        else{
          paño(m,u,3.264,.082,.791,3.58,rojo,M.brick)
          for(let k=0;k<4;k++)paño(m,u,1.936+.872*k,.104,.656,.741,vidrio[(i+j*3+k)%7],M.glass)
        }
      }
    }
    if(!bajo && w>3)m.box(w*.5-.211,alto*.5,.087,.344,alto,.308,albero,M.ashlar)
    if(city.survey && i===5){
      m.box(0,4.832,-7.884,19.363,.143,15.451,0xbd8167,M.plaster)
      tejado(m,0,4.901,-7.841,19.432,15.589,1.374,detalle)
    }
  },city.survey?4.897:h,0xc99575)
  if(city.survey)abanico(m,b,city,detalle)
  return true
}

function serafin(site){
  const {p,city,m,h,tree}=site
  const eje=[[0,0],[.169,5.761],[2.941,11.741],[6.563,15.66]]
  const lados=walkway(site,eje,4.616,0xecd2ac,M.paving,.032)
  for(let i=0;i<2;i++)ribbon(site,lados.map(row=>row[i]),.172,rojo,M.marble,.054)
  for(const s of [-1,1]){
    const x=s*5.238,z=6.01
    tree(x,z,'palm',8.681)
    // Jardinera baja y separada del paso central.
    const u=s*5.952,v=4.127
    if(!city.site(...p(u,v),2.052,1.521,site.a,0) || city.objectAt(...p(u,v),1.658))continue
    const y=h(u,v)
    m.box(u,y+.041,v,2.031,.528,1.228,albero,M.ashlar)
    m.box(u,y+.312,v,2.11,.1,1.331,blanco,M.marble)
    site.rect(u,v,2.052,1.283,.566)
    for(let i=-2;i<=2;i++){
      const q=u+i*.378
      m.ellipsoid(q,y+.456,v,.427,.284,.421,0x658442,M.grass,7,4)
      m.ellipsoid(q,y+.658,v+.142*i,.202,.149,.209,i%2?0xd33f64:0xffe6d3,M.plain,6,3)
    }
  }
}

function torre(m,x,y,z,r,detalle){
  const n=16,base=y+.213,altura=14.831
  m.post(x,y-.188,z,.517,r*1.043,blanco,M.marble,n)
  for(let i=0;i<n;i++){
    const a=i*TAU/n
    m.at(pose(x,base,z,a),()=>m.at(pose(0,0,r*Math.cos(Math.PI/n)),()=>{
      const w=2*r*Math.sin(Math.PI/n)
      for(let j=0;j<6;j++){
        const v=1.179+2.166*j
        paño(m,0,v,-.172,w,2.139,vidrio[(i*3+j*5)%7],M.glass)
        m.box(0,v+1.076,-.049,w+.017,.159,.248,blanco,M.plaster)
        if(detalle){
          paño(m,0,v+.312,-.137,w,.129,0xeae3d8,M.metal)
          paño(m,w*.096,v,-.151,.053,2.07,0xeae3d8,M.metal)
        }
      }
      m.box(w*.5,altura/2,0,.189,altura,.343,blanco,M.plaster)
      for(const v of [13.461,14.265])m.box(0,v,.067,w,.108,.294,blanco,M.marble)
    }))
  }
  m.post(x,base+12.989,z,.188,r*1.007,blanco,M.plaster,n)
  cruz(m,x,base+13.138,z,3.813,0xddd4bd)
}

// Desde Tejar se ve el lucernario al fondo. Los nervios salen de la
// torre y abren un abanico sobre la nave, dejando libre la casa contigua.
function cubiertaPio(m,b,city,detalle){
  const p=contorno(b),y=city.land.base(b.cx,b.cz)+b.height
  const foco=city.survey?[1361.82,1423.46]:[b.cx+.69,b.cz-3.046]
  const techo=([x,z],h)=>[x,y+h,z],centro=techo(foco,1.531)
  const borde=city.survey?[p[12],p[11],p[10],p[9],p[8],p[7],p[6],p[5],p[4],p[3],p[2],p[1],p[14]]:[...p,p[0]].reverse()
  for(let i=1;i<borde.length;i++){
    const a=borde[i-1],c=borde[i],d=distance(a,c),n=Math.ceil(d/4.29)
    for(let k=0;k<n;k++){
      const u=techo(along(a,c,k/n),.118),v=techo(along(a,c,(k+1)/n),.118)
      m.tri(u,centro,v,(i+k)%2?0xf9eedc:0xe9e0d1,M.plaster)
      if(detalle)m.tube(u,centro,.096,.141,blanco,M.plaster,5,false)
    }
  }
  torre(m,foco[0],y+1.079,foco[1],city.survey?2.45:2.021,detalle)
}

function celosia(m,x,z,w,lo,hi,detalle){
  const n=Math.max(2,Math.round(w/.684)),alto=hi-lo,d=w/n
  paño(m,x,(hi+lo)/2,z,w,alto,0x645951,M.glass)
  const filas=Math.max(1,Math.round(alto/.76)),h=alto/filas
  for(let i=0;i<filas;i++){
    const y=lo+h*(i+.5)
    m.box(x,y-h/2,z+.045,w,.092,.13,blanco,M.plaster)
    if(detalle)for(let k=0;k<n;k++){
      const u=x+(k+.5-n/2)*d
      const s=(i+k)%2===0?1:-1
      m.tube([u-s*d*.484,y-h*.47,z+.067],[u+s*d*.484,y+h*.47,z+.067],.055,.055,blanco,M.plaster,4,false)
    }
  }
  for(let i=0;i<=n;i++)m.box(x+(i-n/2)*d,(hi+lo)/2,z+.053,.084,alto,.152,blanco,M.plaster)
}

function pio(m,b,city,detalle,puerta){
  const h=b.height,platino=0x9a9287,reja=0x3f3c38
  cubiertaPio(m,b,city,detalle)
  return volumen(m,b,city,blanco,({i,w,low,base,wall})=>{
    wall()
    paño(m,0,base+.285,.012,w,1.52,0xbfb59d,M.ashlar)
    m.box(0,h-.108,.057,w,.218,.323,blanco,M.marble)
    const entrada=i===puerta
    const ala=city.survey && (i===puerta-1 || i===puerta+1)
    if(entrada || ala){
      const vano=entrada?4.108:2.923
      if(entrada){
        celosia(m,0,.063,Math.min(w-.117,8.125),base+.676,h-.263,detalle)
        paño(m,0,base+1.543,.165,vano+.296,3.027,0x44332e,M.iroko)
        cuarterones(m,0,base+.084,.198,vano,2.788,0x5c4235,detalle)
        m.box(0,base+.026,.142,vano+.384,.159,.776,0xcbc1aa,M.marble)
      }else{
        paño(m,0,base+1.648,.053,vano,3.033,0x483e38,M.iroko)
        paño(m,0,base+2.019,.073,vano-.306,1.845,0x566064,M.glass)
        m.box(0,3.241,.167,vano+.367,.14,.338,platino,M.metal)
      }
      if(detalle){
        const n=Math.floor(vano/.147)
        for(let k=0;k<=n;k++){
          const x=(k/n-.5)*vano,alto=2.57+(entrada?.477*(1-(x/vano*2)**2):.035)
          m.box(x,base+.093+alto/2,.345,.034,alto,.061,reja,M.metal)
        }
        for(const y of [.292,1.134,2.541])m.box(0,base+y,.335,vano+.114,.047,.058,reja,M.metal)
      }
      return
    }
    const fachada=city.survey?i>=2 && i<=10:true
    if(fachada){
      celosia(m,0,.024,w-.122,h-1.071,h-.217,detalle)
      if((city.survey?i===3:i===0)){
        const x=city.survey?-.319:w*.205
        paño(m,x,2.299,.054,1.969,.926,0xe6d2ac,M.marble)
        letters(m,'PARROQUIA',[x,2.508,.079],[1,0],1.321,.209,0x674234)
        letters(m,'SAN PÍO X',[x,2.116,.079],[1,0],1.71,.401,0x674234)
      }
    }else if(w>6.1){
      for(let j=0,n=Math.floor(w/3.168);j<n;j++)
        ventana(m,(j+.5-n/2)*w/n,2.338,.065,1.244,1.956,0xa58d6f,azul,detalle,1,true)
    }
  })
}

export function quinientas(world){
  const {city}=world
  const b=edificio(city,{barrio:'Ciudad Jardín',key:'SanPablo',nombre:'Iglesia de San Pablo',
    descripcion:'San Pablo · 500 Viviendas',aliases:['Padre Serafín','Quinientas Viviendas'],
    real:[1349.88,845.81,11,[-7.3,19.14,-.138]],local:[1369.92,849.97,2,[-1.12,18,-.171]],
    alto:6.467,dibuja:sanPablo,hora:10.144})
  if(b && city.survey){
    const f=frente(contorno(b),11)
    forecourt(world,[f.x,f.z,f.yaw],serafin,21,236)
  }
  edificio(city,{barrio:'El Zapillo',key:'PioX',nombre:'',descripcion:'Iglesia de San Pío X',
    aliases:['San Pio 10','Torre de colores'],real:[1361,1431,6,[-4.71,19.14,-.348]],
    local:[1369.18,1463.32,1,[-.78,19.14,-.367]],alto:4.793,dibuja:pio,hora:14.25})
}
