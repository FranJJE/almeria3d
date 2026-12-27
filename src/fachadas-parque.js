import { flag } from './brisa.js'
import { casaFerrera, llegadaParque } from './casa-ferrera.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const calle='Parque Nicolás Salmerón',cal=0xf5f2e8,hueso=0xeeddbf,ocre=0xd99447,arena=0xdeb777
const gris=0x9d9389,hierro=0x29302d,vidrio=0x52636c

function entrada(m,t,w,h,detalle){
  cristalera(m,0,.071,w-.122,h-.632,hierro,0x293833,detalle)
  const numero=t.number
  paño(m,0,h-.291,.196,w,.734,0x595856,M.granito)
  if(numero==='4'){
    letters(m,'COMANDANCIA NAVAL',[0,h-.298,.222],[1,0],w-.157,.442,cal)
    m.box(0,h+.075,.581,w+.217,.159,1.336,cal,M.marble)
  }else letters(m,numero,[0,h-.287,.221],[1,0],w-.192,.461,cal)
  if(!detalle)return true
  if(numero==='11'){
    paño(m,-w/2-.499,1.712,.171,.762,.499,0x324052,M.metal)
    letters(m,'GARCAM',[-w/2-.499,1.776,.192],[1,0],.683,.187,cal)
    letters(m,'COWORKING',[-w/2-.499,1.631,.192],[1,0],.657,.117,cal)
  }
  const x=w*.508+.13
  m.box(x,1.362,.125,.211,.452,.093,0x847054,M.metal)
  for(let i=0;i<6;i++)m.box(x,1.227+.053*i,.179,.172,.02,.018,cal,M.metal)
  return true
}

function torre(m,x,y){
  m.box(x,y+.975,-1.318,2.788,2.167,2.941,ocre)
  for(let i=0;i<4;i++)m.at(pose(x,y,-1.318,i*Math.PI/2),()=>{
    for(const a of [-1,0,1]){
      const u=a*.808
      ventana(m,u,.977,1.496,.653,1.624,cal,0x41484e,false,1)
      m.box(u+.336,1.024,1.504,.09,1.813,.094,arena)
    }
  })
  m.box(x,y+2.036,-1.318,3.126,.223,3.192,hueso,M.marble)
}

function marina({m,i,w,y,top,b,cota,detalle}){
  const altura=!!b.minHeight,lateral=altura?i===0||i===2:i===0||i===6
  const principal=altura?i===5:i===3
  const ala=!principal && !lateral && w>2
  paño(m,0,(y+top)*.5,0,w,top-y,ocre)
  m.box(0,top-.097,.069,w,.168,.294,hueso,M.marble)
  if(!altura)paño(m,0,y+.757,.043,w,1.534,arena,M.ashlar)
  if(ala){
    if(altura){
      ventana(m,0,(y+top)/2,.057,1.212,top-y-.694,cal,vidrio,detalle,2,true)
      if(detalle)for(let k=1;k<7;k++)m.box(0,y+k,.133,1.197,.084,.085,cal)
      torre(m,0,top)
    }else{
      ventana(m,0,cota(0)+1.998,.054,1.811,2.816,cal,vidrio,detalle)
      vuelo(m,0,top-.185,w-.055,.652,cal,detalle)
    }
    return
  }
  if(!principal && !lateral)return
  if(!altura){
    if(principal){
      for(const x of [-8.623,-2.681,.816,4.181,7.833]){
        ventana(m,x,top-2.068,.064,1.962,2.292,cal,vidrio,detalle,3,true)
        paño(m,x,top-2.076,.152,2.029,2.318,hierro,M.rail,[0,0,2.526,1])
      }
    }else for(let i=0;i<5;i++)
      ventana(m,(i-2)*w*.172,top-1.752,.071,1.221,1.456,cal,vidrio,detalle)
    return
  }
  const alto=(top-y-.436)/2
  for(let j=0;j<2;j++){
    const pie=y+alto*j
    if(lateral){
      for(let i=0;i<5;i++)ventana(m,(i-2)*w*.181,pie+1.861,.059,1.269,1.634,cal,vidrio,detalle)
      continue
    }
    for(const s of [-1,1])ventana(m,s*7.327,pie+1.935,.048,3.114,2.498,cal,vidrio,detalle,3,true)
    for(const i of [-1,0,1])ventana(m,i*3.037,pie+1.691,.043,2.148,2.887,cal,vidrio,detalle,2,true)
    vuelo(m,0,pie+.115,9.957,1.331,cal,detalle)
  }
  if(principal){
    for(const s of [-1,1])m.box(s*5.046,(y+top)*.5,.673,.287,top-y,1.469,ocre)
    m.box(0,top-.503,.716,10.346,.208,1.649,cal,M.marble)
    m.post(-.414,y+.167,1.343,8.589,.046,hierro,M.metal,7)
    flag(m,-.406,top+.827,1.346,1.869,1.163,[0xb72034,0xffcf33,0xb72034],{stripe:.25})
  }
}

