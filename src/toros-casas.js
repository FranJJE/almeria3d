import { M, tint } from './mesh.js'
import { alta } from './locales-centro.js'
import { contorno, frente } from './levante-arquitectura.js'
import { compressor, coolingShade, panel } from './viviendas.js'

const cal=0xf5ebda,forja=0x333632,arena=0xcebba2,azulete=0x325075

// Casas de puerta y ventana. El arco rebajado y la crestería en relieve
// distinguen las parejas de 1915 de las casas llanas de la calle Calvario.
function hueco({m,detalle,nivel,placa},u,an,coronacion,c,puerta,num,adorno=false,madera=0x77513e){
  const y=nivel(u)+(puerta?.054:.483),d=coronacion-y,teja=tint(c,.73)
  const arco=(x,y,r,s,z,color)=>{
    const p=(j,s)=>[x+r*(j/4-1),y+s*(1-(j/4-1)**2),z]
    for(let j=0;j<8;j++)m.quad(p(j,0),p(j+1,0),p(j+1,s),p(j,s),color,M.plaster)
  }
  panel(m,u,y-.226,.037,an+.344,d+.282,c)
  arco(u,coronacion+.055,an*.5+.172,.239,.038,c)
  panel(m,u,y-.048,.063,an,d+.048,0x443738)
  arco(u,coronacion,an*.5,.135,.064,0x382f2a)
  if(adorno){
    m.box(u,coronacion+.352,.075,an+.502,.112,.187,c)
    if(detalle){
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const x=u+s*i*.221,h=coronacion+.447
        if(!i && s===1)continue
        const avance=.338-.091*i
        arco(x,h,.261,avance,.096,c)
        arco(x,h+.027,.182,avance*.681,.115,teja)
        arco(x,h+.058,.075,avance*.418,.122,c)
      }
    }
  }
  if(puerta){
    panel(m,u,y,.077,an-.091,d-.063,madera,M.iroko)
    if(!detalle)return
    for(const s of [-1,1]){
      const x=u+s*(an-.088)*.25
      for(let j=0;j<4;j++){
        const h=y+.027+d*.246*j
        panel(m,x,h,.092,an*.393,d*.205,tint(madera,.73))
        panel(m,x,h+.037,.104,an*.331,d*.172,tint(madera,1.121),M.iroko)
      }
    }
    m.box(u+.107,y+1.031,.123,.065,.142,.046,0xcead65,M.metal)
    if(num)placa(u-.505*an-.167,y+2.071,num)
    return
  }
  panel(m,u,y,.076,an-.092,d-.093,0x4b575a,M.window)
  if(!detalle)return
  panel(m,u,y+d*.332,.091,an-.159,d*.622,0xbaa381,M.shutter)
  panel(m,u,y,.126,an+.012,d+.054,forja,M.rail,[0,0,an*.903,1])
  for(const s of [-1,1])m.box(u+s*an*.493,y+d/2,.132,.038,d+.036,.055,forja,M.metal)
  for(const t of [.073,.179,.726,.801,.946])panel(m,u,y+d*t,.156,an+.047,.037,forja,M.metal)
  m.box(u,y-.065,.094,an+.223,.102,.286,arena,M.marble)
}

function cornisa({m,w,h,detalle},c){
  m.box(0,h-.107,.061,w,.183,.254,c,M.plaster)
  if(detalle){
    panel(m,0,h-.331,.049,w,.094,tint(c,.82))
    m.box(0,h-.278,.053,w,.077,.171,c,M.marble)
    panel(m,0,h-.621,.031,w,.035,0x614f3f)
  }
}

