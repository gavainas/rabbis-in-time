// JOY-01 · Joysticks de PlayStation, Xbox o genéricos (Gamepad API del navegador, sin instalar nada).
// El primer joystick conectado es J1 y el segundo J2; el teclado sigue andando igual y se pueden mezclar.
// Cada botón se traduce a la tecla del jugador, así que el juego no distingue joystick de teclado.
//
//   Palanca izquierda o cruz  mover          □ (X en Xbox)  golpe
//   ✕ (A en Xbox)             salto          ○ (B en Xbox)  agarrar y lanzar
//   △ (Y en Xbox)             poder          R1 (RB)        usar objeto
//   L1 (LB)                   cambiar objeto Options (Start) pausa / seguir (o saltear la escena)
//   Share (Back)              volver al menú, solo en la pausa o al perder
// Fuera del juego (selector, pausa, derrota, transiciones), ✕ y Options confirman como Enter;
// en el selector, ✕ del segundo joystick arranca de a dos.

const BOTON={cuadrado:2,equis:0,circulo:1,triangulo:3,l1:4,r1:5,share:8,options:9,arriba:12,abajo:13,izquierda:14,derecha:15}
const ZONA=.5   // la palanca cuenta desde la mitad del recorrido

export function crearJoysticks(){return {antes:[{},{}],conectados:0,modo:null}}

// Lee los joysticks y manda las teclas que cambiaron. keysOf(j) da [izq, der, arriba, abajo, golpe, salto, agarre, poder]
// y toolsOf(j) [usar, cambiar] del jugador j; getMode() es el estado del juego ('live', 'pause', 'ready'…).
export function leerJoysticks(J,input,held,keysOf,toolsOf,getMode,pads=typeof navigator!=='undefined'&&navigator.getGamepads?navigator.getGamepads():[]){
 const lista=[...(pads||[])].filter(p=>p&&p.connected!==false).slice(0,2)
 J.conectados=lista.length
 const mode=getMode(),cambio=mode!==J.modo
 // Al cambiar de estado, lo que ya estaba apretado no cuenta: así un salto sostenido al perder no reintenta solo.
 J.modo=mode
 lista.forEach((p,j)=>{
  const b=i=>!!(p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5)),ax=i=>p.axes[i]||0
  const [l,r,u,d,golpe,salto,agarre,poder]=keysOf(j),[usar,cambiar]=toolsOf(j)
  const ahora={}
  // Direcciones: cruz o palanca.
  ahora[l]=b(BOTON.izquierda)||ax(0)<-ZONA
  ahora[r]=b(BOTON.derecha)||ax(0)>ZONA
  ahora[u]=b(BOTON.arriba)||ax(1)<-ZONA
  ahora[d]=b(BOTON.abajo)||ax(1)>ZONA
  if(mode==='live'){
   ahora[golpe]=b(BOTON.cuadrado);ahora[salto]=b(BOTON.equis);ahora[agarre]=b(BOTON.circulo);ahora[poder]=b(BOTON.triangulo)
   ahora[usar]=b(BOTON.r1);ahora[cambiar]=b(BOTON.l1)
   ahora.Enter=b(BOTON.options)
  }else{
   // En menús, pausa, derrota y transiciones solo cuentan las flechas, confirmar y volver al menú.
   const confirma=b(BOTON.equis)||b(BOTON.options)
   if(mode==='ready'&&j===1){ahora.Digit2=b(BOTON.equis);ahora.Enter=b(BOTON.options)}
   else ahora.Enter=confirma
   if(mode==='pause'||mode==='lost')ahora.KeyR=b(BOTON.share)
   if(mode==='ready'&&j===1){delete ahora[l];delete ahora[r];delete ahora[u];delete ahora[d]}
  }
  const antes=J.antes[j]
  for(const k of Object.keys(antes))if(antes[k]&&!ahora[k])held.delete(k)
  if(!cambio)for(const [k,v] of Object.entries(ahora))if(v&&!antes[k])input(k)
  J.antes[j]=ahora
 })
 // Si se desconecta un joystick, se sueltan sus teclas.
 for(let j=lista.length;j<2;j++){for(const k of Object.keys(J.antes[j]))if(J.antes[j][k])held.delete(k);J.antes[j]={}}
}