function tapia({m,h,rect,tree}){
  function paño(l,r){
    const u=(l+r)/2,v=4.019,w=r-l,y=h(u,v)
    m.box(u,y+.297,v,w,1.576,.346,ocre,M.plaster)
    m.box(u,y+1.078,v,w,.132,.408,arena,M.ashlar)
    m.box(u,y+2.132,v,w,.069,.07,hierro,M.metal)
    for(let i=0;i<=Math.ceil(w/2.1);i++){
      const x=l+w*i/Math.ceil(w/2.1)
      m.post(x,y+1.084,v,1.109,.048,hierro,M.metal,6)
    }
    m.quad([l,y+1.109,v],[r,y+1.109,v],[r,y+2.131,v],[l,y+2.131,v],hierro,M.rail,[0,0,w,1])
    rect(u,v,w,.373,2.214)
  }
  paño(-13.595,-7.467)
  paño(-3.476,12.964)
  for(const x of [-7.408,-3.583]){
    const y=h(x,4.019)
    m.box(x,y+1.103,4.019,.351,2.494,.428,ocre)
    m.box(x,y+2.39,4.019,.463,.136,.53,hueso,M.marble)
    rect(x,4.019,.384,.434,2.463)
  }
  for(const x of [-9.776,-1.711,3.871,9.473])tree(x,2.14,'palm',8.553)
}

function comandancia(world,finca){
  const b=finca(-13.585,588.895),pisos=finca(-13.33,589.69)
  if(b?.name!=='Comandancia Naval de Almería' || !pisos?.minHeight || b.facades?.size ||
    contorno(b).length!==8 || contorno(pisos).length!==8)return
  b.frentesCentro??=[]
  pisos.frentesCentro??=[]
  for(let i=0;i<7;i++)b.frentesCentro[i]=marina
  for(let i=0;i<8;i++)if(i!==1)pisos.frentesCentro[i]=marina
  const {city}=world,{x,z,yaw}=frente(contorno(b),3)
  forecourt(world,[x,z,yaw],tapia,19,253)
  const t=alta(city,b,3,2.981,6.212,'office',b.name,'4',entrada,calle)
  if(t)t.nombres=['Comandancia Naval','Comandancia Militar de Marina','Armada Española']
  llegadaParque(city,t,-.543,5.641,-.206)
}

function zocalo({m,i,w,y,top,cota,filas,detalle}){
  paño(m,0,(y+top)*.5,0,w,top-y,gris,M.granito,[0,0,w/3,(top-y)/2.916])
  const n=Math.max(1,Math.floor(w/3.414)),d=w/n
  for(let j=0;j<n;j++){
    const u=d*(j+.5-n/2),h=top-.499
    if(filas?.some(t=>t.l<u+w/2+d*.398 && t.r>u+w/2-d*.398))continue
    const a=i===2?cota(u):cota(u)+.579
    ventana(m,u,(h+a)/2,.048,d*.574,h-a,hueso,0x405253,detalle,2,true)
  }
  m.box(0,top-.162,.186,w,.231,.661,0xbfb8ab,M.ashlar)
}

