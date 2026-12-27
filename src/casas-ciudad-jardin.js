import { crown } from './landscape.js'
import { letters } from './lettering.js'
import { arco, contorno, cuarterones, frente, maceta, paño, volumen } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'
import { along, distance, pose, random } from './math.js'

// Parcelas del frente de la plaza. Cada entrada fija el lado del jardín,
// el fondo libre, el acabado, el tono de cal, el lado de la cochera
// y, en las esquinas, el segundo frente de ventanas.
// Los números de puerta y las esquinas de los solares vienen del plano.
const cal=0xfffcf4,azul=0x28425b,arena=0xefd6aa,ocre=0xc39d77,acero=0x494848
const teja=0xbb6d4a,hueso=0xf5ebd7
const norte=[
  [802.91,856.7,3,4.9,'reja',0xe8b04e,-1],
  [840.37,843.86,2,5.32,'piedra',0xe2c393],
  [860.03,849.99,1,5.69,'muro',0xedd7b8],
  [864.37,837.89,2,3.55,'celosia',cal],
  [882.26,853.96,0,6.13,'barro',0xebbf8d,1],
  [892.98,856.86,0,5.9,'piedra',0xf3ddc2],
  [908.91,862.1,1,6.1,'reja',cal],
  [919.28,864.95,0,6.2,'reja',cal],
  [984.62,886.69,1,4.22,'muro',0xf7debf],
  [1014.44,923.83,1,4.38,'moderna',cal,0,0],
  [1032.44,927.54,0,4.97,'arco',0xf8e2c9,0,2]
]
const sur=[
  [816.5,894.56,1,4.61,'muro',cal],
  [831.25,899.38,2,4.15,'piedra',0xe6bf9e,-1],
  [842.56,902.84,2,4.07,'piedra',0xe1b694],
  [852.06,906.21,2,4.3,'muro',arena,1],
  [861.51,909.33,2,5.65,'moderna',cal,-1],
  [870.87,912.7,2,5.72,'arco',cal,1],
  [880.74,915.8,2,5.26,'barro',0xe5c09e,1],
  [889.71,919.19,2,5.19,'celosia',hueso],
  [901.14,923.01,2,5.63,'piedra',cal,-1],
  [917.61,923.18,2,5.4,'muro',cal,1],
  [961.12,937.53,0,4.67,'celosia',0xffefda,1],
  [975.55,941.77,0,4.95,'piedra',0xd6ac91,0,3],
  [1001.71,949.73,1,5.08,'muro',0xdeac88,0,2],
  [1012.81,952.98,2,4.77,'muro',0xe8c5a6],
  [1021.84,955.51,2,4.94,'celosia',cal,-1]
]
const locales=[
  [819.67,849.31,1,4.31,'muro',cal],
  [836.3,851.85,1,4.19,'reja',cal],
  [868.4,862.47,3,3.9,'piedra',0xf1d3ac,-1],
  [886.13,858.85,3,4.18,'muro',arena],
  [837.04,893.44,3,4.23,'moderna',cal,-1],
  [854.99,891.1,3,5.05,'arco',cal,1],
  [872.79,887.89,3,4.18,'celosia',hueso],
  [911.3,894.53,3,4.18,'reja',cal],
  [928.03,923.63,3,4.1,'barro',arena,1],
  [945.45,922.49,3,4.65,'piedra',cal],
  [960.94,892.48,3,4.16,'moderna',cal],
  [978.53,893.86,3,4.11,'muro',0xe6c1a7]
]

// Los barrotes son pletinas. En la tesela lejana se conservan el
// hueco, la persiana y el cerco pero no la cerrajería de cada ventana.
function reja(m,x,y,z,w,h,color){
  const n=Math.ceil(w/.135)
  for(let i=0;i<=n;i++)paño(m,x+w*(i/n-.5),y,z,.031,h,color,M.metal)
  for(const s of [-1,1])paño(m,x,y+s*(h/2-.078),z+.009,w+.033,.041,color,M.metal)
}

