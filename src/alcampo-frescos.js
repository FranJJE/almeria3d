import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { letters } from './lettering.js'
import { euros, productos, semiancho } from './alcampo-plan.js'

const blanco=0xfffaeb,verde=0x187052,amarillo=0xffcb43,negro=0x272b2c,metal=0xa7adb0
const madera=0xbc804b,pan=0xe6a348

function botella(m,x,y,z){
  m.post(x,y,z,.218,.048,0x697232,M.body,7)
  m.post(x,y+.045,z,.112,.049,0xf5df9d,M.plaster,7)
  m.post(x,y+.218,z,.046,.048,0x7d7934,M.body,7,.021)
  m.post(x,y+.264,z,.041,.022,0xd1991e,M.metal,7)
}

function barra(m,x,y,z,c){
  m.ellipsoid(x,y+.064,z,.066,.062,.223,c,M.plaster,8,5)
  for(let i=-1;i<=1;i++)m.tube([x-.039,y+.111,z+i*.097-.022],[x+.037,y+.111,z+i*.097+.022],.008,.012,0xf9d489,M.plaster,4,false)
}

export function articulo(m,i){
  if(i===2)barra(m,0,0,0,pan)
  else if(i===1)botella(m,0,0,0)
  else{
    m.box(0,.026,0,.259,.052,.233,verde,M.plaster)
    for(const s of [-1,1])for(const t of [-1,1])
      m.ellipsoid(s*.057,.081,t*.051,.06,.053,.056,0xd63823,M.plaster,7,5)
  }
}

function precio(m,x,z,nombre,precio){
  for(const s of [-1,1])m.box(x+s*.73,3.407,z,.016,2.658,.016,metal,M.metal)
  m.box(x,2.579,z,2.172,.586,.086,negro,M.metal)
  m.box(x,2.061,z,1.582,.464,.084,amarillo,M.metal)
  for(const s of [-1,1]){
    letters(m,nombre,[x,2.585,z+s*.053],[s,0],2.113,.489,blanco)
    letters(m,precio,[x,2.065,z+s*.052],[s,0],1.483,.471,negro)
  }
}

function huerta(m,r,{x,z,w,d,centimos},naranja){
  r.block(x,z,w,d,1.43)
  const rng=random(naranja?715:371)
  m.at(pose(x,0,z),()=>{
    m.floor(0,.009,0,w+.209,d+.185,0xb7aa96)
    m.box(0,.418,0,w,.836,d,0x75462f,M.iroko)
    for(let i=0;i<5;i++)m.box(0,.128+i*.147,0,w+.011,.115,d+.02,madera,M.iroko)
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)for(let k=0;k<2;k++){
        const u=(k+.5)*w/4*s,v=(j-1)*d/3,h=1.167-.198*k
        const c=naranja?[0xea8b19,0xf1ad1f,0x93a137][j]:[0x95a944,0xde3824,0xab2016][j]
        m.box(u,h-.148,v,w/4-.037,.362,d/3-.045,verde,M.plaster)
        m.box(u,h,v,w/4-.104,.107,d/3-.136,c,M.plaster)
        for(let a=-1;a<=1;a++)for(let b=-2;b<=2;b++){
          const dx=u+a*.216,dz=v+b*.209,y=h+.069+.047*rng()
          m.ellipsoid(dx,y,dz,.109,.094,.1,tint(c,.799+.38*rng()),M.plaster,5,3)
          if(!naranja && !a)m.tri([dx-.054,y+.088,dz],[dx+.044,y+.09,dz+.026],[dx+.02,y+.136,dz-.023],verde,M.plaster)
        }
      }
      m.box(0,.753,s*d/2,w,.412,.064,verde,M.metal)
      letters(m,naranja?'CÍTRICOS':'VEGA DE ALMERÍA',[0,.749,s*(d/2+.041)],[s,0],w-.121,.396,blanco)
    }
    precio(m,0,0,naranja?'NARANJAS':'TOMATES',euros(centimos))
  })
}