function casaBaja(n,c,ornamento=false){
  return lado=>{
    const {m,i,w,h,detalle,bajo,calle,ventana,cierre}=lado
    cornisa(lado,c)
    bajo(.727,tint(c,.897))
    if(w>9){
      if(n===44)calle(w*.5-1.153,3.368,'C. BEATA SOLEDAD')
      for(let k=0;k<3;k++)ventana(-w*.198+k*1.891,1.821,.627,.791,17*k)
      return
    }
    if(n===59){
      cierre(0,w-.648,2.973,0x9b8272)
      if(detalle)lado.placa(-1.301,3.209,n)
      return
    }
    const occidental=n===75||n===73||n===69||n===65||n===61||n===42
    const u=w*(occidental?-.243:.243)
    const carpinteria=n===63||n===61?0x924e37:n===44?0x8e613b:0x7d5140
    hueco(lado,u,1.121,h-1.31,c,true,n,ornamento,carpinteria)
    hueco(lado,-u,1.123,h-1.31,c,false,0,ornamento)
    if(ornamento){
      for(const s of [-1,1])panel(m,s*(w*.5-.079),.657,.043,.158,h-.799,c)
    }else if(n===71||n===69||n===67||n===65){
      m.box(0,h+.533,.05,w,.101,.142,cal)
      panel(m,0,h,.046,w,.501,cal,M.balustrade,[0,0,w/1.741,1])
    }
    if(detalle){
      m.post(w*.5-.088,-.21,.097,h-.221,.041,0xc0ad98,M.metal,6)
      if(i===2 && n===44)calle(1.335,4.23,'TORRES ACOSTA')
    }
  }
}

function restoyFachada(n){
  return lado=>{
    const {m,i,w,bajo,calle,cierre}=lado
    const pareja=n===105||n===107
    const c=pareja?0xa64c4e:0xd9cbb9
    cornisa(lado,c)
    bajo(.962,pareja?0xb58973:0xcac1b2)
    if(n===103){
      hueco(lado,0,2.668,3.27,0xc8b8a2,true,n,false,0x80766b)
      return
    }
    if(n===83){
      if(i===9){
        hueco(lado,-1.774,1.126,3.602,c,false)
        hueco(lado,1.786,1.126,3.602,c,false)
        calle(w*.5-.888,3.275,'C. RESTOY')
      }else{
        calle(-w*.5+.95,3.181,'C. CALVARIO')
        cierre(-5.347,2.247,2.509)
        hueco(lado,-1.218,1.261,3.498,c,true,n)
        for(const x of [1.737,4.784])hueco(lado,x,1.148,3.498,c,false)
      }
      return
    }
    const u=n===105?w*.246:-w*.246
    hueco(lado,u,1.199,3.204,c,true,n,true,n===107?0xc19463:0x72503a)
    hueco(lado,-u,1.221,3.204,c,false,0,true)
    panel(m,0,4.463,.044,w,.103,c)
    for(const s of [-1,1])panel(m,s*(w*.5-.103),.961,.036,.204,3.876,c)
  }
}

function casaVilches(n,c){
  return lado=>{
    const {m,w,h,ventana,balcon,bajo,cierre,nivel}=lado
    const u=n===40?-.807:n===27?w*.241:-w*.241
    bajo(.721,n===29?0x966f68:0xc9afa1)
    cornisa(lado,c)
    if(n===25){
      hueco(lado,1.394,1.104,3.426,c,true,n,false,0x467687)
      ventana(-1.348,nivel(-1.348)+1.201,1.222,.979,33)
      return
    }
    if(n===38){
      cierre(-1.642,2.793,2.718,cal)
      hueco(lado,1.636,1.263,3.13,c,true,n,true)
    }else{
      hueco(lado,u,1.282,3.062,c,true,n,n!==40)
      hueco(lado,-u,1.215,3.062,c,false,0,n!==40)
    }
    const corrido=n===27||n===29
    if(corrido)balcon(0,3.759,w-.261,.519,n===29?forja:cal)
    for(const s of [-1,1]){
      const x=s*w*.244
      if(n===40 && s===1)continue
      panel(m,x,3.836,.034,1.433,2.538,c)
      ventana(x,3.983,1.199,2.167,48+s*17)
      if(!corrido)balcon(x,3.778,1.487,.443)
      m.box(x,6.374,.086,1.486,.111,.275,c)
    }
    if(n===27)m.box(0,h+.341,-.369,w-.131,.822,.695,0x98735c)
  }
}