function ventana(m,x,y,w,h,marco,persiana,detalle){
  if(!detalle){
    paño(m,x,y,.048,w,h,persiana>.412?0xa9a498:0x68828a,M.window)
    return
  }
  paño(m,x,y,.026,w+.224,h+.268,marco)
  paño(m,x,y,.044,w+.059,h+.069,acero,M.metal)
  paño(m,x,y,.06,w,h,0x79949b,M.window)
  paño(m,x,y,.073,.06,h,marco,M.metal)
  if(persiana>.1)paño(m,x,y+(1-persiana)*h*.5,.087,w,h*persiana,0xe4ddca,M.shutter)
  m.box(x,y-h/2-.079,.078,w+.269,.133,.261,marco,M.marble)
  m.box(x,y+h/2+.088,.062,w+.273,.14,.18,marco,M.marble)
  if(persiana>.03)reja(m,x,y,.175,w+.097,h+.081,acero)
}

function ventanas(m,w,base,alto,f,detalle,r,principal,acceso){
  const moderna=f==='moderna',arcoAlto=f==='arco',vuelos=f==='barro'||f==='piedra'
  const color=moderna?acero:f==='piedra'?0xbd8b60:arcoAlto?0xe7b657:cal
  const n=Math.max(2,Math.round(w/(moderna?3.9:3.26)))
  const puerta=Math.floor(n/2)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),ancho=Math.min(1.47,w/n*.49)
    const p=r(),h=alto-2.27
    if(i===puerta && principal){
      m.box(x,base+1.357,.052,1.66,2.833,.181,color,M.marble)
      cuarterones(m,x,base+.126,.159,1.261,2.401,moderna?acero:0x805132,detalle)
    }else if(acceso==null || Math.abs(acceso-x)>1.912){
      ventana(m,x,base+1.816,ancho,1.548,color,moderna?0:.14+.63*p,detalle)
    }
    if(detalle && i===puerta && arcoAlto && principal){
      m.box(x,h-.16,.052,2.302,3.934,.177,color)
      m.box(x,h-.132,.152,2.097,3.704,.104,0xfffcf4)
      m.at(pose(x,h-.469,.214),()=>{
        arco(m,0,.517,.01,.675,.137,0xe6b663,11)
        for(let j=0;j<10;j++){
          const a=Math.PI*j/10,b=Math.PI*(j+1)/10
          m.tri([.684*Math.cos(a),.517+.684*Math.sin(a),.021],
            [.684*Math.cos(b),.517+.684*Math.sin(b),.021],[0,.517,.021],0x52646b,M.window)
        }
        ventana(m,0,-.196,1.331,1.291,cal,0,detalle)
        paño(m,0,.432,.084,.085,1.504,cal)
      })
    }else{
      const alta=moderna&&i===0
      ventana(m,x,h-(alta?.201:0),alta?.757:ancho,alta?2.36:1.381,color,moderna?0:.62*(1-p),detalle)
    }
    if(vuelos && principal){
      m.box(x,h+.983,.193,ancho+.574,.139,.487,0x9b6849,M.iroko)
      if(detalle)for(let k=-5;k<=5;k++){
        const a=x+k*(ancho+.454)/11
        m.tube([a,h+1.113,.016],[a,h+1.019,.464],.091,.103,k%2?teja:0xc57954,M.plaster,5)
      }
    }
  }
  m.box(0,alto-.171,-.018,w+.079,.219,.294,moderna?cal:hueso,M.marble)
  if(!moderna)m.box(0,alto-.412,.019,w,.057,.086,color)
}

// El vano del portal se abre en el cerramiento de la parcela. Las
// medianeras acaban en el volumen retranqueado de la casa.
function verja(m,x,w,alto,ancha,f,detalle){
  const clara=f==='moderna'||f==='arco'||f==='celosia'||f==='barro'
  const color=clara?cal:f==='muro'?0x5c5140:0x333e41
  for(const s of [-1,1]){
    const u=x+s*(w/2+.147)
    m.box(u,alto*.5-.09,-.137,.282,alto+.21,.335,clara?cal:arena)
    m.box(u,alto+.043,-.119,.355,.107,.415,clara?cal:hueso,M.marble)
  }
  if(ancha || clara){
    m.box(x,.885,-.132,w,2.042,.125,color,M.metal)
    const n=ancha?3:1
    for(let i=0;i<n;i++){
      paño(m,x+((i+.5)/n-.5)*w,.986,-.054,w/n-.051,1.735,tint(color,.925),M.shutter)
    }
  }else{
    m.box(x,.542,-.136,w,1.247,.085,color,M.metal)
    reja(m,x,1.5,-.102,w-.033,.788,color)
  }
  if(detalle){
    m.box(x+w*.329,1.087,-.044,.066,.213,.091,0xd9b461,M.metal)
    m.box(x,1.908,-.102,w,.075,.09,color,M.metal)
  }
}

