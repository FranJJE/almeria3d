import { M, Mesh } from './mesh.js'
import { pose, smooth } from './math.js'
import { letters } from './lettering.js'
import { rack } from './hypermarket.js'
import { cajas, centro, duracionCobro, entrada, fondo, frente, semiancho, tienda, total } from './alcampo-plan.js'
import { nombreAlcampo } from './alcampo-rotulo.js'
import { frescos, articulo } from './alcampo-frescos.js'

const blanco=0xfffcf4,rojo=0xcf2433,verde=0x187052,metal=0xa7adb0,negro=0x242b2c,amarillo=0xffd040

function cartel(m,nombre,x,y,z,w,h,color,letra=blanco,dorso=nombre){
  m.box(x,y,z,w,h,.066,color,M.metal)
  for(const s of [-1,1])letters(m,s>0?nombre:dorso,[x,y,z+s*.041],[s,0],w-.17,h,letra)
}

function nave(m,r,roof,tiles){
  const w=2*semiancho
  tiles.floor(0,0,-fondo/2,w,fondo,0xe3d9c8,M.porcelain,[0,0,124,99])
  roof.box(0,4.817,-fondo/2,w,.17,fondo,blanco,M.plaster)
  roof.box(0,2.38,-fondo,w,4.78,.175,blanco,M.plaster)
  for(const s of [-1,1]){
    const x=semiancho*s
    roof.box(x,2.38,-fondo/2,.18,4.78,fondo,blanco,M.plaster)
    r.block(x,-fondo/2,.181,fondo,4.78)
    roof.box(x-s*.139,2.911,-fondo/2,.11,.286,fondo,rojo,M.metal)
  }
  // Vigas de madera, carriles blancos suspendidos y franjas de luz.
  for(let i=-5;i<=5;i++){
    const x=i*4.68
    roof.box(x,4.54,-fondo/2,.247,.398,fondo,0xa05d37,M.iroko)
    for(let j=0;j<8;j++){
      const z=-2.526-j*4.91
      roof.box(x,4.099,z,.168,.115,3.98,blanco,M.metal)
      roof.box(x,4.028,z,.131,.044,3.917,0xfffee8,M.light)
      if(i%2===0)roof.floor(x+1.49,4.703,z,1.44,.958,0xfff9df,M.light)
    }
  }
  for(let i=0;i<16;i++){
    const z=-.99-i*2.452
    roof.box(0,4.263,z,w,.071,.093,blanco,M.metal)
    if(i%4===0)for(let j=-9;j<=9;j++){
      const x=j*2.46,y=j%2?4.305:4.71
      roof.tube([x-1.23,y,z],[x+1.23,9.015-y,z],.043,.043,blanco,M.metal,4,false)
    }
  }
  for(const x of [-16.631,-2.433,8.96,18.153])for(const z of [-8.013,-19.184,-31.18]){
    m.box(x,2.351,z,.373,4.704,.373,blanco,M.plaster)
    m.box(x,.188,z,.491,.376,.491,metal,M.metal)
    m.box(x,2.925,z,.405,.16,.405,rojo,M.metal)
    r.block(x,z,.49,.49,4.72)
  }
}