function calvario(n){
  return lado=>{
    const {m,i,w,detalle,nivel,bajo,puerta,cierre,ventana,balcon}=lado
    const alto=n===91
    bajo(.843,0x745a4e)
    cornisa(lado,arena)
    if(w<4)return
    const calle=i===(alto?10:5)
    const columnas=Math.floor(w/2.721),pisos=alto?5:4
    if(calle){
      puerta(alto?.182:3.251,n,1.397)
      cierre(-w*.308,2.922,2.891,alto?0x578281:0x736d63)
      if(!alto)cierre(-.43,2.773,2.893,0x686668)
      else ventana(w*.327,nivel(w*.327)+1.134,1.448,1.438,59)
    }
    for(let j=0;j<columnas;j++){
      const u=w*((j+.5)/columnas-.5)
      const cristal=calle && j%2===1 && !alto
      if(cristal){
        m.box(u,9.331,.273,2.248,11.359,.571,cal)
        panel(m,u,3.719,.567,2.077,11.076,0x51616d,M.window)
        if(detalle)for(const s of [-1,1])panel(m,u+s*.533,3.722,.588,.088,11.145,cal,M.metal)
      }
      for(let k=0;k<pisos;k++){
        const y=3.512+k*2.886
        if(cristal){
          panel(m,u,y+.124,.586,2.228,.168,cal)
          continue
        }
        const saliente=calle && j===Math.floor(columnas/2)
        ventana(u,y+(saliente?.142:.872),saliente?1.812:1.415,saliente?2.037:1.375,19*j+31*k+7)
        if(saliente)balcon(u,y+.036,2.261,.867,alto?cal:forja)
      }
    }
  }
}

// Los bloques de los años cincuenta junto a la Puerta de Sol cambian de color
// y de orientación entre calles. El piñón pequeño sigue al portal central.
function bloque(iPuerta,n,color,via){
  return lado=>{
    const {m,i,w,h,detalle,nivel,puerta,ventana,balcon,calle,bajo}=lado
    const larga=w>14,principal=i===iPuerta
    const teja=0x8f684c
    bajo(.953,0xba9d7e)
    m.box(0,h-.116,.031,w,.186,.344,teja,M.buffBrick)
    if(!larga){
      for(let k=0;k<4;k++)for(const s of [-1,1])ventana(s*1.634,k*2.969+1.061,1.255,1.375,41*k+s*12+16)
      return
    }
    if(principal){
      m.tri([-1.61,h-.21,.058],[1.61,h-.21,.058],[0,h+.593,.058],color,M.plaster)
      for(const s of [-1,1])m.tube([0,h+.637,.084],[1.577*s,h-.09,.084],.112,.105,teja,M.buffBrick,5,false)
      m.box(0,h-.029,.086,.221,.196,.137,forja)
      puerta(0,n,1.286,0x5e5240)
      for(const s of [-1,1])panel(m,1.628*s,.931,.031,.083,h-.926,arena)
      calle(-w*.5+1.131,2.741,via)
    }
    for(let j=-2;j<=2;j++){
      const x=w*(Math.abs(j)===1?.203:.187)*j
      for(let k=0;k<4;k++){
        const y=3.018*k+.174,conBalcon=principal && k && Math.abs(j)===1
        if(!j && !k && principal)continue
        const an=conBalcon?1.887:j?1.427:.872,al=conBalcon?2.033:1.274
        const piso=k?y:nivel(x)+.173
        ventana(x,piso+(conBalcon?.075:.86),an,al,k*39+(j+3)*11)
        if(conBalcon)balcon(x,piso,2.437,.837,(n+k+j)%4?forja:cal)
        if(!k && detalle){
          panel(m,x,piso+.754,.192,an+.212,al+.206,forja,M.rail,[0,0,an,1])
          for(const d of [.763,1.873,2.222])panel(m,x,piso+d,.211,an+.23,.045,forja,M.metal)
        }
      }
    }
    if(detalle && principal){
      compressor(m,2.214,7.143,.053,n)
      compressor(m,-5.263,4.093,.053,n+1)
      if(i%2)coolingShade(m,-3.711,8.739,.061,2.175,0x728571)
      for(const d of [3.001,3.121,9.084])panel(m,0,d,.069,w,.036,0x65554b)
    }
  }
}