function tapia(m,l,r,f,detalle){
  const w=r-l,x=(r+l)/2
  if(w<.02)return
  const listones=f==='reja'||f==='barro'
  const celosia=f==='celosia'||f==='arco'
  const color=f==='barro'?0xd68d72:f==='moderna'?cal:f==='muro'?0xcca572:0xd9bc97
  const h=listones?.995:celosia?1.157:f==='moderna'?1.894:1.455
  const mat=f==='barro'||f==='moderna'?M.plaster:f==='piedra'?M.ashlar:M.stone
  m.box(x,h/2-.233,-.115,w,h+.467,.236,color,mat)
  m.box(x,h,-.108,w,.085,.282,cal,M.marble)
  if(listones){
    if(detalle)reja(m,x,h+.415,-.102,w-.048,.852,cal)
    else paño(m,x,h+.415,-.102,w-.048,.852,cal,M.rail,[0,0,w*.5,1])
  }
  if(celosia){
    const n=Math.max(1,Math.floor(w/.386))
    for(let i=0;i<=3;i++)m.box(x,h+.063+i*.201,-.129,w,.074,.189,cal)
    if(detalle)for(let k=0;k<3;k++)for(let i=0;i<n;i++){
      const u=l+w*(i+(.5*(k%2)+.216))/n
      paño(m,u,h+.167+k*.201,-.032,.121,.155,cal)
    }
  }
}

function puerta(m,w,f,t,cochera,detalle){
  const huecos=[]
  const x=t?(t.l+t.r-w)/2:0
  if(t)huecos.push([x,1.153,false])
  if(cochera){
    const u=cochera*(w/2-1.949)
    if(!t || Math.abs(u-x)>2.407)huecos.push([u,2.947,true])
  }
  let l=-w*.5
  for(const [u,a,ancha] of huecos.sort((a,b)=>a[0]-b[0])){
    tapia(m,l,u-a*.5,f,detalle)
    verja(m,u,a,2.092,ancha,f,detalle)
    l=u+a*.5
  }
  tapia(m,l,w*.5,f,detalle)
  if(t?.number && detalle){
    m.box(x-.729,1.618,.051,.249,.172,.037,azul,M.porcelain)
    letters(m,String(t.number),[x-.728,1.62,.077],[1,0],.204,.15,cal)
    m.box(x-.736,1.202,.054,.21,.062,.047,acero,M.chrome)
  }
}

function patio(m,w,d,f,cochera,detalle,r){
  const lado=cochera>0?-1:1,arbol=lado*w*.292
  const alto=2.61+r()*1.886
  m.tube([arbol,-.231,-d*.494],[arbol+.236,alto,-d*.497],.13,.061,0x745a41,M.bark,7)
  const size=Math.min(1.859,d*.339)
  if(!detalle){
    m.ellipsoid(arbol,alto,-d*.494,size+.335,1.33,size+.291,0xc0da97,M.tree,6,3)
    return
  }
  for(let j=0;j<4;j++){
    const a=2.4*j,x=arbol+.831*Math.cos(a),y=alto+.721*Math.sin(a),z=-d*.495+.511*Math.sin(a)
    crown(m,x,y,z,size*(.749+r()*.476),.789+r()*.503,size,Math.floor(r()*65536),j%2?0xcbd6a3:0x9eca84)
  }
  const flores=f==='barro'||f==='reja'||f==='piedra'
  for(let k=0;k<9;k++){
    const x=lado*w*(.12+.043*k),y=1.617+r()*.604,z=-.611-r()*.176
    crown(m,x,y,z,.527,.62,.586,Math.floor(r()*65536),0xbdcb8b)
    if(flores)for(let i=0;i<5;i++){
      const u=x+.378*Math.cos(2.4*i),v=y+.381*Math.sin(2.4*i)
      const radio=.091+r()*.106
      m.ellipsoid(u,v,z+.337,radio,.139,radio,i%3?0xa92376:0xd0508e,M.plain,4,2)
      for(let a=0;a<5;a++){
        const x=u+Math.cos(a*2.412)*radio,b=v+Math.sin(a*2.412)*radio
        m.tri([x-.071,b,z+.38],[x+.062,b+.068,z+.387],[x,b-.037,z+.536],a%2?0x9c2266:0xdd438b)
      }
    }
  }
  for(const s of [-1,1])maceta(m,s*1.333,.196,-d+.498,.268)
}

