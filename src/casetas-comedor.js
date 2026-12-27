import { M, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { arco, paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { table, cafePair } from './merenderos.js'
import { freeTable } from './terraza.js'
import { cafeTable, seatHeight } from './mobiliario.js'
import { porLaPortada } from './accesos-feria.js'
import { vistaBarrio } from './vistas-barrio.js'

const verde=0x205d3b,rojo=0xc42e29,marfil=0xfff0cc,lino=0xfffcf0,madera=0xa46334
const oscuro=0x4f3225,carbon=0x25212b,oro=0xd4a551,plata=0xa6a7a4,luz=0xffda8c

// Veladores en los laterales de la pista. En el comedor se puede
// recorrer el pasillo central hasta la barra y pasar entre las filas.
function mesas(tipo,poner){
  for(const s of [-1,1]){
    if(tipo==='juvenil'){
      for(const v of [-5.038,.232,5.189])poner(s*6.37,v,0)
    }else if(tipo==='municipal'){
      for(const v of [-8.766,-4.464,-.162,4.14,8.442]){
        const uso=s>0 && v===4.14?'libre':v*s>0?'pareja':null
        poner(3.388*s,v,4,uso)
      }
    }else{
      for(const v of [-6.432,-2.047,2.338,6.723]){
        const cafe=tipo==='pita' && (v>6 || v<-5 && s<0 || v>1 && s>0)
        if(cafe)poner(s*3.202,v,1,v>6 && s>0?'libre':'pareja')
        else poner(s*3.202,v,2)
        if(tipo==='pita' || v<5)poner(s*6.894,v,2)
      }
    }
  }
}

export function barra(tipo,pared){
  if(tipo==='municipal'){
    pared(-6.793,0,.867,18.212,1.098)
    pared(-9.468,0,.89,19.41,2.774)
  }else{
    pared(0,-10.193,16.371,.867,1.098)
    pared(0,-13.75,18.375,.911,2.966)
  }
}

export function instalarMesas(city,tipo,p,pared,y,yaw){
  mesas(tipo,(u,v,n,uso)=>{
    pared(u,v,n?n*.858+.079:.821,n?2.027:.821,uso==='pareja'?1.436:n?.935:1.092)
    if(uso==='pareja'){
      cafePair(city,p(n===4?u+.429:u,v),y,yaw,2+Math.floor(v+11)%7,v+.893)
      return
    }
    if(uso!=='libre')return
    const muni=tipo==='municipal'
    // En la mesa larga de la Municipal, las sillas de los extremos
    // dejan libre la entrada por el pasillo. El resto lleva cubiertos.
    const seat=freeTable(city,p(muni?u-(n-1)*.429:u,v),y,yaw)
    const key=muni?'CasetaMunicipal':'Caseta',nombre=muni?'Caseta Municipal':'Caseta La Pita'
    const aliases=['casetas','recinto ferial','café',muni?'feria y fiestas':'La Pita asociación gastronómica']
    const vista={key,description:'Feria de Almería · '+nombre,seat,access:seat.cafe.stand,
      face:muni?p(-5.768,-10.541):p(-6.374,-6.14),hour:21.531,pitch:.123,aliases,
      activityInfo:{id:muni?'CasetaMunicipal':'LaPita',group:'cafe',icon:'cafe',
        title:muni?'Un café en la Caseta Municipal':'Tomar asiento en La Pita',
        venue:'Feria de Almería · La Goleta',aliases:aliases.join(' '),
        hint:muni?'Cruza las mesas de mantel blanco y busca el reloj sobre los tres arcos.':
          'Entra por el toldo de rayas azules y siéntate junto al pasillo de los faroles.'}}
    // Doblar después de la portada, entre las palmeras y el primer
    // puesto. La última aproximación sigue el pasillo de cada caseta.
    const giro=muni?19.151:-7.321
    porLaPortada(city,vista,p(giro,48),p(giro,24.201),
      p(0,muni?24.201:21.746),p(0,muni?4.793:7.376))
    vistaBarrio(city,'La Goleta',vista)
  })
  if(tipo==='pita')for(const v of [-8.5,.42,9.34])city.fixture(p(0,v),y+4.617,1.226)
  else if(tipo==='municipal')for(const v of [-5.73,5.73])city.fixture(p(0,v),y+4.87,1.112)
}

// Los lunares, espejos y platos son discos planos. Compartir los
// vértices del contorno evita las tapas y dorsos de un cilindro.
export function disco(m,x,y,z,r,c,n=10,suelo=false){
  const first=m.n
  for(let i=0;i<n;i++){
    const a=TAU*i/n,u=r*Math.cos(a),v=r*Math.sin(a)
    m.vertex(suelo?[x+u,y,z-v]:[x+u,y+v,z],suelo?[0,1,0]:[0,0,1],c,M.plaster)
    if(i>1)m.index(first,first+i-1,first+i)
  }
}

export function abanico(m,x,y,z,r,c){
  const q=(i,d)=>[x+r*d*Math.cos(i*Math.PI/18),y+r*d*Math.sin(i*Math.PI/18),z+(i%2)*.036]
  for(let k=0;k<18;k++){
    const a=q(k,.33),b=q(k+1,.33)
    m.tri([x,y,z],a,b,k%2?oro:marfil,M.iroko)
    m.quad(a,b,q(k+1,1),q(k,1),k%2?c:tint(c,.73),M.cloth)
  }
  disco(m,x,y,z+.046,r*.084,oscuro)
}

// Asiento de anea con dos montantes de altura completa. El paso de
// las sillas y sus respaldos se mide desde el eje de cada mesa larga.
function silla(m,x,z,s,c,muni){
  const h=seatHeight,b=z+.182*s
  for(const d of [-1,1]){
    const a=x+d*.184
    m.tube([a,0,b],[a,h+.482,b],.025,.023,c,M.iroko,4,false)
    m.tube([a,0,z-.182*s],[a,h,z-.182*s],.025,.025,c,M.iroko,4,false)
  }
  m.floor(x,h,z,.419,.43,muni?marfil:0xd9a45a,M.cloth)
  for(const y of [.301,.572,.717,.856]){
    paño(m,x,y,b,.386,muni?.034:.079,c,M.iroko)
  }
  if(muni)for(const d of [-.088,.088])paño(m,x+d,.72,b,.024,.314,c,M.metal)
}

function mantel(m,u,v,n,tipo,uso){
  // Sombra de contacto en la moqueta, también con el dibujo por CPU.
  const sombra=tipo==='municipal'?0x203c5a:tipo==='pita'?0x656531:tipo==='juvenil'?0x38313a:0x81533a
  m.floor(u,.006,v,n?n*.858+.109:.714,n?2.119:.714,sombra,M.cloth)
  if(n===0){
    m.post(u,0,v,.065,.285,carbon,M.metal,7)
    m.post(u,.064,v,.926,.06,plata,M.metal,5)
    m.post(u,.99,v,.081,.423,carbon,M.metal,10)
    m.post(u,1.071,v,.021,.394,0x68cbe6,M.lamp,10)
    return
  }
  if(n===1){
    m.at(pose(u,0,v),()=>table(m,verde,0,1,verde,0xba7448))
    return
  }
  const muni=tipo==='municipal',w=n*.858
  const c=muni?lino:u*v<0?rojo:verde
  m.box(u,.723,v,w,.086,.853,c,muni?M.cloth:M.iroko,false)
  for(const s of [-1,1]){
    m.box(u+s*(w/2-.186),.337,v,.091,.694,.566,oscuro,M.iroko,false)
    if(muni)paño(m,u,.588,v+s*.43,w,.361,lino,M.cloth)
  }
  for(let k=0;k<n;k++){
    const x=u+(k+.5-n/2)*.858
    for(const s of [-1,1]){
      silla(m,x,v+s*cafeTable.chair,s,muni?oro:s<0?rojo:verde,muni)
      if(uso==='pareja' && k===2 || uso==='libre' && !k){
        m.post(x+s*cafeTable.x,cafeTable.surface,v+s*cafeTable.z,cafeTable.plate,.154,marfil,M.marble,9)
        continue
      }
      disco(m,x,.773,v+s*.235,.174,lino,9,true)
      disco(m,x,.778,v+s*.235,.124,(s>0)===!!(k%2)?0xd8ad6b:0xe7d9bb,7,true)
    }
    if(!k){
      m.post(x+.283,.766,v,.174,.064,0xa7bab6,M.glass,6)
      m.post(x+.057,.766,v,.227,.072,verde,M.glass,6)
      m.post(x+.057,.993,v,.106,.034,verde,M.glass,6)
    }
  }
}

// Dos perfiles a cada lado de la cumbrera. La tela cae entre los
// tirantes y se recoge antes de llegar al lateral de la carpa.
function cortinajes(m,pita){
  const perfil=[[0,6.958],[1.68,6.032],[4.36,5.327],[6.36,5.204],[8.196,4.429],[9.958,4.198]]
  const tramo=27.334/6
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const a=-14.238+i*tramo
    const pt=(k,j)=>[perfil[k][0]*s,perfil[k][1]-Math.sin(j*Math.PI/5)*.381,a+tramo*j/5]
    for(let k=0;k<perfil.length-1;k++)for(let j=0;j<5;j++){
      const c=j===1?(pita?verde:rojo):j===0||j===4?0xf9dfb6:marfil
      m.quad(pt(k,j),pt(k+1,j),pt(k+1,j+1),pt(k,j+1),c,M.cloth)
    }
  }
  // Faroles dorados de jaula suspendidos de la viga central.
  for(const z of [-8.5,.42,9.34]){
    m.tube([0,5.496,z],[0,6.969,z],.024,.024,oscuro,M.metal,5,false)
    for(let k=0;k<6;k++){
      const a=k*TAU/6,x=.375*Math.sin(a),v=z+.375*Math.cos(a)
      m.tube([x,4.047,v],[x,5.061,v],.021,.021,oro,M.metal,4,false)
      m.tube([x,5.061,v],[0,5.5,z],.021,.021,oro,M.metal,4,false)
    }
    for(const y of [4.036,5.032])m.post(0,y,z,.054,.394,oro,M.metal,6)
    m.post(0,4.169,z,.722,.168,luz,M.lamp,7,.13)
  }
}

function laterales(m,pita){
  for(const s of [-1,1])m.at(pose(s*9.906,0,-.418,s*Math.PI/2),()=>{
    paño(m,0,1.96,0,27.119,3.94,marfil,M.diamond,[0,0,113,16])
    for(let k=-2;k<=2;k++){
      const x=k*5.439
      m.box(x-2.673,1.913,.054,.252,3.862,.147,verde,M.iroko,false)
      paño(m,x-2.673,2.938,.205,.31,.422,luz,M.lamp)
      if(k%2){
        disco(m,x,2.358,.096,.757,oro,18)
        disco(m,x,2.358,.107,.702,0x827362,18)
        m.quad([x-.57,2.05,.126],[x-.211,1.765,.126],[x+.56,2.682,.126],[x+.216,2.981,.126],0xb8a789,M.glass)
        m.box(x,1.389,.166,1.047,.298,.336,verde,M.iroko)
        for(let i=-2;i<=2;i++)disco(m,x+i*.225,1.624+.114*(i%2),.347,.142,rojo)
      }else{
        abanico(m,x-1.071,1.524,.083,1.057,pita?verde:oro)
        abanico(m,x+1.027,1.524,.083,1.057,rojo)
        abanico(m,x,2.216,.137,1.223,0xffd690)
      }
    }
  })
}

function botellero(m,x,c){
  paño(m,x,1.778,0,2.724,1.95,c,M.iroko)
  paño(m,x,1.815,.013,2.498,1.691,0x3e291e,M.iroko)
  m.box(x,2.788,.169,2.824,.092,.403,c,M.iroko)
  for(const s of [-1,1])m.box(x+s*1.301,1.811,.098,.091,1.888,.269,c,M.iroko,false)
  for(let j=0;j<3;j++){
    const y=1.006+j*.528
    m.box(x,y,.129,2.579,.052,.283,c,M.iroko,false)
    for(let k=0;k<10;k++){
      const u=x+(k-4.5)*.239,h=.233+.047*((k+j)%3)
      const tone=[0xce8749,0x647747,0xb7bbb0,0x884434][(k+j+Math.round(x+7))%4]
      paño(m,u,y+.027+h/2,.165,.136,h,tone,M.glass)
      paño(m,u,y+.079+h,.165,.062,.105,tone,M.glass)
      paño(m,u,y+.155,.183,.126,.094,(k+j)%2?marfil:0xd9a75d)
    }
  }
}

function mostrador(m,muni,pita){
  const tono=muni?lino:madera,w=muni?18.212:16.371
  const fondo=muni?-2.377:-3.382
  m.box(0,.468,fondo,w+.154,.936,.498,tono,M.iroko,false)
  m.box(0,.52,0,w,1.04,.668,tono,M.iroko,false)
  m.box(0,1.054,0,w,.088,.867,muni?marfil:oscuro,M.iroko)
  m.box(0,.132,.377,w,.11,.061,oro,M.metal)
  for(let k=-2;k<=2;k++){
    const x=3.149*k
    m.at(pose(0,0,fondo),()=>botellero(m,x,tono))
    if(pita){
      disco(m,x,.575,.358,.429,0xd1934f,18)
      disco(m,x,.575,.375,.381,0xba7843,18)
      disco(m,x,.575,.384,.31,0xcd904d,18)
    }
  }
}

// El telón del fondo de la Municipal evoca la fachada del Ayuntamiento.
// La barra y el cartel con lunares recorren el costado del comedor.
function municipal(m){
  for(const s of [-1,1])for(let j=-2;j<=2;j++){
    const z=j*5.41
    m.tube([0,7.186,z],[s*9.985,4.443,z],.079,.079,plata,M.metal,5,false)
    m.box(s*9.836,2.203,z,.139,4.438,.151,plata,M.metal,false)
    if(!j)m.box(s*2.83,6.052,-.531,.123,.179,27.27,plata,M.metal)
    m.box(s*2.83,5.89,z,.531,.161,.349,lino,M.lamp)
  }
  for(let k=-1;k<=1;k++){
    const x=k*4.573
    paño(m,x,1.065,-14.207,2.609,2.169,carbon)
    disco(m,x,2.135,-14.206,1.307,carbon,18)
    arco(m,x,2.124,-14.176,1.309,.149,0xc0ad95)
    for(let i=-4;i<=4;i++)paño(m,x+.249*i,1.107,-14.163,.04,2.211,0x715b4b,M.iroko)
    arco(m,x,2.114,-14.158,.911,.057,0x715b4b,12)
    paño(m,x,2.127,-14.154,2.61,.116,0x715b4b,M.iroko)
    paño(m,x,4.383,-14.201,1.773,1.342,0x50687f,M.window)
    paño(m,x,4.383,-14.185,.063,1.35,0xd1c4a4)
    for(const s of [-1,1])paño(m,x+s*1.453,1.083,-14.179,.191,2.181,0xc0ad95)
    for(let q=-4;q<=4;q++)paño(m,x+q*.244,3.987,-14.148,.033,.556,oro,M.metal)
    for(const h of [3.696,4.263,5.084])paño(m,x,h,-14.139,2.204,.091,0xc0ad95)
  }
  disco(m,0,5.756,-14.204,.481,0xc2b098,20)
  disco(m,0,5.756,-14.194,.421,lino,20)
  paño(m,0,5.871,-14.181,.042,.272,carbon)
  paño(m,.122,5.749,-14.18,.268,.044,carbon)
  m.at(pose(-9.105,0,0,-Math.PI/2),()=>{
    paño(m,0,3.66,0,19.559,1.908,lino,M.cloth)
    for(const [text,h] of [['CASETA MUNICIPAL',4.153],['FERIA Y FIESTAS ALMERÍA',3.571]])
      letters(m,text,[0,h,.031],[1,0],10.313,.812,carbon)
    for(const s of [-1,1])abanico(m,s*7.446,3.327,.044,1.043,rojo)
    for(const h of [2.945,3.153])for(let k=-27;k<=27;k++)disco(m,k*.348,h,.033,.083,rojo,7)
  })
}

export function comedor(m,tipo){
  const muni=tipo==='municipal',pita=tipo==='pita'
  mesas(tipo,(u,v,n,uso)=>mantel(m,u,v,n,tipo,uso))
  if(muni)municipal(m)
  else if(tipo!=='juvenil'){
    cortinajes(m,pita)
    laterales(m,pita)
    m.box(0,3.92,-14.091,2.792,4.416,.081,verde,M.cloth)
    paño(m,0,4.404,-14.032,2.216,2.522,marfil,M.cloth)
    for(let k=-3;k<=3;k++){
      const a=.344*k
      m.tri([-.082,3.972,-14.011],[.082,3.972,-14.011],
        [Math.sin(a),4.157+1.131*Math.cos(a),-14.011],k%2?verde:0x588047,M.cloth)
    }
    letters(m,pita?'LA PITA':'ALMERÍA',[0,3.598,-14.007],[1,0],1.988,.402,verde)
  }
  m.at(muni?pose(-6.793,0,0,-Math.PI/2):pose(0,0,-10.193),()=>mostrador(m,muni,pita))
}
