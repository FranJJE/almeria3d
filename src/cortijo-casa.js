import { arco, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M, tint } from './mesh.js'

const cal=0xfff6e5,sombra=0xd6c6ab,teja=0xbb714d,azul=0x315997,madera=0x70412a,
  vidrio=0x304350,celosia=0x804434,forja=0x503b36,ladrillo=0xc08965

// Fachada del jardín en +Z. El vuelo del mirador y el ala retranqueada
// del porche quedan fuera de la huella sólida del Cortijo Romero.
export const planta=[[-21.85,-5.86],[-21.85,-14.69],[-4.43,-14.69],[-4.05,-23.01],
  [-.75,-26.52],[11.97,-12.11],[11.97,-1.08],[5.49,-1.08],[5.49,-2.46],[-4.35,-2.46],[-4.35,-5.86],
  [-11.31,-5.86],[-15.89,-5.86]]

function alero(m,x,y,z,w,detalle,friso){
  if(!detalle){
    m.box(x,y-.055,z,w,.16,.63,0x56372b,M.iroko)
    if(friso)m.box(x,y-.413,z-.247,w,.654,.17,0x8c4a31,M.exposed)
    return
  }
  const n=Math.ceil(w/.94)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    m.tube([u,y-.575,z-.23],[u,y-.11,z+.264],.049,.057,madera,M.iroko,4,false)
    if(friso)for(const d of [-.21,.21]){
      const a=u+d,b=y-.413,c=z-.155
      m.quad([a-.155,b,c],[a,b-.226,c],[a+.155,b,c],[a,b+.226,c],0xbd7755,M.plaster)
      paño(m,a,b,c+.004,.134,.184,0x7d3e2d)
    }
  }
}

function cresteria(m,a,b){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.216)
  for(let i=0;i<n;i++){
    const [x,y,z]=a.map((v,k)=>v+(b[k]-v)*(i+.5)/n)
    m.post(x,y+.068,z,.174,.031,forja,M.metal,4,.006)
  }
}

function tejado(m,detalle,x,y,z,w,d,h,col=teja,friso=false){
  const u=w/2,v=d/2,r=Math.max(0,u-v),s=Math.max(0,v-u)
  for(let j=0;j<4;j++){
    const i=j%2?1:-1,k=j>1?-1:1
    const a=i<0?[u*k,y,v*k]:[-u*k,y,v*k],b=i<0?[-u*k,y,v*k]:[-u*k,y,-v*k]
    const c=i<0?[-r*k,y+h,s*k]:[-r*k,y+h,-s*k],e=i<0?[r*k,y+h,s*k]:[-r*k,y+h,s*k]
    m.at(pose(x,0,z),()=>{
      if(!detalle){
        if(i<0?r:s)m.quad(a,b,c,e,col,M.plaster)
        else m.tri(a,b,c,col,M.plaster)
        m.tube(a,e,.092,.091,tint(col,1.18),M.plaster,6,false)
      }else{
        if(col!==azul)cresteria(m,a,e)
        const n=Math.ceil((i<0?w:d)/.212),tope=i<0?v-s:u-r
        for(let l=0;l<n;l++){
          const t=(l+.5)/n,p=a[0]+(b[0]-a[0])*t,q=a[2]+(b[2]-a[2])*t
          const len=Math.min(tope,i<0?u-Math.abs(p):v-Math.abs(q))
          m.tube([p,y+.018,q],[p+(i>0?len*k:0),y+.014+h*len/tope,q-(i<0?len*k:0)],
            .059,.047,tint(col,l%3?1.19:1.074),M.plaster,4,false)
        }
      }
      m.at(pose(0,0,0,Math.PI*j/2),()=>alero(m,0,y,i<0?v-.302:u-.302,i<0?w:d,detalle,friso))
    })
  }
  if(detalle && col!==azul)cresteria(m,[x-r,y+h,z-s],[x+r,y+h,z+s])
  if(!detalle){
    m.box(x,y-.061,z,w,.116,d,0x704531,M.iroko)
    if(r || s)m.tube([x-r,y+h,z-s],[x+r,y+h,z+s],.118,.118,tint(col,1.12),M.plaster,7)
    for(const t of r || s?[-1,1]:[0]){
      m.post(x+r*t,y+h,z+s*t,.463,.069,0xdebc8c,M.plaster,6,.019)
      m.ellipsoid(x+r*t,y+h+.193,z+s*t,.11,.123,.11,0xdfc689,M.plaster,6,3)
    }
  }
}