function casa(m,b,city,detalle,datos){
  const [,,i,d,f,color,cochera,lateral]=datos,p=contorno(b),q=p.slice()
  const r=random(Math.round(100*b.cx+25*b.cz))
  const y=city.land.base(b.cx,b.cz),edificio={cx:b.cx,cz:b.cz,outer:q}
  const j=(i+1)%p.length,k=(i+2)%p.length,l=(i+p.length-1)%p.length
  q[i]=along(p[i],p[l],d/distance(p[i],p[l]))
  q[j]=along(p[j],p[k],d/distance(p[j],p[k]))
  const jardin=[p[i],p[j],q[j],q[i]]
  const {x,z,w,yaw}=frente(p,i),base=city.land.base(x,z)
  m.polygon(jardin,base+.181,0xc49278,M.paving,3)
  m.at(pose(x,base,z,yaw),()=>{
    puerta(m,w,f,b.facades?.get(i)?.[0],cochera,detalle)
    patio(m,w,d,f,cochera,detalle,r)
  })
  for(const a of [1,3]){
    const {x,z,w,yaw}=frente(jardin,a)
    m.at(pose(x,base,z,yaw),()=>m.box(0,.558,-.107,w,1.92,.201,hueso,M.plaster))
  }
  // En las calles transversales la entrada puede quedar en una fachada
  // lateral, incluso a la altura de la primera ventana.
  const esquina=[j,l,k].find(a=>b.facades?.get(a)?.length)
  let acceso
  if(esquina!=null){
    const t=b.facades.get(esquina)[0]
    const {x,z,yaw}=frente(q,esquina)
    acceso=(t.wall[0]-x)*Math.cos(yaw)+(t.wall[1]-z)*Math.sin(yaw)
    m.at(pose(t.wall[0],city.land.base(...t.wall),t.wall[1],yaw),()=>{
      m.box(0,1.299,.03,1.742,2.914,.131,cal)
      cuarterones(m,0,.097,.113,1.223,2.467,0x744b35,detalle)
      m.box(1.095,1.738,.049,.339,.251,.084,azul,M.porcelain)
      if(detalle)letters(m,String(t.number),[1.096,1.741,.098],[1,0],.297,.214,cal)
    })
  }
  // Casetón de azotea y albardilla.
  const a=frente(q,i)
  m.at(pose(a.x,y+b.height,a.z,a.yaw),()=>{
    const u=w*.206,v=-4.08
    m.box(u,.659,v,2.683,1.563,2.512,color)
    m.box(u,1.423,v,2.771,.126,2.594,cal)
    paño(m,u,.868,v+1.27,.796,.491,acero,M.shutter)
  })
  return volumen(m,edificio,city,color,({i:lado,w,base,wall})=>{
    wall()
    if(lado===i || lado===esquina || lado===k || lado===lateral)
      ventanas(m,w,base,b.height,f,detalle&&(lado!==k || lado===esquina),r,lado===i,lado===esquina?acceso:null)
  },b.height,0xc49b83)
}

export function viviendasJardin(city){
  for(const datos of city.survey?[...norte,...sur]:locales){
    const [x,z]=datos
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.11 && !t.name && !t.modelled &&
      !t.modelo && !t.plinth && !t.passages && !t.minHeight && !t.holes && [4,5].includes(contorno(t).length))
    if(!b || [...(b.facades?.values()||[])].some(rows=>rows.some(t=>t.kind!=='door')))continue
    b.levels=2
    b.height=datos[4]==='moderna'?7.59:datos[4]==='arco'?7.42:6.938
    b.modelo=(m,b,city,detalle)=>casa(m,b,city,detalle,datos)
  }
}
