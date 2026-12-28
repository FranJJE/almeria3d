import { letters } from './lettering.js'
import { contorno, paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const arcilla=0x9c503a,crema=0xe6cfab,cal=0xf5ebd7,aluminio=0xc4bdb2,azul=0x243b69
const rojo=0xb33024,gris=0x635b56,carmin=0x84392b,vidrio=0x555c60

// En el 85, naves de una altura con el acceso del taller entre dos
// ventanas altas. El zócalo azul dobla la esquina de Madrid.
function tallerVargas(m,t,w,h,detalle){
  const r=2.465
  paño(m,0,2.127,.027,w,4.935,cal)
  paño(m,0,.331,.042,w,1.249,azul)
  for(const s of [-1,1]){
    const x=s*7.274
    ventana(m,x,2.183,.087,3.966,1.137,gris,0x353942,detalle,5)
    paño(m,x,2.183,.176,3.916,1.153,0x363539,M.rejilla,[0,0,42,15])
    m.box(s*(r+.131),1.943,.086,.286,4.522,.228,azul,M.metal)
    for(const k of [-1,1]){
      const u=s*(r+.269),v=u+s*2.35
      const a=k<0?1.291:2.616
      m.tri([u,a,.081],[v,a,.081],[u,a+k*1.319,.081],rojo,M.paint)
    }
  }
  paño(m,0,1.8,.056,2*r,4.031,0x3f506b,M.shutter,[0,0,2*r,4])
  m.box(0,4.743,.173,14.618,1.758,.283,aluminio,M.metal)
  paño(m,0,5.104,.328,14.472,.943,cal)
  paño(m,0,4.271,.328,14.472,.713,azul)
  letters(m,'ELECTROMECÁNICA',[0,5.098,.347],[1,0],13.36,1.024,azul)
  letters(m,'TALLERES VARGAS CASTILLO',[0,4.291,.348],[1,0],12.74,.61,cal)
  if(detalle){
    paño(m,.189,1.456,.09,.148,.113,aluminio,M.metal)
    paño(m,r+.886,3.393,.098,.563,.421,azul)
    letters(m,'85',[r+.886,3.393,.107],[1,0],.436,.376,cal)
  }
  return true
}

function nave({m,i,w,top,y,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,i===0?cal:0xd19b82)
  const base=cota(0)
  if(i===1){
    paño(m,0,(y+base+1.013)/2,.022,w,base+1.013-y,azul)
    for(const x of [-3.621,3.221])ventana(m,x,base+2.251,.03,3.921,1.201,gris,vidrio,detalle,6)
  }
  m.box(0,top-.161,.041,w+.052,.228,.273,carmin,M.brick)
}

function bajos({m,w,y,nivel,filas,cota,semilla,detalle},piedra){
  const color=piedra?0xd9c7af:0xeadaad
  paño(m,0,(y+nivel)/2,0,w,nivel-y,color,M.ashlar,[0,0,w/3,1.33])
  let a=0
  for(let i=0;i<=(filas?.length||0);i++){
    const b=filas?.[i]?.l??w
    if(b-a>2.047){
      const n=Math.max(1,Math.round((b-a)/4.267)),d=(b-a)/n
      for(let j=0;j<n;j++){
        const x=a+(j+.5)*d-w/2,h=cota(x)
        paño(m,x,(h+y+.693)/2,.021,d,h+.693-y,piedra?0x8c7d72:carmin)
        if((semilla+i+j)%3===1 || piedra){
          const l=Math.min(d-.879,2.249)
          ventana(m,x,h+1.873,.042,l,1.311,gris,vidrio,detalle)
          paño(m,x,h+1.873,.136,l,1.311,0x3c3936,M.rejilla,[0,0,l*12,18])
        }else{
          const l=d-.634
          paño(m,x,h+1.387,.046,l,3.312,gris,M.metal)
          paño(m,x,h+1.386,.067,l-.154,3.107,semilla%2?0xa29889:0x9a6850,M.shutter,[0,0,l,3])
        }
      }
    }
    a=filas?.[i]?.r
  }
  m.box(0,nivel-.093,.133,w,.179,.318,cal,M.marble)
}

// Las plantas de los años setenta se leen como bandas verticales.
// En los recodos estrechos se ve sólo el testero de ladrillo. Reservar
// los equipos de aire y los herrajes de las terrazas para el primer plano.
function viviendas(datos,tipo){
  const {m,b,w,base,top,nivel,semilla,detalle}=datos
  const torre=tipo==='torre',lima=tipo==='lima',madrid=tipo==='madrid'
  const alto=b.minHeight?base:nivel
  if(!b.minHeight)bajos(datos,tipo==='portal'||lima||madrid)
  if(top-alto<2.5)return
  const pisos=Math.round((top-alto)/3.135),h=(top-alto-.222)/pisos
  const n=w>2.221?Math.max(1,Math.round(w/(torre?3.23:3.707))):0
  paño(m,0,(top+alto)/2,0,w,top-alto,torre || lima?arcilla:crema,torre || lima?M.brick:M.plaster,
    [0,0,w/3.104,(top-alto)/3.104])
  for(let k=0;k<n;k++){
    const paso=w/n,x=(k+.5-n/2)*paso,canto=(k===0 || k===n-1)
    const d=paso-(torre?.624:.49),galeria=torre && !canto && (k+semilla)%4===1
    const mirador=tipo==='portal' && datos.i===2 && k%2===1
    const z=galeria?.437:mirador?.352:lima && canto?.275:.078
    const acabado=lima && !canto?0xca846d:torre && k%2===0?0xc6a980:crema
    if(torre || canto || !lima)m.box(x,(top+alto)/2,z/2,d,top-alto,z,acabado,M.plaster)
    for(let i=0;i<pisos;i++){
      const y=alto+i*h,key=(i*17+k*5+semilla)%19
      const terraza=mirador || galeria && key%3!==0
      const l=mirador?1.831:galeria?d-.164:Math.min(d-.252,canto && !torre?1.359:1.858)
      const altura=terraza?2.387:1.539,c=y+h-.563-altura/2
      ventana(m,x,c,z+.021,l,altura,cal,vidrio,detalle && (i<4 || galeria),galeria?3:2)
      if(!terraza){
        const cortina=Math.min(altura-.102,.193+key*.103)
        paño(m,x,c+(altura-cortina)/2,z+.11,l-.087,cortina,key%2?aluminio:0xe3d5bf,M.shutter,[0,0,l,cortina])
      }else if(mirador){
        const metal=0x5d5644
        m.box(x,y+.073,z+.135,l+.437,.156,.512,cal,M.marble)
        if(detalle){
          reja(m,x,y+.556,z+.344,l+.294,.804,metal)
          for(const s of [-1,1])m.box(x+s*(l+.294)/2,y+.557,z+.195,.053,.829,.323,metal,M.metal)
          paño(m,x,y+2.146,z+.129,l,.498,aluminio,M.shutter,[0,0,l,.498])
        }else paño(m,x,y+.556,z+.353,l+.294,.804,metal,M.rail)
      }else{
        m.box(x,y+.051,z+.222,d,.175,.587,cal,M.marble)
        paño(m,x,y+.613,z+.47,d,1.064,0xc0ad8e,M.rail,[0,0,d,1])
        if(detalle)m.box(x,y+1.112,z+.474,d,.053,.092,gris,M.metal)
      }
      if(detalle && !terraza && key%7===1){
        m.box(x,y+.514,z+.198,.936,.568,.418,cal,M.metal)
        paño(m,x-.064,y+.523,z+.416,.702,.398,gris,M.rejilla,[0,0,9,5])
      }
    }
  }
  if(torre)for(let k=0;k<=n && n>0;k++){
    const x=(k-n/2)*w/n
    m.box(x,(top+alto)*.5,.161,.371,top-alto,.393,arcilla,M.brick)
  }
  m.box(0,top-.088,.074,w+.068,.184,.314,cal,M.marble)
}

export function bloquesTagarete(city,finca){
  function vestir(x,z,tipo,lados){
    const b=finca(x,z)
    if(!b)return
    const frente=tipo==='nave'?nave:datos=>viviendas(datos,tipo)
    b.frentesCentro??=[]
    for(const lado of lados || contorno(b).keys())b.frentesCentro[lado]=frente
    return b
  }
  if(!city.survey){
    vestir(1245.18,592.19,'lima',[3])
    vestir(1264.46,582.26,'torre',[0,3])
    return
  }
  const bajo=vestir(1269.12,575.31,'torre')
  const madrid=vestir(1300.39,567.94,'madrid')
  vestir(1265.39,575.97,'torre')
  vestir(1300.23,567.91,'torre')
  vestir(1257.68,536.49,'lima',[2,3])
  vestir(1273.29,528.79,'lima',[0,2,4])
  const portal=vestir(1276.2,608.1,'portal',[0,1,2])
  const taller85=vestir(1297.9,604.3,'nave')
  const taller=taller85 && alta(city,taller85,0,.118,24.802,'repair','Talleres Vargas Castillo','85',tallerVargas,'Calle Ferrocarril')
  const puerta=(b,i,u,num,calle)=>{
    if(b)return alta(city,b,i,u-1.487,u+1.487,'door','',num,undefined,calle)
  }
  const ochentaYTres=puerta(portal,2,9.341,'83','Calle Ferrocarril')
  const trece=puerta(bajo,5,14.495,'13','Leandro Fernández de Moratín')
  puerta(bajo,4,16.341,'54','Calle Lima')
  puerta(madrid,1,9.738,'51','Avenida de Madrid')
  puerta(madrid,1,27.072,'53','Avenida de Madrid')
  return {taller,ochentaYTres,trece}
}
