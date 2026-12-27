import { letters } from './lettering.js'
import { arco, volumen } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'
import { compressor, coolingShade, panel, windowFrame } from './viviendas.js'

const cal=0xfffbef,crema=0xe6d9c6,metal=0xa7a6a0,reja=0x323838
const verde=0x658856,ocre=0xc59849,teja=0xb85244
const telas=[0xd5b587,0x597457,0x678884,0x914934]

function terraza(m,x,y,w,c,n,k,detalle){
  const cerrada=k%4===0 || n===20 && k%3===0
  const borde=n===9?verde:n===19?ocre:n===20?teja:c
  const baranda=n===9 || n===19?.569:.188,v=.842
  m.box(x,y-.111,v*.5,w,.218,v,borde,M.plaster)
  if(!detalle){
    panel(m,x,y,v,w,1.016,borde,M.veranda)
    return
  }
  m.box(x,y+baranda*.5,v,w,baranda,.091,borde,M.plaster,false)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.061)
    m.box(u,y+baranda*.5,v*.5,.11,baranda,v,borde,M.plaster,false)
    m.box(u,y+.513,v,.047,1.021,.052,reja,M.metal)
    m.box(u,y+1.016,v*.5,.049,.048,v,reja,M.metal)
  }
  panel(m,x,y+baranda,v,w-.053,1.031-baranda,reja,M.rail,[0,0,w,1])
  m.box(x,y+1.027,v,w+.014,.049,.046,reja,M.metal)
  if(cerrada)windowFrame(m,x,y+1.04,v-.113,w-.143,1.474,k,false)
  else if(k%7===1)coolingShade(m,x,y+2.599,.099,w-.083,telas[k%4],1.118)
}

function viviendas(m,{n,color,ejes,balcones=[]},w,arriba,abajo,pisos,detalle){
  const alto=(arriba-abajo-.482)/pisos,ancho=w/ejes
  if(n===20 || n===22){
    for(let i=1;i<ejes;i++)panel(m,(i-ejes/2)*ancho,abajo,.012,.033,arriba-abajo,crema)
  }
  for(let j=0;j<pisos;j++){
    const piso=abajo+j*alto
    if(n===20 || n===22)panel(m,0,piso,.012,w,.037,crema)
    for(let i=0;i<ejes;i++){
      const x=ancho*(i+.5-ejes*.5),balcon=balcones.includes(i),k=n*23+j*7+i+13
      const d=Math.min(ancho*(balcon?.622:.579),2.088)
      const y=piso+(balcon?.076:.813),h=Math.min(alto-.265,balcon?2.185:1.393)
      if(detalle){
        windowFrame(m,x,y,.048,d,h,k)
        if(!balcon && k%9===1 && ancho>2.219)compressor(m,x+.179,y-.393,.054,k)
        if(!balcon && k%17===2)coolingShade(m,x,y+h+.131,.048,d+.211,telas[j%4])
      }else panel(m,x,y,.044,d,h,k%4?0x536371:crema,k%4?M.window:M.shutter)
      if(balcon)terraza(m,x,piso,ancho-.131,color,n,k,detalle)
    }
  }
  m.box(0,arriba-.092,.071,w,.176,.282,n===9 || n===20?teja:crema,M.plaster)
  if(n===9 || n===20)panel(m,0,arriba-.595,.022,w,.443,n===9?verde:teja)
}