function aceite(m,r,{x,z,w,d,centimos}){
  r.block(x,z,w,d,1.456)
  m.at(pose(x,0,z),()=>{
    m.floor(0,.009,0,w+.209,d+.185,0xb7aa96)
    m.box(0,.536,0,w,1.072,d,0x826035,M.iroko)
    for(const s of [-1,1]){
      m.box(0,.627,s*d/2,w,.611,.029,verde,M.metal)
      letters(m,'VIRGEN EXTRA',[0,.633,s*(d/2+.023)],[s,0],w-.19,.419,blanco)
      for(let i=-4;i<=4;i++)for(let j=0;j<2;j++)botella(m,i*.284,1.072,s*(1.297-j*.237))
      m.box(s*1.226,1.222,0,.362,.313,1.669,0xd8b06d,M.plaster)
    }
    m.box(0,1.276,0,1.812,.433,1.381,verde,M.plaster)
    precio(m,0,0,'ACEITE',euros(centimos))
  })
}

function pescados(m){
  m.box(0,.922,0,7.919,.177,1.33,0xe7eff1,M.plaster)
  for(let i=0;i<20;i++)for(const s of [-1,1]){
    const u=(i-9.5)*.381,v=.297*s
    m.ellipsoid(u,1.042,v,.108,.073,.25,i%2?0x7c9ba9:0x9abdb9,M.metal,7,4)
    m.tri([u,1.051,v-.153],[u-.113,1.046,v-.319],[u+.104,1.047,v-.307],0x526d7d,M.metal)
    m.ellipsoid(u+.043,1.084,v+.138,.016,.018,.019,negro,M.glass,5,3)
  }
}

function obrador(m){
  for(const s of [-1,1]){
    m.box(2.917*s,1.342,-3.015,2.094,2.654,1.142,metal,M.metal)
    for(let j=0;j<3;j++){
      const y=.612+j*.721
      m.box(2.917*s,y,-2.433,1.831,.616,.076,negro,M.glass)
      m.box(2.917*s,y,-2.389,1.742,.323,.044,0xcc6c25,M.window)
      m.box(2.917*s,y+.219,-2.346,1.63,.036,.059,metal,M.chrome)
    }
  }
  for(let i=-15;i<=15;i++){
    const x=i*.251
    for(const s of [-1,1])barra(m,x,1.044,s*.349,i%3?pan:0xd38c34)
    if(i%5===0)m.box(x+.124,1.102,0,.034,.184,1.291,madera,M.iroko)
  }
}

function mostrador(m,r,glass,p,nombre,c){
  const {x,z,w,d}=p,frame=pose(x,0,z)
  // El paso de servicio queda cerrado por ambos costados hasta la pared.
  r.block(x,z,w,d,1.52)
  r.block(x,z-3.605,w,2.369,4.556)
  for(const s of [-1,1])r.block(x+s*(w/2-.053),z-2.058,.103,2.457,2.752)
  m.at(frame,()=>{
    m.floor(0,.008,0,w+.144,d+.342,0xb7aa96)
    m.box(0,2.278,-4.01,w,4.556,1.518,0xe8dbc4,M.iroko)
    m.box(0,.478,-2.974,w,.956,.638,metal,M.metal)
    for(const s of [-1,1]){
      m.box(s*(w/2-.053),1.376,-2.058,.103,2.752,2.457,c,M.metal)
      m.box(s*(w/2-.067),2.763,-1.997,.131,.104,2.616,metal,M.metal)
    }
    m.box(0,.481,0,w,.962,d,c,M.metal)
    m.box(0,.966,0,w,.141,d+.062,metal,M.metal)
    const b=d*.5
    for(let i=0;i<18;i++){
      const u=(i-8.5)*.454
      m.quad([u-.212,.197,b+.032],[u+.212,.197,b+.032],[u+.212,.785,b+.032],[u-.212,.785,b+.032],madera,M.iroko)
    }
    for(const y of [.137,.838])m.box(0,y,b+.018,w,.047,.067,metal,M.metal)
    m.box(0,.781,b+.018,w,.026,.067,0xffd595,M.light)
    m.box(0,3.437,-.545,w,1.169,1.821,c,M.metal)
    m.box(0,2.802,.282,w,.087,.189,0xffe6aa,M.light)
    letters(m,nombre,[0,3.443,.383],[1,0],w-.719,1.176,blanco)
    for(let j=0;j<=5;j++){
      const u=(j/5-.5)*w
      m.tube([u,.941,b],[u,1.479,b-.211],.019,.019,metal,M.chrome,5)
    }
    m.box(0,1.491,b-.306,w,.053,.274,metal,M.chrome)
    glass.at(frame,()=>glass.quad([-w/2,.978,b],[w/2,.978,b],[w/2,1.473,b-.211],[-w/2,1.473,b-.211],0xb8e0ea,M.balustrade))
    if(p.centimos){
      obrador(m)
      precio(m,0,.303,'PAN',euros(p.centimos))
    }else{
      // Azulejos, balanza y dos pizarras a la espalda del mostrador.
      for(let j=0;j<16;j++){
        const u=(j-7.5)*.512
        m.quad([u-.247,.959,-3.172],[u+.247,.959,-3.172],[u+.247,2.604,-3.172],[u-.247,2.604,-3.172],blanco,M.tile)
      }
      for(const s of [-1,1]){
        m.box(s*2.664,1.997,-3.129,1.828,.986,.082,negro,M.plaster)
        letters(m,'DEL DÍA',[s*2.664,2.293,-3.073],[1,0],1.406,.262,amarillo)
        for(let i=0;i<4;i++)m.box(s*2.664,2.094-i*.131,-3.073,1.27-i*.097,.031,.009,blanco)
      }
      m.box(2.782,1.079,-.617,.517,.181,.41,negro,M.metal)
      m.box(2.782,1.189,-.617,.538,.051,.445,metal,M.chrome)
      m.box(2.984,1.392,-.796,.04,.529,.042,metal,M.metal)
      m.box(2.984,1.689,-.795,.49,.282,.047,negro,M.metal)
      letters(m,'0,000',[2.984,1.692,-.761],[1,0],.436,.161,0x71ed94,null,M.backlit)
    }
    if(nombre==='PESCADERÍA')pescados(m)
    else if(!p.centimos)for(let j=0;j<10;j++){
      const u=(j-4.5)*.765
      m.box(u,1.057,0,.718,.044,1.312,blanco,M.plaster)
      for(let k=-1;k<=1;k++){
        if(nombre==='QUESOS')m.post(u,1.086,k*.402,.167,.188,j%2?0xf9d265:0xfce6ad,M.plaster,10)
        else m.ellipsoid(u,1.179,k*.399,.278,.105,.15,j%2?0xd0795f:0xbd5548,M.plaster,7,4)
      }
    }
  })
}

