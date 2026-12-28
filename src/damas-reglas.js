// Damas españolas. Las marfil (positivas) salen de abajo. Cada casilla
// se identifica por fila * 8 + columna. Una dama vale ±2 en el tablero.
export const fila=i=>i>>3
export const columna=i=>i&7
export const casilla=(x,y)=>x>=0 && x<8 && y>=0 && y<8?8*y+x:-1
export const coordenada=i=>'abcdefgh'[columna(i)]+(8-fila(i))
export const arranque=()=>Array.from({length:64},(_,i)=>
  (columna(i)+fila(i))%2?(fila(i)<3?-1:fila(i)>4?1:0):0)

const diagonales=[[-1,-1],[1,-1],[-1,1],[1,1]]

// Al encadenar saltos se retiran las capturas al final del turno.
// Mientras tanto bloquean la diagonal, incluso para una dama.
export function jugadas(tablero,bando){
  const lista=[]
  let cantidad=0,calidad=0
  for(let desde=0;desde<64;desde++){
    const ficha=tablero[desde]
    if(ficha*bando<=0)continue
    const dama=Math.abs(ficha)===2,pasos=[]
    function avanzar(origen,damas){
      let sigue=false
      for(const [dx,dy] of diagonales){
        if(!dama && dy===bando)continue
        let captura=-1
        for(let d=1;d<8;d++){
          const a=casilla(columna(origen)+dx*d,fila(origen)+dy*d)
          if(a<0)break
          const v=a===desde?0:tablero[a]
          if(v){
            if(captura!==-1 || v*bando>0 || pasos.some(p=>p.captura===a))break
            captura=a
            continue
          }
          if(captura!==-1){
            sigue=true
            pasos.push({a,captura})
            avanzar(a,damas+(Math.abs(tablero[captura])===2?1:0))
            pasos.pop()
          }else if(!cantidad && !pasos.length){
            lista.push({desde,pasos:[{a,captura:-1}]})
          }
          if(!dama)break
        }
      }
      if(sigue || !pasos.length || pasos.length<cantidad || pasos.length===cantidad && damas<calidad)return
      if(pasos.length>cantidad || damas>calidad)lista.length=0
      cantidad=pasos.length
      calidad=damas
      lista.push({desde,pasos:pasos.slice()})
    }
    avanzar(desde,0)
  }
  return lista
}

export function jugar(tablero,{desde,pasos}){
  const r=tablero.slice(),v=r[desde],fin=pasos.at(-1).a
  r[desde]=0
  for(const p of pasos)if(p.captura!==-1)r[p.captura]=0
  r[fin]=v===1 && fila(fin)===0?2:v===-1 && fila(fin)===7?-2:v
  return r
}

export const come=j=>j.pasos[0].captura!==-1

// Rival local. Examinar las réplicas y, si aún hay saltos obligados,
// seguir la secuencia antes de valorar material, avance y centro.
function valor(tablero){
  let suma=0
  for(let i=0;i<64;i++){
    const v=tablero[i]
    if(!v)continue
    const centro=7-Math.abs(3.5-columna(i))-Math.abs(3.5-fila(i))
    const avance=v>0?7-fila(i):fila(i)
    suma+=Math.sign(v)*(Math.abs(v)===2?311+centro:100+avance*4+centro*2+(avance?0:6))
  }
  return suma
}

export function respuesta(tablero,legales){
  let nodos=0
  function busca(t,bando,n,alfa,beta){
    if(++nodos>920)return bando*valor(t)
    const posibles=jugadas(t,bando)
    if(!posibles.length)return -10000-n
    if(n<=0 && (n<=-3 || !come(posibles[0])))return bando*valor(t)
    for(const j of posibles){
      const nota=-busca(jugar(t,j),-bando,n-1,-beta,-alfa)
      if(nota>alfa)alfa=nota
      if(alfa>=beta)break
    }
    return alfa
  }
  let mejor,puntos=-Infinity
  for(const j of legales){
    const nota=-busca(jugar(tablero,j),1,2,-Infinity,-puntos)
    if(nota>puntos){puntos=nota;mejor=j}
  }
  return mejor
}