function bajo(m,b,i,w,y,alto,n,detalle){
  // Las puertas y comercios registrados se dibujan mediante drawFronts.
  // Los tramos que dejan libres se reparten entre locales y cocheras.
  const filas=b.facades?.get(i)||[]
  const fin=Math.min(y+3.051,alto-.152)
  let izda=0
  for(const t of [...filas,{l:w}]){
    const l=izda,r=t.l,h=fin-y,d=r-l
    izda=t.r
    if(d<1.453 || h<2.175)continue
    const count=Math.ceil(d/5.153),ancho=d/count
    for(let j=0;j<count;j++){
      const x=l+ancho*(j+.5)-w/2,a=ancho-.394
      const garaje=n===3 || (j+n)%3===1 && n!==20 && n!==4
      const color=n===1?0x48664c:garaje?0x8e8377:0x5b625b
      panel(m,x,y-.352,.036,a+.118,h+.409,reja)
      if(n===4){
        panel(m,x,y-.112,.057,a,h+.112,0xa69e8e,M.services,[.081,.251,.951,.491])
        m.box(x,y+h+.073,.081,a+.122,.277,.098,0x956b4b,M.metal)
        continue
      }
      panel(m,x,y-.312,.057,a,h+.312,color,garaje?M.shutter:M.window,[0,0,a,h])
      if(!detalle)continue
      if(garaje)panel(m,x,y+.107,.084,a,.056,metal,M.metal)
      else{
        panel(m,x,y+.054,.08,a,h-.087,reja,M.rail,[0,0,a,.943])
        panel(m,x,y+1.077,.089,a,.066,metal,M.metal)
        panel(m,x,y+h*.788,.094,a,.067,metal,M.metal)
      }
    }
  }
}

// En la esquina con Carreterías el frente es mucho más bajo que el
// del 4. La entrada queda entre tres huecos de arco y un único balcón.
function carreterias(m,w,base,techo,detalle){
  const fondo=0xeedfbf,banda=0xa59476,zocalo=0x9cbaba,marco=0x535254
  panel(m,0,base-.541,.016,w,3.994,cal,M.plaster)
  panel(m,0,base-.511,.024,w,1.464,zocalo,M.porcelain,[0,0,5,1.3])
  for(const s of [-1,1]){
    const x=s*(w/2-.165)
    m.box(x,techo*.508,.04,.268,techo+.379,.148,banda,M.plaster)
  }
  for(const [x,r] of [[-2.324,.721],[1.102,.704],[2.538,.592]]){
    const y=base+1.689
    panel(m,x,base+.268,.033,r*2,1.444,marco,M.metal)
    panel(m,x,base+.334,.051,r*2-.094,1.36,0x48616a,M.window)
    const punto=i=>[x+Math.cos(i*Math.PI/12)*r,y+Math.sin(i*Math.PI/12)*r,.042]
    for(let i=0;i<12;i++)m.tri(punto(i),punto(i+1),[x,y,.042],0x384750,M.window)
    arco(m,x,y,.044,r,.046,marco,12)
    if(detalle){
      panel(m,x,base+1.443,.063,r*2,.056,marco,M.metal)
      panel(m,x,base+.364,.068,.046,1.357,marco,M.metal)
    }
  }
  panel(m,-.576,base-.227,.052,1.421,3.024,0x312c2c,M.metal)
  panel(m,-.576,base+.034,.077,1.374,2.724,marco,M.rail,[0,0,1.359,.9])
  panel(m,w/2-.262,base+2.287,.195,.329,.255,0x354c63,M.porcelain)
  letters(m,'5',[w/2-.262,base+2.417,.205],[1,0],.255,.238,cal)
  const y=techo-2.661
  for(const s of [-1,1]){
    const x=.826*s
    panel(m,x,y-.087,.018,1.497,2.141,fondo)
    huecoAlto(m,x,y,detalle)
    m.box(x,y+2.093,.103,1.527,.106,.23,banda,M.plaster)
  }
  m.box(0,y-.081,.337,4.163,.156,.781,banda,M.plaster)
  panel(m,0,y,.7,4.057,.947,reja,M.rail,[0,0,4,.872])
  m.box(0,y+.944,.716,4.146,.047,.044,reja,M.metal)
  for(const s of [-1,1])m.box(s*2.045,y+.944,.36,.049,.048,.722,reja,M.metal)
  m.box(0,techo-.061,.08,w+.017,.159,.319,banda,M.plaster)
  m.box(0,y-.427,.058,w,.146,.187,banda,M.plaster)
  if(detalle){
    const d=w-.72,h=y-.65
    m.box(0,h,.224,d,.202,.332,0xd7d4be,M.cloth)
    for(let i=0;i<26;i++){
      const x=d*((i+.5)/26-.5)
      m.tri([x-d/51,h-.088,.389],[x+d/51,h-.088,.389],[x,h-.174,.392],cal,M.cloth)
    }
  }
}

