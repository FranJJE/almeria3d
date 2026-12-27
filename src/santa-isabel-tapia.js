import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { paving, ribbon, surface } from './suelo.js'

const blanco=0xfcfaf7,cal=0xf5f2e8,azul=0x1150ac,hierro=0x373835

function placa(m){
  m.box(0,0,.014,.512,.634,.031,0xe8e8e4,M.metal)
  for(const s of [-1,1])for(const t of [-1,1])
    m.tube([s*.228,t*.288,.027],[s*.228,t*.288,.034],.006,.006,hierro,M.metal,6)
  // Placa blanca del Servicio de Aguas con escudo y pictogramas.
  panel(m,.172,.177,.034,.059,.081,0xcd3432)
  panel(m,.172,.26,.034,.061,.018,0xd9a350)
  panel(m,.172,.179,.037,.011,.077,blanco)
  panel(m,.172,.213,.037,.059,.011,blanco)
  for(const [x,y,t,w,h,c] of [
    [-.049,.243,'SERVICIO MUNICIPAL',.31,.039],[-.049,.199,'DE AGUAS DE ALMERÍA',.31,.039],
    [0,.121,'DEPÓSITO DE',.379,.067],[0,.057,'GENERALES',.332,.067],
    [0,-.013,'PUNTO DE ALMACENAMIENTO DE AGUA',.463,.025],
    [0,-.046,'ABASTECIMIENTO DE LA POBLACIÓN',.423,.025],[.138,-.251,'AQUALIA',.156,.027,azul]
  ])letters(m,t,[x,y,.037],[1,0],w,h,c||0x222a31)
  for(const [x,c] of [[-.175,0xc44a39],[-.096,0xc44a39],[-.017,0x1b5286],[.149,0x5597d6]]){
    const radio=x<0?.028:.05
    m.tube([x,-.127,.034],[x,-.127,.037],radio,radio,c,M.metal,10)
    if(x>0)continue
    m.tube([x,-.127,.038],[x,-.127,.039],.017,.017,cal,M.metal,8)
    m.tri([x-.031,-.244,.035],[x+.031,-.244,.035],[x,-.186,.035],hierro)
    m.tri([x-.022,-.239,.037],[x+.022,-.239,.037],[x,-.198,.037],0xffcf46)
    panel(m,x,-.233,.039,.005,.021,hierro)
  }
}

function hoja(m){
  m.box(0,1.103,-.294,1.091,2.184,.054,0x1b2636,M.metal)
  panel(m,0,.089,-.264,1.032,2.103,azul,M.metal,undefined,[.77,1,.61,.41])
  for(const x of [-.409,-.278,-.199])m.tube([x,1.114,-.267],[x,1.114,-.241],.022,.022,hierro,M.chrome,9)
  const p=j=>[-.239+.057*Math.cos(j*Math.PI/6),1.113-.044*Math.sin(j*Math.PI/6),-.226]
  for(let i=0;i<6;i++)m.tube(p(i),p(i+1),.01,.01,hierro,M.chrome,6,false)
  m.box(-.239,1.119,-.237,.157,.022,.054,0x445252,M.chrome)
  m.box(0,.026,-.114,1.114,.114,.354,0xbdb6a6,M.granito)
  m.at(pose(0,2.814,0),()=>placa(m))
}

function paño(m,a,b,alto,y=0){
  const pt=(x,h,v=0)=>[x,h,v]
  const l=alto(a),r=alto(b)
  m.quad(pt(a,y),pt(b,y),pt(b,r),pt(a,l),blanco,M.granito,[a,y,b,r],[0,0,1])
  m.quad(pt(b,y,-.299),pt(a,y,-.299),pt(a,l,-.299),pt(b,r,-.299),cal,M.plaster)
  m.quad(pt(a,l),pt(b,r),pt(b,r,-.299),pt(a,l,-.299),blanco,M.plaster)
}

export function portada(site,plano){
  const {m,p,h}=site,{puerta,giro,izq,der}=plano
  const pt=(u,v=0)=>offset(puerta,u,v,giro)
  const y=h(...puerta)+(site.city.survey?0:.094)
  m.at(pose(puerta[0],y,puerta[1],giro),()=>{
    const alto=u=>3.819+u*(site.city.survey?.026:.014)
    paño(m,izq,-.553,alto,-1.944)
    paño(m,.553,der,alto,-1.944)
    paño(m,-.553,.553,alto,2.216)
    for(const s of [-1,1]){
      const x=.553*s
      m.box(x,1.104,-.158,.032,2.258,.312,cal,M.plaster)
    }
    m.box(0,2.231,-.155,1.105,.033,.31,cal,M.plaster)
    hoja(m)
  })
  const frente=[pt(izq),pt(der)]
  const {izquierda,derecha}=plano
  const suelo=[izquierda,derecha,...frente.toReversed()]
  site.city.solidShape(suelo.map(q=>p(...q)),4.045)
  for(const [a,b] of [[izquierda,frente[0]],[derecha,frente[1]]]){
    const largo=Math.hypot(a[0]-b[0],a[1]-b[1])
    const t=Math.atan2(b[1]-a[1],b[0]-a[0])
    m.at(pose(...site.on(...a),t),()=>{
      const fin=y-h(...a)+3.819+(a===izquierda?izq:der)*(site.city.survey?.026:.014)
      paño(m,0,largo,x=>3.191+(fin-3.191)*x/largo,-2.116)
    })
  }
  return pt
}

export function acera(site,pt,plano){
  const {m,city,on}=site,{izq,der,giro}=plano
  const posiciones=city.survey?[[izq,4.319],[-18,4.994],[-15,5.024],[6,5.791],[21,6.419],[der,6.573]]:
    [[izq,2.826],[der,2.826]]
  const borde=posiciones.map(p=>pt(...p))
  const suelo=[pt(izq,-.123),pt(der,-.123),...borde.toReversed()]
  // En el plano local el tramo ya lleva la acera elevada de la avenida.
  const cota=city.survey?0:.094
  paving(site,suelo,0x899295,M.granito,cota+.023,1.457,[],1.116)
  surface(site,suelo,cota+.034)
  ribbon(site,borde,.213,0xc2bdb2,M.granito,cota+.05,false,.098)
  // Baldosas grises de terrazo y juntas. El ancho del paso varía al
  // separarse la línea de fachada del bordillo de la avenida.
  const franja=(x,z)=>on(...pt(x,z),cota+.039)
  const n=Math.ceil((der-izq)/.921),paso=(der-izq)/n
  for(let i=0;i<n;i++){
    const l=izq+i*paso+.01,r=l+paso-.02
    const j=posiciones.findIndex(([u])=>u>l)
    const [u,a]=posiciones[j-1],[v,b]=posiciones[j]
    const final=a+(l-u)*(b-a)/(v-u)-.114
    for(let k=0;k<final-.02;k+=.568){
      const f=Math.min(k+.548,final)
      m.quad(franja(l,f),franja(r,f),franja(r,k),franja(l,k),
        (i+Math.round(k*3))%5?0xb7bdbe:0xb1b5b4,M.granito,[0,0,paso,.56])
    }
  }
  for(const x of city.survey?[-17.42,-7.41,6.549,18.19]:[-8,6]){
    site.at(...pt(x,1.759),giro,()=>{
      m.box(0,cota+.048,0,.85,.044,.638,0x5d5c57,M.metal)
      for(let j=0;j<13;j++)m.box((j-6)*.059,cota+.078,0,.025,.014,.571,hierro,M.metal)
    })
  }
}
