import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { vuelo } from './escaparates-centro.js'
import { dintel } from './fachada-puga.js'
import { maceta, paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePared } from './portadas.js'

const cal=0xfff6df,aluminio=0xc9c3be,vidrio=0x46525b,arena=0xdbc69e
const hierro=0x342f2b,marfil=0xebdfcc,pardo=0x665145

// La línea de Perea continúa detrás de Azabache. Se mantiene la caída
// de la calle estrecha y el paso por el edificio contiguo.
export function esquinaPerea(o){
  const {m,i,w,nivel,cota,detalle}=o
  muro(o,0xd18c79,marfil,0xc2816e)
  const calle=i===5,n=calle?4:8,d=w/n
  balcones(o,n,2,{corrido:'primero',marco:marfil,ancho:1.291,persiana:0xe4ddca,bronce:true,salida:.494})
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w/2,h=nivel-cota(x)-.698
    if(!calle || k===0)porton(m,x,cota(x)-.041,1.339,h+.228,detalle,pardo,!!k)
    else{
      vitrina(m,x,cota(x),d-.497,h,detalle,arena,M.showcase,3,.22+.124*k,k===2)
      paño(m,x,nivel-.54,.152,d-.382,.244,pardo,M.iroko)
    }
  }
  const u=(calle?1:-1)*(w/2-.229)
  m.post(u,cota(u)-.162,.018,nivel-cota(u)-.261,.267,arena,M.marble,8)
  if(!detalle || !calle)return
  farolDePared(m,.129,nivel+.792,hierro)
  placaCalle(m,w/2-.968,nivel+.569,'PEREA')
  for(let k=0;k<6;k++)maceta(m,d*(k-2.5)*.546,nivel+.932,.453,.119,k%2?0xc6385b:0xde7057)
}

export function galeriaArte(o){
  const {m,b,w,base,top,cota,detalle}=o
  if(b.minHeight){
    muro(o,0xebc99d,cal)
    balcones(o,3,2,{marco:0xf5ddb7,ancho:1.194,tallado:true,persiana:0xfff6e8,corrido:'primero'})
  }else{
    muro(o,marfil,cal,0xe9ddd2)
    const x=w/2-1.355,h=top-cota(x)
    porton(m,x,cota(x)-.034,1.269,h-.852,detalle,hierro,true)
    if(detalle){
      numero(m,w/2-.47,top-1.197,'20')
      for(const u of [-2.034,-.965,.367])paño(m,u,base+2.983,.044,.351,.386,pardo,M.rail)
    }
  }
}

export function casaBarcelona(o){
  const {m,b,i,w,y,nivel,top,cota,detalle}=o
  if(!b.minHeight){
    muro(o,0xb28b75,arena,0xb78a72)
    if(i===6){
      for(let j=0;j<2;j++){
        const u=.016+j*2.761
        vitrina(m,u,cota(u),2.339,nivel-cota(u)-.864,detalle,marfil,M.workshops,0,.37+.38*j,!j)
        m.box(u,nivel-.521,.105,2.553,.493,.182,0xc8b288,M.metal)
      }
    }else if(detalle){
      numero(m,w/2-.277,nivel-1.291,'22')
      farolDePared(m,-w/2+.306,nivel+.346,hierro)
    }
    return
  }
  // Cuatro plantas retranqueadas sobre el bajo de piedra rojiza.
  // El mirador sólo cubre la parte de los antiguos almacenes.
  paño(m,0,(y+top)/2,0,w,top-y,0xb4795b,M.brick,[0,0,w/3,(top-y)/3])
  const h=(top-y-.162)/4,n=i===8?3:1,d=w/n
  for(let j=0;j<4;j++){
    const v=y+h*(j+.514)
    m.box(0,y+j*h,.116,w,.175,.369,arena,M.marble)
    for(let k=0;k<n;k++){
      const x=d*(k+.5)-w/2,a=(k===0 && i===8 && j<2)?.132:.593
      paño(m,x,v,.048,d-.316,h*.655,pardo,M.iroko)
      paño(m,x,v,.063,d-.472,h*.606,vidrio,M.window)
      if(j>0 && (k+j)%3===1)paño(m,x,v+.141,.091,d-.496,h*.515,marfil,M.shutter)
      if(a>.16){
        m.box(x,v-h*.336,a*.5,d-.109,.473,a+.144,0xcc907e,M.brick)
        paño(m,x,v-.519,a,d-.236,.519,pardo,M.rail,[0,0,d,1])
        m.box(x,v-.25,a,d-.183,.043,.075,pardo,M.metal)
      }
      if(detalle)for(const s of [-1,1])paño(m,x+s*d*.151,v,.081,.075,h*.608,pardo,M.iroko)
    }
  }
  m.box(0,top-.106,.162,w,.212,.459,marfil,M.marble)
}

export function salaVeintiseis(o){
  const {m,w,nivel,top,detalle}=o
  muro(o,0xeee5d9,marfil)
  const h=top-nivel-.972
  paño(m,0,nivel+.316+h*.5,.087,w-.643,h,vidrio,M.window)
  if(detalle)for(let k=-3;k<=3;k++)paño(m,k*.611,nivel+.316+h*.5,.122,.056,h,aluminio,M.metal)
  vuelo(m,0,nivel+.061,w-.381,.484,marfil,detalle)
}

