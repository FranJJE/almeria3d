import { entradaModa } from './escaparate-moda.js'
import { numero, toldo, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { M } from './mesh.js'
import { banderola } from './tiendas-mendez.js'
import { zapateria } from './zapaterias.js'

const calle='Calle Méndez Núñez',blanco=0xfff5df,negro=0x2d2927,madera=0x70412a
const oro=0xf9cd7d,rojo=0xc83934,pizarra=0x354037,petroleo=0x176370

function modaEstrecha(m,t,w,h,detalle){
  vitrina(m,w*.171,0,w*.583,h-.749,detalle,negro,M.showcase,1,.559)
  vitrina(m,-w*.315,0,w*.303,h-.749,detalle,negro,M.showcase,1,.219,true)
  m.box(0,h-.352,.136,w,.722,.311,negro,M.metal)
  letters(m,t.title,[0,h-.351,.299],[1,0],w-.39,.513,blanco,null,M.backlit)
  return true
}

function academia(m,t,w,h,detalle){
  const n=4,d=w/n
  paño(m,0,h*.5-.16,.027,w,h+.349,0x76513a,M.iroko)
  for(let j=0;j<n;j++){
    const x=(j-1.5)*d
    vitrina(m,x,.014,d-.287,h-.783,detalle,negro,M.services,3,.171+.21*j,j===1)
    if(!detalle || j===1)continue
    for(const a of [-1,1]){
      const u=x+a*.455,c=[petroleo,0xd78e33,rojo,0x514f8c][(j+a+1)%4]
      paño(m,u,1.45,.137,.757,1.03,blanco)
      paño(m,u,1.45,.144,.682,.953,c)
      letters(m,['A2','B1','B2','C1','C2','A1'][j+a+1],[u,1.631,.154],[1,0],.557,.397,blanco)
      for(let k=0;k<4;k++)paño(m,u,1.314-k*.064,.154,.494-.052*(k%3),.019,blanco)
    }
    paño(m,x,.411,.167,d-.16,.679,petroleo)
  }
  m.box(0,h-.379,.123,w,.733,.259,petroleo,M.metal)
  letters(m,'ANGLOPHONE',[-2.286,h-.392,.266],[1,0],4.852,.639,blanco,null,M.backlit)
  letters(m,'DOWNTOWN',[w*.248,h-.351,.266],[1,0],2.116,.267,blanco)
  if(detalle){
    numero(m,-d-.046,2.38,'18')
    banderola(m,-w*.419,h+.428,.87,.753,blanco,'INGLÉS','18',petroleo)
  }
  return true
}

function botellas(m,x,y,d){
  const n=Math.floor(d/.227)
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n*.5)*d/n,c=[0x476346,0x764b39,0x4e3124,0x94403b][i%4]
    m.post(u,y,.149,.257,.068,c,M.plain,6)
    m.post(u,y+.241,.149,.121,.043,c,M.plain,6,.026)
    paño(m,u,y+.123,.22,.115,.118,i%3?blanco:oro)
  }
  m.box(x,y-.027,.16,d,.059,.239,madera,M.iroko)
}