function ventana(m,detalle,x,y,z,w,h,persiana=false,hierro=false){
  if(!detalle){
    paño(m,x,y,z+.016,w+.094,h+.11,0x644331)
    paño(m,x,y,z+.024,w,h,persiana?celosia:vidrio,persiana?M.iroko:M.window)
    return
  }
  m.box(x,y-h/2-.063,z+.05,w+.243,.086,.211,sombra,M.marble)
  for(const s of [-1,1])m.box(x+s*w/2,y,z+.064,.061,h+.071,.091,madera,M.iroko)
  m.box(x,y+h/2,z+.076,w+.114,.096,.133,0x56372b,M.iroko)
  if(persiana){
    for(let i=.067;i<h;i+=.085)paño(m,x,y-h/2+i,z+.032,w,.015,0x592f2a)
  }else{
    const n=Math.ceil(w/.56)
    for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),y,z+.047,.054,h,.048,madera,M.iroko)
  }
  if(hierro)for(let i=-3;i<=3;i++)m.box(x+i*w*.14,y,z+.104,.019,h,.022,forja,M.metal)
}

function vano(m,detalle,x,z,puerta=false,y=0){
  const r=puerta?.733:.692,h=1.86+y,b=puerta?y:y+.49
  if(!detalle){
    paño(m,x,(b+h)/2,z+.02,r*2,h-b,madera,M.iroko)
    for(let k=0;k<12;k++){
      const p=i=>[x+r*Math.cos(i*Math.PI/12),h+r*Math.sin(i*Math.PI/12),z+.02]
      m.tri([x,h,z+.02],p(k),p(k+1),vidrio,M.window)
    }
    paño(m,x,(h+b)/2+.093,z+.03,r*1.83,h-b-.333,vidrio,M.window)
  }else{
    arco(m,x,h,z+.066,r,.139,0xe4d2b7,12)
    for(const s of [-1,1]){
      m.box(x+s*(r+.067),(b+h)/2,z+.037,.134,h-b,.066,sombra,M.plaster)
      for(const t of [.33,.67])m.tube([x,h,z+.063],[x+s*r*Math.cos(t*1.57),h+r*Math.sin(t*1.57),z+.063],.019,.019,madera,M.metal,4,false)
    }
    m.box(x,(b+h)/2,z+.064,.076,h-b,.065,madera,M.iroko)
    m.box(x,h,z+.065,r*2,.076,.064,madera,M.iroko)
    if(puerta)m.box(x+.108,y+1,z+.114,.047,.378,.058,0xc3a875,M.metal)
  }
}

// Ventanales originales con recercado de dovelas claras en Camino Romero.
function calle(m,detalle){
  m.at(pose(5.61,0,-19.315,Math.atan2(-14.41,-12.72)),()=>{
    const w=19.25
    alero(m,0,8.52,.25,w+.84,detalle,true)
    for(const y of [2.26,5.85])for(const x of y<3?[-7.69,-4.24,-1.02,6.51]:[-7.69,-4.69,-.47,3.54,7.36]){
      const alto=x< -7?1.12:y<3?1.45:2.24
      ventana(m,detalle,x,y,0,1.1,alto,false,y<3)
      if(!detalle || x< -7)continue
      for(let j=-2;j<=2;j++){
        const a=x+j*.35,b=y+alto/2-.112-.024*j*j
        paño(m,a,b+.188,.069,.352,.374+(j?0:.14),j%2?0xd4a87a:0xdfb287)
      }
      for(const s of [-1,1])paño(m,x+s*.752,y+alto/2-.159,.07,.247,.309,0xd4ab80)
    }
    if(!detalle)for(const s of [-1,1])m.post(s*9.52,-.65,.094,9.21,.072,0x7c7163,M.metal,7)
  })
  m.at(pose(11.97,0,-6.05,-Math.PI/2),()=>{
    for(const x of [.876,2.58,5.04])ventana(m,detalle,x,5.64,0,1.33,1.35,true)
    ventana(m,detalle,4.467,1.36,0,2.841,2.52,true)
    alero(m,3.035,8.52,.18,6.92,detalle,true)
  })
  m.at(pose(-12.94,0,-14.69,Math.PI),()=>{
    for(const x of [-6.25,-1.3,4.7])ventana(m,detalle,x,5.67,0,1.64,2.04)
  })
}

