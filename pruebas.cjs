// Corre todas las pruebas del juego con un solo comando y muestra una tabla con el resultado.
// Uso:
//   node pruebas.cjs            todas menos la campaña completa (unos 4 minutos)
//   node pruebas.cjs completo   además prueba-egipto.cjs con Bórem, Shlomi y cooperativo, y los 27 enlaces de práctica (unos 15 minutos más)
//   node pruebas.cjs herramientas   solo las que tienen esa palabra en el nombre
// Compila antes (npm ci y python3 build.py) y restaura las capturas que algunas pruebas reescriben.
// Sale con código 1 si alguna falla. Corre hasta tres pruebas a la vez: todas usan reloj y azar fijos.
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path')
const arg=process.argv[2]||'',completo=arg==='completo',filtro=completo?'':arg
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pruebas-')),G=path.join(tmp,'g.html'),P=path.join(tmp,'p.html'),repo=process.cwd()
const sh=(cmd,args)=>{const r=spawnSync(cmd,args,{encoding:'utf8'});if(r.status){process.stdout.write(r.stdout+r.stderr);throw Error(cmd+' '+args.join(' ')+' falló')}}
sh('python3',['build.py'])
sh('node',['evidencia/2026-12-25/build.cjs',repo,G])
sh('node',['evidencia/2026-12-27/build-herramientas.cjs',repo,P])
sh('python3',['preparar-web.py',path.join(tmp,'dist')])
const sinFalla=(o,code)=>!code&&!/^FALLA/m.test(o)
const T=[
 ['check.py','python3',['check.py']],
 ['sweep.cjs · ocho victorias','node',['sweep.cjs'],o=>(o.match(/"win"/g)||[]).length===8],
 ['verify.cjs · sin false','node',['verify.cjs'],(o,c)=>!c&&!/false/.test(o)],
 ['control de hojas','python3',['evidencia/2026-12-29/PROG-02/prueba-control-hojas.py']],
 ...['2026-12-27/enemigos','2026-12-27/continuar','2026-12-27/solo-jefes','2026-12-25/jefes','2026-12-23/victoria','2026-12-23/mensaje'].map(t=>[t,'node',['evidencia/'+t+'.cjs',G]]),
 ...['2026-12-27/herramientas','2026-12-28/contenido-herramientas','2026-12-28/objeto-tactil','2026-12-28/herramientas-epocas','2026-12-29/HERR-05/pausa-j2','2026-12-30/HERR-06/tactil-zonas','2026-12-30/TECLAS/teclas-solo','2026-12-30/JOY-01/joystick'].map(t=>[t,'node',['evidencia/'+t+'.cjs',P]]),
 ['2026-12-31/REC-02/secretos','node',['evidencia/2026-12-31/REC-02/secretos.cjs',repo]],
 ['2026-12-31/REC-01/recuerdos','node',['evidencia/2026-12-31/REC-01/recuerdos.cjs',repo]],
 ['2026-12-31/RUTA-02/persecucion','node',['evidencia/2026-12-31/RUTA-02/persecucion.cjs',repo]],
 ['2026-12-31/RUTA-01/ruta','node',['evidencia/2026-12-31/RUTA-01/ruta.cjs',repo]],
 ...['1','2'].map(j=>['RUTA-01 ruta jugada '+j+'J','node',['evidencia/2026-12-31/RUTA-01/jugar-ruta.cjs',repo,j],o=>/^OK/m.test(o)]),
 ['2027-01-01/MG-05/campana','node',['evidencia/2027-01-01/MG-05/campana.cjs',repo]],
 ['2027-01-02/MG-05-HUMO/humo','node',['evidencia/2027-01-02/MG-05-HUMO/humo.cjs',repo]],
 ['2026-12-31/MG-04/vasijas','node',['evidencia/2026-12-31/MG-04/vasijas.cjs',repo]],
 ['2026-12-31/MG-04/piso','node',['evidencia/2026-12-31/MG-04/piso.cjs',repo]],
 ['2026-12-31/MG-04/estatuas','node',['evidencia/2026-12-31/MG-04/estatuas.cjs',repo]],
 ['2026-12-31/MG-04/mascaras','node',['evidencia/2026-12-31/MG-04/mascaras.cjs',repo]],
 ['2026-12-31/MG-04/memoria','node',['evidencia/2026-12-31/MG-04/memoria.cjs',repo]],
 ['2026-12-31/MG-03/desafios','node',['evidencia/2026-12-31/MG-03/desafios.cjs',repo]],
 ['2026-12-31/MG-02/cesta','node',['evidencia/2026-12-31/MG-02/cesta.cjs',repo]],
 // QA-JUEGO-01: los minijuegos de pelota también se juegan con Shlomi (pega desde más lejos).
 ...[['1','borem'],['2','borem'],['1','shlomi']].map(([j,h])=>['MG-02 cesta jugada '+j+'J'+(h==='shlomi'?' Shlomi':''),'node',['evidencia/2026-12-31/MG-01/jugar-arco.cjs',repo,j,'-','cesta',h],o=>/^OK/m.test(o)]),
 ['2026-12-31/MG-01/arco','node',['evidencia/2026-12-31/MG-01/arco.cjs',repo]],
 ...[['1','borem'],['2','borem'],['1','shlomi']].map(([j,h])=>['MG-01 arco jugado '+j+'J'+(h==='shlomi'?' Shlomi':''),'node',['evidencia/2026-12-31/MG-01/jugar-arco.cjs',repo,j,'-','arco',h],o=>/^OK/m.test(o)]),
 ['2026-12-29/PROG-03/transiciones','node',['evidencia/2026-12-29/PROG-03/transiciones.cjs',repo]],
 ['EG-01 táctil','node',['evidencia/2026-12-16/EG-01-prueba-tactil.cjs',path.join(repo,'Leon.html'),tmp]],
 ...['eg02','shushan','mar','mascaras','palacio','judea','epocas','tropas','musica','arte-epocas','fiestas','luces'].map(t=>['prueba-'+t,'node',['prueba-'+t+'.cjs']]),
 ...['poderes','interfaz','impactos','fondos'].map(t=>['prueba-'+t,'node',['prueba-'+t+'.cjs',path.join(tmp,'dist')]]),
 ...(completo?[['prueba-egipto · campaña completa','node',['prueba-egipto.cjs','todos','1']],['2027-01-01/ENLACES/enlaces','node',['evidencia/2027-01-01/ENLACES/enlaces.cjs',repo]]]:[]),
].filter(t=>!filtro||t[0].includes(filtro))
const corre=([nombre,cmd,args,ok=sinFalla])=>new Promise(res=>{
 const t0=Date.now();let o=''
 const p=spawn(cmd,args,{cwd:repo})
 p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d)
 const corte=setTimeout(()=>p.kill(),40*60e3)
 p.on('close',code=>{clearTimeout(corte);const bien=!!ok(o,code)
  const ultima=o.split('\n').filter(l=>l.trim()&&!/agent-proxy|\.test:|layer\.ai|If a host|Use the Read/.test(l)).slice(bien?-1:-6).join('\n   ')
  console.log((bien?'ok   ':'FALLA')+'\t'+nombre.padEnd(36)+'\t'+((Date.now()-t0)/1000).toFixed(0)+' s\t'+ultima.slice(0,bien?90:600))
  res(bien)})
})
;(async()=>{
 const cola=[...T];let malas=0
 await Promise.all([0,1,2].map(async()=>{while(cola.length)if(!await corre(cola.shift()))malas++}))
 spawnSync('git',['checkout','--','evidencia/fx','evidencia/jf03'])
 fs.rmSync(tmp,{recursive:true,force:true})
 console.log(malas?`${malas} de ${T.length} FALLAN`:`TODO OK · ${T.length} pruebas`)
 process.exitCode=malas?1:0
})()
