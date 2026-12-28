import { muebles } from './comercios-norte-escaparates.js'
import { cartel, numero, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { cuarterones, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const crema=0xf6dfab,rosa=0xd98b75,miel=0xeed19e,claro=0xfff9e9,burdeos=0x791e2a
const forja=0x343338,gris=0xa79c91,pardo=0x916a58,bronce=0x735145,vidrio=0x415762

// El despacho de la esquina mira hacia Mirlo. Los listados de la
// lona se prolongan en el faldón y se ven también desde debajo.
function despacho(m,x,h,w,detalle){
  const n=detalle?19:9
  vitrina(m,x,h+.037,w*.719,2.346,detalle,claro,M.grocers,1,.48,true)
  cartel(m,'BODEGA SÁNCHEZ',x,h+3.066,.123,w*.914,.561,burdeos)
  if(detalle){
    paño(m,x,h+2.693,.072,w*.914,.23,burdeos)
    letters(m,'DESPACHO DE VINOS',[x,h+2.69,.097],[1,0],w*.809,.163,claro)
    const u=x-.28*w
    paño(m,u,h+1.193,.185,.807,2.268,claro)
    for(const [j,l] of ['MIEL','ACEITE','VINOS','QUESOS'].entries())
      letters(m,l,[u,h+1.704-.34*j,.197],[1,0],.661,.166,burdeos)
    for(const s of [-1,1]){
      const a=x+s*(w/2-.117)
      m.tube([a,h+1.924,.047],[a,h+2.221,1.346],.016,.016,claro,M.metal,6)
    }
  }
  for(let i=0;i<n;i++){
    const a=x+w*(i/n-.5),b=a+w/n,c=i%2?crema:pardo
    const l=[a,h+2.636,.124],r=[b,h+2.636,.124],u=[a,h+2.227,1.327],v=[b,h+2.227,1.327]
    m.quad(l,u,v,r,c,M.cloth)
    m.quad(l,r,v,u,c,M.cloth)
    paño(m,(a+b)/2,h+2.171,1.327,w/n,.123,c,M.cloth)
  }
  m.box(x,h+2.222,1.342,w+.079,.052,.059,claro,M.metal)
}

function vivienda(m,w,h,top,principal,detalle){
  m.box(0,h+3.392,.137,w,.193,.31,rosa)
  const n=Math.max(2,Math.round(w/3.731)),d=w/n,y=h+5.046
  for(let i=0;i<n;i++){
    const u=d*(i+.5)-w/2,l=Math.min(d*.574,2.041)
    ventana(m,u,y,.053,l,1.614,bronce,vidrio,detalle)
    const alto=i%2?1.417:.916
    paño(m,u,y+.812-alto/2,.095,l,alto,claro,M.shutter,[0,0,l,alto])
    m.box(u,y+.859,.14,l+.122,.12,.246,claro)
    if(detalle){
      if(principal){
        for(const t of [0,.16,.32])m.box(u,y-.78+t,.296,l+.122,.039,.037,forja,M.metal)
        for(const s of [-1,1])m.box(u+s*l/2,y-.61,.24,.046,.388,.173,forja,M.metal)
      }else reja(m,u,y,.228,l+.105,1.723,forja)
    }
  }
  m.box(0,top-.074,.056,w,.149,.174,miel,M.marble)
}

export function esquinaMirlo(m,b,city,detalle){
  const {lado,calle}=b.ruiseñor
  return volumen(m,b,city,rosa,({wall,i,w,base:h,low})=>{
    if(i!==lado && i!==calle)return wall()
    wall(-w/2,w/2,low,h+3.43,crema)
    wall(-w/2,w/2,h+3.43)
    paño(m,0,(low+h+1.01)/2,.022,w,h+1.01-low,0xc3ac99,M.ashlar,[0,0,w/2,1.15])
    vivienda(m,w,h,b.height,i===lado,detalle)
    if(i===lado){
      despacho(m,.278*w,h,4.234,detalle)
      const x=-.187*w
      vitrina(m,x,h+.043,2.476,2.582,detalle,claro,M.services,3,.51,true)
      cartel(m,'COPIAS',x,h+2.976,.108,2.843,.572,claro,0x337776)
      for(const [j,tinta] of [0x00a9c8,0xe04473,0xf6b334].entries())paño(m,x+(j-1)*.92,h+2.651,.131,.921,.091,tinta)
      ventana(m,-.391*w,h+1.672,.039,1.681,1.656,claro,vidrio,detalle)
      if(detalle){
        reja(m,-.391*w,h+1.672,.168,1.789,1.763,forja)
        numero(m,x+1.519,h+2.213,'33')
        for(const u of [-2.4,-1.7,1.17])maceta(m,u,b.height,-.394,.196)
      }
    }else{
      const k=w/2-1.564
      cuarterones(m,k,h,.068,1.178,2.423,bronce,detalle)
      for(const [j,x] of [-w*.336,-.105*w,.134*w].entries()){
        ventana(m,x,h+1.715,.057,1.372,1.46,claro,vidrio,detalle)
        if(detalle){
          reja(m,x,h+1.715,.182,1.418,1.526,forja)
          if(j===2)continue
          m.box(x,h+3.195,.318,.956,.587,.418,claro,M.metal)
          m.ellipsoid(x-.176,h+3.195,.537,.235,.235,.034,gris,M.metal,9,6)
        }
      }
      paño(m,1.05-w/2,h+3.047,.118,1.746,.481,claro)
      letters(m,'RUISEÑOR',[1.05-w/2,h+3.023,.133],[1,0],1.558,.281,forja)
      if(detalle)numero(m,k-.945,h+2.296,'1')
    }
  })
}

// Dos viviendas entre medianeras. En el 9 el mirador y el pilar se
// adelantan al portón. En el 5 y el 7 queda el rótulo de la mueblería.
export function mueblesRuiseñor(m,b,city,detalle){
  const {lado,mirador,pilar}=b.ruiseñor
  return volumen(m,b,city,miel,({wall,i,w,base:h,low})=>{
    if(i!==lado)return wall()
    const alto=h+3.243
    wall(-w/2,w/2,low,alto,mirador?0x9a6d55:gris,M.brick)
    wall(-w/2,w/2,alto,b.height,0xd3c09d,M.ashlar)
    if(mirador){
      m.box(0,alto+.073,.483,w,.271,1.192,miel,M.marble)
      for(const s of [-1,1]){
        const a=s*w*.251
        paño(m,a,h+1.374,.022,w*.425,2.882,0x554f4b,M.shutter,[0,0,4,3])
        if(detalle)paño(m,a,h+1.374,.069,w*.425,2.882,gris,M.rejilla,[0,0,34,25])
      }
      m.box(0,(low+alto)/2,pilar,.581,alto-low,.547,0xa96a47,M.brick)
      m.box(0,(alto+b.height)/2,.497,w*.807,b.height-alto,1.049,0xd7bd96,M.ashlar)
      const y=alto+1.694
      ventana(m,0,y,1.034,w*.716,2.518,bronce,vidrio,detalle,8,true)
    }else{
      const ancho=w*.674,x=-w*.12
      for(const s of [-1,1]){
        const u=s*.247*w
        ventana(m,u,alto+1.573,.054,1.456,1.521,claro,vidrio,detalle)
        if(detalle)reja(m,u,alto+1.573,.212,1.52,1.627,forja)
      }
      const u=w*.343
      cuarterones(m,u,h,.078,1.316,2.443,bronce,detalle)
      m.at(pose(x,h,0),()=>muebles(m,{title:'MUEBLES'},ancho,3.184,detalle))
      m.box(ancho/2+x,h+2.378,.652,.106,1.774,1.269,claro,M.metal)
      if(detalle){
        numero(m,u+.921,h+2.263,'7')
        for(const s of [-1,1])m.at(pose(ancho/2+x+s*.063,h+2.378,.714,-s*Math.PI/2),()=>{
          for(const [i,t] of [...'MUEBLES'].entries())letters(m,t,[0,.687-i*.224,.01],[1,0],.334,.182,forja)
        })
      }
    }
    m.box(0,b.height-.083,.062,w,.168,.218,claro)
  })
}