function altaPortal(city,b,i,n,u,via){
  if(!b)return
  const centro=frente(contorno(b),i).w/2+u
  alta(city,b,i,centro-.612,centro+.612,'door','',String(n),null,'Calle '+via)
}

export function* casasDeLaPlaza(city,f,edificio,portal){
  const rojo=0xb36a53,verde=0x70805e
  const bajos=[
    [156.92,-722.93,75,0,cal],[158.13,-719.66,73,0,cal],[159.17,-716.16,71,0,0xd3c0a9],
    [158.61,-711.93,69,0,0xc4a687],[159.74,-708.41,67,0,arena],[160.87,-704.89,65,0,0xc1ac9c],
    [161.99,-701.38,63,0,0xb48468],[163.11,-697.86,61,0,rojo],[164.24,-694.35,59,3,rojo],
    [259.09,-715.01,44,2,verde],[263.27,-711.51,42,3,verde]
  ]
  for(const [x,z,n,i,c] of bajos){
    const beata=n<=44
    const b=edificio(f(x,z),beata?4.741:n<=65?3.264:4.253,n<=63&&!beata?0xd29374:0xe9dac5,
      n===44?[1,2]:n===75?[0,1]:[i],casaBaja(n,c,beata),beata?[i,.592]:n<=67?[i,.906]:null)
    if(!b)continue
    const occidental=n===75||n===73||n===69||n===65||n===61||n===42
    portal(b,n,i,n===59?0:frente(contorno(b),i).w*(occidental?-.243:.243))
  }
  for(const [x,z,i,n,c,h] of [
    [217.26,-674.43,0,29,0x746347,7.136],[219.5,-668.44,0,27,cal,7.187],[221.83,-662.26,3,25,cal,4.026],
    [255.76,-680.13,3,40,arena,7.018],[255.39,-674.36,1,38,arena,7.187]
  ]){
    const b=edificio(f(x,z),h,n===27?0xd6ac53:n===25?0xf8ece0:0xe9dacc,[i],casaVilches(n,c))
    if(!b)continue
    const w=frente(contorno(b),i).w
    portal(b,n,i,n===40?-.807:n===27?w*.241:n===25?1.394:n===38?1.636:-w*.241)
  }
  yield
  for(const [x,z,i,n] of [[123.11,-758.6,3,103],[127.06,-757.98,2,105],[130.68,-760.24,8,107],[136.2,-761.52,10,83]]){
    const b=edificio(f(x,z),n===83?4.906:n===103?4.031:4.638,n===83?cal:n===103?arena:0xf8e2d9,
      n===83?[9,10]:[i],restoyFachada(n))
    if(!b)continue
    const w=frente(contorno(b),i).w
    altaPortal(city,b,i,n,n===83?-1.218:n===103?0:n===105?w*.246:-w*.246,n===83?'Calvario':'Restoy')
  }
  for(const [x,z,n,i] of [[136.65,-775.3,89,5],[135.88,-788.09,91,10]]){
    const b=f(x,z)
    if(!b)continue
    edificio(b,b.height,0xeee1c6,n===89?[4,5,6]:[9,10,11],calvario(n))
    altaPortal(city,b,i,n,n===89?3.251:.182,'Calvario')
  }
  const rosa=0xe7b395,amarillo=0xe6bc72
  for(const [x,z,i,n,c,via] of [
    [271.21,-795.56,0,1,rosa,'Usandizaga'],[277.7,-774.35,3,2,amarillo,'Usandizaga'],
    [259.94,-832.51,0,1,0xecdcb6,'Manuel de Falla'],[265.33,-816.47,3,2,rosa,'Manuel de Falla'],
    [219.65,-826.44,2,1,0xe3aa93,'Tomás Bretón'],[237.36,-832.94,0,2,amarillo,'Tomás Bretón'],
    [284.59,-752.86,1,1,rosa,'Amadeo Vives']
  ]){
    const b=edificio(f(x,z),12.573,c,[0,1,2,3],bloque(i,n,c,via),via==='Manuel de Falla' && n===1?[i,.311]:null)
    if(!b)continue
    if(!b.facades)altaPortal(city,b,i,n,0,via)
    else portal(b,n,i,0)
  }
  yield
}