export function antiguaSala(m,t,w,h,detalle){
  const x=-w*.5+1.081
  paño(m,0,h*.5-.231,.034,w,h+.471,0x595c76)
  porton(m,x,.014,1.229,h-.695,detalle,hierro,true)
  const a=w-2.514
  paño(m,.986,(h-.498)*.5,.073,a,h-.498,0x5d5c62,M.shutter,[0,0,a,h])
  paño(m,.986,(h-.498)*.5,.088,a,h-.498,hierro,M.rail,[0,0,a,h-.491])
  m.box(0,h-.212,.136,w,.472,.275,0x45495b,M.metal)
  if(detalle){
    numero(m,x+.862,h-1.103,'26')
    farolDePared(m,x,h+.541,hierro)
  }
  return true
}

export function casaVeintiocho(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,0xe6d6c6,arena,0xd6bda4)
  balcones(o,3,2,{corrido:true,marco:marfil,ancho:1.098,persiana:0x8c7d68,salida:.56})
  const x=1.124-w/2
  porton(m,x,cota(x)-.033,1.172,nivel-cota(x)-.667,detalle,hierro)
  if(detalle){
    numero(m,x+.806,nivel-1.183,'28')
    for(const s of [-1,1])maceta(m,s*2.07,nivel+.129,.298,.191,0xb35161)
  }
}

export function casaChato(o){
  const {m,w,nivel,top,detalle}=o
  muro(o,0xf5f2e7,marfil)
  const h=top-nivel,g=h*.563,d=w/3
  for(let j=-1;j<=1;j++){
    const x=j*d,v=nivel+h*.498
    paño(m,x,v,.031,d-.397,g+.154,aluminio,M.metal)
    paño(m,x,v,.071,d-.487,g,vidrio,M.window)
    if(detalle){
      m.box(x,v-g/2,.153,d-.27,.104,.284,aluminio,M.marble)
      paño(m,x,v,.121,.071,g,aluminio,M.metal)
    }
  }
  if(detalle)farolDePared(m,-w/2+.192,nivel+.277,hierro)
}

// La esquina tapiada en Lectoral Sirvent perteneció a la droguería.
// El balcón de forja vuelve por Tiendas junto al escaparate de Orión.
export function lectoralSirvent(o){
  const {m,i,w,cota,nivel,detalle}=o
  const vuelta=i===0
  muro(o,0xf0dfc7,marfil)
  const n=vuelta?3:6
  balcones(o,n,1,{ancho:1.516,persiana:0xf6ebdf,marco:0xdfc79e,salida:.461})
  const x=vuelta?-2.807:w*.5-2.246,d=vuelta?3.233:4.428
  const h=nivel-cota(x)-.921
  paño(m,x,cota(x)+h*.5-.128,.094,d,h+.269,0x777776,M.shutter,[0,0,d*.66,h])
  m.box(x,nivel-.631,.095,d,.627,.231,0x385c4e,M.metal)
  m.box(x,nivel-.946,.164,d,.114,.216,0x835947,M.iroko)
  if(!vuelta){
    const u=8.872-w*.5
    for(const k of [-2,-1,1,2]){
      const x=u+3.517*k,y=cota(x),h=nivel-y-.529
      paño(m,x,y+h/2,.028,2.619,h,0xe9d9c7)
      if(!detalle)continue
      m.box(x,nivel-.516,.061,2.866,.104,.129,marfil,M.marble)
      for(const s of [-1,1])paño(m,x+s*1.336,y+h*.5,.078,.073,h,0xd7c9b9)
      if(k===-1){
        paño(m,x,y+1.314,.091,1.165,.957,0x6a8a82)
        paño(m,x,y+1.413,.103,.974,.676,marfil)
      }
    }
  }
  if(detalle){
    if(!vuelta){
      placaCalle(m,w/2-.989,nivel+.448,'LECTORAL SIRVENT')
      farolDePared(m,-5.173,nivel+.533,hierro)
    }
    for(let k=0;k<3;k++){
      const u=x-d*.5+d*(.5+k)/3
      paño(m,u,nivel-1.514,.112,.51,.671,k%2?0xd9d3bb:0xe6dbd2)
      for(let j=-2;j<=2;j++)paño(m,u,nivel-1.521+j*.101,.123,.336,.017,pardo)
    }
  }
}

export function casaValenciano(o){
  const {m,i,w,nivel,cota,detalle}=o
  muro(o,0xfaf1e4,0xe1c7a6)
  balcones(o,i===4?4:6,1,{ancho:1.276,curvo:true,persiana:0xc2a594,bronce:true})
  if(i===4)return
  const d=w/6
  for(let j=0;j<6;j++){
    const x=d*(j+.5)-w/2,b=cota(x),a=nivel-b-.744
    dintel(m,x,b+.024,nivel-.342,1.61,detalle)
    porton(m,x,b-.053,1.472,a+.304,detalle,0x533928,j!==3)
  }
  if(detalle){
    placaCalle(m,-w/2+1.011,nivel+.526,'LECTORAL SIRVENT')
    numero(m,d*.5+1,nivel-.847,'1')
    farolDePared(m,4.161,nivel+.513,hierro)
  }
}
