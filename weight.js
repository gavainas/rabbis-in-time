let out=canvas(),o=out.getContext('2d')
menu();choices=[0,1,2,3];direct(0);ttl=0;heroes[0].x=-1.7
for(let [j,b] of foes.entries()){b.x=j*1.73;b.z=heroes[0].z+j*.32;b.cd=2}
window.clip=k=>{
let a=heroes[0]
if(k===12)press.add('ShiftLeft')
if(k===28)press.add('KeyZ')
if(k>57)held.add('KeyZ')
if(k>60)held.add('ArrowRight')
if(k===93)press.add('KeyV')
for(let j=0;j<2;j++){
let d=1/60;age+=d;time+=d
if(freeze>0&&!press.size)freeze-=d;else tick(d)
press.clear();frameFight(d)}
art();feature();breeze();gl.render(scene,cam);draw()
for(let b of [bg,air,gl.domElement,ui])o.drawImage(b,0,0)
return [out.toDataURL('image/jpeg',.94).split(',')[1],[k,a.kind,a.follow,lens,foes.map(b=>b.hp)]]}