function acceso(m,r,glass){
  const x=entrada
  for(const s of [-1,1]){
    m.box(x+s*2.44,4.298,-.339,.031,.925,.029,metal,M.metal)
    for(const k of [1.223,2.978]){
      const u=x+k*s
      r.block(u,-.26,.14,.586,1.73)
      m.box(u,.182,-.26,.135,.364,.561,metal,M.metal)
      for(const t of [-1,1]){
        m.box(u,.879,-.26+t*.237,.049,1.684,.05,metal,M.chrome)
        m.box(u,.301,-.26+t*.239,.093,.422,.073,0x69757c,M.metal)
      }
      for(const y of [.53,1.717])m.box(u,y,-.26,.042,.052,.517,metal,M.metal)
      glass.quad([u,.337,.002],[u,.337,-.515],[u,1.712,-.515],[u,1.712,.002],0xa8d7dc,M.balustrade)
    }
    const u=x+s*3.764
    m.box(u,.598,-.366,.856,1.196,.971,rojo,M.metal)
    r.block(u,-.366,.856,.971,1.196)
    for(let j=0;j<6;j++){
      m.box(u,1.232+j*.059,-.382,.632,.058,.413,rojo,M.plaster)
      m.box(u,1.265+j*.059,-.382,.664,.021,.449,negro,M.rubber)
    }
    for(const v of [-.56,-.228])m.tube([u-.24,1.575,v],[u+.24,1.575,v],.021,.021,negro,M.rubber,5)
  }
  m.floor(x,.012,-.093,7.625,.134,negro,M.stripe)
  m.box(x,3.356,-.339,6.712,1.275,.171,blanco,M.metal)
  for(const y of [2.763,3.959])m.box(x,y,-.328,6.725,.067,.205,metal,M.metal)
  nombreAlcampo(m,x,3.398,-.241,4.822)
  letters(m,'HASTA PRONTO',[x,3.376,-.448],[-1,0],6.26,.803,rojo)
  cartel(m,'109',x-4.128,3.362,-.321,1.02,.712,rojo)

  // Punto de información, buzón verde y estantes con paquetes.
  const u=-19.593
  m.box(u,.542,-1.121,7.641,1.084,1.514,rojo,M.metal)
  m.box(u,1.089,-1.121,7.746,.092,1.587,blanco,M.marble)
  m.box(u,1.014,-.318,7.619,.055,.034,0xffd697,M.light)
  r.block(u,-1.121,7.75,1.59,1.74)
  letters(m,'ATENCIÓN AL CLIENTE',[u,.61,-.333],[1,0],6.943,.541,blanco)
  cartel(m,'RECOGIDA',u,3.34,-.339,7.621,.866,rojo)
  for(const x of [-2.64,.627]){
    m.post(u+x,1.13,-1.068,.35,.056,metal,M.metal)
    m.box(u+x,1.548,-1.04,.648,.405,.084,negro,M.metal)
    m.box(u+x,1.548,-1.09,.591,.36,.025,0x6ab6cb,M.light)
  }
  m.box(u+2.774,.61,-.209,1.21,1.22,.612,verde,M.metal)
  r.block(u+2.774,-.209,1.21,.612,1.22)
  m.box(u+2.774,1.037,.107,.639,.081,.026,negro,M.rubber)
  letters(m,'SUGERENCIAS',[u+2.774,.815,.112],[1,0],1.076,.206,blanco)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const x=u+(i-2.5)*1.13,y=.474+j*.681
    m.box(x,y,-4.32,1.126,.04,1.06,metal,M.metal)
    m.box(x,y+.257,-4.325,.894,.47,.856,i%2?0xbb8850:0xcfa474,M.plaster)
    m.box(x+.186,y+.249,-3.891,.298,.161,.021,blanco,M.plaster)
  }
  r.block(u,-4.32,6.811,1.06,2.45)
  r.person(u+.993,-2.513,Math.PI,4)
}

function promociones(m,r){
  const x=-14.726,z=-7.368
  for(const u of [x,entrada]){
    cartel(m,'PROMOCIÓN',u,3.37,z,4.903,.776,rojo,blanco,u===x?'RECOGIDA':'CAJAS')
    m.box(u,4.134,z,.02,.821,.021,metal,M.metal)
  }
  m.tri([entrada+1.573,3.138,z-.044],[entrada+1.573,3.602,z-.044],[entrada+1.945,3.37,z-.044],blanco,M.metal)
  m.tube([x,2.694,z+.055],[x,2.694,z+.134],.68,.68,amarillo,M.metal,20)
  letters(m,'1 EUR',[x,2.676,z+.143],[1,0],1.227,.59,rojo)
  r.block(x,z,2.97,1.945,1.42)
  m.box(x,.392,z,2.973,.784,1.943,rojo,M.metal)
  letters(m,'OFERTAS',[x,.422,z+.979],[1,0],2.672,.552,amarillo)
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const h=.29+((i*3+j)%7)*.053
    m.box(x+(i-3)*.4,.784+h/2,z+(j-1)*.579,.383,h,.56,i%2?0xeed782:0xe76133,M.plaster)
  }
  // Percheros bajos de la sección textil, a la derecha de la entrada.
  for(const u of [-5.633,-1.664]){
    const v=-11.892
    r.block(u,v,2.61,1.227,1.97)
    m.box(u,.163,v,2.61,.326,1.227,blanco,M.metal)
    for(const s of [-1,1]){
      m.box(u+s*1.193,1.053,v,.052,1.714,.053,metal,M.chrome)
      m.box(u,1.91,v+s*.253,2.432,.041,.045,metal,M.chrome)
      for(let j=0;j<9;j++){
        const x=u+(j-4)*.249,z=v+s*.271,c=[0x23999c,0xcf3a66,0xe68c47,0x455572][(j>>2)+(s>0?1:0)]
        m.tube([x,1.911,z],[x,1.684,z],.015,.028,metal,M.chrome,5,false)
        m.box(x,1.243,z,.174,.913,.441,c,M.cloth)
        m.box(x,1.539,z,.181,.306,.602,c,M.cloth)
      }
    }
    cartel(m,'MODA',u,2.361,v,2.328,.587,blanco,negro)
  }
}