function neveras(m,r,glass,s){
  const x=s*(semiancho-.542),z=-20.161,w=22.8,c=s<0?verde:0x257483
  const frame=pose(x,0,z,s*Math.PI/2)
  r.block(x,z,.921,w,3.205)
  m.at(frame,()=>{
    m.box(0,1.383,0,w,2.766,.677,negro,M.metal)
    m.box(0,2.843,.099,w,.723,.699,c,M.metal)
    m.box(0,2.435,.408,w,.074,.096,blanco,M.light)
    m.box(0,.137,.401,w,.211,.123,metal,M.metal)
    for(let j=0;j<10;j++){
      const u=(j-4.5)*2.28
      m.quad([u-1.14,.233,.349],[u+1.14,.233,.349],[u+1.14,2.36,.349],[u-1.14,2.36,.349],blanco,M.goods)
      m.box(u,1.327,.429,.073,2.176,.063,metal,M.metal)
      for(const t of [-1,1])m.box(u+t*.118,1.228,.47,.031,.522,.074,negro,M.metal)
      glass.at(frame,()=>glass.quad([u-1.117,.236,.395],[u+1.117,.236,.395],[u+1.117,2.392,.395],[u-1.117,2.392,.395],0xccf5ff,M.balustrade))
    }
    const secciones=s<0?['VERDURAS','ENSALADAS','ZUMOS']:['LÁCTEOS','REFRESCOS','AGUA']
    for(const [i,nombre] of secciones.entries())letters(m,nombre,[(i-1)*7.361,2.849,.473],[1,0],6.132,.768,blanco)
  })
}

export function frescos(m,r,glass){
  for(const s of [-1,1])neveras(m,r,glass,s)
  huerta(m,r,productos[0],false)
  huerta(m,r,{...productos[0],x:-20.043,z:-16.311,centimos:125},true)
  aceite(m,r,productos[1])
  mostrador(m,r,glass,productos[2],'PANADERÍA',0x945623)
  for(const [x,nombre,c] of [[-19.207,'PESCADERÍA',0x237387],[-.512,'QUESOS',0x5a7650],
    [8.894,'CARNICERÍA',0x9c4339],[18.281,'CHARCUTERÍA',0x884735]])
    mostrador(m,r,glass,{x,z:-34.75,w:8.42,d:1.65},nombre,c)
  for(const [x,id] of [[-18.351,2],[-11.375,4],[9.071,5],[16.048,3]])r.person(x,-36.426,Math.PI,id)
}