// El edificio de la esquina de Martínez Campos gira con una galería
// verde, franjas blancas y balcones cerrados en distintas épocas.
function galerias({m,w,y,top,plantas,detalle}){
  const n=Math.round(w/3.613),d=w/n,h=(top-y-.153)/plantas
  paño(m,0,(y+top)*.5,0,w,top-y,hueso)
  for(let i=0;i<plantas;i++){
    const b=y+h*i
    m.box(0,b+.042,.464,w+.017,.181,1.139,cal,M.marble)
    const verde=i%3?0x7d9778:0x719478
    for(let k=0;k<n;k++){
      const u=(k+.5-n/2)*d,c=(i+2*k)%5
      const cerrado=c<=2 || n===1
      const z=cerrado?.873:.057
      ventana(m,u,b+h*.55,z,d-.085,h-.513,cal,c===3?0x859184:vidrio,detalle,3)
      if(cerrado && c===0)paño(m,u,b+h*.67,z+.065,d-.181,h*.534,0xcac9b1,M.shutter,[0,0,d,h*.64])
      if(detalle)m.box(u-(d-.083)*.5,b+h*.495,.931,.094,h,.221,cal,M.metal)
    }
    paño(m,0,b+.331,1.022,w,.422,verde)
    paño(m,0,b+.814,1.021,w,.558,0x86a085,M.rail,[0,0,w,1])
    m.box(0,b+1.101,1.031,w,.064,.073,verde,M.metal)
  }
  m.box(0,top-.143,.481,w,.299,1.197,cal,M.ashlar)
}

function vueltaCampos(city,finca){
  const b=finca(-119.065,519.31),alto=finca(-117.84,521.82)
  if(!b?.plinth || !alto?.minHeight || contorno(b).length!==6 || contorno(alto).length!==22 || b.facades?.size)return
  b.frentesCentro??=[]
  alto.frentesCentro??=[]
  for(const i of [1,2,3])b.frentesCentro[i]=zocalo
  for(const i of [8,10,11,12])alto.frentesCentro[i]=galerias
  const t=alta(city,b,1,31.522,34.143,'door','','11',entrada,calle)
  if(t)t.nombres=['GARCAM Centro Coworking','GARCAM']
  llegadaParque(city,t,-1.126,2.638,-.195)
  llegadaParque(city,alta(city,b,1,17.832,20.479,'door','','12',entrada,calle),-1.855,2.877,-.211)
}

function ventanaAlta(m,x,a,b,w,detalle){
  const h=b-a-.434,r=.48*w
  ventana(m,x,a+h/2,.067,w,h,hueso,vidrio,detalle,2,true)
  if(!detalle)return
  const pt=(i,d)=>[x+Math.cos(i*Math.PI/12)*(r+d),a+h+Math.sin(i*Math.PI/12)*(.433+d),.128]
  for(let i=0;i<12;i++){
    m.tri([x,a+h,.127],pt(i,0),pt(i+1,0),vidrio,M.window)
    m.quad(pt(i,0),pt(i,.147),pt(i+1,.147),pt(i+1,0),cal,M.ashlar)
  }
  m.box(x,a+h+.477,.152,.173,.287,.147,piedra,M.ashlar)
}

const piedra=0xd4ba9e