function caja(m,r,{x,z,w,d,numero}){
  r.block(x,z,w,d,1.551)
  m.at(pose(x,0,z),()=>{
    m.floor(0,.009,0,w+.124,d+.137,0xafa99c)
    m.box(0,.452,0,w-.093,.892,d-.087,rojo,M.metal)
    m.box(0,.068,0,w-.074,.128,d-.049,negro,M.rubber)
    m.box(0,.693,0,w-.063,.038,d-.05,blanco,M.metal)
    m.box(0,.896,0,w,.085,d,metal,M.metal)
    m.box(0,.951,-1.063,.867,.033,2.239,negro,M.rubber)
    m.box(0,.949,.252,.814,.049,.432,0x17222b,M.glass)
    m.box(0,.972,.224,.651,.014,.026,0xff5353,M.light)
    for(const s of [-1,1]){
      m.box(s*.536,.983,0,.081,.19,d,blanco,M.metal)
      m.box(s*.536,1.086,0,.094,.049,d,rojo,M.metal)
    }
    m.box(-.369,1.202,.617,.072,.479,.074,metal,M.metal)
    m.box(-.369,1.435,.606,.498,.343,.091,negro,M.metal)
    m.box(-.369,1.435,.548,.445,.296,.033,0x2d6872,M.window)
    letters(m,'ALCAMPO',[-.369,1.441,.527],[-1,0],.421,.081,blanco)
    m.box(.423,1.086,.764,.267,.25,.362,negro,M.metal)
    m.box(.423,1.218,.764,.183,.022,.053,metal,M.metal)
    m.box(.421,1.15,.282,.146,.414,.167,negro,M.rubber)
    m.at(pose(.419,1.345,.297,-Math.PI/2,-.719),()=>{
      m.box(0,0,0,.146,.248,.076,negro,M.metal)
      m.box(0,.048,.042,.125,.103,.015,0x7dbcb5,M.light)
      for(let j=-1;j<=1;j++)m.box(j*.042,-.059,.042,.027,.059,.011,j>0?verde:j<0?rojo:amarillo,M.metal)
    })
    m.post(.431,.942,-.366,2.39,.033,metal,M.metal,6)
    m.box(.431,3.218,-.366,.91,.906,.388,rojo,M.metal)
    for(const s of [-1,1])letters(m,String(numero),[.431,3.218,-.366+s*.208],[s,0],.758,.961,blanco,null,M.backlit)
    m.box(.431,2.732,-.366,.786,.06,.346,0x6aef96,M.light)
    letters(m,'ALCAMPO',[0,.521,d/2-.025],[1,0],1.032,.221,blanco)
    letters(m,'ALCAMPO',[0,.476,-d/2+.033],[-1,0],1.032,.221,blanco)
  })
  if(numero%3===0)r.person(x-1.047,z+.436,Math.PI*.5,1+numero%5)
}

function cinta(r){
  r.mobiles=[]
  const pieza=(draw,mover)=>{
    const mesh=new Mesh(128)
    draw(mesh)
    r.mobiles.push({mesh,motion(_,s){
      if(!s?.caja)return null
      const {x,z}=s.caja,[dx,y,dz]=mover(s.tiempo/duracionCobro)
      const [u,v]=r.point(...tienda(x+dx,z+dz))
      return pose(u,r.y+y,v,r.yaw-Math.PI/2)
    }})
  }
  for(let i=0;i<3;i++)pieza(m=>articulo(m,i),t=>[.028,.976,-.893-i*.563+2.99*smooth(0,.869,t)])
  pieza(m=>{
    m.box(0,0,0,.146,.299,.009,blanco,M.plaster)
    for(const s of [-1,1]){
      letters(m,'ALCAMPO',[0,.127,s*.006],[s,0],.129,.026,rojo)
      for(let i=0;i<5;i++)m.box(0,.072-i*.019,.006*s,.116,.006,.003,negro)
      letters(m,total,[0,-.071,s*.006],[s,0],.129,.049,negro)
    }
  },t=>[.423,1.062+.326*smooth(.718,1,t),.764])
}

function pasillos(m,r){
  for(let i=0;i<5;i++){
    const x=2.485+i*4.513
    rack(m,r,x,-13.328,3,i+1,rojo,4.691)
    rack(m,r,x,-25.23,4,i+6,rojo,4.691)
  }
  for(const [x,z,a,id] of [[4.621,-12.134,-1.57,2],[13.288,-26.583,1.64,4],[21.965,-19.664,-2.06,1],
    [6.377,-7.849,.828,6],[-18.647,-12.98,1.192,7],[-13.643,-30.732,.16,2]])r.person(x,z,a,id)
}

export function alcampo(m,r,roof,tiles,glazing){
  const frame=pose(frente,0,centro,-Math.PI/2)
  const sala={
    block(x,z,w,d,h){r.block(...tienda(x,z),d,w,h)},
    person(x,z,a,id){r.person(...tienda(x,z),a-Math.PI/2,id)}
  }
  r.storey=0
  m.at(frame,()=>roof.at(frame,()=>tiles.at(frame,()=>glazing.at(frame,()=>{
    nave(m,sala,roof,tiles)
    acceso(m,sala,glazing)
    promociones(m,sala)
    for(const puesto of cajas)caja(m,sala,puesto)
    pasillos(m,sala)
    frescos(m,sala,glazing)
  }))))
  cinta(r)
  r.storey=null
}
