import { letters } from './lettering.js'
import { paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { drawFronts } from './tiendas.js'

const rosa=0xf5c1a8,sombra=0xd59f83,gres=0xaa5e47,cal=0xfcf5e9,bronce=0x493d39

function vidrio(m,x,y,z,w,h,detalle,n=2){
  paño(m,x,y,z,w,h,bronce,M.metal)
  paño(m,x,y,z+.016,w-.11,h-.125,0x829e9d,M.window)
  if(!detalle)return
  for(let i=1;i<n;i++)paño(m,x+w*(i/n-.5),y,z+.036,.055,h,bronce,M.metal)
  const filas=Math.max(2,Math.round(h/.954))
  for(let j=1;j<filas;j++)paño(m,x,y+h*(j/filas-.5),z+.04,w,.046,bronce,M.metal)
}

function saetera(m,x,y,w,h,detalle){
  m.box(x,y,.031,w+.213,h+.244,.157,sombra,M.plaster)
  vidrio(m,x,y,.127,w,h,detalle)
  paño(m,x,y+h*.286,.176,w-.084,h*.413,0xe9d9c7,M.shutter)
  if(detalle)m.box(x,y-h/2,.137,w+.161,.088,.231,cal,M.marble)
}

function cartel(m){
  m.box(0,3.54,.169,2.644,.742,.106,cal)
  paño(m,-.952,3.54,.228,.674,.69,0x168762)
  for(const [w,h] of [[.135,.49],[.496,.136]])paño(m,-.951,3.54,.24,w,h,cal)
  letters(m,'CENTRO DE SALUD',[.35,3.683,.237],[1,0],1.827,.191,bronce)
  letters(m,'CIUDAD JARDÍN',[.35,3.413,.237],[1,0],1.655,.194,bronce)
}

function acceso(m,h,detalle){
  // La crujía central de vidrio queda en sombra detrás del vuelo
  // blanco. La planta alta se retranquea entre los dos cuerpos salientes.
  m.box(0,h-.159,.369,7.77,.249,1.327,rosa)
  m.box(0,h-.062,.552,7.946,.135,1.432,cal,M.marble)
  m.box(0,h-.301,.553,1.741,.057,.168,0xffe6bc,M.lamp)
  for(const s of [-1,1]){
    const x=s*5.007
    m.box(x,(h+3.643)/2,.147,3.894,h-3.643,.332,rosa)
    m.box(x,3.643,.331,3.982,.145,.795,cal,M.marble)
    m.box(s*3.161,1.69,.13,.286,4.081,.383,rosa)
    m.box(s*6.586,1.69,.123,.414,4.081,.362,rosa)
    m.at(pose(x,0,.305),()=>saetera(m,0,5.75,1.098,3.355,detalle))
    m.box(x,1.836,.015,3.126,3.542,.075,sombra)
    paño(m,s*6.092,2.276,.065,.253,1.522,bronce)
    saetera(m,s*8.15,5.983,1.116,1.776,detalle)
  }
  m.box(0,3.764,.017,5.975,8.059,.047,sombra)
  vidrio(m,0,5.619,.095,5.308,3.236,detalle,7)
  vidrio(m,0,1.683,.083,5.117,3.223,detalle,6)
  m.box(0,.091,.215,5.234,.169,.644,cal,M.granito)
  if(detalle){
    for(const s of [-1,1])m.box(s*.244,1.249,.191,.054,.612,.137,bronce,M.metal)
    for(const x of [-1.59,1.59])m.box(x,1.672,.15,.111,3.211,.117,bronce,M.metal)
  }
  cartel(m)
}

function testero(m,w,base,detalle,trasera){
  const k=w/22
  for(const s of [-1,1]){
    const x=s*5.177*k
    saetera(m,x,5.61,1.131,3.146,detalle)
    saetera(m,s*8.376*k,5.812,1.119,2.012,detalle)
    vidrio(m,s*6.776*k,2.596,.034,5.41*k,.791,detalle,4)
    if(trasera){
      m.box(x,5.514,.21,3.926,4.971,.421,rosa)
      m.at(pose(x,0,.422),()=>saetera(m,0,5.69,1.152,3.329,detalle))
      m.box(x,3.164,.331,3.982,.166,.782,cal,M.marble)
    }
    vidrio(m,s*2.087,5.837,.057,.954,3.971,detalle)
  }
  vidrio(m,0,base+1.946,.029,5.048,3.582,detalle,5)
  m.box(0,3.769,.165,5.162,.19,.427,cal,M.marble)
  if(detalle)for(let i=-13;i<=13;i++)paño(m,i*.183,1.729,.121,.046,3.176,bronce,M.metal)
}

function centroSalud(m,b,city,detalle){
  return volumen(m,b,city,rosa,({i,w,base,wall,low})=>{
    if(b.minHeight){
      const h=b.height-b.minHeight
      wall()
      m.box(0,b.height-.078,-.017,w,.136,.181,rosa)
      if(w>6.71){
        for(const s of [-1,1])saetera(m,w*.293*s,b.minHeight+h*.466,1.084,2.268,detalle)
      }else if(w>1.92){
        vidrio(m,0,b.minHeight+h*.463,.049,w*.419,h*.68,detalle)
      }
      return
    }
    wall(-w/2,w/2,low,.498,gres,M.tile)
    wall(-w/2,w/2,.498,b.height,rosa)
    if(i===3)acceso(m,b.height,detalle)
    else testero(m,w,base,detalle,i===1)
    if(detalle)for(const s of [-1,1]){
      const x=w*.399*s
      m.box(x,b.height+.281,.009,3.597,.051,.056,bronce,M.metal)
      for(let j=-1;j<2;j++)m.box(x+1.748*j,b.height+.153,.014,.042,.355,.054,bronce,M.metal)
    }
  },b.height,0xc69080)
}

function farmacia(m,b,city,detalle){
  const y=city.land.base(b.cx,b.cz)
  volumen(m,b,city,cal,({i,w,base,wall})=>{
    wall()
    if(i===0){
      const u=-w*.343
      m.box(u,3.772,.17,.923,8.35,.352,0xf5f2eb)
      vidrio(m,u,4.257,.36,.469,1.954,detalle,1)
      vidrio(m,u,6.717,.36,.469,1.414,detalle,1)
      for(const s of [-1,1]){
        const x=2.652+3.038*s
        saetera(m,x,5.364,s>0?2.871:1.817,2.159,detalle)
      }
      m.box(3.416,3.65,.252,10.664,.179,.633,cal,M.marble)
      m.box(2.946,3.52,.332,2.958,.104,.354,0xfff1bc,M.lamp)
      m.box(-3.639,1.323,.032,2.274,3.188,.144,0xcac1b2)
      vidrio(m,-3.639,1.51,.111,1.824,2.699,detalle)
      if(detalle){
        for(const s of [-1,1])m.box(-3.639+s*.102,1.176,.214,.047,.427,.126,bronce,M.metal)
        m.box(-2.267,1.669,.082,.281,.346,.134,bronce,M.chrome)
      }
    }else if(i===1){
      for(const s of [-1,1])for(let j=0;j<2;j++)saetera(m,s*.294*w,base+2.147+3.335*j,1.166,1.557,detalle)
      m.box(0,3.46,.133,w,.203,.332,cal)
    }
  },b.height,0xd1beb1)
  for(const fila of b.facades.values())drawFronts(m,fila,city,y+b.height,y+3.64,detalle)
  return true
}

export function plazaColon(city){
  const nombre='Ambulatorio de Ciudad Jardín'
  const bloques=city.blocks.cell(978,913)
  // Los retranqueos de las dos alas y la escalera ya están en el
  // levantamiento del último piso. Se mantienen sus 22 vértices.
  for(const b of bloques){
    if(b.name!==nombre || b.modelled || b.modelo || b.passages || Math.hypot(b.cx-978,b.cz-913)>.46)continue
    b.modelo=centroSalud
    for(const lista of b.facades?.values()||[])for(const t of lista){
      if(t.kind==='clinic')t.aliases=(t.aliases||'')+' centro de salud Ciudad Jardín plaza de España'
    }
  }
  const b=city.blocks.cell(946,933).find(t=>Math.hypot(t.cx-945.95,t.cz-932.85)<.1 &&
    !t.modelled && !t.modelo && !t.minHeight && t.facades?.get(0)?.[0].kind==='pharmacy')
  if(b){
    b.modelo=farmacia
    b.levels=2
    b.height=7.366
    const t=b.facades.get(0)[0]
    t.aliases=(t.aliases||'')+' farmacia Ciudad Jardín Castilla 14 plaza de España'
  }
}