function bares(m,t,w,h,detalle){
  const chiton=t.number==='19',gato=t.number==='21'
  const color=chiton?0x224c41:gato?negro:0x302b2d
  const d=w/3,b=h-.792
  paño(m,0,h/2-.138,.029,w,h+.382,color,M.iroko)
  for(const s of [-1,0,1]){
    const x=s*d
    vitrina(m,x,.039,d-.174,b,detalle,negro,M.grocers,1,.473+.286*s,!s)
    if(!s || !detalle)continue
    paño(m,x,.438,.139,d-.121,.984,madera,M.iroko)
    m.box(x,.929,.164,d-.082,.104,.291,0xae784b,M.iroko)
    if(s<0){
      const c=chiton?oro:blanco
      paño(m,x,1.667,.136,.981,1.259,madera,M.iroko)
      paño(m,x,1.667,.152,.88,1.173,pizarra)
      letters(m,chiton?'CARTA':gato?'TAPAS':'BURGERS',[x,2.029,.161],[1,0],.719,.19,c)
      for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)
        paño(m,x+(j?.291:-.1),1.608+i*.167,.171,j?.09:.449-.063*i,.019,blanco)
      paño(m,x,1.292,.171,.437,.048,c)
    }else if(chiton || gato){
      for(const y of [1.052,1.474])botellas(m,x,y,d-.21)
    }else{
      // Pan redondo y queso sobre los platos de la repisa.
      for(let i=-1;i<=1;i++){
        const u=x+i*.456
        m.post(u,.993,.128,.043,.194,blanco,M.marble,9)
        m.ellipsoid(u,1.092,.128,.138,.059,.137,0xe2a447,M.plaster,8,4)
        m.post(u,1.118,.128,.071,.149,0x6e3c2a,M.plaster,9)
        m.box(u,1.187,.128,.261,.029,.242,oro,M.plaster)
        m.ellipsoid(u,1.243,.128,.142,.082,.14,0xd58b38,M.plaster,8,4)
      }
    }
  }
  const nombre=chiton?'CHI · TÓN':gato?'EL GATO DEL CABO':'IMPASTO'
  m.box(0,h-.389,.103,w,.772,.21,color,M.metal)
  letters(m,nombre,[chiton?-1.446:0,h-.374,.219],[1,0],w*.494,.558,chiton?oro:blanco,null,M.backlit)
  if(!detalle)return true
  const u=w/2-.224
  if(gato)toldo(m,0,h+.264,w-.198,2.391,negro,'EL GATO DEL CABO')
  if(chiton){
    letters(m,'SPEAKEASY',[w*.269,h-.363,.219],[1,0],2.258,.262,oro)
    banderola(m,-u,h+.337,.766,.662,negro,'CHI','TÓN',oro)
  }else if(!gato){
    banderola(m,u,h+.182,.927,.825,rojo,'IMPASTO','BURGERS')
    m.box(0,b+.029,.218,w-.176,.052,.045,0xffd98f,M.lamp)
  }
  numero(m,d*.496,2.249,t.number)
  return true
}

// En el extracto la ficha de Impasto está en la finca de la academia
// y los dos portales de los impares agrupan varios números. Conservar
// los identificadores y trasladar cada ficha junto al hueco que dibuja.
export function localesMendez(city,casas){
  const {quince,dieciseis,diecisiete,dieciocho,diecinueve,veinte,veintiuno}=casas
  const p15=quince.facades?.get(0)?.[0],p17=diecisiete.facades?.get(0)?.[0]
  const bar=diecinueve.facades?.get(1)?.[0],impasto=dieciocho.facades?.get(4)?.[0]
  if(p15?.number!=='13-17' || p17?.number!=='19' || impasto?.title!=='Impasto' ||
    bar?.title!=='Chi•tón' || veinte.facades?.has(7))return false
  Object.assign(colocar(p15,quince,0,9.98,12.148),{number:'15',modelo:portalRambla})
  Object.assign(colocar(p17,diecisiete,0,3.124,5.186),{number:'17',modelo:portalRambla})
  const mamuhi=alta(city,quince,0,12.329,22.966,'fashion','Mamuhi','15',entradaModa,calle)
  if(mamuhi)Object.assign(mamuhi,{colorRotulo:0x96534c,nombres:['Mamuhi Moda']})
  const naf=alta(city,diecisiete,0,5.278,8.981,'fashion','NAF NAF','17',modaEstrecha,calle)
  if(naf)naf.nombres=['NafNaf']
  alta(city,dieciseis,3,4.876,7.194,'door','','16',portalRambla,calle)
  alta(city,diecinueve,1,.572,2.345,'door','','19',portalRambla,calle)
  Object.assign(colocar(bar,diecinueve,1,2.493,10.775),{street:calle,modelo:bares,
    nombres:['Chitón','Chi Ton','Bar Chitón','Chi Tón Speakeasy']})
  alta(city,veintiuno,1,.134,8.188,'food','El Gato del Cabo','21',bares,calle)
  alta(city,veintiuno,1,8.294,10.357,'door','','21',portalRambla,calle)
  dieciocho.facades.delete(4)
  Object.assign(colocar(impasto,veinte,7,17.069,24.312),{street:calle,number:'20',
    kind:'food',modelo:bares,nombres:['Impasto Burgers','Impasto Almería Centro']})
  ;(veinte.facades??=new Map()).set(7,[impasto])
  alta(city,dieciocho,4,.566,14.986,'office','Anglophone','18',academia,calle)
  alta(city,veinte,7,24.56,27.292,'door','','20',portalRambla,calle)
  const trote=alta(city,veinte,7,10.729,16.891,'fashion','Trote','22',zapateria,calle)
  if(trote)Object.assign(trote,{nombres:['Calzados Trote','Trote Calzados'],colorRotulo:0xe9d7c0,tinta:negro})
  return true
}