function mirador(m,detalle){
  const x=.56
  if(!detalle){
    m.box(x,4.166,-.97,9.91,.488,3.95,ladrillo,M.exposed)
    m.box(x,3.83,-.97,10.02,.224,4.04,cal,M.plaster)
    m.box(x,4.44,-.97,9.98,.082,4.05,sombra,M.marble)
    m.box(x,5.734,-1.87,5.32,2.725,1.47,ladrillo,M.exposed)
  }
  for(const s of [0,-1,1]){
    const ancho=s?1.68:3.34
    m.at(pose(x+s*2.281,0,s?-1.104:-.524,-s*.762),()=>{
      if(!detalle){
        m.box(0,5.716,-.16,ancho+.165,2.528,.32,ladrillo,M.exposed)
        m.box(0,6.879,.075,ancho+.238,.331,.177,0xb68156,M.exposed)
      }
      ventana(m,detalle,0,5.61,.043,ancho-.312,2.103,false)
      if(detalle){
        for(const y of [4.56,6.668,6.899])m.box(0,y,.147,ancho+.261,.062,.139,0xe7be91,M.plaster)
        for(let k=0;k<ancho/.2;k++)m.box(k*.195-ancho*.5,6.831,.183,.087,.113,.109,0xeac498,M.plaster)
      }
    })
  }
  tejado(m,detalle,x,7.15,-1.636,6.34,2.96,.942,azul)
  if(detalle){
    for(const [u,w,v] of [[.56,9.59,.938],[-6.58,4.35,-2.38]]){
      for(const y of [4.783,5.064])m.box(u,y,v,w,.037,.038,forja,M.metal)
      for(let i=0;i<=6;i++)m.box(u+w*(i/6-.5),4.76,v,.031,.654,.032,forja,M.metal)
      for(const s of [-1,1])m.box(u+s*w/2,5.064,v-1.42,.041,.039,2.84,forja,M.metal)
    }
  }
}

function porche(m,detalle){
  if(!detalle){
    m.box(-6.62,3.82,-2.72,4.95,.208,6.83,cal,M.plaster)
    m.box(-6.62,4.147,-4.24,4.9,.525,3.57,ladrillo,M.exposed)
    for(const [u,v] of [[.55,-2.43],[-17,-5.839],[-7.81,-5.839],[8.66,-1.062]]){
      const w=u>5?6.49:u>0?9.8:u<-15?9.74:6.96
      m.box(u,1.56,v,w,.071,.11,0xe4cdb0,M.plaster)
      m.box(u,.077,v,w,.133,.119,0xdcc8b0,M.marble)
    }
  }
  for(const u of [-8.84,-4.23,.54,5.25]){
    if(!detalle){
      m.box(u,1.861,.39,.39,3.727,.39,ladrillo,M.exposed)
      m.box(u,.233,.39,.445,.468,.445,0x816451,M.stone)
      m.box(u,3.522,.39,.556,.254,.556,cal,M.marble)
    }else{
      for(const y of [.5,3.384,3.67])m.box(u,y,.39,.501,.073,.507,sombra,M.marble)
      for(let k=0;k<24;k++)paño(m,u,.58+k*.116,.59,.39,.011,0xeac7ac)
    }
  }
  for(const u of [-2.66,.38,3.2])vano(m,detalle,u,-2.46,u>2)
  for(const u of [-18.77,-13.57,-9.41,-6.15])vano(m,detalle,u,-5.86)
  for(const [x,w] of [[-18.74,1.72],[-9.57,1.63],[-6.31,1.59]]){
    ventana(m,detalle,x,5.51,-5.86,w,1.31,x< -8)
  }
  vano(m,detalle,-13.57,-8.25,false,4.03)
  if(!detalle){
    m.box(-13.58,6.87,-7.664,2.862,.148,1.55,azul,M.tile)
    m.box(-13.58,4.016,-6.99,4.588,.16,2.35,sombra,M.marble)
    m.box(-13.58,4.943,-5.824,4.621,.09,.188,sombra,M.marble)
  }else{
    for(let j=-8;j<=8;j++)m.post(-13.58+j*.251,4.045,-5.824,.89,.059,0xe4bb85,M.marble,6)
    for(const x of [-2.06,3.186]){
      m.box(x,3.958,1.12,.182,.145,.219,forja,M.metal)
      paño(m,x,3.938,1.235,.124,.091,0xffddb3,M.lamp)
    }
  }
}