function esquinaReal({m,i,w,y,nivel,top,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe2bb9d)
  paño(m,0,y+.706,.02,w,1.412,piedra,M.ashlar)
  const n=Math.max(1,Math.round(w/3.318)),d=w/n
  const pisos=(top-nivel-.72)/4
  for(let k=0;k<n;k++){
    const x=(k+.5-n*.5)*d
    if(i===6){
      for(let j=0;j<4;j++){
        const h=nivel+j*pisos
        m.box(0,h+pisos/2,.308,w,pisos,.731,cal,M.plaster)
        ventana(m,0,h+pisos*.558,.686,1.444,pisos-.717,cal,vidrio,detalle,3,true)
        vuelo(m,0,h+.047,w+.127,.867,piedra,detalle)
      }
    }else{
      for(let j=0;j<4;j++){
        const h=nivel+j*pisos
        ventanaAlta(m,x,h+.206,h+pisos-.298,1.441,detalle)
        if(j<2)vuelo(m,x,h+.164,1.838,.476,piedra,detalle)
      }
    }
    const a=cota(x)+.936
    ventanaAlta(m,x,a,nivel-.357,Math.min(1.821,d*.741),detalle)
    if(detalle)for(let k=-4;k<=4;k++)m.box(x+k*.164,(nivel+a)/2-.257,.149,.032,nivel-a-.399,.031,hierro,M.metal)
  }
  for(const v of [nivel-.061,nivel+pisos,top-.692,top-.418,top-.106])
    m.box(0,v,.078,w,.177,.318,hueso,M.marble)
  if(detalle && i===5)placaCalle(m,w/2-.918,nivel-.713,'REAL')
}

function bajadaReal({m,w,y,nivel,top,detalle,filas,cota}){
  paño(m,0,(y+top)/2,0,w,top-y,0xf5ebd6)
  const h=(top-nivel)/3
  for(const [l,r,c] of [[-w/2,-6.219,0xf1dfd1],[-6.219,2.231,0xf9ebcc],[2.231,w/2,cal]]){
    const d=r-l,u=(r+l)/2
    paño(m,u,(y+top)/2,.013,d,top-y,c)
    for(let j=0;j<3;j++){
      const y=nivel+h*j
      vuelo(m,u,y+.088,d-.196,.868,j%2?hueso:0xb66953,detalle)
      const n=Math.max(2,Math.round(d/3.542))
      for(let k=0;k<n;k++)balconera(m,l+(k+.5)*d/n,y+.167,1.332,h-.789,cal,detalle)
    }
  }
  for(let j=0;j<10;j++){
    const u=(j-4.5)*(w/10),h=nivel-cota(u)
    if(filas?.some(t=>t.l<u+w/2+1.188 && t.r>u+w/2-1.188))continue
    const v=cota(u)+.928
    const rojo=Math.abs(u+3.137)<4.841
    ventana(m,u,(nivel-.44+v)/2,.066,2.23,h-1.368,cal,vidrio,detalle)
    paño(m,u,(nivel-.44+v)/2,.122,2.219,h-1.327,rojo?0x913532:0x777779,M.shutter)
  }
  m.box(-3.137,nivel-.355,.239,8.562,.489,.358,0x636e45,M.metal)
  letters(m,'MARRAKECH',[-3.137,nivel-.349,.431],[1,0],3.618,.396,cal)
  if(detalle)for(const s of [-1,1])
    letters(m,s===1?'RESTAURANT':'CAFÉ THÉ',[-3.137+3.081*s,nivel-.348,.431],[1,0],2.067,.229,cal)
}

function viviendas(city,finca){
  const esquina=finca(-230.17,443.555)
  if(esquina && contorno(esquina).length===9 && !esquina.facades?.size){
    esquina.frentesCentro??=[]
    for(const i of [5,6,7])esquina.frentesCentro[i]=esquinaReal
  }
  const b=finca(-206.97,459.755)
  if(b && contorno(b).length===7 && !b.facades?.size){
    ;(b.frentesCentro??=[])[6]=bajadaReal
    for(const [u,n] of [[24.68,'17'],[13.56,'18']]){
      const t=alta(city,b,6,u-1.146,u+1.146,'door','',n,entrada,calle)
      if(t && n==='18')t.nombres=['Café Thé Restaurant Marrakech','Marrakech']
      llegadaParque(city,t,-1.14,2.42,-.151)
    }
    const alto=finca(-199.1,464.88)
    if(alto?.minHeight)(alto.frentesCentro??=[])[0]='bandas'
  }
  for(const [x,z,i,tipo] of [[-181.05,481.69,1,'galerias'],[-159.335,490.67,5,'ladrillo'],
    [-165.59,492.77,6,'ladrillo'],[-151.84,500.22,8,'bandas']]){
    const bloque=finca(x,z)
    if(bloque && contorno(bloque).length>i && !bloque.frentesCentro?.[i])(bloque.frentesCentro??=[])[i]=tipo
  }
}

