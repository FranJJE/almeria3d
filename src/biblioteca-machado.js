import { M } from './mesh.js'
import { pose } from './math.js'
import { flag } from './brisa.js'
import { letters } from './lettering.js'
import { edificio } from './fincas.js'
import { volumen, paño } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'

const ladrillo=0xd6a686,plomo=0x464445,marmol=0xe6ded4,cerco=0x8c766b,persiana=0xe4c6a9
const vidrio=0x57616a,claro=0xf6ebdc

// Las oficinas del 23 tienen dos puertas independientes bajo el vuelo.
// Los paneles y los avisos de papel se distinguen al pasar a pie.
function registro(m,w,base,detalle){
  const n=w>14?6:4,mod=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*mod,puerta=Math.abs(i+.5-n/2)<.6
    m.at(pose(x,base,0),()=>{
      const u=mod*.621
      if(puerta){
        paño(m,0,1.485,.047,u+.19,2.95,plomo,M.metal)
        paño(m,0,1.238,.057,u,2.462,cerco,M.metal)
        for(const s of [-1,1]){
          paño(m,s*u*.251,1.291,.073,u*.478,2.277,vidrio,M.window)
          if(detalle)m.box(s*.114,1.097,.151,.033,.617,.131,marmol,M.chrome)
        }
        m.box(0,.067,.196,u+.161,.147,.372,0xc3b5ae,M.granito)
        if(detalle)for(const s of [-1,1]){
          m.box(s*(u/2+.083),1.481,.098,.126,2.973,.286,cerco,M.metal)
          m.box(s*(u/2+.083),1.474,.237,.081,2.943,.037,marmol,M.marble)
        }
      }else{
        paño(m,0,1.832,.047,u,1.941,plomo,M.metal)
        paño(m,0,1.832,.061,u-.122,1.825,0x697471,M.window)
        if(detalle)for(const s of [-1,1]){
          const v=s*u*.217
          paño(m,v,1.814,.073,u*.376,1.499,s===1?0xb5c9ca:0xb7af94)
          for(const j of [0,1,2])paño(m,v,2.13-j*.379,.079,u*.293,.308,claro)
        }
      }
      ventana(m,0,4.876,.077,mod*.736,1.416,plomo,vidrio,detalle,2)
      paño(m,0,5.246,.173,mod*.679,.552,persiana,M.shutter)
    })
  }
  m.box(0,3.524,.092,w,.182,.334,marmol,M.marble)
  m.post(0,4.14,.522,2.187,.036,cerco,M.metal,6,.019)
  m.at(pose(0,6.314,.522,.718),()=>flag(m,0,0,0,1.249,.913,[0xb12625,0xecc052,0xb12625],{stripe:.25}))
  if(!detalle)return
  const x=-mod*.921
  paño(m,x,1.952,.061,.551,.547,0x963839,M.metal)
  letters(m,'23',[x,1.983,.071],[1,0],.46,.27,claro)
  paño(m,x,1.472,.066,.551,.341,0xead8a8)
  for(const [j,l] of ['GOBIERNO','DE ESPAÑA'].entries())
    letters(m,l,[x,1.531-j*.103,.078],[1,0],.509,.083,plomo)
}

function toldo(m,x,y,w){
  const n=15
  for(let j=0;j<n;j++){
    const u=x+w*(j/n-.5),r=u+w/n,c=j%2?0x5a6e53:0xd9cd9f
    m.quad([u,y,.25],[u,y-.34,.746],[r,y-.34,.746],[r,y,.25],c,M.cloth)
    paño(m,(u+r)/2,y-.43,.746,r-u,.181,c,M.cloth)
  }
  m.box(x,y+.017,.327,w+.146,.07,.131,claro,M.metal)
}

function altas(m,w,h,detalle){
  const n=w>14?6:3,dx=w/n,dy=h/6
  for(let j=0;j<6;j++)for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*dx,y=dy*(j+.519)
    const ancho=dx*.637,alto=1.432
    paño(m,x,y,.026,ancho+.223,alto+.203,0x935c42)
    ventana(m,x,y,.069,ancho,alto,plomo,vidrio,detalle,2)
    const f=j===0 && i===0?.266:((j*7+i*19)%4+1)*.243
    paño(m,x,y+.647*(1-f),.152,ancho-.114,1.282*f,persiana,M.shutter)
    if(!detalle)continue
    for(const s of [-1,1]){
      paño(m,x+s*(ancho/2+.31),y,.046,.066,alto+.563,0xb97e60)
      paño(m,x,y+s*(alto/2+.28),.046,ancho+.653,.079,0xb97e60)
    }
    if(j===1 && i>=3)toldo(m,x,y+.71,ancho+.142)
    if(j===2 || (j<5 && (i+3*j)%4===1)){
      const a=x-ancho*.498,b=y-.666
      m.box(a,b,.297,.833,.599,.448,0xcebba4,M.metal)
      paño(m,a,b,.528,.641,.414,0x695e52,M.shutter)
      m.box(a+.297,b,.531,.128,.462,.026,claro,M.metal)
    }
  }
}

function oficinas(m,b,city,detalle,indice){
  const h=b.height,bajo=6.522
  return volumen(m,b,city,ladrillo,({i,w,wall,base,low})=>{
    if(i!==indice){
      wall(-w/2,w/2,low,h,ladrillo,M.buffBrick)
      if(w>12)for(let k=0;k<6;k++)for(const x of [-.288,.281])
        ventana(m,x*w,bajo+(k+.5)*(h-bajo)/6,.054,1.969,1.286,plomo,vidrio,false)
      return
    }
    wall(-w/2,w/2,base+.433,base+3.683,marmol,M.marble)
    wall(-w/2,w/2,base+3.683,bajo,ladrillo,M.buffBrick)
    wall(-w/2,w/2,low,base+.433,cerco,M.granito)
    registro(m,w,base+.106,detalle)
    const vuelo=city.survey?1.128:.732,alto=h-bajo
    m.box(0,bajo+alto/2,vuelo/2,w,alto,vuelo,ladrillo,M.plaster)
    paño(m,0,bajo+alto/2,vuelo+.009,w,alto,ladrillo,M.buffBrick,[0,0,w/3.2,alto/3.2])
    m.box(0,bajo-.116,vuelo/2,w+.078,.232,vuelo+.089,0xb98a6e,M.plaster)
    m.box(0,h-.049,vuelo/2,w+.076,.146,vuelo+.098,marmol,M.marble)
    m.at(pose(0,bajo,vuelo),()=>altas(m,w,alto,detalle))
  },h,0xaf8c75)
}

export function machado23(city){
  return edificio(city,{nombre:'',real:[332.7,444.71,6],local:[344.57,457.88,3],alto:25.37,dibuja:oficinas})
}