// El encuentro oblicuo de la crujía de Camino Romero con el palomar
// deja a la vista un faldón largo y dos limatesas sobre recepción.
function cubiertaCamino(m){
  const a=[-.75,8.52,-26.52],b=[11.97,8.52,-12.11],c=[11.97,8.52,-5.82]
  const d=[-4.43,8.52,-14.69],e=[-4.05,8.52,-23.01],p=[-.3,10.36,-20.4],q=[6.63,10.31,-11.57]
  m.quad(a,b,q,p,teja,M.plaster)
  m.tri(b,c,q,teja,M.plaster)
  m.quad(c,d,p,q,teja,M.plaster)
  m.tri(d,e,p,teja,M.plaster)
  m.tri(e,a,p,teja,M.plaster)
  for(const [u,v] of [[a,p],[b,q],[c,q],[p,q]])m.tube(u,v,.101,.101,0xd1936a,M.plaster,6,false)
}

export function casa(m,detalle=false){
  if(!detalle){
    m.polygon(planta,3.966,cal,M.plaster)
    for(let i=0;i<planta.length;i++){
      const [x,z]=planta[i],[u,v]=planta[(i+1)%planta.length]
      const alto=i===11?4.03:i<2 || i>=10?7.617:8.45
      m.quad([u,-1.85,v],[x,-1.85,z],[x,alto,z],[u,alto,v],cal,M.plaster)
    }
    m.polygon(planta.slice(2,6).concat([[11.97,-5.82],[5.24,-5.82],[5.24,-2.46],[-4.35,-2.46]]),8.43,teja,M.plaster)
    cubiertaCamino(m)
    m.box(8.725,10.179,-3.447,6.49,3.522,4.74,cal,M.plaster)
    m.box(2.46,9.93,-10.25,5.42,3.15,6.66,cal,M.plaster)
    m.box(-13.58,5.21,-10.385,4.58,4.05,4.27,cal,M.plaster)
    m.post(2.46,12.76,-10.25,1.47,.018,forja,M.metal,5)
    for(const [x,z,h] of [[5.09,-5.41,12.12],[-2.99,-17.4,10.93]]){
      m.post(x,8.55,z,h-8.55,.267,cal,M.plaster,9)
      m.post(x,h,z,.391,.229,madera,M.iroko,9)
      m.post(x,h+.391,z,.244,.382,sombra,M.plaster,10,.023)
    }
  }
  calle(m,detalle)
  porche(m,detalle)
  mirador(m,detalle)
  for(const y of [1.944,5.51,8.256])ventana(m,detalle,8.76,y,-1.058,1.524,1.27,y<2)
  for(let i=0;i<4;i++)m.at(pose(8.725,0,-3.447,i*Math.PI/2),()=>{
    const v=i%2?3.245:2.374
    for(const u of [-.975,0,.975])ventana(m,detalle,u,10.762,v+.021,.59,1.561,true)
  })
  for(let i=0;i<4;i++)m.at(pose(2.46,0,-10.25,i*Math.PI/2),()=>{
    ventana(m,detalle,0,10.647,i%2?2.71:3.33,3.41,1.115,true)
  })
  tejado(m,detalle,8.725,11.986,-3.447,7.57,5.866,2.314,0xa8825c,true)
  tejado(m,detalle,2.46,11.49,-10.25,6.585,7.779,2.197)
  tejado(m,detalle,.68,8.52,-8.43,11.26,13.053,1.69,teja,true)
  tejado(m,detalle,-18.865,7.716,-10.218,7.122,9.863,1.168)
  tejado(m,detalle,-7.854,7.716,-10.218,8.07,9.864,1.168)
  tejado(m,detalle,-13.58,7.331,-11.421,5.574,7.622,1.084)
}
