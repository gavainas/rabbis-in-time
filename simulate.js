window.run=(count,race=false)=>{
menu();n=count;input(race?"KeyB":"Enter");input('Enter')
let report=[]
for(let j=race?2:0;j<10;j++){
while(inStory())input('Enter');input('Enter');while(state==='pesaj')input('Enter');let frames=0
while((state==='play'||state==='puzzle')&&frames++<5400){if(state==='puzzle'){solve();continue}
held.clear()
for(let a of heroes){
if(a.hp<=0)continue
let [l,h,u,b,z,x,v,m]=controls[a.id]
let e=foes.filter(q=>q.hp>0&&!q.caught&&!q.fly&&q!==boss).sort((q,w)=>Math.hypot(q.x-a.x,q.z-a.z)-Math.hypot(w.x-a.x,w.z-a.z))[0]
if(a.grip){if(!boss||boss.shield<.52)press.add(v)}
else if(e){
if(Math.abs(a.z-e.z)>.47)held.add(a.z<e.z?b:u)
if(Math.abs(a.x-e.x)>1.22||a.dir*(e.x-a.x)<0)held.add(a.x<e.x?h:l)
if(near(a,e,1.81,1)){
if(boss){if(boss.shield<1.5)press.add(v);else if(boss.wind<.28&&boss.wind>0)press.add(x)}
else if(a.mp>=100)press.add(m)
else held.add(z)
}
if(e.wind>0&&e.i===6&&e.wind<.23)press.add(x)
}
}
time+=1/60;tick(1/60);press.clear()
}
if(state==='pesaj'){input('Enter');input('Space');for(let f=0;f<640;f++){crossing(1/60);if(sea.lane!==route[sea.part])input(sea.lane<route[sea.part]?'ArrowRight':'ArrowLeft')}if(!sea.arrive)throw Error('sea');input('Enter')}while(state==="album"){input("Digit"+(leaves[folio][6]+1));input("Enter")}report.push([step,state,frames,score,heroes.map(a=>a.hp),boss?.hp])
if(state!=='win')break;while(inStory())input('Enter')
input('Enter')
}
return report}
window.direct=(j)=>{n=1;intro(j);input('Space');start();age=1}
window.arena=j=>{direct(j);for(let a of foes)scene.remove(a.root);foes=[];wave=2;land(j);leader();ttl=0}
window.inspectState=()=>[state,step,n,choices]
window.readStory=j=>{intro(j);age=1;page=j===4?0:2}
window.verify=()=>{
let result=[]
function check(k,v){result.push([k,!!v])}
function tap(k){input(k);tick(1/60);press.clear();held.clear();time+=1/60}
menu();direct(0)
tap('ArrowRight');tap('ArrowRight');check('dodge',heroes[0].roll>0&&heroes[0].inv>0)
for(let k of ['KeyC','KeyZ']){
direct(0)
let a=heroes[0],e=foes[0]
e.x=a.x+1;e.z=a.z
tap('KeyC');check('grab',a.grip===e);tap(k);check(k,k==='KeyC'?e.fly>0:e.dead>0)
}
n=2;intro(1);start();heroes[1].hp=0;loot.push({x:heroes[0].x,z:heroes[0].z});tick(.016);check('revive',heroes[1].hp>0)
let save=localStorage.ritLevel;menu();input('KeyB');input('Enter');input('Enter');check('separate',save===localStorage.ritLevel&&step===2&&!!chief)
input('Escape');input('KeyQ');input('KeyR');check('resume',step===1&&n===2&&state==='intro'&&!duel)
for(let j=4;j<10;j++){direct(j);wave=1;goal=targets[j-4];award();check('bonus'+j,bonus)}
menu();return result}
window.viewWave=(j,count)=>{menu();n=count;intro(j);start();wave=1;ttl=0;age=1}
function solve(){
let p=puzzle
if(step===7){
let path
for(let i=0;i<64;i++){
let a=p.clocks.slice(),moves=[]
for(let j=0;j<3;j++)for(let t=0;t<(i>>(2*j)&3);t++){dial(a,j);moves.push(j)}
if(!a.some(Boolean)&&(!path||moves.length<path.length))path=moves}
if(!path)throw Error('impossible')
for(let j of path)input('Digit'+(j+1))
}else{
if(step===9){age+=4;puzzleView()}
for(let j of p.seq.slice(0,step===4?3:5))input('Digit'+(j+1))
}
if(!p.won)throw Error('failure')
input('Enter')}
window.gateTest=j=>{menu();direct(j);wave=1;gate()}
window.seder=j=>{menu();direct(3);passover(j);if(j===10){passover(9);remember();sea.wind=true;sea.open=1}}
window.browse=j=>{menu();input('KeyT');for(let i=0;i<j;i++)input('PageDown');if(state!=='album'||folio!==j)throw Error('album')}
window.preview=j=>{
menu();n=1;if(j>10){intro(j-20);input('Space')}else if(j===-2)input('Enter');else if(j===-3){intro(4);page=1}else if(j===-4){intro(7);input('Space')}else if(j===-5){intro(3);passover(1)}else if(j===-6){browse(0)}else if(j===-7){openLeaf(4,true);full=true}else if(j===-8){viewWave(4,4)}else if(j===-9){direct(5);show('win')}else if(j===-10){gateTest(7)}else if(j===-11){seder(10)}else if(j>=4)arena(j);else if(j>=0)direct(j);age=1;ttl=0}