// Frente escalonado del paseo de San Luis. Los cuerpos de ático
// ya tienen planta propia y un retranqueo distinto de los balcones.
function terrazas({m,w,i,nivel,cota,y,top,plantas,filas,detalle}){
  const torre=i===32,n=Math.max(1,Math.round(w/3.863)),d=w/n,h=(top-nivel-.21)/(plantas-1)
  paño(m,0,(y+top)*.5,0,w,top-y,0xe3d5b9)
  paño(m,0,(y+nivel)*.5,.015,w,nivel-y,0xd4c4a8,M.ashlar)
  for(let k=0;k<n;k++){
    const u=d*(k+.5-n/2)
    if(filas?.some(t=>t.l<u+w/2+d*.319 && t.r>u+w/2-d*.319))continue
    ventana(m,u,cota(u)+1.768,.043,d*.531,1.485,cal,0x293d45,detalle,2,true)
  }
  for(let j=0;j<plantas-1;j++){
    const z=nivel+j*h
    for(let k=0;k<n;k++){
      const u=d*(k+.5-n/2)
      const abierto=torre && (k===0 || k===n-1) || i===40 || i===31
      const color=abierto?0xeeddb7:cal
      ventana(m,u,z+h*.5,.13,d*.676,h-.438,cal,vidrio,detalle,3)
      if(!abierto){
        if(detalle && (k+j)%3===1)paño(m,u,z+h*.701,.222,d*.685,h*.371,0xcac0ad,M.shutter)
        continue
      }
      const a=d-.052,b=(j%3===0 && k%2===1)
      m.box(u,z+.059,.749,a,.163,1.563,cal,M.ashlar)
      m.box(u,z+.621,1.408,a,.94,.198,color)
      m.box(u,z+1.106,1.398,a+.013,.083,.237,cal,M.marble)
      if(b)ventana(m,u,z+h*.552,1.246,a-.115,h-.366,cal,0x647984,detalle,4)
      if(detalle)for(const s of [-1,1]){
        m.box(u+s*(a*.5-.056),z+.612,.766,.114,.914,1.298,color)
        if(b)m.box(u+s*(a*.5-.081),z+h*.5,1.344,.121,h,.153,cal,M.metal)
      }
    }
  }
  m.box(0,top-.154,.115,w+.066,.311,.464,hueso,M.ashlar)
}

function paseoSanLuis(city,finca){
  const calle='Paseo de San Luis'
  const bloques=[
    [-332.2,373.3,8,[2],'bandas'],[-323.6,374.7,12,[6,7],'bandas'],
    [-290.915,387.17,45,[31,32,33,40,41],terrazas,32,6.254,'3'],
    [-292.72,388.4,19,[5,6,7,10,12],'bandas'],
    [-271.8,403.2,11,[2,3,4],'ladrillo',3,6.939,'1']
  ]
  for(const [x,z,n,muros,estilo,i,u,numero] of bloques){
    const b=finca(x,z)
    if(!b || b.facades?.size || contorno(b).length!==n)continue
    b.frentesCentro??=[]
    for(const j of muros)b.frentesCentro[j]??=estilo
    if(!numero)continue
    const t=alta(city,b,i,u-1.11,u+1.11,'door','',numero,entrada,calle)
    llegadaParque(city,t,-1.23,1.987,-.181)
  }
}

export function* fachadasParque(world){
  const {city}=world,finca=fincasCentro(city)
  yield* casaFerrera(world)
  comandancia(world,finca)
  yield
  vueltaCampos(city,finca)
  viviendas(city,finca)
  yield
  paseoSanLuis(city,finca)
  yield
}