function huecoAlto(m,x,y,detalle){
  if(detalle)windowFrame(m,x,y,.033,1.102,1.935,Math.round(9+x),false)
  else panel(m,x,y,.033,1.102,1.935,0x69767a,M.window)
}

// La finca baja a la salida de Andrés Cassinello conserva recercados,
// guardapolvos, reja y cornisa. A su lado sobresale el bloque amarillo.
function esquina(m,w,base,techo,detalle){
  const ribete=0x974b36,faja=0xc28554
  for(const [u,puerta] of [[-.233,false],[.239,true]]){
    const x=u*w,y=base+(puerta?-.14:.826),alto=base+2.867-y,d=puerta?1.013:1.22
    panel(m,x,y-.075,.026,d+.149,alto+.21,ribete)
    panel(m,x,y,.042,d,alto,puerta?0x713926:0x4c5c6b,puerta?M.iroko:M.window)
    if(detalle){
      if(!puerta)panel(m,x,y,.108,d,alto,reja,M.rail,[0,0,d,1])
      for(const s of [-1,1]){
        m.box(x+s*(d/2+.103),base+1.417,.075,.148,3.376,.123,faja,M.plaster)
        m.tube([x,base+3.39,.128],[x+s*(d/2+.224),base+3.07,.128],.072,.066,ribete,M.plaster,4)
      }
      m.box(x,base+3.297,.14,.181,.319,.19,ribete,M.plaster)
    }
  }
  panel(m,0,base+2.123,.041,.32,.231,0x354c63,M.porcelain)
  letters(m,'18',[0,base+2.242,.058],[1,0],.238,.197,cal)
  for(const s of [-1,1])m.box(s*(w-.174)*.5,techo*.429,.061,.17,techo*1.097,.142,ribete,M.plaster)
  m.box(0,techo-.191,.101,w,.159,.248,ribete,M.plaster)
  m.box(0,techo-.351,.101,w,.106,.29,faja,M.plaster)
}

export function frentePavia(ficha){
  const {n,color,i:principal,ejes}=ficha
  return (m,b,city,detalle)=>volumen(m,b,city,color,({i,x,z,w,yaw,low,base,wall})=>{
    const techo=b.height,sube=b.minHeight>0
    const aqui=i===(sube?ficha.arriba:principal)
    const ladrillo=[1,4,8,9,15,26,28].includes(n)
    wall(-w/2,w/2,low,techo,color,ladrillo?M.exposed:M.plaster)
    if(!aqui){
      if(w<3 || city.buildingAt(x-.98*Math.sin(yaw),z+.98*Math.cos(yaw),0,1.73))return
      const inicio=sube?low:base+.329
      const pisos=Math.max(1,Math.round((techo-inicio)/3.2))
      panel(m,0,inicio,.009,w,techo-inicio-.205,0xe3d6c3,M.veranda,
        [0,0,Math.max(1,Math.round(w/8.2)),pisos*.5])
      return
    }
    if(n===5)return carreterias(m,w,base,techo,detalle)
    if(n===18)return esquina(m,w,base,techo,detalle)
    if(n===22)panel(m,0,low,.018,w,3.376-low,0xa54e3f)
    if(!sube)bajo(m,b,i,w,base,techo,n,detalle)
    const inicio=sube?low:n===31?base+3.45:3.654
    if(techo-inicio<2.758)return
    const pisos=Math.max(1,Math.round((techo-inicio)/3.086))
    viviendas(m,ficha,w,techo,inicio,pisos,detalle)
    if(!detalle)return
    if(ejes>2 && !sube)panel(m,0,3.338,.122,w,.186,tint(color,.925))
    if(n===31){
      m.box(-w/2+.227,4.528,.941,.458,2.284,.187,cal,M.metal)
      for(const [j,l] of [...'FARMACIA'].entries())
        letters(m,l,[-w/2+.227,5.489-j*.267,1.044],[1,0],.327,.369,0xb22c2f)
    }
  })
}
