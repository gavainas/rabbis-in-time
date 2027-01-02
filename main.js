import {sequence,memory as readTrack,drawMemory,duration as memoryDuration} from './viajes.js'
import {mandos} from './mandos.js'
const cover = new Image()
if(!document.body.hasAttribute('data-leon'))cover.src = 'https://media.app.layer.ai/workspaces/2a6cfe75-4044-47e3-9b36-de1476f3216d/files/d584a3c6-e818-4a08-a8a1-d0ee5c4ca226/square_full_bleed_premium_hand_inked_arcade_game_cover_illustration-2026-12-14-185706.png'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const W=1280,H=720, pi=Math.PI,{sin,cos,abs,max,min,random:r}=Math,clamp=(v,a,b)=>max(a,min(v,b))
function canvas(){let c=document.createElement('canvas');c.width=W;c.height=H;return c}
const pilot=document.body.hasAttribute('data-leon')
let bg=canvas(),ui=canvas(),g=bg.getContext('2d'),c=ui.getContext('2d'),gl=pilot?{domElement:canvas(),shadowMap:{}}:new T.WebGLRenderer({alpha:true,antialias:true})
if(!pilot)gl.setSize(1280,720,false);document.body.append(bg,gl.domElement,ui)
let scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,100)
cam.position.set(0,9,24);cam.lookAt(0,1.6,0)
const ink='#0b0e29',gold='#ffcc49',white='#fff5df',red='#ff3e58',aqua='#45f1df'
scene.add(new T.HemisphereLight(0xffefdb,0xe6a1ca,1.65))
function light(x,y,z,color,i){let l=new T.DirectionalLight(color,i);l.position.set(x,y,z);scene.add(l)}
light(-6,9,5,0xffefd2,2);light(3,4,-5,0xffb246,4);light(5,1,2,0x9acbff,.8)
let sphere=new T.SphereGeometry(.5,20,14),box=new RoundedBoxGeometry(1,1,1,2,.14),cyl=new T.CylinderGeometry(.5,.5,1,24),cone=new T.CylinderGeometry(.32,.5,1,24),mats={}
function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
function shape(p,m,col,x,y,z,w,h=w,d=w){
let a=new T.Mesh(m,mats[col]??=new T.MeshStandardMaterial({color:col,roughness:.39,metalness:col===G?.52:.047}))
p.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a}
const S=(p,...a)=>shape(p,sphere,...a),B=(p,...a)=>shape(p,box,...a),C=(p,...a)=>shape(p,cyl,...a),D=(p,...a)=>shape(p,cone,...a)
const G='#ffa914',K='#151427',F='#fff3db',N='#16408c'
const names=['BÓREM','SHLOMI','FLASH','MEKUBAL','GUARDIA','FARAÓN','JACAL'],colors=['#b02532','#008b93','#2551dc','#6936b4','#be4723',N,'#28214a'],sizes=[1.12,1,.94,.99,1,1.49,1.04]
const contours=new Map(),inks=new Map(),V=(x,y,z)=>new T.Vector3(x,y,z)
function pigment(hex){
if(!inks.has(hex))inks.set(hex,new T.ShaderMaterial({
uniforms:{dye:{value:new T.Color(hex)}},
vertexShader:`varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform vec3 dye;varying vec3 n;
void main(){vec3 N=normalize(n);float a=dot(N,normalize(vec3(-.54,.76,.46)));
vec3 cold=dye*vec3(.23,.23,.39)+vec3(.009,.005,.022);
if(max(dye.r,max(dye.g,dye.b))<.051)cold=dye*.34+vec3(.004,.004,.007);
vec3 col=mix(cold,dye*vec3(.7,.59,.68),smoothstep(-.14,-.08,a));
col=mix(col,dye*vec3(1.15,1.03,.92),smoothstep(.39,.435,a));
col+=smoothstep(.82,.89,a)*(.095*dye+vec3(.016,.012,.009));
float r=dot(N,normalize(vec3(.9,.32,-.28)));
col=mix(col,vec3(1.,.43,.16)*(.45+.45*dye),smoothstep(.725,.80,r));
col=mix(col,vec3(.014,.007,.032),1.-smoothstep(.055,.15,N.z));
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`}))
return inks.get(hex)}
function silk(p,col,rows,segments=16){
let id=JSON.stringify([segments,rows])
if(!contours.has(id)){
let pos=[],idx=[]
for(let [i,[y,x,z,d=0,u=0]] of rows.entries())for(let n=0;n<segments;n++){
let a=n*pi*2/segments
pos.push(u+sin(a)*x,y,d+cos(a)*z)
if(i){let j=i*segments+n,k=i*segments+(n+1)%segments
idx.push(j-segments,k-segments,j,k-segments,k,j)}}
for(let i=1;i<segments-1;i++){let n=(rows.length-1)*segments;idx.push(0,i+1,i,n,n+i,n+i+1)}
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
contours.set(id,geo)}
let o=new T.Mesh(contours.get(id),pigment(col));p.add(o);o.castShadow=true;return o}
function cel(p,col,x,y,z,w,h,d,lean=0,twist=0){
let o=new T.Mesh(sphere,pigment(col));p.add(o);o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.set(twist,0,lean);o.castShadow=true;return o}
let inkBlack='#16132c',cream3='#ffeed7',vivid=['#ed3444','#15bda8','#2a7fff','#ac69ef','#da473e','#dd9e32','#6859ad']
function stroke3(p,col,a,b,w,d=w){
let v=V(...a),u=V(...b),mid=v.clone().lerp(u,.5),o=cel(p,col,mid.x,mid.y,mid.z,w,v.distanceTo(u)+.022,d)
o.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return o}
function lock(p,col,x,y,z,len,w,dx,dz,rot=0){
let l=silk(p,col,[[-len,.003,.003,dz,dx],[-len*.49,w*.74,w*.55,dz*.4,dx*.32],[-len*.1,w,w*.69],[0,w*.73,w*.52]],9)
l.position.set(x,y,z);l.rotation.z=rot;return l}
// Curved profiles for Bórem's hair, tailored jacket and sleeve folds.
const portraitInks=new Map()
function finishBorem(root){
  root.traverse(m=>{
    if(!m.isMesh || !m.material.uniforms?.dye)return
    let base=m.material
    if(!portraitInks.has(base)){
      let mat=base.clone()
      mat.fragmentShader=`uniform vec3 dye; varying vec3 n;
      void main(){
        vec3 N=normalize(n);
        float sun=dot(N,normalize(vec3(-.52,.73,.58)));
        float edge=pow(1.-max(0.,N.z),3.);
        float gloss=pow(max(0.,dot(N,normalize(vec3(-.38,.52,.82)))),15.);
        vec3 light=mix(vec3(.26,.18,.26),vec3(1.24,1.07,.93),smoothstep(-.47,.94,sun));
        vec3 col=dye*light+vec3(.008,.009,.021)*(.5+sun*.35)+.045*gloss;
        col+=edge*mix(vec3(.035,.05,.094),vec3(.91,.39,.13),smoothstep(.25,.95,N.x+.3*N.y));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
      portraitInks.set(base,mat)
    }
    m.material=portraitInks.get(base)
  })
}
function sculpt(parent,color,rows){
  let curves=rows[0].map((_,i)=>new T.CatmullRomCurve3(rows.map(r=>V(r[i],0,0)),false,'catmullrom',.42))
  return silk(parent,color,Array.from({length:4*rows.length+1},(_,n)=>curves.map(c=>c.getPoint(n/(4*rows.length)).x)),32)
}
function boremFace(head,beard,eyes,skin){
  head.scale.setScalar(1.105)
  sculpt(head,skin,[[-.25,.09,.1,.084],[-.17,.189,.168,.05],[-.063,.234,.214,.028],[.018,.228,.205,.018],[.084,.239,.228,.012],[.19,.222,.19,0],[.26,.159,.16,0]])
  sculpt(head,skin,[[-.107,.016,.02,.26],[-.082,.04,.034,.276],[-.052,.031,.035,.261],[.038,.026,.018,.231],[.083,.04,.015,.223]])
  sculpt(beard,'#572220',[[-.445,.03,.039,.253],[-.362,.119,.09,.216],[-.231,.188,.134,.157],[-.125,.213,.142,.113],[-.045,.219,.115,.093],[.011,.207,.072,.073]])
  for(let j of [-1,1]){
    cel(head,'#a65239',.033*j,-.092,.28,.032,.015,.022)
    let eye=group(head,j*.094,.002,.209)
    eyes.push(eye);eye.rotation.y=j*.42;eye.rotation.z=j*.13
    cel(eye,'#823e32',0,.01,.002,.167,.102,.037)
    cel(eye,'#341c24',0,.002,.012,.149,.068,.037)
    cel(eye,'#fff1de',0,-.004,.018,.138,.059,.034)
    cel(eye,'#58311f',-.012*j,-.002,.034,.058,.059,.014)
    cel(eye,'#150f18',-.012*j,0,.04,.034,.044,.01)
    cel(eye,'#ffffff',-.012*j-.009,.01,.046,.013,.013,.006)
    stroke3(eye,'#58211d',[-j*.078,.032,.032],[j*.047,.067,.021],.042,.038)
    stroke3(eye,'#58211d',[j*.032,.066,.02],[j*.09,.047,.003],.029)
    stroke3(eye,'#af5e40',[j*.026,-.046,.018],[j*.07,-.03,.001],.009)
    for(let n=0;n<7;n++){
      let x=j*(.014+n*.03),y=-.458+.026*n+.014*sin(n*4+j),z=.266-.0036*n*n
      sculpt(beard,n%2?'#793326':'#65251f',[[y,.002,.003,z,x*.65],[y+.085,.04,.034,z+.016,x*.84],[y+.158,.048,.041,z,x*1.04],[-.17+.017*n,.047,.039,z-.027,x],[-.124+.014*n,.034,.02,z-.058,x]])
      sculpt(beard,'#a94b2a',[[y+.035,.001,.001,z+.042,x*.69],[y+.092,.006,.005,z+.05,x*.81],[y+.147,.002,.002,z+.041,x]])
    }
    sculpt(head,'#58201a',[[-.214,.009,.009,.298,j*.154],[-.153,.041,.038,.31,j*.113],[-.127,.056,.045,.307,j*.065],[-.104,.022,.024,.277,j*.029]])
  }
}

function doll(i){
let eyes=[],root=group(scene),spine=group(root),body=group(spine),head=group(body,0,1.21,.07),arms=[],legs=[],tails=[]
let mass=[1.23,1.08,.96,1.02,.95,1.13,1.04][i],skin=['#e49869','#be7048','#eaa274','#ae664b','#b76c4a','#b46640','#302449'][i],hair=['#57232b','#21182a','#7a3024','#ece3cf','#21162b','#181438','#251539'][i]
let coat=['#24223a','#10626d','#1948b3','#523087','#206580','#152f64','#372958'][i],accent=vivid[i],hero=i<4
let curls=[],fringes=[]
if(hero){coat=['#191b21','#23252a','#14161b','#212226'][i];accent='#36373d'}
if(i===0){head.position.y+=.024;coat='#1e2031';accent='#84303a'}
let cloth=i===0?sculpt(body,coat,[[-.18,.34,.218,0],[.08,.33,.212,0],[.23,.323,.206,0],[.27,.35,.218,0],[.31,.339,.211,0],[.58,.438,.254,.007],[.72,.46,.26,.008],[.844,.387,.193,0],[.96,.155,.13,0]]):silk(body,coat,[[-.14,.265,.19],[.09,.284,.181],[.29,.296,.19],[.55,.404,.231,.016],[.72,.45,.235,.025],[.86,.395,.185],[.958,.158,.133]])
cloth.scale.x=mass
cel(body,skin,0,1,0,.301,.44,.275)
for(let j of [-1,1]){
cel(body,coat,.186*j*mass,.714,.09,.48*mass,.316,.343,.17*j)
stroke3(body,i===0?'#575064':i===4?G:accent,[j*.32,.93,.122],[j*.05,.28,.22],.092,.052)
stroke3(body,'#171832',[j*.327,.917,.137],[j*.077,.32,.231],.019)
}
silk(body,hero?accent:G,[[.012,.319,.219],[.105,.33,.22],[.168,.312,.208]]).scale.x=mass
silk(body,K,[[.039,.336,.23],[.103,.338,.232]]).scale.x=mass
cel(body,hero?"#6c7075":G,0,.082,.241,.187,.147,.049)
cel(body,coat,0,.082,.265,.11,.086,.031)
if(hero){
let lapel='#42434a'
silk(body,'#fffaf2',[[.39,.012,.014,.238],[.67,.114,.032,.266],[.83,.154,.03,.242],[.97,.134,.065,.144]])
silk(body,'#ffffff',[[.912,.19,.163,.036],[1.018,.182,.16,.036]])
for(let q of [-1,1]){
silk(body,lapel,[[.309,.004,.004,.233,q*.016],[.61,.042,.025,.28,q*.125],[.79,.077,.032,.258,q*.223],[.832,.042,.024,.237,q*.205],[.931,.066,.019,.123,q*.261]],8)
silk(body,'#ffffff',[[.74,.006,.009,.302,q*.098],[.915,.07,.033,.198,q*.119],[.986,.042,.024,.151,q*.113]],8)
for(let back of [-1,1]){
let tuft=group(spine,.282*q*mass,.017,back*.164)
stroke3(spine,'#fff8de',[q*.197*mass,.082,back*.118],[q*.282*mass,.017,back*.164],.042)

fringes.push(tuft)
let ivory='#fff8de'
silk(tuft,ivory,[[-.245,.016,.017,.06*back,q*.035],[0,.029,.022]])
for(let k=0;k<4;k++)cel(tuft,ivory,q*k*.009,-.055*k-.046,back*k*.014,.058,.046,.051)
for(let k=0;k<4;k++)silk(tuft,ivory,[[-.59-.042*(k%3),.008,.01,back*(.055+k*.025),q*(.026+k*.024)],[-.393,.013,.013,back*(.075+k*.01),q*(.043+k*.015)],[-.218,.012,.012,.055*back,q*.033]],6)
}}
for(let j=0;j<3;j++)cel(body,'#89898a',0,.206+j*.09,.235,.036,.036,.026)
}
if(!hero){
for(let j=0;j<3;j++)silk(body,j===1?accent:G,[[.75+j*.051,.42-.053*j,.31-.042*j,.018],[.81+j*.051,.37-.053*j,.27-.042*j,.018]])}
if(i!==0){let face=silk(head,skin,[[-.265,.081,.082,.086],[-.214,.152,.155,.051],[-.112,.217,.19,.034],[0,.234,.221,.016],[.133,.23,.216],[.226,.196,.18],[.294,.08,.084]],16)}
cel(head,hair,0,.127,-.072,.512,.445,.434)
for(let j of [-1,1]){
cel(head,skin,.23*j,-.035,-.003,.084,.158,.104,-.2*j)
cel(head,'#904039',.244*j,-.043,.028,.038,.086,.054)
if(i!==0){let eye=group(head,j*.093,.001,.218);eyes.push(eye);eye.rotation.y=j*.36;eye.rotation.z=j*.21
cel(eye,K,0,.002,.004,.164,.076,.029)
cel(eye,i===6?gold:cream3,.001,-.005,.012,.144,.062,.028)
cel(eye,K,-j*.014,.001,.029,.051,.066,.019)
cel(eye,white,-.014*j,.011,.039,.012,.013,.009)
stroke3(eye,i===3?'#78716b':hair,[-j*.076,.034,.026],[j*.083,.071,.011],.039,.028)
stroke3(eye,hair,[j*.055,.067,.015],[j*.093,.06,.004],.023)}
if(hero){
let curl=group(head,j*.219,.134,.094);curls.push(curl)
let path=[]
for(let k=0;k<=30;k++){
let u=k/30,phi=u*13
path.push(V(j*(.016+u*.033+.025*sin(phi)), -u*[.472,.403,.36,.51][i],.049*u+.027*cos(phi)))}
let m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),30,.029,7,false),pigment(hair));curl.add(m)
lock(head,hair,j*.215,.132,.069,.22,.054,.006*j,.029)
}}
if(i!==0)silk(head,skin,[[-.109,.026,.021,.24],[-.084,.045,.042,.258],[.03,.021,.019,.219]],10)
cel(head,'#4b1721',0,-.164,.228,.175,.046,.024)
cel(head,cream3,0,-.16,.238,.115,.021,.012)
let beard=group(head,0,-.077,.008)
if(i===0)boremFace(head,beard,eyes,skin)
else if(hero||i===5){
let length=[.461,.353,.261,.552,0,.246][i]
for(let j=-3;j<=3;j++){
let x=j*.055,l=length*(1-.17*abs(j))
lock(beard,hair,x,-.091+.027*abs(j),.18-.012*abs(j),l*(1-.13*(j%2)),.082,-x*.13,.107)
if(i!==2)lock(beard,i===3?'#fff1d5':i===0?'#803436':hair,x,-.117+.024*abs(j),.229-.018*abs(j),l*.72,.031,-x*.43,.086)}
for(let j of [-1,1])lock(beard,hair,.052*j,-.034,.236,.085,.057,j*.089,-.043)
}
if(hero){
silk(head,'#0b0c10',[[.18,.249,.241,-.038],[.235,.239,.239,-.04],[.304,.2,.194,-.061],[.354,.127,.126,-.072],[.373,.031,.032,-.072]],24)
silk(head,'#45474e',[[.191,.251,.243,-.038],[.204,.25,.243,-.038]],24)
if(i===0||i===3){
let hat=group(head,0,.03,0);hat.rotation.z=i===0?.07:-.035
silk(hat,'#121316',[[.156,.301,.284],[.216,.294,.274],[.431,.262,.238],[.475,.232,.21],[.454,.186,.151]],32)
silk(hat,i===0?'#882739':'#34353a',[[.186,.305,.292],[.261,.295,.279]],32)
silk(hat,'#131417',[[.149,.465,.427],[.171,.469,.43],[.183,.278,.299]],36)}
if(i===3){
for(let q of [-1,1]){
let rim=new T.Mesh(new T.TorusGeometry(.081,.01,6,24),pigment('#c5c4c1'))
head.add(rim);rim.position.set(q*.107,-.016,.258);rim.rotation.y=q*.29}
stroke3(head,'#cececa',[-.034,0,.275],[.034,0,.275],.014)}
}else if(i===6){
for(let j of [-1,1])silk(head,K,[[.128,.088,.104,0,j*.157],[.325,.071,.071,-.023,j*.2],[.609,.003,.006,-.081,j*.274]])
cel(head,K,0,-.103,.245,.236,.147,.264)
}else{
silk(head,G,[[.106,.258,.252],[.156,.263,.253]])
cel(head,N,0,.193,-.025,.523,.275,.511)
if(i===5){
cel(head,G,0,.281,.228,.079,.412,.093);cel(head,red,0,.371,.27,.07,.086,.057)
for(let j of [-1,1])for(let k=0;k<10;k++)cel(head,k%2?G:N,j*(.251+k*.014),.268-k*.069,-.02,.213,.12,.471)
}}
let joints=[]
for(let j of [-1,1]){
let arm=group(root),fore=group(root),hand=group(root),leg=group(root),shin=group(root),foot=group(root)
arms.push(arm);legs.push(leg);joints.push({j,arm,fore,hand,leg,shin,foot})
let sleeve=hero?coat:skin
if(i===0){
sculpt(arm,coat,[[-.51,.098,.107,0],[-.448,.159,.15,0],[-.404,.145,.147,0],[-.37,.17,.163,.008],[-.33,.152,.15,.02],[-.22,.184,.185,.028],[-.069,.21,.218,0],[.066,.202,.186,0],[.143,.144,.135,0],[.175,.038,.039,0]])
sculpt(fore,coat,[[-.45,.1,.11],[-.29,.136,.136],[-.196,.163,.159],[-.13,.147,.146],[-.099,.166,.159],[-.057,.148,.151],[.005,.149,.132],[.103,.066,.072]])
}else{
silk(arm,sleeve,[[-.48,.103,.111],[-.35,.142,.141,.017],[-.208,.15,.15],[-.097,.163,.163],[.019,.146,.14],[.105,.081,.094]])
cel(arm,hero?coat:G,0,-.018,0,.355*mass,.348,.343)
silk(fore,sleeve,[[-.455,.091,.089],[-.372,.102,.107],[-.168,.14,.132],[0,.131,.118],[.059,.097,.102]])
}
for(let v=0;v<3;v++)silk(fore,hero?(v===0?"#fffaf2":coat):v===1?accent:G,[[-.436+v*.053,.109+v*.007,.11+v*.007],[-.379+v*.053,.114+v*.007,.115+v*.007]])
if(hero&&i!==0){
for(let k=0;k<3;k++)silk(arm,k===1?accent:coat,[[-.352+k*.035,.15,.16,.011],[-.326+k*.035,.152,.162,.011]])
}
if(i===0){
  silk(fore,'#ab2937',[[-.377,.123,.124],[-.269,.14,.142]])
  silk(fore,'#ffba51',[[-.301,.139,.142],[-.279,.142,.144]])
  hand.scale.setScalar(1.02)
}
let glove=hero?skin:K
if(i===0){
cel(hand,skin,0,.019,.037,.237,.249,.223)
for(let f=0;f<4;f++){
  let bend=abs(f-1.3)
  cel(hand,skin,-.013*j,.111-.052*f,.115-.011*bend,.212-.02*bend,.086,.107,.08*j)
  cel(hand,skin,.059*j,.112-.052*f,.111-.009*bend,.077,.077,.093)
}
cel(hand,skin,-j*.093,.049,.094,.099,.17,.112,.63*j)
}else{
cel(hand,glove,0,.025,.036,.233,.243,.242)
for(let n=0;n<4;n++)cel(hand,glove,-.021*j,.119-.055*n,.121,.193,.076,.103)
cel(hand,glove,-j*.086,.052,.075,.103,.159,.131,.5*j)}
if(i===0){
sculpt(leg,'#202030',[[-.71,.072,.08,0],[-.64,.143,.148,0],[-.58,.159,.163,.011],[-.54,.15,.152,0],[-.49,.173,.176,0],[-.444,.16,.17,0],[-.27,.197,.216,.012],[-.1,.203,.212,0],[.084,.148,.156,0]])
sculpt(shin,'#202030',[[-.63,.097,.096,0],[-.35,.127,.137,-.02],[-.25,.156,.163,-.03],[-.174,.15,.151,-.03],[-.126,.173,.154,-.01],[-.084,.149,.141,0],[0,.151,.16,0],[.095,.109,.113,0]])
}else{
silk(leg,hero?"#1a1b1e":coat,[[-.633,.103,.112],[-.542,.128,.137],[-.273,.173,.182,.015],[-.086,.185,.199],[.083,.137,.144]])
silk(shin,hero?"#17171b":skin,[[-.63,.08,.09],[-.364,.109,.118,-.02],[-.175,.143,.152,-.03],[-.037,.139,.133],[.071,.116,.111]])
}
silk(shin,K,[[-.627,.105,.124],[-.355,.128,.157,-.012],[-.273,.138,.166,-.022]])
silk(shin,hero?accent:G,[[-.34,.138,.165,-.018],[-.28,.146,.176,-.02]])
cel(foot,K,0,-.077,.106,.241,.212,.515,0,.068)
cel(foot,'#242428',0,-.137,.109,.254,.102,.532)
if(i!==2){
let flap=group(spine,.153*j,.058,-.112)
let len=i===3?.99:i===0?.78:hero?.63:.424
silk(flap,coat,[[-len,.14,.039,-.18,j*.202],[-len*.79,.216,.087,-.117,j*.122],[-.21,.201,.124,-.046,j*.047],[0,.161,.128]])
stroke3(flap,hero?'#393b40':G,[0,-.016,-.127],[j*.216,-len,-.204],.021)
tails.push(flap)}
}
let scarf=[]
if(!hero)for(let n=0;n<2;n++){
let p=group(body,.027,.887-n*.033,-.15)
for(let j=0;j<5;j++){
let b=group(p,0,0,j?-.19:0)
cel(b,n?coat:accent,0,0,-.102,.106-.009*j,.036,.274)
scarf.push(b);p=b}}
let shadow=S(root,'#25153c',0,.031,0,1.2,.023,1.89)
shadow.material.transparent=true;shadow.material.opacity=.37
if(i===0)finishBorem(root)
root.scale.setScalar(sizes[i])
return {i,curls,fringes,eyes,root,spine,body,head,beard,arms,legs,joints,tails,scarf,shadow,mass,dir:1,phase:0,pace:0}}
const down=V(0,-1,0)
function reach(a,b,base,end,pole,l,m){
let axis=end.clone().sub(base),d=clamp(axis.length(),abs(l-m)+.025,l+m-.0001)
axis.normalize();end.copy(base).addScaledVector(axis,d)
let mid=(l*l+d*d-m*m)/(2*d),bend=Math.sqrt(max(0,l*l-mid*mid))
pole.addScaledVector(axis,-pole.dot(axis)).normalize()
let joint=base.clone().addScaledVector(axis,mid).addScaledVector(pole,bend)
a.position.copy(base);b.position.copy(joint)
a.quaternion.setFromUnitVectors(down,joint.sub(base).normalize())
b.quaternion.setFromUnitVectors(down,end.clone().sub(b.position).normalize())}
const ease=z=>{z=clamp(z,0,1);return z*z*(3-2*z)}
function pose(a,t,walk=0,p=0,k=0){
let {dir,spine,body,i,head,scarf}=a
let blink=(t*1.21+i*.67+(a.id||0)*.932)%4.71
for(let eye of a.eyes)eye.scale.y=a.stun>.135?.28:1-.94*max(0,1-abs(blink-.6)*16)
let dt=clamp(t-(a.lastPose??t-.016),0,.066);a.lastPose=t
let stage=a.hp===undefined,showcase=stage&&a!==undefined&&!copies.includes(a)
let goal=walk&&!a.stun&&!a.caught&&!a.dead&&!a.wind&&!a.atk?1:0
a.pace+=clamp(goal-a.pace,-dt*10,dt*9)
a.phase+=dt*(a.dash>0||a.roll>0?21:i===0?12.6:i===2?16.8:14.1)
a.offset??=a.x===undefined?i*.72:a.z*1.12+a.x*.73;let run=a.pace,phase=a.phase+a.offset,sway=sin(t*3.8+i+a.offset),airborne=a.y>.025,flight=airborne?clamp(a.y*4,0,1):0
let u=a.atk?1-a.atk/a.len:0,attackSide=k===1?dir:-dir
let special=k===4&&!!a.atk,kick=k===2&&!!a.atk,throwing=k===3&&!!a.atk
let wind=a.wind>0?1:0,block=a.guard?1:0,stagger=a.stun>0?min(1,a.stun*5):0
let drawBack=ease(u/.16)*(1-ease((u-.17)/.13))
let force=ease((u-.145)/.17)*(1-ease((u-.46)/.52))
if(kick)force=ease((u-.16)/.19)*(1-ease((u-.57)/.42))
let dodge=a.roll>0?sin(pi*clamp(a.roll/.25,0,1)):0
let upper=k===5&&a.atk,slam=k===6&&a.atk
if(upper||slam){drawBack=ease(u/.28)*(1-ease((u-.29)/.16));force=ease((u-.29)/(upper?.18:.23))*(1-ease((u-.62)/.38))}
// Bórem plants the lead foot and drives from the rear leg at contact.
let straight=i===0 && !stage && !airborne && a.atk>0 && (k===0||k===1)
if(straight){
  drawBack=ease(u/.14)*(1-ease((u-.14)/.14))
  force=ease((u-.14)/.15)*(1-ease((u-.39)/.56))
}
let balance=showcase?.047*sin(t*1.58+i):0
let twist=dir*(.22+.31*sin(phase)*run)+attackSide*(drawBack*.34-force*.91)
if(upper||slam)twist=dir*(.18-.74*drawBack+1.05*force)
if(kick)twist=dir*(.23+force*.87)
if(special)twist=dir*(i===3?.39:i===0?.36-.84*force:.25+.45*force)
if(a.caught)twist=-dir*.24
if(throwing)twist=dir*(-.74*drawBack+.85*force)
let landing=(a.landed||0)>t?sin(pi*(a.landed-t)/.19):0
let h=1.218+.033*sway+.06*run*abs(sin(phase))-.101*run-.094*drawBack-.24*dodge-.135*wind-.19*landing-.1*stagger
if(straight)h-=.075*drawBack+.055*force
if(upper)h+=.11*force-.32*drawBack
if(slam)h-=.24*force
if(kick)h+=.094*force
if(special&&i===0)h-=.23*force
if(a.caught)h-=.22
if(throwing)h-=.21*drawBack
spine.position.set(-dir*(.033*sway+.06*run),h,balance+.085*run+.16*force-.105*drawBack)
if(straight)spine.position.z+=.085*force-.09*drawBack
spine.rotation.set(0,twist*.28,-dir*.057*run*cos(phase))
body.rotation.set((a.caught?.47:0)+.12+run*.29+.44*dodge+.09*wind+.19*force-(kick?.5*force:0)-.64*stagger+.17*landing,twist*.72,dir*(.036*sway+.06*run)+attackSide*force*.095)
head.rotation.set(-body.rotation.x*.74+.075*sway,-twist*.81-dir*(showcase?.025:.048),-.06*dir)
for(let [j,m] of a.curls.entries())m.rotation.x=.096*sin(4*t+.33*j)+run*.29*sin(phase)-.31*force+.22*stagger
for(let [j,m] of a.fringes.entries()){
m.rotation.x=.08*sin(4*t+j)+run*(.52+.25*sin(phase+j))+.42*force+.48*flight+.21*dodge
m.rotation.z=(j<2?-1:1)*(.09+.14*run+.14*flight)}
a.beard.rotation.x=-.135+.07*sway+.18*run*sin(phase)+force*.21
for(let [j,b] of scarf.entries()){let v=j%5;b.rotation.x=v?.14*sin(t*7-j*.96)-.064:-.56+run*.49+.095*sin(t*5+j);b.rotation.y=v?.16*sin(t*4-j):dir*(.49-run*.23)+(j<5?.26:-.26)}
for(let [j,b] of a.tails.entries())b.rotation.x=.135+run*(.48+.32*sin(phase+pi*j))+.115*sin(t*4+j)+force*.39+dodge*.36+flight*.43
spine.updateMatrix();body.updateMatrix()
for(let {j,arm,fore,hand,leg,shin,foot} of a.joints){
let front=j===-dir,side=front?1:-1,q=phase+(front?0:pi)
let ph=((q/(pi*2))%1+1)%1,stride=ph<.5?1-4*ph:-cos((ph-.5)*pi*2),lift=max(0,-sin(q)),punch=attackSide===j&&!kick&&!special
let hip=V(.156*j,0,0).applyMatrix4(spine.matrix)
let ankle=V(j*(.21+.12*(1-run)),.18,side*(.43+.055*drawBack+.087*force)*(1-run)+.477*stride*run)
ankle.y+=run*(lift*.42+.15*max(0,-stride))
let angle=run*max(0,-stride)*.71
if(straight){
  ankle.z=side*.43*(1-run)+.477*stride*run
  if(!front){angle+=.42*force;ankle.y+=.09*force;ankle.z+=.06*force}
}
if(flight){ankle.z=side*.45;ankle.y+=flight*(front?.21:.57);angle=.32+flight*.47}
if(kick&&front){ankle.z+=drawBack*.075;ankle.y+=drawBack*.64
ankle.lerp(V(.042*j,h+.42,1.42),force);angle-=force*1.23}
if(stagger&&front)ankle.y+=.18*stagger
reach(leg,shin,hip,ankle,V(j*.27,1.12,1),.622,.618)
foot.position.copy(ankle);foot.rotation.set(angle,j*(front?.047:.64)*(1-run),0)
let shoulder=V(.409*a.mass*j,.775,0).applyMatrix4(body.matrix).applyMatrix4(spine.matrix)
let wrist=V(j*.319,h+(front?.886:.984)+.054*sway,front?.741:.429)
if(showcase){
wrist.set(j*(i===0?.61:.39),h+(i===0?.46:i===1?front?.99:.55:i===2?front?.79:1.09:front?.95:.48)+balance*1.5,(front?.627:.49)+.05*sway)
if(i===0){wrist.set(j*.57,h+(front?.58:.824)+balance,.68)}
if(i===1){wrist.set(j*.38,h+(front?.53:.73)+balance,.66)}
if(i===2){wrist.set(j*.473,h+(front?.786:.41)+balance,front?.83:.17)}
if(i===3){wrist.set(j*.152,h+.722+balance,.608)}
if(i>=4)wrist.x*=1.42}
wrist.lerp(V(j*.51,h+.6-.31*stride,.18-.665*stride),run)
if(i===0&&!stage){
  wrist.y-=front?.23:.14;wrist.x+=j*.073
  if(straight&&!punch)wrist.lerp(V(j*.29,h+1.04,.52),force)
}
if(airborne)wrist.lerp(V(j*.56,h+(front?.97:.41),front?.46:-.22),flight)
if(punch){wrist.z-=.26*drawBack;wrist.y-=.17*drawBack
wrist.lerp(V(j*.06,h+(k===1?.95:.8),1.67),force)}
else if(kick)wrist.lerp(V(j*.67,h+.53,front?-.54:.23),force)
if(upper&&j===attackSide)wrist.set(j*.22,h+.63-.54*drawBack+1.02*force,.62-.48*drawBack+.57*force)
if(slam)wrist.set(j*.19,h+.81+drawBack*.99-force*.67,.58-.57*drawBack+.72*force)
if(throwing||a.grip)wrist.lerp(V(j*.227,h+.68+.54*drawBack,.79+.54*force),1)
if(special)wrist.lerp(V(j*(i===3?.66:i===0?.41:1.17),h+(i===3?1.53:i===0?1.57-force*1.74:.76+side*.17),.45),sin(pi*u)**.5)
if(a.caught)wrist.set(j*.51,h+.14,-.05)
if(a.dead||a.fly)wrist.set(j*.95,h+1.21+sin(t*12+j)*.48,.18)
if(wind)wrist.lerp(V(j*.65,h+1.1,-.16),wind)
if(block)wrist.lerp(V(j*.32,h+.94,.66),block)
if(stagger)wrist.lerp(V(j*.77,h+.53,-.21),stagger)
if(a.dash>0)wrist.set(j*.27,h+.93,.95)
reach(arm,fore,shoulder,wrist,V(j*.49,-1,-.45),.462,.454)
hand.position.copy(wrist);hand.rotation.set((punch?force:0)*-.35,-j*.36,j*.13)
}
}
function rect(x,y,w,h,f,b=c){b.fillStyle=f;b.fillRect(x,y,w,h)}
function circle(x,y,s,f,b=c){b.fillStyle=f;b.beginPath();b.arc(x,y,s,0,7);b.fill()}
function poly(f,...p){g.fillStyle=f;g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.fill()}
function grad(y,h,...cols){let q=g.createLinearGradient(0,y,0,h);cols.forEach((v,j)=>q.addColorStop(j/(cols.length-1),v));return q}
const eras=['SHUSHÁN · PURIM','JUDEA · JANUCÁ','ROMA','JERUSALÉN MEDIEVAL','PRESENTE ALTERADO','LA GRIETA']
const villains=['HAMÁN','ANTÍOCO','EL PREFECTO','EL RELOJERO','LA INSPECTORA','EL COLECCIONISTA']
const subtitles=['BAILE DE MÁSCARAS','LA FALANGE','EL PALCO EQUIVOCADO','A CONTRARRELOJ','ÚLTIMO ÓMNIBUS','FUERA DE LA CAJA']
const hints=['El verdadero Hamán proyecta sombra. Evitá los destellos de los dobles.','Pasá a su espalda o esperá a que baje el escudo.','Esquivá las tres franjas en orden. ¡Después queda agotado!','Salí del recuadro antes de que aterrice el Relojero.','Alterná puño, patada y especial. Bloquea el último tipo de ataque.','Cambia de poder al perder vida. ¡Mirá el piso y buscá la sombra!']
const jokes=['«¿Fiesta de disfraces? ¡Vine de mí mismo!»','«¿Quién pidió ocho porciones de buñuelos?»','«Entramos gratis. El problema va a ser salir.»','«¡El reloj atrasa como seis siglos!»','«El de las cinco sale ayer. ¿Lo corremos?»','«¡Somos figuras de colección! ¿Quién tiró la caja?»']
const palettes=[
['#1a1246','#b53779','#ffa652','#361751','#138996','#ce8b37','#ffce69'],
['#185592','#89deeb','#fff0a9','#494574','#eee0bc','#d59a6c','#395fa6'],
['#7b1c44','#fa6045','#ffd46b','#4e1b35','#b44637','#e99861','#ffe4ae'],
['#091834','#25468d','#e4867f','#192047','#794064','#7670a1','#63efee'],
['#150738','#571791','#ff5698','#200e43','#13658d','#46437b','#00ffff'],
['#08052c','#29146b','#823697','#120836','#7126b7','#533887','#fc6cff']]
function dress(a,e,leader){
let [sky,mid,sun,dark,wall,tile,line]=palettes[e],h=group(a.head)
h.scale.setScalar(.61)
let garment=group(a.body,0,-.372,0)
garment.scale.set(.79,.72,.76)
for(let part of [a.body,...a.arms,...a.legs])part.traverse(o=>{
if(!o.material)return
if(o.material===pigment('#206580')||o.material===pigment('#372958'))o.material=pigment(leader?mid:wall)
for(let [from,to] of [[N,dark],[F,leader?mid:wall],[G,leader?G:line],[colors[6],wall]])if(o.material===mats[from])o.material=mats[to]??=new T.MeshStandardMaterial({color:to})})
if(e===0){C(h,dark,0,.36,0,1.24,.14,1.17);D(h,mid,0,.59,0,.99,.46,.93);S(h,G,0,.45,.52,.21)}
if(e===1||e===2){
S(h,leader?G:tile,0,.27,0,1.03,.66,1)
for(let j=-3;j<=3;j++)B(h,e===1?N:red,0,.71-j*j*.019,j*.125,.22,.35,.14).rotation.x=j*.24
for(let j of [-1,1])B(h,G,j*.389,-.04,.31,.14,.49,.16)}
if(e===3){C(h,dark,0,.54,0,.99,.55,1);C(h,G,0,.29,0,1.23,.08,1.17);S(h,G,0,.54,.48,.32,.32,.08);B(h,K,0,.6,.53,.026,.125,.03)}
if(e>=4){B(h,K,0,.04,.39,.94,.25,.15);B(h,line,0,.04,.475,.77,.063,.04)
for(let j of [-1,1])C(h,wall,j*.48,.04,0,.36,.17,.36).rotation.z=pi/2}
if(leader){
if(e===0){
for(let j of [-1,1]){S(h,K,j*.145,-.18,.43,.36,.098,.12).rotation.z=j*.26;S(h,white,j*.39,.77,.02,.17,.56,.13).rotation.z=-j*.56}
S(h,aqua,0,.45,.59,.13)}
if(e===1){
a.disc=group(garment,.53,-.14,.56)
for(let [z,col,radius] of [[0,G,1.36],[.09,N,1.15],[.15,G,.65],[.22,N,.46]])C(a.disc,col,0,0,z,radius,.15,radius).rotation.x=pi/2
a.disc.position.y=1.16}
if(e===2){S(h,'#6c201f',0,-.32,.175,.87,.38,.59);for(let j of [-1,1])for(let k=0;k<5;k++)S(h,G,j*(.39-k*.065),.26+k*.068,.31,.19,.105,.11).rotation.z=j*.65}
if(e===3){
C(garment,G,0,1.23,.45,.71,.12,.71).rotation.x=pi/2;S(garment,white,0,1.23,.53,.59,.59,.08)
B(garment,K,0,1.33,.59,.045,.23,.03);B(garment,K,.08,1.23,.59,.2,.04,.03)
for(let j of [-1,1])S(h,aqua,j*.17,.025,.416,.26,.23,.1)}
if(e===4){B(h,dark,0,-.207,.393,.68,.28,.12);B(h,line,0,-.19,.46,.32,.04,.02)
S(h,'#fd1588',0,.48,-.11,1.08,.46,1.04);S(h,'#fd1588',0,.57,-.61,.54,.91,.46).rotation.x=-.65
for(let j of [-1,1])B(garment,line,j*.37,1.17,.36,.07,.55,.08).rotation.z=-j*.45}
if(e===5){for(let j of [-1,1])for(let k=0;k<4;k++)B(garment,k%2?wall:line,j*(.61+k*.17),1.57-k*.16,-.46,.18,1.81-.14*k,.24).rotation.z=-j*.46
S(h,line,0,.39,.43,.24,.24,.17)}
silk(garment,dark,[[-.65,.87,.059,-1],[.22,.77,.08,-.67],[1.54,.51,.068,-.295]])
for(let j of [-1,1])S(garment,G,.56*j,1.57,0,.68,.24,.69)
if(e===5)for(let j=-2;j<=2;j++)D(h,G,j*.19,.64,.21,.2,.51-.08*abs(j),.23)
}
}
let copies=[],marks=[],mode=0,phase=0,clock=0
function resetFight(){
for(let a of copies)scene.remove(a.root)
copies=[];marks=[];phase=clock=0
}
function leader(){
let e=step-4;chief=actor(4,4,0);let a=chief
a.hp=a.total=(e===5?510:291)+(n-1)*133;a.root.scale.setScalar(1.32);a.wind=0;a.cd=1;a.last=-1
dress(a,e,true);foes.push(a);mode=e===5?0:e
say(hints[e],3.8)
}
function arrange(a,kind){
resetFight();mode=kind
if(mode===0){
let pos=[[-4,-2],[0,2],[4,-1]]
let j=~~(r()*3);[a.x,a.z]=pos.splice(j,1)[0]
for(let [x,z] of pos){let b=actor(4,x,z);dress(b,step-4,true);b.root.position.set(x,0,z);b.root.scale.setScalar(1.32);b.root.rotation.y=-.71;b.shadow.visible=false;copies.push(b)}
}
}
function pattern(a,d,target){
let e=step-4,kind=e===5?(a.hp>a.total*.67?0:a.hp>a.total*.34?2:3):e
if(!a.started||mode!==kind){arrange(a,kind);a.started=true}
clock+=d
let dx=target.x-a.x,dz=target.z-a.z
a.walk=0
if(!a.guard)a.dir=dx>0?1:-1
function chase(speed){
if(abs(dx)>1.08)a.x+=Math.sign(dx)*speed*d
if(abs(dz)>.35)a.z+=Math.sign(dz)*speed*d
a.walk=sin(time*12)}
function strike(x,z,w,h,damage=16){
for(let b of heroes)if(abs(b.x-x)<w&&abs(b.z-z)<h&&b.y<.57)hit(b,damage,b.x<x?-1:1,.92)
a.atk=a.len=.35;a.kind=3;shake=.12;sound(220,.28,.18,'sawtooth',34)}
if(mode===0){
for(let b of copies)pose(b,time)
if(clock>2.3&&phase===0){marks=[a,...copies].map(b=>[b.x,b.z,1.73,1.55]);phase=1}
if(clock>3.36&&phase===1){for(let m of marks)strike(...m);marks=[];phase=2}
if(clock>4.4)arrange(a,0)
}else if(mode===1){
a.disc.visible=clock>=1.1&&clock<2.5;if(clock<1.1)chase(2.4)
else if(clock<2.5){a.guard=true;marks=[[a.x+a.dir*1.8,a.z,2.3,1.1]]}
else if(!phase){a.guard=false;strike(...marks[0]);marks=[];phase=1}
if(clock>4){clock=phase=0}
}else if(mode===2){
if(phase<3){
if(!marks.length)marks=[[target.x,0,1.42,5]]
if(clock>.88){strike(...marks[0]);a.x=marks[0][0];a.z=target.z;marks=[];phase++;clock=0}}
else if(clock>2.3)clock=phase=0
}else if(mode===3){
if(clock<1.35){
if(!marks.length){marks=[[target.x,target.z,2.12,1.86]];a.ox=a.x;a.oz=a.z}
let u=clock/1.35;a.y=2.05*sin(pi*u);a.x=a.ox*(1-u)+marks[0][0]*u;a.z=a.oz*(1-u)+marks[0][1]*u
}else if(!phase){a.y=0;strike(...marks[0],22);marks=[];phase=1}
if(clock>3.2)clock=phase=0
}else{
chase(3.3)
if(clock>1.35&&!marks.length)marks=[[a.x,a.z,2.16,1.4]]
if(clock>2){strike(...marks[0]);clock=0;marks=[]}
}
}
function overlay(){
if(!chief||chief.hp<=0)return
for(let [x,z,w,h] of marks){
let left=640+(x-w)*80,top=max(368,476+(z-h)*24),height=min(588,476+(z+h)*24)-top
rect(left,top,w*160,height,'#ff103661');c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(left,top,w*160,height);txt('!',640+x*80,top+height/2,38,white,'center','A',5)}
c.save();c.resetTransform();panel(353,599,583,53,ink)
txt(villains[step-4],367,622,23,gold,'left')
rect(567,616,346,14,'#552341');rect(567,616,346*chief.hp/chief.total,14,red)
c.restore();let label=chief.guard?'ESCUDO':mode===4&&chief.last>=0?'BLOQUEA '+['PUÑO','PATADA','ESPECIAL'][chief.last]:''
if(label)txt(label,640+chief.x*72,173+chief.z*24,22,aqua,'center','A',5)
}

const air=canvas(),brush=air.getContext('2d')
document.body.insertBefore(air,gl.domElement)
function glow(x,y,r,col,b=g){
let gr=b.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00')
rect(x-r,y-r,2*r,2*r,gr,b)}
function breeze(){
let b=brush,t=time,e=step-4;b.clearRect(0,0,W,H)
if(scroll||!['menu','play','select','intro'].includes(state))return
b.save();b.beginPath();b.rect(0,0,W,587);b.clip()
for(let i=0;i<(e===4?176:58);i++){
let x=(i*191.43+sin(i*17)*64+t*(e===4?-109:32)+W*1000)%W,y=(i*127.87+t*(e===4?540:17))%546
b.globalAlpha=(.4+.25*sin(i+t*2))*(y>350?.42:1)
if(e===4){b.strokeStyle='#aafaff';b.beginPath();b.moveTo(x,y);b.lineTo(x-4,y+18);b.stroke()}
else if(e===0||e===2||e===1){b.save();b.translate(x,y);b.rotate(t+i);rect(-4,-2,9,4,[gold,'#ff8389',e===1?'#82be43':aqua][i%3],b);b.restore()}
else circle(x,y,1+i%3,e>=3?aqua:gold,b)
}
b.globalAlpha=1
if(e===5||e===3)for(let x of e===5?[640]:[135,1145]){
b.save();b.translate(x,e===5?220:126);b.rotate(e===5?t*2:-t*.77);rect(-2,-43,4,47,gold,b);circle(0,0,6,white,b);b.restore()}
if(e<0&&!team.length)for(let j=0;j<55;j++)rect((j*231+t*24)%W,305+j%24,12+14*sin(t+j),1.7,'#ffe99095',b)
b.restore()}

const scheme=[
// zenith, sky, glow, land, building, accent, floor, rim
['#292052','#ee6160','#ffce71','#773242','#b56839','#20bfd1','#bc8057','#ffaf48'],
['#120f48','#903a85','#ffb77a','#34194e','#125567','#ffc351','#635074','#fa63be'],
['#124a7b','#42bed4','#ffefb1','#28576b','#d3a26d','#156aa8','#b39874','#ffcb69'],
['#411839','#d43f41','#ffb45d','#4d1d3e','#a84a38','#ffbb47','#9a4437','#ff8d41'],
['#080f3b','#265193','#69d5db','#171d46','#485583','#f9a54a','#444e77','#45caff'],
['#110a35','#582679','#e65aa2','#161539','#145370','#2cecee','#34365a','#ff48aa'],
['#090829','#241258','#7538cc','#140c35','#482390','#42e6fe','#322166','#923dff'],
['#080c26','#161956','#363086','#090e28','#253b76','#ffbf42','#181b41','#29e0ff']]
const artMat=new Map(),ringShape=new T.TorusGeometry(1,.035,8,72),facet=new T.IcosahedronGeometry(.5,0),pyramid=new T.ConeGeometry(.71,1,4),arcGeo=new T.TorusGeometry(1,.16,8,24,pi),artPlane=new T.PlaneGeometry(1,1)
let artLast='',decor,previous,painted='',clockwork,flotilla=[],template=new T.Object3D()
const sunLight=scene.children[1],bounce=scene.children[0],edgeLight=scene.children[2]
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
sunLight.castShadow=true;sunLight.shadow.mapSize.set(1024,1024)
Object.assign(sunLight.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:.1,far:40})
sunLight.shadow.normalBias=.026;sunLight.shadow.bias=-.00028
sunLight.position.set(-6,12,3)
function horizon(e){
let [top,mid,glint,far]=scheme[e],s=381,rand=()=>((s=s*48271%2147483647)/2147483647)
if(e===0&&step===3){top='#130e36';mid='#803576';glint='#ff8666'}
let x=e===7?852:W*(.67-.11*wave),y=e===7?286:126
rect(0,0,W,H,grad(0,345,top,mid,glint),g)
glow(x,y,276,glint+'a0',g)
if(e<6){circle(x,y,e===7?144:e===4?52:75,'#ffefbd',g)
for(let i=0;i<42;i++){let u=rand()*W,v=rand()*185+77;rect(u,v,rand()*176,rand()*5,'#fff9c31a',g)}
}else rect(0,0,W,H,grad(0,565,top,mid,far),g)
for(let i=0;i<220;i++)circle(rand()*W,rand()*300,rand()*1.6,'#fffcd171',g)
if(e<6)for(let k=0;k<3;k++)for(let u=0;u<W;u+=4){
let v=223+40*k+25*sin(.012*u+3*k)+12*sin(.031*u+4*k)+4*rand()
rect(u,v,5,396,far+['35','70','d9'][k],g)}
if(e===7){
let sel=state==='select'
rect(0,0,W,H,grad(0,640,'#140c2b','#762530','#ff8437'),g)
for(let j=0;j<107;j++){
let a=j*2.4
poly(j%2?'#ffb34055':'#08042460',826+260*cos(a),310+260*sin(a),826+1150*cos(a+.026),310+1150*sin(a+.026),826+1120*cos(a-.02),310+1120*sin(a-.02))}
if(sel)for(let j=0;j<4;j++){
let x=20+310*j
poly(['#82203e','#115b67','#143e8c','#632f95'][j],x+34,0,x+326,0,x+278,H,x-14,H)
}
else {circle(845,307,271,'#ffcf66',g);circle(845,307,254,'#ffad37',g)}
for(let i=0;i<152;i++)for(let j=0;j<83;j++)circle(9*i+4*(j%2),9*j,1.67+1.15*cos(.01*j*9),'#0907223b',g)
return}
rect(0,376,W,345,grad(376,720,far,'#070922'),g)
}
const floors3=new Map()
function inlay(e){
if(!floors3.has(e)){
let cv=canvas(),p=cv.getContext('2d')
let v=p.createLinearGradient(0,0,0,H)
for(let [a,f] of [[0,'#070726bf'],[.16,'#130d341a'],[.44,'#00000000'],[.83,'#140d2c20'],[1,'#090520bd']])v.addColorStop(a,f)
p.fillStyle=v;p.fillRect(0,0,W,H)
let seed=7,rand=()=>((seed=seed*48271%2147483647)/2147483647)
if(e===3||e===6){
for(let j=0;j<4;j++){
p.beginPath();p.arc(640,360,300+j*13,0,pi*2);p.strokeStyle=e===3?'#fff2b697':'#80f8ff77';p.lineWidth=j===0?8:2;p.stroke()}
for(let j=0;j<72;j++){p.save();p.translate(640,360);p.rotate(j*pi/36);rect(314,-5,11,11,'#ffe67877',p);p.restore()}
}
if(e===1||e===4){for(let x=0;x<W;x+=128)for(let y of [99,620]){
p.save();p.translate(x,y);p.rotate(.7854);p.strokeStyle='#ffc97590';p.lineWidth=3;p.strokeRect(-44,-44,88,88);p.strokeRect(-35,-35,70,70);p.restore()}}
if(e===5){
for(let j=0;j<350;j++){let x=rand()*W,y=rand()*H
rect(x,y,3+rand()*64,rand()*7,x<640?'#6affff2e':'#fa589739',p)}
for(let x of [160,1120])glow(x,130,319,x===160?'#31d5fa66':'#f62ea477',p)
}
for(let j=0;j<9000;j++)rect(rand()*W,rand()*H,rand()*4,rand()*4,j%2?'#13092222':'#fff6d324',p)
let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
floors3.set(e,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))}
let floorTint=new T.Mesh(artPlane,floors3.get(e));floorTint.rotation.x=-pi/2;floorTint.position.y=.022;floorTint.scale.set(16.1,9.21,1);return floorTint}
function aura(){
let f=c.createRadialGradient(640,360,222,640,360,749)
f.addColorStop(0,'#0a062000');f.addColorStop(.77,'#06092518');f.addColorStop(1,'#050520ad')
rect(0,0,W,H,f)
if(state==='play'||state==='pause'){
let e=max(0,step-3)
if(e===1)for(let i=-9;i<=9;i+=2)glow(640+58.4*i,106-i*i*.9,41,'#ff8f4c51',c)
if(e===5)for(let x of [160,1120])glow(x,193,167,x===160?'#22dfea28':'#ff41912d',c)
if(e===6)glow(640,149,255,'#7a41e234',c)
}}

function stageModel(e){
let [top,mid,glint,far,wall,accent,floor,rim]=scheme[e]
let base=new T.Group(),batches=new Map(),seed=87+wave*101,R=()=>((seed=seed*48271%2147483647)/2147483647)
let metal='#cf8734',coal='#1d1738',gem='#06758c',cream='#ffe5af'
let fn=(geo,col,x,y,z,w,h=w,d=w,rz=0,ry=0,rx=0)=>{
let id=geo.id+col
if(!batches.has(id))batches.set(id,{geo,col,list:[]})
template.position.set(x,y,z);template.rotation.set(rx,ry,rz);template.scale.set(w,h,d);template.updateMatrix()
batches.get(id).list.push(template.matrix.clone())}
let cube=(...a)=>fn(block,...a),rod=(...a)=>fn(cyl,...a),orb=(...a)=>fn(facet,...a),lit=s=>'!'+s
function solid(col){
if(!artMat.has(col))artMat.set(col,col[0]==='!'?new T.MeshBasicMaterial({color:col.slice(1)}):new T.MeshStandardMaterial({color:col,roughness:e===5?.38:.71,metalness:col===metal?.38:.04}))
return artMat.get(col)}
function commit(){
for(let {list,geo,col} of batches.values()){
let a=new T.InstancedMesh(geo,solid(col),list.length)
list.forEach((m,j)=>a.setMatrixAt(j,m));a.receiveShadow=true;a.castShadow=geo!==ringShape&&col[0]!=='!';base.add(a)}
return base}
function column(x,z,h,w,col){
rod(col,x,h/2,z,w,h,w)
for(let v of [.12,.34,h-.35,h-.09])rod(v<.2||v>h-.2?wall:metal,x,v,z,w*1.24,.17,w*1.24)
cube(col,x,.14,z,w*1.52,.26,w*1.52)
cube(col,x,h,z,w*1.57,.22,w*1.57)}
function tree(x,z,y,h){
rod('#663039',x,y+h*.37,z,.17,h*.78,.17)
for(let j=0;j<26;j++){
let a=R()*6.28,r=R()*.39*h
orb(['#063e48','#1c6754','#639049'][j%3],x+cos(a)*r,y+h*.84+R()*.58,z+sin(a)*r,.73,.65,.7)}}
function blockCity(){
cube(far,0,-1.17,-8.91,19,2.6,5.81)
cube(wall,0,-.4,-6.27,19,1.19,1.85)
for(let z=0;z<32;z++){let j=z*.53-8.3
cube(far,j,.33,-7.5,.64,.74+R()*.48,.73)
cube(lit(glint),j,.47,-7.1,.091,.19,.04)}
for(let j=0;j<34;j++){
let x=-8.5+j*.52,h=R()*1.21+.86,z=-9-R()*2
cube(far,x,h/2-.38,z,.78,h+.76,.89)
if(j%3===0)fn(sphere,wall,x,h,z,.77,.76,.77)
for(let i=-1;i<=1;i++)cube(lit(glint),x+.19*i,h-.25,z+.45,.072,.16,.03)}}
clockwork=null;flotilla=[]
if(e===7){
let sel=state==='select'||state==='keys'&&back==='select'
return commit()}
base.add(inlay(e));cube(coal,0,-.44,0,16.8,.79,9.52)
let tiles=[.89,.98,1.045].map(p=>'#'+new T.Color(floor).multiplyScalar(p).getHexString())
for(let i=-5;i<=5;i++)for(let j=-4;j<5;j++){
let x=i*1.62+(e!==6&&j%2?.81:0),z=j*1.04
cube(tiles[~~(R()*3)],x,-.108,z,1.61,.2,1.026)
if(e===6||e===5)cube(lit(e===5?'#4d5478':'#7e49bd'),x,.001,z+.51,1.61,.01,.015)
if(e===1||e===4)cube(wall,x,0,z,.22,.006,.22,0,pi/4)}
for(let side of [-1,1]){
cube(wall,0,-.25,side*4.68,17,.6,.36)
cube(lit(e>3?accent:glint),0,-.14,side*4.87,17,.055,.04)
cube(metal,0,.006,side*4.32,17,.02,.068)
for(let j=-13;j<=13;j++)cube(e>3?accent:metal,j*.62,-.35,side*4.875,.17,.17,.045,pi/4)}
if(e===0){
if(step>=2){
for(let dir of [-1,1]){
let x=dir*3.77
cube('#6f3540',x,1.11,-6.54,.52,3.75,.52)
cube('#113752',x,1.48,-6.19,.83,2.51,.096)
for(let y of [.35,2.58])cube(metal,x,y,-6.11,.91,.113,.15)
for(let j=0;j<3;j++)cube(metal,x,.82+j*.61,-6.085,.34,.34,.08,.785)
orb(lit('#ffb231'),x,3.1,-6.45,.36,.62,.36)}}
cube('#167f89',0,-.18,-8,18,.19,6.46)
for(let j=0;j<160;j++)cube(j%4?gem:lit('#ffcc86'),R()*16-8,-.074,-5-R()*4,.15+R()*.8,.015,.039)
for(let [x,h] of [[-4,2.55],[3-wave,3.4],[5.9,1.95],[-1,1.58]])fn(pyramid,'#b45639',x,h/2-.24,-10,h*1.93,h,h*1.93,0,pi/4)
for(let side of [-1,1]){
let x=side*(6.5+wave*.24)
column(x,-5.74,4.8,1.05,'#b36138')
for(let k=0;k<7;k++)rod(k%2?metal:gem,x,3.76+k*.096,-5.74,1.08+k*.087,.1,1.08+k*.087)
for(let k=0;k<6;k++)cube(k%2?metal:gem,x,.74+k*.48,-5.205,.23,.23,.082,pi/4)
let px=side*4.91
rod('#623743',px,.92,-7,.16,3.26,.16,side*.21)
for(let k=0;k<11;k++){
let a=k*2.4
let dx=px-side*.28
for(let t=0;t<4;t++){let q=.24+.4*t
orb(k%2?'#104d4d':'#047c6a',dx+cos(a)*q,2.56+sin(k)*.27+sin(q*2)*.34-.16*q,-7+sin(a)*q,.96,.13,.41-t*.05,0,-a)}}
for(let j=0;j<3;j++){let u=side*(5.59-j*.41)
rod('#a84829',u,.36,-4.95,.47,.62,.47);rod(metal,u,.58,-4.95,.5,.08,.5)}}
}
if(e===1||e===4){
blockCity()
for(let side of [-1,1]){
let x=side*5.85
cube(wall,x,1.56,-6.58,3.83,3.16,1.75)
for(let j=-2;j<=2;j++){
let xx=x+j*.69
cube(far,xx,1.29,-5.668,.5,2.39,.09)
fn(arcGeo,metal,xx,2.39,-5.59,.265,.33,.22)
cube(lit(e===4?'#ffae61':'#ffcb7b'),xx,1.48,-5.588,.19,1.61,.08)
}
for(let y of [.45,2.91,3.2])cube(metal,x,y,-6.43,4.02,.1,2.02)
if(e===1){
fn(sphere,'#04828b',x,3,-6.5,3.35,2.75,2.32)
rod(metal,x,4.46,-6.5,.06,.92,.06);orb(lit(gold),x,4.68,-6.5,.18)
}else{
fn(cyl,coal,x,2.32,-5.42,2.13,.2,2.13,0,0,pi/2)
fn(ringShape,metal,x,2.32,-5.3,1.06,1.06,1.06)
for(let j=0;j<12;j++)orb(lit(glint),x+.87*sin(j*pi/6),2.32+.87*cos(j*pi/6),-5.24,.098)
cube(cream,x,2.67,-5.195,.055,.76,.06)
cube(cream,x-.22,2.16,-5.195,.59,.06,.06,.59)
for(let i=-3;i<=3;i++)cube(wall,x+i*.57,3.56,-6,.31,.76,1.2)}
tree(side*3.57,-6.4,0,1.34)}
if(e===1)for(let j=-10;j<=10;j++){
let x=j*.73,y=3.18+.022*x*x
cube(coal,x,y+.18,-5.55,.78,.033,.04,.043*x)
fn(sphere,lit(j%2?'#ff8655':'#ffcf6f'),x,y,-5.5,.27,.38,.27)
rod(metal,x,y-.22,-5.5,.08,.17,.08)}
}
if(e===2||e===3){
if(e===2)blockCity()
if(e===3){
cube('#78233b',0,1.7,-7.21,18,3.6,.8)
for(let x=-7;x<=7;x+=2){
cube(far,x,1.2,-6.72,1.51,2.45,.09)
fn(cyl,far,x,2.39,-6.71,1.5,.1,1.5,0,0,pi/2)
fn(arcGeo,'#eb9660',x,2.39,-6.51,.82,.82,.87)}
for(let j=0;j<240;j++)orb([far,wall,'#eb9f51',coal][~~(R()*4)],R()*16-8,.41+R()*.65,-6.29,.215)
cube(wall,0,.27,-5.9,17,.62,.39)
}
for(let x=-8;x<=8;x+=2){
if(e===2&&abs(x)<3)continue
column(x,-5.68,3.76,e===2?.48:.34,e===2?'#e6b879':'#bc6746')
if(abs(x)===6||e===3&&x===0){
cube(e===2?accent:'#b91d37',x,2.97,-5.24,.86,1.63,.07)
cube(metal,x,2.15,-5.19,.88,.09,.075)
cube(metal,x,2.94,-5.17,.46,.46,.08,pi/4)}
}
for(let side of [-1,1]){
cube(wall,side*5.91,4,-5.7,e===2?4.8:12,.38,.92)
if(e===2){tree(side*3.02,-6.75,0,2.35)
for(let j=0;j<3;j++){let x=side*(4.5+j*.49)
fn(sphere,'#ad4929',x,.39,-4.89,.52,.72,.52);rod(wall,x,.69,-4.89,.36,.24,.36);rod(metal,x,.77,-4.89,.42,.092,.42)}}
}}
if(e===5){
blockCity()
cube('#0e304f',0,1.1,-6.7,9,1.98,1.94)
cube('#189aab',0,2.07,-6.7,9.17,.21,2.03)
for(let j=-5;j<=5;j++){let x=j*.786
cube('#151431',x,1.43,-5.703,.695,.87,.06)
cube(lit('#2cc5df'),x,1.793,-5.665,.665,.041,.04)
cube('#366482',x-.12,1.43,-5.656,.125,.8,.03,-.31)}
for(let y of [.69,.81])cube(lit('#ff4485'),0,y,-5.661,9,.048,.03)
for(let x of [-3,3]){
fn(cyl,coal,x,.31,-5.6,.96,.27,.96,0,0,pi/2)
fn(cyl,wall,x,.31,-5.43,.52,.28,.52,0,0,pi/2)}
for(let x of [-6,6]){
cube(coal,x,1.99,-6,2.65,4,.9)
for(let k=0;k<6;k++)cube(lit(k%2?'#ed4984':aqua),x,.94+.45*k,-5.5,1.89,.065,.1)
for(let q of [-1,1])cube(lit(aqua),x+q*1.24,2,-5.5,.066,3.83,.05)}
for(let j=-5;j<=5;j++)cube('#cdc094',j*1.61,0,.02,1.02,.012,.12)
}
if(e===6){
clockwork=group(base,0,1.94,-7.6)
for(let i=0;i<6;i++){
let m=new T.Mesh(ringShape,solid(lit(['#7323d7','#ab77ff','#42d5ff'][i%3])));m.scale.set(1.46+i*.41,1.46+i*.36,.86);m.rotation.set(.29*i,.11*i,.32*i);clockwork.add(m)}
fn(sphere,'#0b0721',0,1.94,-7.81,2.71)
for(let i=0;i<12;i++)cube(lit(gold),1.16*sin(i*pi/6),1.94+1.16*cos(i*pi/6),-6.45,.074,.23,.1,-i*pi/6)
cube(gold,0,2.4,-6.41,.084,1,.08);cube(gold,.32,1.94,-6.41,.75,.088,.08)
for(let j=0;j<24;j++){
let m=new T.Mesh(block,solid(j%2?wall:'#156590'))
m.position.set((j%2?1:-1)*(3.89+R()*4.3),R()*4.3,-6.8);m.scale.setScalar(.15+R()*.6);base.add(m);flotilla.push(m)}
}
return commit()}
function art(){
let e=team.length?7:max(0,step-3),id=[e,step,wave,state==='select'||state==='keys'&&back==='select'].join('/')
if(id!==artLast){
artLast=id
if(previous){scene.remove(previous);previous.traverse(m=>{if(m.isInstancedMesh)m.dispose()});previous=null}
if(decor){if(scroll)previous=decor;else{scene.remove(decor);decor.traverse(m=>{if(m.isInstancedMesh)m.dispose()})}}
decor=stageModel(e);scene.add(decor)
let col=scheme[e]
edgeLight.color.set(col[7]);edgeLight.intensity=e===7?5.3:(wave===2||step===3)?5.8:3.8
sunLight.color.set(e===4||e===5||e===6?'#d2ebff':'#fff0dd')
sunLight.intensity=e===7?2.25:1.8
bounce.color.set(e>3?'#dddfff':'#fff1e6');bounce.groundColor.set('#be93c4')
scene.fog=new T.Fog(col[3],27.7,44)
}
if(clockwork)clockwork.rotation.z=time*(e===7?-.044:.31)
flotilla.forEach((o,i)=>o.rotation.set(time*.48+i,time*.53,i+sin(time)))
if(previous){
let f=scroll/1.2;f=f*f*(3-2*f);previous.position.x=16*(f-1);decor.position.x=16*f
if(!scroll){scene.remove(previous);previous.traverse(m=>{if(m.isInstancedMesh)m.dispose()});previous=null}}
if(e===7&&painted!==id){horizon(7);painted=id}else if(e!==7)painted=''
}

function land(stage){painted='';horizon(max(0,stage-3))}
function txt(s,x,y,h=24,f=white,align='center',font='A',stroke=0){
c.font=h+'px '+font;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round'
if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.strokeText(s,x,y)}
c.fillStyle=f;c.fillText(s,x,y)}
function panel(x,y,w,h,f){c.save();c.translate(x,y);c.transform(1,0,-.12,1,0,0);rect(0,0,w,h,f);c.restore()}
let slot=0,wave=0,scroll=0,checkpoint=0,chief=null,burst=[];let state='menu',time=0,age=0,n=1,choices=[0,1,2,3],heroes=[],foes=[],step=0,score=0,team=[],cursor=0,editing=false,back,held=new Set,press=new Set,fx=[],shake=0,msg='',ttl=0,boss,lives=2,damage=0
let controls=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ','KeyX','KeyC','KeyV'],['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH','KeyJ'],['KeyI','KeyP','Digit9','KeyO','KeyK','KeyL','Comma','Period'],['Numpad4','Numpad6','Numpad8','Numpad5','Numpad1','Numpad2','Numpad3','Numpad0']]
if(!pilot)try{controls=JSON.parse(localStorage.rabbis)||controls}catch{}
const key=v=>v.replace('Key','').replace('Digit','').replace('Numpad','N').replace('ArrowLeft','←').replace('ArrowRight','→').replace('ArrowUp','↑').replace('ArrowDown','↓').replace('Comma',',').replace('Period','.')
function show(s){state=s;age=0;press.clear();held.clear()}
function clear(){resetFight();for(let a of [...heroes,...foes,...team])scene.remove(a.root);heroes=[];foes=[];team=[];fx=[];boss=null}
function menu(){duel=false;step=wave=scroll=0;slot=0;clear();land(0);team=names.slice(0,4).map((_,i)=>doll(i));show('menu')}
function display(t){
team.forEach((a,j)=>{
let select=state==='select'||state==='keys'&&back==='select',chosen=choices.slice(0,n).includes(j)
let [x,y,z,s]=select?[j*3.85-5.77,-1.37,.55,chosen?2.02:1.81]:[[2.36,-3.76,4.2,2.91],[-.43,-1.48,.7,2.15],[5.76,-3.32,2.25,2.72],[4.31,-.62,-1.31,2.09]][j]
a.root.position.set(x,y,z);a.root.scale.setScalar(s*sizes[j]);a.dir=x>1?-1:1;a.root.rotation.y=a.dir*([.39,.49,.62,.24][j]+.07*sin(t+j));a.shadow.visible=false
pose(a,t)
})
}
let ac,master,muted=false,beat=0,next=0
function sound(freq,d=.13,v=.09,type='triangle',end=freq,at=ac?.currentTime){
if(!ac)return
let o=ac.createOscillator(),gain=ac.createGain()
o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+d);gain.gain.setValueAtTime(v,at);gain.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(gain).connect(master);o.start(at);o.stop(at+d)}
// MUS-01: the illustrated campaign never moves `step`, so it always played the Nile tune.
// Each era now uses the melody written for it; the sea crossing and the pharaoh, theirs.
function tune(){
 if(!pilot)return step
 if(leonMode!=='live')return 0
 return chapter<plazaIndex?[0,1,3,2][chapter]:4+~~((chapter-plazaIndex)/3)
}
function music(){
const step=tune()
if(!ac||state==='album'||state==='pesaj'||state==='sea'||state==='puzzle'||inStory()||state==='pause'||state==='keys')return
let interval=state==='play'?[.106,.101,.096,.091,.102,.113,.094,.109,.088,.097][step]:.113
if(next<ac.currentTime)next=ac.currentTime
while(next<ac.currentTime+.12){
let b=beat++%128,j=b%16,q=b>>4,base=[0,0,1,0,5,1,7,0][q],hz=x=>(state==='play'?[146.83,164.81,130.81,110,174.61,123.47,155.56,130.81,185,116.54][step]:146.83)*2**(x/12)
if(j%4===0||j===11)sound(148,.17,.27,'sine',36,next)
if(j%4===2)sound(5800,.052,.023,'square',2300,next)
if(j%8===4){sound(240,.12,.125,'triangle',62,next);sound(1800,.09,.048,'sawtooth',90,next)}
if(j%2===0)sound(hz(base-12+[0,0,7,12][j/2%4]),.22,.14,'triangle',hz(base-12),next)
if(j%4===2)for(let m of [0,7,base===0?4:3])sound(hz(base+m),.094,.039,'sawtooth',hz(base+m),next)
let note=[[0,1,4,null,5,4,1,null,0,null,7,null,5,4,1,null],[7,null,8,7,5,null,4,5,7,null,12,null,10,null,8,7],[8,null,7,5,4,5,7,null,5,null,4,1,4,null,1,null],[0,null,4,5,7,null,5,4,1,null,0,null,null,null,-2,-2]][q%4][j]
if(step>=4&&state==='play'){
let motif=[
[7,8,7,5,4,null,1,4,5,4,1,null,0,null,4,5],
[0,null,7,null,5,null,4,1,0,null,5,null,4,null,1,null],
[0,null,0,7,null,7,8,null,7,null,4,5,4,1,0,null],
[12,null,null,10,null,null,8,null,7,null,null,5,7,null,8,null],
[0,7,null,0,8,null,7,5,null,1,5,null,4,null,1,4],
[0,1,4,7,12,10,8,7,5,4,1,0,null,4,1,null]][step-4]
if(q%2===0||q===5)note=motif[(j+(q===4?8:0))%16]
if(step===7&&j%4===0)sound(hz(12+base),.64,.059,'sine',hz(12+base),next)
if((step===6||step===9)&&j%4===3)sound(102,.18,.14,'triangle',40,next)
if(step===8&&j%2)sound(hz(base+7),.072,.049,'square',hz(base+7),next)
}
if(step===3&&state==='play')note=note==null?null:note+12;if(note!=null){let f=hz(note+12+(q>=4?12:0));sound(f,.23,.048,step===7||step===5?'triangle':'square',f,next);sound(f*2,.17,.045,'triangle',f*2,next);sound(f,.26,.013,'square',f,next+.208)}
next+=interval}}
function actor(i,x,z,id){
let a=doll(i)
return Object.assign(a,{x,z,id,y:0,hp:i===5?3:i===6?85:i>=4?72:120,dir:i<4?1:-1,cd:0,stun:0,inv:0,atk:0,combo:0,chain:0,mp:100,walk:0,vy:0,vx:0})
}
const book=[
["El lado B","Montevideo · Una noche de lluvia",
["Flash","Encontré un casete en la caja de la bobe Raquel. Dice «Para mis dos nietos». Mirá, Bórem, acá estamos mi hermano Dani y yo. ¡Todavía tenía pelo!"],
["Bórem","¿Vos o Dani? Pará, que empieza. ¿Por qué golpeás dos veces la mesa?"],
["Flash","Era la señal de la bobe. Dos golpecitos y entrábamos nosotros. Esa noche entré antes y le arruiné la única grabación. Dani todavía me lo reprocha."],
["El Coleccionista","Gracias por encontrarla. Llevo años juntando minutos de la historia. Con siete relojes puedo sacar esos cuatro segundos y escucharla cantar sin interrupciones."],
["Shlomi","¡Se llevó la cinta! Y miren la foto… Flash, te estás borrando. ¡Agárrense de la mesa!"]],

["Desde la orilla","Egipto · Inspirado en Éxodo 2, 4–9",
["Narrador","La mesa aterriza entre los juncos del Nilo. Una chica sigue con la mirada una canasta. Flash ya está por tirarse al agua."],
["Miriam","¡Shhh! Es mi hermanito. La hija del faraón acaba de encontrarlo. Si me acerco ahora, tal vez pueda conseguir que nuestra madre lo cuide."],
["Flash","Yo ya estaba por hacer un salto mortal. ¿Cómo sabías cuándo moverte?"],
["Miriam","Primero me quedé a mirar. Si hubiera salido corriendo, me habría perdido el momento en que podía ayudar."],
["Flash","Entonces voy a mirar la foto entera. En el vidrio se refleja la mano del Coleccionista… Está marcando el ritmo de la bobe."]],

["Una voz prestada","Egipto · Inspirado en Éxodo 4, 10–16",
["Moshé","Cuando me tocó hablar ante el faraón, me preocupaba que me costara encontrar las palabras. Mi hermano Aharón podía hablar conmigo."],
["Flash","Hace años que ensayo qué decirle al mío. Siempre termino haciendo un chiste."],
["Shlomi","Decime la primera frase a mí. Si te trabás, sigo yo."],
["Flash","Dani, extraño cantar con vos. Eso era todo. Mirá qué corta me salió."]],

["Los dos golpes","Egipto · Inspirado en Éxodo 15, 20–21",
["Mekubal","En el reloj del Faraón hay una grabación del otro lado del mar. Escuchen los panderos. Es Miriam, ya grande."],
["Miriam","Yo empiezo el canto. Les dejo un compás para que puedan contestar."],
["Bórem","¡Ahí está! Ese silencio entre los golpes. La bobe también dejaba lugar. Flash, ¿alguna vez escuchaste el lado B?"],
["Flash","Dani se quedó con el grabador cuando nos peleamos. Y el tipo de la capa tiene el mismo pedacito de cinta adhesiva en la tapa."]],

["Detrás de la máscara","Shushán · Inspirado en Ester 4, 13–16",
["Ester","Me da miedo presentarme ante el rey. Le pedí a Mordejai que reúna a los judíos de Shushán. Ellos ayunarán conmigo. Después voy a entrar."],
["Flash","Yo quería estar seguro de que Dani iba a perdonarme antes de llamarlo. Creo que por eso nunca llamé."],
["Ester","¿Y si tus amigos se quedan a tu lado mientras lo intentás?"],
["Flash","¡Dani! Sé que sos vos. Extraño cantar con vos."],
["El Coleccionista","…Yo también. Pero si dejo correr la cinta, enseguida llega la última vez que escuchamos su voz."]],

["La silla junto a la ventana","Judea · Un recuerdo de la familia",
["Narrador","En el reflejo de una lámpara de Janucá aparece la cocina de Raquel. Dos chicos discuten por una silla. Ella acerca otra."],
["Bobe Raquel","El que se siente junto a la ventana reparte los buñuelos. El otro controla que a nadie le falte. ¿Y quién controla al que reparte? ¡Yo, que tengo hambre!"],
["Bórem","Hasta hoy creí que Dani estaba enojado con vos. Ahora me parece que tiene miedo de que termine la canción."],
["Flash","Y yo pasé años dejándolo escucharla solo."]],

["El que vuelve","Roma · La cinta evoca Génesis 44, 30–34",
["Narrador","La cinta gira hacia atrás. Por encima de los gritos de las gradas se escucha la historia que Raquel les contaba a los chicos."],
["Yehudá","Prometí a mi padre que volvería con mi hermano Biniamín. Dejen que él regrese a casa. Yo me quedo en su lugar."],
["Mekubal","El portal ya está abierto. Podemos salir antes de que el Prefecto cierre el paso."],
["Flash","¿Y dejar a Dani acá? Guardame el lugar, que vuelvo con mi hermano."],
["Shlomi","Dijimos que si te trababas seguía yo. Y si te quedás, nos quedamos los cuatro."]],

["Cuatro segundos","Jerusalén · El reloj de la ciudad",
["El Relojero","Puedo quitar el error de la cinta. También desaparecerá todo lo que nació de ese error. ¿Confirmás, Coleccionista?"],
["Dani","¿Qué pudo nacer de cuatro segundos de mi hermano cantando a los gritos?"],
["Narrador","El reloj adelanta la cinta. Se oye a Raquel largar una carcajada. La foto pierde una cara más. Esta vez es la de Dani."],
["Flash","¡Esa risa! Me había olvidado de cómo se reía por la nariz."],
["Dani","Esperá. ¡Cancelá el arreglo! ¿Cómo que tengo que ir a la terminal a hacer el trámite?"]],

["Dos boletos de vuelta","Montevideo · Una parada fuera del tiempo",
["La Inspectora","Para volver a ayer, presente el original de mañana y una fotocopia de anteayer. Siguiente."],
["Shlomi","¡Baruj Hashem, por fin algo conocido!"],
["Dani","Solté el reloj, pero la armadura sigue andando sola. Le ordené guardar cada minuto perfecto. Ahora quiere guardar a la bobe para siempre."],
["Flash","Dame el casete. Vos agarrá mi mano. Y esta vez, cuando te diga que saltemos, esperá a que cuente hasta…"],
["Dani","¡Tres!"],
["Flash","¡Eso de adelantarse viene de familia!"]],

["La última pieza","La grieta · Inspirado en Génesis 45, 1–15",
["Narrador","Los dos hermanos caen en una vitrina. La armadura vacía del Coleccionista cierra el vidrio. En la cinta, Raquel termina la historia de Yehudá."],
["Yosef","Soy Yosef, su hermano. Acérquense a mí."],
["Bobe Raquel","Y después de tantos años, Yosef y Biniamín se abrazaron y lloraron. Recién entonces los hermanos pudieron hablar."],
["Dani","Perdoname por querer borrarte de la canción."],
["Flash","Perdoname por dejar de llamarte. Cuando salgamos quiero escucharla con vos. Entera."],
["Bórem","Hermoso. Ahora, ¿me dan una mano con este muñeco? ¡Dice que soy apto para mayores de tres años y me quiere meter en una caja!"]],

["Otra vuelta","Montevideo · Lado B",
["Narrador","La vitrina se abre. En la cocina todavía llueve. Dani da vuelta el casete. Se oyen dos golpes en la mesa."],
["Bobe Raquel","¿Están grabando? Qué suerte. En el otro lado entró el chiquito antes de tiempo y me hizo reír tanto que tuve que sentarme."],
["Bobe Raquel","Dani, dejá esa parte. Cuando sean grandes van a querer acordarse de mi voz. Yo quiero acordarme de las de ustedes. Ahora les toca a los dos."],
["Narrador","Quedan cuatro segundos de cinta en blanco. Flash mira a su hermano. Esta vez espera."],
["Dani","¿Desde dónde arrancamos?"],
["Flash","Desde donde te guste. Yo te sigo."],
["Narrador","Dani golpea la mesa dos veces. Se suman cuatro voces, una cucharita y Bórem, que insiste en hacer el bajo con la boca. En la foto vuelven a aparecer los dos chicos."]]
]

let page=0,taps=0
function storyIndex(){if(duel)return -1;return state==='intro'?step:state==='win'&&step===9?10:-1}
function inStory(){let j=storyIndex();return j>=0&&page<book[j].length-2}
function studio(){
let s=new T.Scene(),l=new T.DirectionalLight('#fff3de',2.75),rim=new T.DirectionalLight('#ffc46c',3.5)
l.position.set(-4,7,5);rim.position.set(2,5,-6)
s.add(new T.HemisphereLight('#fff3ff','#8f75bd',1.65),l,rim)
return s}
let cas,road
function cassette(){
if(!cas){
let s=studio(),v=new T.OrthographicCamera(-8,8,4.5,-4.5,.01,50),p=group(s),wheels=[]
v.position.z=10
B(p,'#0e1029',0,0,0,8.67,5.76,.97)
B(p,'#f25433',0,0,.32,8.53,5.61,.68)
B(p,'#ffd260',0,0,.54,8.25,5.22,.34)
B(p,F,0,.35,.67,7.82,4.03,.17)
for(let [j,k] of [red,'#ba2343','#61305a','#182455'].entries())B(p,k,0,.49-.54*j,.772,7.78,.56,.06)
B(p,K,0,-.32,.85,6.41,2.14,.31)
B(p,'#565879',0,-.32,1.02,1.63,.6,.03)
for(let j=-2;j<=2;j++)B(p,F,j*.28,-.33,1.05,.033,j===0?.44:.23,.035)
for(let q of [-1,1]){
let w=group(p,q*1.96,-.31,1.03);wheels.push(w)
for(let [z,col,r] of [[0,'#bd8260',1.92],[.08,F,1.64],[.16,K,1.17]])C(w,col,0,0,z,r,.1,r).rotation.x=pi/2
for(let k=0;k<6;k++)B(w,F,.55*sin(k*pi/3),.55*cos(k*pi/3),.245,.2,.36,.09).rotation.z=-k*pi/3
for(let y of [-2.32,2.39])C(p,K,q*3.76,y,.76,.23,.06,.23).rotation.x=pi/2}
B(p,K,0,-2.13,.75,4.71,.6,.23)
for(let x of [-1.84,-.95,.95,1.84])C(p,'#77738a',x,-2.12,.91,.32,.08,.32).rotation.x=pi/2
let label=document.createElement('canvas');label.width=768;label.height=120
let b=label.getContext('2d');b.fillStyle=ink;b.font='84px A';b.textAlign='center';b.fillText('RAQUEL    •    90 MIN',384,94)
let tex=new T.CanvasTexture(label),sign=new T.Mesh(artPlane,new T.MeshBasicMaterial({map:tex,transparent:true}))
sign.position.set(0,1.56,.83);sign.scale.set(6.6,1.03,1);p.add(sign)
cas={s,v,p,wheels}}
cas.p.rotation.set(-.15+.09*sin(time*1.1),.32*sin(.8*time),.133)
for(let w of cas.wheels)w.rotation.z=time*1.48
gl.render(cas.s,cas.v)
}
function water3(){
if(!road){
let s=studio(),v=new T.PerspectiveCamera(44,16/9,.1,100),walkers=[],waves=[]
s.fog=new T.Fog('#ffbd77',17,52)
v.position.set(0,4.05,10.83);v.lookAt(0,1,-5)
let floor=shape(s,block,'#ab6644',0,-.14,-9,40,.24,36)
for(let j=0;j<51;j++){
let x=sin(j*13)*5
S(s,'#85422f',x,0,6-j*.61,.53,.036,.19)}
for(let side of [-1,1]){
let mesh=new T.PlaneGeometry(1,1,92,17),rgb=[]
for(let k=0;k<18;k++)for(let j=0;j<93;j++){
let col=new T.Color(['#f4fffb','#4cfde6','#1bbcd0','#168bb1','#126793','#134678','#113362','#0b2c5f','#0a2158'][min(8,Math.ceil(k/2))])
rgb.push(col.r,col.g,col.b)}
mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
let a=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.28}))
a.frustumCulled=false;s.add(a);waves.push({side,mesh})
}
for(let j=0;j<13;j++){
let p=group(s),color=['#fbb83a','#464a98','#168a96','#af4944'][j%4]
D(p,color,0,.34,0,.56,.65,.48);S(p,'#954a2c',0,.82,0,.44,.5,.43)
S(p,j%3?F:K,0,.96,.01,.55,.34,.54)
C(p,color,0,.92,0,.56,.09,.55)
B(p,'#fff3c7',0,.61,.2,.54,.11,.12)
S(p,'#57394d',0,.016,0,.82,.03,.47)
if(!j){B(p,K,.35,.92,0,.044,1.38,.04);B(p,'#ffef81',.35,1.52,0,.32,.39,.32).material.emissive.set('#ffc040')
let light=new T.PointLight('#ffc25e',6,4);light.position.set(.35,1.52,0);p.add(light)}
walkers.push(p)}
road={s,v,waves,walkers}}
let t=time,a=sea,u=a.open*a.open*(3-2*a.open)
for(let {mesh,side} of road.waves){
let pos=mesh.attributes.position
for(let j=0;j<93;j++){
let z=7-j*.37,h=5.15+.42*sin(2*z-t)+.31*sin(z*4+t*1.5)
for(let k=0;k<18;k++){
let q=k/17
let x=side*(4.4*u+.58*cos(q*5+t+z)*u+.69*q*u+q*(1-u)*16)
let y=(1-q)*h*u+(1-u)*(.17+.07*cos(t+z*3+q*14))
pos.setXYZ(k*93+j,x,y,z)}}
pos.needsUpdate=true;mesh.computeVertexNormals()}
for(let [j,p] of road.walkers.entries()){
let row=Math.ceil(j/3),moving=a.travel>0
p.position.set((j?((j-1)%3-1)*1.12:0)+a.lane*1.46*(1-.12*row),moving?.071*abs(sin(t*9+j)):0,.94+row*.61-.38*(a.part+a.travel))
p.rotation.z=moving?.09*sin(t*10+j):0
}
gl.render(road.s,road.v)
}

function tape(){
let j=storyIndex(),chapter=book[j],total=chapter.length-2,[who,line]=chapter[page+2],ending=j===10&&page===total-2
c.drawImage(bg,0,0);rect(0,0,W,H,'#0c0621b8')
for(let i=0;i<58;i++){
let h=12+36*(1+sin(i*.48+time*2))*abs(sin(i*1.7+time))
rect(66+i*20,160-h/2,10,h,i/58<(page+1)/total?'#ffdf6799':'#ffffff27')}
txt(chapter[0].toUpperCase(),640,79,63,white,'center','A',9)
panel(131,217,1070,342,'#090a20f5')
panel(133,217,1068,6,gold)
glow(306,389,207,'#ce547851',c)
c.drawImage(gl.domElement,14,209,556,313)
txt(j===10?'LADO  B':'LADO  A',288,519,20,gold)
txt(who.toUpperCase(),497,291,37,aqua,'left')
txt((page+1)+' / '+total,1112,291,23,gold,'right','B')
let lines=[],buf='',size=34
do{
lines=[];buf='';c.font=size+'px B'
for(let w of line.split(' ')){
if(c.measureText(buf+w).width>610){lines.push(buf);buf=''}
buf+=w+' '}
lines.push(buf)
if(lines.length*size*1.21<=201)break
size--
}while(size>20)
lines.forEach((s,i)=>txt(s,497,353+i*size*1.21,size,white,'left','B'))
txt(chapter[1]+'   •   Diálogos de ficción',640,597,24,white,'center','B',5)
footer(ending?'ENTER   •   Golpeá la mesa dos veces     '+(taps?'●  ○':'○  ○'):'←  Anterior       ENTER  Siguiente       ESPACIO  Saltar escena')
}
function turn(k){
let j=storyIndex()
if(j<0)return false
if(k==='ArrowLeft'&&page>0){page--;taps=0;return true}
if(!inStory())return false
if(k==='Space'){page=book[j].length-2;return true}
if(k==='Enter'||k==='ArrowRight'){
if(j===10&&page===book[j].length-4){
sound(190,.14,.36,'triangle',42)
if(++taps<2)return true
for(let [i,f] of [294,311,370,392,440,392,370,294].entries())sound(f,.51,.14,'triangle',f,ac.currentTime+.23+i*.23)
}else sound(520,.065,.045,'triangle',370)
page++}
return k!=='Escape'
}

let duel=false,elapsed=0,best=0,goal=0,bonus=false,lap=0,ride=0,upbeat=0,prior=-1
const tasks=['Lanzá dos guardias a la cámara','Prendé las tres luces en orden','Encadená seis aciertos','Pisá los dos relojes para frenar el tiempo','Saltá dos valijas en la fila central','Alterná tres tipos de golpe']
const targets=[2,3,6,2,2,3]
let stations=[[-3,2],[.5,-2],[4,.5]]
function objective(){return !duel&&step>=4&&wave===1&&!scroll&&!bonus}
function award(){
if(!objective()||goal<targets[step-4])return
bonus=true;score+=2000;upbeat=1.3
for(let a of heroes)if(a.hp>0){a.mp=100;a.hp=min(120,a.hp+24)}
sound(440,.55,.13,'triangle',1100);say('¡Desafío completo!   +2000   •   Especial listo',2.1)}
function mission(d){
if(duel)elapsed+=d
upbeat=max(0,upbeat-d)
if(!objective())return
lap+=d
if(step===6)goal=streak
if(step===5||step===7){
let [x,z]=stations[goal]
if(heroes.some(a=>a.hp>0&&near(a,{x,z},.91,.91))){goal++;sound(420+110*goal,.36,.14);if(step===7)upbeat=1.62}
}
if(step===8){
let old=ride;ride=-9+(lap*6.7)%18
for(let a of heroes)if(a.hp>0&&ride>=a.x&&old<a.x&&old<ride){
if(a.y>.42&&abs(a.z)<1.15){goal++;pop(a,'¡HOP!',aqua);break}
if(abs(a.z)<1.15)hit(a,8,1,.44)}
}
award()}
function goalsUI(){
if(duel){txt(elapsed.toFixed(1)+' s',1245,91,25,aqua,'right','A',6);return}
if(!objective())return
panel(351,594,588,46,ink);let text=tasks[step-4]+'     '+goal+' / '+targets[step-4]
txt(text,640,615,26,gold,'center','B',6)
if(step===5||step===7){
let [x,z]=stations[goal];x=x*80+640;z=476+z*24
c.beginPath();c.ellipse(x,z,56+6*sin(time*6),19,0,0,7);c.strokeStyle=aqua;c.lineWidth=5;c.stroke()
circle(x,z-43,24,ink);txt(String(goal+1),x,z-42,31,gold)
}
if(step===8){
let x=ride*80+640;rect(x-13,427,26,13,ink);rect(x-31,437,62,39,ink);rect(x-27,441,54,31,gold);rect(x-17,440,6,33,red);rect(x+12,440,6,33,red)
for(let j of [-1,1])circle(x+j*19,478,6,ink)
if(x<64)txt('»',42,451,60,gold,'center','A',7)
}}
function duelStart(){
if(!duel||step===3)return false
wave=step===2?1:2;land(step);show('play')
if(step===2){spawn(0);makeCaptain()}
else leader()
return true}
function makeCaptain(){
chief=foes[0];chief.hp=chief.total=215+85*(n-1);chief.root.scale.setScalar(1.36);chief.x=4;chief.z=0
say('¡Capitán Jacal!  Esquivá la carga y atacá cuando se frene.',3.5)}
function saveTime(){
try{let k='ritRecord'+n;best=min(+localStorage[k]||Infinity,elapsed);localStorage[k]=best}catch{best=elapsed}}

function intro(k){page=taps=0;try{if(!duel)localStorage.ritLevel=JSON.stringify({k,n,choices,score,peak})}catch{};clear();wave=scroll=0;chief=null;burst=[];checkpoint=score;step=k;land(k);show('intro');sound(180,.55,.18,'triangle',700)}
function start(){resetArcade();forgetTroops();Object.assign(tools,createTools());
heroes=choices.slice(0,n).map((i,j)=>actor(i,-5.22+j*1.56,n===1?-.6:(j%2?1.64:-1.45),j))
if(duelStart())return
if(step===3){boss=actor(5,4,7);foes.push(boss);boss.cd=0;boss.shield=3.5;boss.round=0}
for(let j=0;j<(step===3?1+n:step>=4?n+3:2+n+step);j++)spawn(j)
show('play');say(step>=4?eras[step-4]+'   •   ¡Abrite paso!':['¡Dale!  '+key(controls[0][4])+' para combinar golpes','Agarrá a un guardia y repetí la tecla para lanzarlo','¡Saltá sobre la carga del Jacal!','¡Esquivá las franjas rojas! Esperá que caiga el escudo.'][step],4)
}
let rings=[],loot=[],rush=0,streak=0,peak=0,freeze=0
const tints=['#ffdf51','#54ffdb','#64baff','#ff8efa']
function resetArcade(){goal=lap=upbeat=0;ride=-9;bonus=false;prior=-1;rings=[];loot=[];rush=streak=freeze=0}
function collect(a){
let item=loot.find(o=>near(a,o,.76,.86))
if(!item)return
loot.splice(loot.indexOf(item),1)
if(item.recuerdo){if(guardarRecuerdo(item.recuerdo)){const r=RECUERDOS.find(r=>r.id===item.recuerdo);pop(a,'¡RECUERDO!',gold);notice='RECUERDO  ·  '+r.nombre.toUpperCase();cue=time+2.2;score+=500;sound(660,.6,.16,'triangle',990)};return}
let friend=heroes.find(p=>p.hp<=0)
if(friend){friend.hp=48;friend.inv=1.9;friend.x=a.x;friend.z=a.z;pop(a,'¡VOLVIÓ J'+(friend.id+1)+'!',aqua)}
else if(item.power){a.mp=100;pop(a,'¡ESPECIAL!',aqua)}
else{a.hp=min(120,a.hp+31);pop(a,'¡LEJAIM!',gold)}
score+=250;sound(490,.13,.1,'triangle',980)
}
function arcade(d){mission(d);
rush-=d;if(rush<=0)streak=0
for(let o of rings){
o.t-=d
if(o.t<=0){
for(let b of heroes)if(b.hp>0&&b.y<.6&&near(o,b,o.w,o.h))hit(b,13,Math.sign(b.x-o.x)||1,.73)
shake=.12;sound(197,.24,.18,'triangle',38)
}}
rings=rings.filter(o=>o.t>0)
}
function outfit(a,j){
if(a.i===6||step===3||step===0&&!wave)return
let role=(step*2+j+wave)%4
a.role=['box','leap','bell','box'][role]
if(role===1){
a.root.scale.setScalar(.88)
for(let s of [-1,1])for(let k=0;k<3;k++)S(a.head,k%2?red:gold,s*(.24+k*.06),.216-k*.05,0,.099,.26,.061).rotation.z=-s*.84
cel(a.head,red,0,.14,.06,.54,.09,.464)
}else if(role===2){
a.root.scale.setScalar(1.14)
for(let s of [-1,1]){cel(a.body,'#552674',s*.47,.74,.05,.499,.36,.41);C(a.arms[s>0?1:0],aqua,s*.105,-.32,0,.52,.105,.52)}
S(a.head,aqua,0,.246,.211,.123);C(a.head,'#552674',0,.187,0,.66,.12,.62)
a.hp=a.total=98
}}
function tactic(a,b,d){
let dx=b.x-a.x,dz=b.z-a.z
if(a.air){
a.air=max(0,a.air-d)
let u=1-a.air/.85
a.x=a.ox+(a.tx-a.ox)*u;a.z=a.oz+(a.tz-a.oz)*u;a.y=sin(pi*u)*1.92
if(!a.air){a.cd=1.85;a.vy=0;a.atk=a.len=.31;a.kind=2}
return true}
if(a.cd>0)return false
if(a.role==='leap'&&abs(dx)<6){
a.air=.85;a.ox=a.x;a.oz=a.z;a.tx=b.x;a.tz=b.z;a.dir=dx<0?-1:1
rings.push({x:b.x,z:b.z,w:1.3,h:1.06,t:.85,max:.85,source:a})
return true}
if(a.role==='bell'&&abs(dx)<3.5&&abs(dz)<2.4){
a.dir=dx<0?-1:1;a.cd=2.6;a.atk=a.len=.88;a.kind=3
rings.push({x:a.x,z:a.z,w:2.85,h:1.78,t:.98,max:.98,source:a})
sound(251,.48,.083,'sine',490)
return true}
return false}
function groundUI(){
for(let o of rings){
let x=o.x*80+640,y=476+o.z*24
c.save();c.beginPath();c.rect(0,370,W,218);c.clip()
rect(x-o.w*80,y-o.h*24,o.w*160,o.h*48,'#f3094866')
c.strokeStyle='#ffed95';c.lineWidth=3;c.strokeRect(x-o.w*80,y-o.h*24,o.w*160,o.h*48)
rect(x-o.w*80,y+o.h*24-6,o.w*160*(1-o.t/o.max),6,white)
txt('!',x,y,31,white,'center','A',4);c.restore()}
for(let o of loot){
let x=o.x*80+640,y=456+o.z*24+sin(time*4)*6
circle(x,y,25,ink);circle(x,y,21,o.power?aqua:gold)
if(o.power)txt('E',x,y+1,28,ink)
else{rect(x-13,y-4,26,8,ink);rect(x-4,y-13,8,26,ink)}}
for(let a of heroes)if(a.hp>0){
let x=640+a.x*80,y=477+a.z*24
c.beginPath();c.ellipse(x,y,54,13,0,0,pi*2);c.strokeStyle=tints[a.id];c.lineWidth=3;c.stroke()
if(n>1){circle(x,y+16,15,ink);txt('J'+(a.id+1),x,y+16,18,tints[a.id],'center','B')}
if(a.roll>0)for(let j=0;j<6;j++)rect(x-a.dir*(45+j*10),y-40-j*13,45,3,tints[a.id])
if(a.atk&&a.kind<3){
let u=1-a.atk/a.len
c.save();c.translate(x,y-144-a.y*76);c.scale(a.dir,1);c.globalAlpha=max(0,1-abs(u-.366)*4.2)
for(let j=0;j<3;j++){c.beginPath();c.ellipse(32,0,115-j*7,47-j*6,-.21,a.kind===2?-.28:-.96+u*.91,a.kind===2?1.68:.31+u*.91);c.strokeStyle=j%2?white:tints[a.id];c.lineWidth=j===0?8:3;c.stroke()}
c.restore()}
}
c.save();c.resetTransform();if(streak>=3){txt(streak+' ×',82,151,51,gold,'center','A',9);rect(32,186,100*rush/1.85,6,aqua)}c.restore()
}

let puzzle
const pesaj=[
['SANGRE','Dam','El agua del Nilo se volvió sangre. El río que daba de beber ya no podía hacerlo.'],
['RANAS','Tzefardea','Las ranas salieron del río y entraron hasta en los hornos de las casas.'],
['PIOJOS','Kinim','Del polvo de la tierra surgieron piojos que afectaron a personas y animales.'],
['FIERAS','Arov','Según una tradición, manadas de animales salvajes invadieron las casas.'],
['PESTE DEL GANADO','Déver','Una enfermedad se extendió entre los animales del campo.'],
['ÚLCERAS','Shejín','El hollín se dispersó como polvo y aparecieron llagas en la piel.'],
['GRANIZO','Barad','Quienes escucharon el aviso llevaron a sus trabajadores y animales a refugio.'],
['LANGOSTAS','Arbé','Las langostas cubrieron la tierra y comieron lo que había sobrevivido al granizo.'],
['OSCURIDAD','Jóshej','Durante tres días la gente no pudo verse. En los hogares de Israel había luz.'],
['MUERTE DE LOS PRIMOGÉNITOS','Makat bejorot','Aquella noche hubo duelo en Egipto. El faraón dejó partir al pueblo de Israel.']]
let plague=0,sea
function passover(i){plague=i;show('pesaj')}
function remember(){
if(plague===9){sea={open:0,lane:0,part:0,travel:0,arrive:false,wind:false};show('sea')}
else if(plague%3===2)start()
else {plague++;age=0}
}
function fillPath(f,...pts){c.beginPath();c.moveTo(...pts[0]);for(let q of pts.slice(1))c.lineTo(...q);c.closePath();c.fillStyle=f;c.fill()}
function skyGrad(a,b,...stops){let v=c.createLinearGradient(0,a,0,b);stops.forEach((s,j)=>v.addColorStop(j/(stops.length-1),s));return v}
function dropIcon(x,y,col,z=1){c.save();c.translate(x,y);c.scale(z,z);c.fillStyle=col;c.beginPath();c.moveTo(0,-19);c.bezierCurveTo(-6,-6,-21,12,0,14);c.bezierCurveTo(21,12,6,-6,0,-19);c.fill();c.restore()}
function memory(){
let [title,word,line]=pesaj[plague],t=time
rect(0,0,W,H,skyGrad(0,720,'#101131','#45214b','#150d27'))
for(let j=0;j<97;j++)circle((j*171.8)%W,(j*137)%H,1.1+sin(t+j),'#ffe69387')
txt('PÉSAJ    /    ÉXODO  7–12    /    '+(plague+1)+' DE 10',640,52,25,gold,'center','B')
txt(title,640,132,plague===9?55:73,white)
txt(word,640,195,28,aqua,'center','B')
c.save();c.beginPath();c.roundRect(136,230,1008,201,25);c.clip()
c.drawImage(bg,136,130,1008,216,136,230,1008,201)
rect(136,230,1008,201,'#1b102766')
if(plague===0){
rect(136,333,1008,99,skyGrad(333,430,'#ff503c','#740521'))
for(let i=0;i<100;i++)rect(136+(i*157+t*48)%1010,335+(i*57)%94,15+i%46,3,'#ffc59978')}
if(plague===1)for(let i=0;i<7;i++){
let x=221+i*140,y=388-94*max(0,sin(t*3+i*4))
for(let q of [-1,1]){circle(x+q*32,y+13,17,'#286145');circle(x+q*19,y-19,16,'#7eae37');circle(x+q*19,y-22,10,white);circle(x+q*19,y-23,5,ink)}
circle(x,y,31,'#88bf46');circle(x,y+13,17,'#eff58c');rect(x-14,y,28,4,ink)}
if(plague===2||plague===5)for(let j=0;j<210;j++){
let x=141+(j*73+t*30)%1005,y=429-(j*119+t*41)%200
circle(x,y,2+j%5,plague===2?'#eed39a':'#2c1c36')
if(plague===2&&j%4===0){circle(x,y,7,ink);rect(x-12,y,24,2,ink)}}
if(plague===3||plague===4)for(let j=0;j<6;j++){
let x=205+j*174,y=331+8*sin(t*2+j)
if(plague===3)for(let k=0;k<12;k++)circle(x+cos(k*pi/6)*44,y+sin(k*pi/6)*44,21,'#732631')
else for(let q of [-1,1])fillPath(white,[x+q*28,y-26],[x+q*68,y-69],[x+q*48,y-7])
circle(x,y,49,plague===3?'#f39b39':'#753f35')
for(let q of [-1,1])circle(x+q*18,y-6,5,ink)
circle(x,y+22,23,'#ffd397');circle(x,y+14,8,ink)}
if(plague===6||plague===7)for(let j=0;j<89;j++){
let x=135+(j*87+t*142)%1011,y=225+(j*43+t*(plague===6?299:18))%210
if(plague===6){circle(x,y,4+j%9,'#c0eeff');circle(x-2,y-2,3,white)}
else {c.save();c.translate(x,y);c.rotate(-.27);rect(-13,0,28,7,'#182515');circle(13,1,5,ink);c.rotate(sin(t*21+j)*.69);rect(-17,-5,24,6,'#cedf60');c.restore()}}
if(plague>=8){
rect(130,220,1030,230,plague===9?'#090915':'#070922e8')
for(let i=-3;i<=3;i++){
if(plague===9&&i)continue
let x=640+i*130,y=305+7*sin(t+i)
glow(x,y,94,'#ffa83d76',c);rect(x-9,333,18,88,white);rect(x-2,315,4,22,ink);dropIcon(x,y,gold,1.7);dropIcon(x,y+7,white,.88)}}
c.restore()
txt(line,640,468,27,white,'center','B')
for(let i=0;i<10;i++)dropIcon(403+i*53,521,i<=plague?'#ff5966':'#754764',1)
txt('BOBE RAQUEL',640,568,21,gold)
txt(['«En nuestra mesa quitamos una gota de la copa por cada plaga.»',
'«El más chico preguntó si también se metieron en la sopa. Nadie quiso probarla.»',
'«Mirá cuánto puede cambiar un día por algo tan chiquito como un piojo.»',
'«Cuando hay miedo, lo primero que hago es contar si estamos todos.»',
'«Pensá en la familia que dependía de una sola vaca para vivir.»',
'«¿Te acordás de quién te cuidó la última vez que estuviste enfermo?»',
'«Si te avisan que viene una tormenta, ¿a quién irías a buscar?»',
'«Si se pierde la cosecha del vecino, en esta mesa hacemos lugar.»',
'«Cuando todo está oscuro, acercale tu luz al vecino.»',
'«Hoy celebramos la libertad. También hacemos silencio por quienes murieron.»'][plague],640,607,26,white,'center','B')
footer(plague===9?'ENTER   •   Partir hacia el mar':'ENTER   •   Continuar         ESPACIO   •   Saltar al combate')
}
const route=[-1,1,0]
const leaves=[
[3,'EL PRIMER BEIT HAMIKDASH','Jerusalén  •  Shlomó  •  I Reyes 7, 15–22 y 8, 41–43',
'En la dedicación, Shlomó también pide que se escuche al extranjero que viene de lejos.',
'La bobe pregunta quién más debería encontrar la puerta abierta.',
['Quien viene de lejos','Solo los constructores','Solo el rey'],0,
'Shlomi arrima otra silla. «Si viene de lejos, seguro que también tiene hambre».'],
[3,'CAMINO A BABILONIA','Jerusalén  •  siglo VI a. e. c.  •  II Reyes 25 y Salmo 137',
'Babilonia destruyó el Primer Templo. Muchos habitantes de Judea fueron llevados al exilio.',
'¿Qué ciudad recuerdan los exiliados junto a los ríos de Babilonia?',
['Shushán','Jerusalén','Roma'],1,
'Raquel deja un silencio en la grabación. A lo lejos se oye el agua.'],
[4,'UNA MESA MÁS LARGA','Shushán  •  Purim  •  Ester 9, 20–22',
'La alegría de Purim se comparte con envíos de comida y regalos a quienes los necesitan.',
'Hay una familia nueva en la cuadra. ¿Qué le podemos acercar?',
['Una caja vacía','La cuenta del banquete','Comida y una ayuda discreta'],2,
'Bórem reparte los paquetes. Esta vez, el primero llega a la puerta más lejana.'],
[4,'EL SEGUNDO BEIT HAMIKDASH','Jerusalén  •  época persa  •  Esdras 3, 10–13 y 6, 14–18',
'La cinta retrocede al retorno del exilio. Al fundar el Segundo Templo hubo alegría y llanto.',
'En la cinta se mezclan dos sonidos. ¿Cuáles son?',
['Gritos de alegría y llanto','Solo aplausos','Solo llanto'],0,
'Flash deja las dos voces en la cinta. «Ahora entiendo por qué la bobe guardaba todo».'],
[5,'LAS LUCES DE JANUCÁ','Jerusalén  •  164 a. e. c.  •  I Macabeos 4, 36–59 y Shabat 21b',
'Los macabeos rededicaron el Segundo Templo. La tradición rabínica recuerda el aceite de ocho días.',
'La januquiá tiene ocho luces y un shamash. ¿Cuántos brazos tenía la menorá del Templo?',
['Ocho','Siete','Nueve'],1,
'Siete brazos en la menorá. Ocho noches de Janucá. Se enciende el recuerdo en casa.'],
[6,'EL MONTE DEL TEMPLO','Jerusalén  •  Segundo Templo ampliado por Herodes  •  Mishná, Midot 4',
'Herodes inició una gran ampliación del santuario y de la explanada que lo rodeaba.',
'¿Qué edificio se ve ahora en el álbum?',
['El Primer Templo','Un tercer Templo','El Segundo, ampliado'],2,
'El mismo Beit HaMikdash que en Janucá, visto varias generaciones después.'],
[6,'DESPUÉS DEL AÑO 70','Jerusalén y Yavne  •  Guittín 56b y Avot 1, 2',
'Roma destruyó el Segundo Templo. La tradición recuerda a Rabán Yojanán ben Zakai y a los sabios de Yavne.',
'¿Qué pidió preservar en Yavne, según el relato?',
['A los sabios y su estudio','Un palco en Roma','La corona de Herodes'],0,
'Mekubal abre un libro. Hoy van a estudiar juntos, en memoria de lo perdido.'],
[7,'UNA PÁGINA DE VIAJE','Jerusalén medieval  •  Pirkei Avot 4, 1',
'En el margen de un cuaderno figura la pregunta de Ben Zomá. ¿Quién es sabio?',
'El aprendiz del Relojero ofrece una idea. ¿Qué hacemos?',
['Hablar más fuerte','Escucharlo también','Esperar al maestro'],1,
'Ben Zomá enseña que el sabio aprende de toda persona. El aprendiz encuentra el engranaje que faltaba.'],
[8,'LA ÚLTIMA PARADA','Montevideo  •  Inspirado en Devarim 24, 19–22',
'Raquel recuerda que al cosechar se dejaba parte para el extranjero, el huérfano y la viuda.',
'Después del viaje sobran viandas. ¿Qué hacemos con ellas?',
['Las tiramos','Las escondemos','Las compartimos'],2,
'En el andén, dos desconocidos terminan compartiendo la merienda y contando historias.'],
[9,'LA VOZ QUE FALTABA','La grieta  •  Inspirado en Bereshit 45, 14–15',
'Yosef se abraza con Biniamín. En la cinta hay dos hermanos que todavía no saben cómo empezar.',
'Flash escucha que Dani toma aire. ¿Qué hace?',
['Le deja tiempo para hablar','Adelanta la cinta','Tapa su voz con música'],0,
'Flash cuenta cuatro segundos en silencio. Por primera vez escucha lo que viene después.']]
const templePage=()=>[0,3,4,5].includes(folio)
let yaw=0,pitch=.29,zoom3=1,full=false,dragging=null
const museum=new Map(),block=new T.BoxGeometry(),view3=new T.PerspectiveCamera(27,16/9,.1,130)
function sanctuary(j){
let s=new T.Scene(),root=group(s),first=j===0,late=j===5,night=j===4
s.add(new T.HemisphereLight(night?0x94bcff:0xffefdb,0xcd836f,night?1.27:1.72))
for(let [x,y,z,col,power] of [[-8,10,6,0xffdfac,night?1.2:2.2],[4,5,-7,0xffbb69,2.6],[4,1,5,0x7299ff,.57]]){
let l=new T.DirectionalLight(col,power);l.position.set(x,y,z);s.add(l)}
let stone=first?'#ecb075':late?'#fff6de':'#edcfac',dark=first?'#763327':'#80564e',shade=first?'#ad5934':'#b28a75',bronze='#cc6633',trim=first?'#783027':G,wood='#5a2120'
const cube=(...args)=>shape(root,block,...args),pillar=(x,z,y,h,w,col)=>{
 C(root,col,x,y+h/2,z,w,h,w)
 for(let u of [0,.09,h-.14,h-.04])C(root,u===0||u>h-.08?trim:col,x,y+u,z,w*1.48,.085,w*1.48)}
let span=late?8.6:first?6.75:7.35,depth=late?5.6:4.75
cube(dark,0,-.45,0,span*2+.3,.48,depth*2+.3)
cube(G,0,-.22,0,span*2+.23,.08,depth*2+.23)
cube(shade,0,-.13,0,span*2,.21,depth*2)
for(let x=-7;x<7;x++)for(let z=-5;z<5;z++)cube((x+z)%2?'#d09b70':'#dba577',(x+.5)*span/7,-.03,(z+.5)*depth/5,span/7-.015,.08,depth/5-.013)
for(let side of [-1,1]){
let x=side*(span-.54)
for(let k=0;k<=12;k++)pillar(x,(k/6-1)*(depth-.55),.05,1.55,.18,stone)
cube(shade,x,1.64,0,1,.23,depth*2-.34)
cube(trim,x,1.8,0,1.14,.13,depth*2-.21)
cube(stone,x+side*.43,.74,0,.14,1.52,depth*2-.47)
for(let z of [-depth+.61,depth-.61]){
cube(stone,x,1.05,z,1.39,2.1,1.42)
cube(trim,x,2.14,z,1.53,.16,1.56)
cube(wood,x,.89,z+.72,.56,1.72,.04)
for(let i=-1;i<2;i++)cube(stone,x+i*.51,2.31,z+.56,.28,.25,.28)}
for(let z of [-depth+.56,depth-.45]){
let len=span-3.65,center=side*(3.05+len/2)
for(let k=0;k<6;k++)pillar(side*(3.05+k*len/5),z,.05,1.04,.15,stone)
cube(trim,center,1.17,z,len+.3,.22,.65)}
}
let w=late?3.3:first?1.85:2.27,h=late?5.85:first?4.25:4.61
cube(shade,0,.32,-1.24,2*w+1.9,.64,6.09)
for(let i=0;i<8;i++)cube(i%2?stone:'#dcb589',0,.04+i*.078,3.99-i*.306,5.16-i*.14,.11,.332)
for(let side of [-1,1]){
for(let i=0;i<8;i++)cube(shade,side*(2.55-i*.07),.1+i*.078,3.99-i*.306,.22,.2,.32)
let x=side*(w+.36)
cube(stone,x,1.66,-1.5,1.48,2.17,4.34)
for(let k=0;k<3;k++){
cube(shade,x,1.28+k*.72,-1.5,1.59,.104,4.42)
for(let n=0;n<5;n++)cube(wood,x+side*.746,1.03+k*.72,-3.15+n*.81,.025,.34,.24)
cube(wood,x,1.03+k*.72,.68,.29,.33,.05)}
cube(trim,x,2.79,-1.5,1.72,.16,4.58)}
let hall=late?2.22:w
cube(stone,0,.61+(h-.61)/2,-1.55,hall*2,h-.61,4.86)
cube(stone,0,.61+(h-.61)/2,.76,w*2,h-.61,1.1)
for(let y=2.9;y<h-.15;y+=.39)cube(shade,0,y,-1.55,hall*2+.012,.012,4.88)
for(let side of [-1,1])for(let k=0;k<6;k++)cube(dark,side*(hall+.015),h-.71,-3.52+k*.62,.04,.61,.21)
for(let [y,k,col] of [[h,.19,dark],[h+.17,.3,trim],[h+.32,.19,stone]]){
cube(col,0,y,-1.55,hall*2+k,.16,5.01)
cube(col,0,y,.76,w*2+k,.16,1.36)}
for(let k=-8;k<=8;k++)cube(G,k*w/8,h-.19,1.34,.1,.24,.09)
let door=late?1.3:.83
cube(dark,0,(h+.05)/2,1.33,door*2+.54,h-1.03,.14)
cube(G,0,(h+.04)/2,1.42,door*2+.24,h-1.27,.08)
cube(first?wood:'#342045',0,(h-.02)/2,1.48,door*2,h-1.43,.05)
for(let k=-5;k<=5;k++)cube(first?bronze:'#69405a',door*k/5,h/2,1.52,.042,h-1.5,.04)
for(let side of [-1,1]){
let x=side*(first?1.47:door+.59)
pillar(x,1.74,.65,h-1.09,first?.36:.34,first?bronze:stone)
if(first){for(let k=0;k<10;k++){let a=k*pi/5;S(root,G,x+.22*cos(a),h-.39,1.74+.22*sin(a),.14,.31,.14)}}
if(late)pillar(side*2.87,1.54,.65,h-1.09,.31,stone)
for(let k=0;k<4;k++)cube(G,side*door*.53,1.16+k*(h-2.18)/3,1.55,door*.61,.043,.035)}
if(late)for(let k=-13;k<=13;k++)D(root,G,k*.246,h+.57,.99,.084,.41,.084)
if(night){
let lamp=new T.PointLight(0xff962b,22,8);lamp.position.set(0,2.7,3.45);s.add(lamp)
let x=-3.9,z=3.46
C(root,G,x,.1,z,.99,.22,.99);C(root,G,x,1.08,z,.095,2.04,.095)
for(let k=1;k<4;k++)for(let n=0;n<30;n++){let a=pi*(n+.5)/30
C(root,G,x+.34*k*cos(a),2.12-.34*k*sin(a),z,.077,.34*k*pi/30+.013,.077).rotation.z=pi-a}
for(let k=-3;k<4;k++){C(root,G,x+.34*k,2.15,z,.16,.19,.16);S(root,'#fff098',x+.34*k,2.38,z,.14,.32,.14).material.emissive.set(0xffb526)}
}
root.updateMatrixWorld(true)
let batches=new Map()
for(let o of root.children){
let id=o.geometry.id+'_'+o.material.id
if(!batches.has(id))batches.set(id,[])
batches.get(id).push(o)}
for(let parts of batches.values()){
let m=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length)
parts.forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));s.add(m)}
s.remove(root)
return s}
function museumView(){
if(!museum.has(folio))museum.set(folio,sanctuary(folio))
let theta=yaw+.105*sin(age*.46),d=(folio===5?19:16.9)/zoom3
let y=folio===5?2.33:1.79
view3.position.set(d*sin(theta)*cos(pitch),y+d*sin(pitch),d*cos(theta)*cos(pitch));view3.lookAt(0,y,0)
gl.render(museum.get(folio),view3)
}
function modelKeys(k){
if(k==='KeyF')full=!full
else if(k==='KeyA')yaw-=.21
else if(k==='KeyD')yaw+=.21
else if(k==='ArrowUp')pitch=min(1.16,pitch+.1)
else if(k==='ArrowDown')pitch=max(.06,pitch-.1)
else if(k==='Equal'||k==='NumpadAdd')zoom3=min(2.2,zoom3+.14)
else if(k==='Minus'||k==='NumpadSubtract')zoom3=max(.65,zoom3-.14)
else if(k==='Escape'&&full)full=false
else return false
return true}
ui.onpointerdown=e=>{if(state==='album'&&templePage()){dragging=[e.clientX,e.clientY];ui.setPointerCapture(e.pointerId)}}
ui.onpointermove=e=>{if(!dragging)return;yaw-=(e.clientX-dragging[0])*.009;pitch=clamp(pitch+(e.clientY-dragging[1])*.006,.06,1.16);dragging=[e.clientX,e.clientY]}
ui.onpointerup=ui.onpointercancel=()=>dragging=null

let folio=0,reading=false,choice=0,answer=-1,albumBg=canvas(),lastFolio=-1
function openLeaf(j,browse=false){
yaw=j===4?-.44:.53;pitch=.29;zoom3=.74;full=false;dragging=null;folio=j;reading=browse;choice=0;answer=-1;show('album')
if(![1,6].includes(j))sound(293,.65,.094,'triangle',440)
}
function turnLeaf(k){if(templePage()&&modelKeys(k))return
let a=leaves[folio]
if(k==='Escape'){if(reading)menu();else show('win');return}
if(reading&&['PageDown','PageUp'].includes(k)){openLeaf((folio+(k==='PageDown'?1:9))%10,true);return}
if(answer===a[6]){
if(k!=='Enter')return
if(reading){if(folio===9)menu();else openLeaf(folio+1,true)}
else if(leaves[folio+1]?.[0]===step)openLeaf(folio+1)
else show('win')
return}
if(k==='ArrowLeft'||k==='ArrowRight'){choice=(choice+(k==='ArrowLeft'?2:1))%3;answer=-1;return}
let i=['Digit1','Digit2','Digit3'].indexOf(k)
if(i<0&&k!=='Enter')return
answer=i<0?choice:i;choice=answer
if(![1,6].includes(folio))sound(answer===a[6]?392:220,.32,.08,'triangle',answer===a[6]?587:196)
}
function plate(j){
let b=albumBg.getContext('2d'),seed=931,R=()=>((seed=seed*16807%2147483647)/2147483647)
let bar=(...p)=>rect(...p,b),dot=(...p)=>circle(...p,b)
function path(f,...p){b.fillStyle=f;b.beginPath();for(let i=0;i<p.length;i+=2)b.lineTo(p[i],p[i+1]);b.closePath();b.fill()}
let quiet=j===1||j===6,night=quiet||j===4||j===9
bar(0,0,W,H,skyGrad(0,415,...(night?['#080e30','#303774','#c0736c']:j===0?['#591d48','#f78849','#ffdc84']:['#15295c','#47aece','#ffdf95'])))
let sx=j===0?866:361
glow(sx,204,172,'#ffb0469a',b);dot(sx,204,night?38:62,white)
for(let i=0;i<140;i++)dot(R()*W, R()*243,R()*1.6,'#fff9c099')
for(let i=0;i<3;i++)for(let x=0;x<W;x+=4){
let top=226+i*38+28*sin(x*.009+i*6)+9*cos(x*.021+i*2)+R()*5
bar(x,top,4,372-top,['#655071','#52446b','#373156'][i])
if(i===2&&R()<.2){bar(x,top-17,13,20,'#835054');bar(x,top-17,13,3,'#e9a45d')}
}
for(let i=0;i<100;i++){
let x=R()*W,y=290+R()*81
bar(x,y,58,123,night?'#25203f':'#ab5851');bar(x+2,y,55,5,'#fbb275')
for(let k=0;k<3;k++)bar(x+6+k*15,y+13,7,12,night?gold:'#502446')}
bar(0,370,W,108,skyGrad(370,478,'#994444','#321631'))
if([0,3,4,5].includes(j)){
bar(0,328,W,82,skyGrad(328,410,'#b97151','#342044'))
}else if(quiet){
bar(0,342,W,107,skyGrad(342,442,'#674771','#171531'))
for(let k=0;k<450;k++)bar(R()*W,343+R()*91,5+R()*56,2,'#f2ba9152')
for(let i=0;i<18;i++){let x=60+R()*1160,y=388+R()*30;path('#120f25',x-14,y,x,y-50,x+14,y);dot(x,y-46,8,'#120f25')}
}else{
bar(0,190,W,235,'#150e2db5')
if(j===2||j===8){
for(let x of [330,640,950]){
bar(x-92,279,184,94,'#bf6242');bar(x-98,262,196,24,gold);bar(x-14,262,28,111,red)
for(let s of [-1,1]){dot(x+s*29,242,29,red);dot(x+s*29,242,16,'#4d1842')}
for(let i=-3;i<=3;i++)dot(x+i*25,306,6,white)}
}else{for(let x of [495,785]){
bar(x-146,209,292,164,'#ab6438');bar(x-139,201,278,163,'#ffe4ae')
for(let k=0;k<7;k++)bar(x-101,233+16*k,154+R()*58,5,'#845042')}
if(j===9){bar(514,222,252,127,red);bar(534,241,212,86,white);for(let x of [589,691]){dot(x,284,32,ink);dot(x,284,14,gold)}}}}
bar(0,0,W,129,skyGrad(0,129,'#070822f5','#0f082600'))
bar(0,410,W,310,ink)
}
function albumView(){
let a=leaves[folio],done=answer===a[6]
if(folio!==lastFolio){plate(folio);lastFolio=folio}
if(templePage()&&full){
c.drawImage(albumBg,0,0,W,410,0,0,W,H)
c.drawImage(gl.domElement,0,0,W,H)
txt(a[1],640,42,36,white,'center','A',6)
footer('Arrastrá para girar     ↑ ↓  Altura     + / −  Zoom      F  Volver')
return}
c.drawImage(albumBg,0,0)
if(templePage()){
c.drawImage(gl.domElement,314,73,652,367)
rect(0,410,W,24,ink)
panel(25,346,257,54,ink)
txt('F   VER MAQUETA 3D',151,373,23,gold)
txt('A / D   Girar',1141,347,23,white,'center','B',5)
}
txt(a[1],640,46,48,white,'center','A',6)
txt(a[2],640,98,23,gold,'center','B',5)
txt((folio+1)+' / 10',1211,44,22,aqua,'center','A',4)
if([0,3,4,5].includes(folio))txt('Recreación artística',1167,391,19,white,'center','B',5)
txt(a[3],640,449,27,white,'center','B')
txt(done?a[7]:a[4],640,500,28,aqua,'center','B')
if(done){txt('EL ÁLBUM DE RAQUEL',640,580,32,gold);footer('ENTER   •   Continuar');return}
for(let i=0;i<3;i++){
let x=235+i*405;panel(x-177,545,362,63,i===answer?red:choice===i?gold:'#362a56')
txt((i+1)+'   '+a[5][i],x,577,24,choice===i&&answer<0?ink:white,'center','B')}
if(answer>=0)txt('Volvé a leer la pista y probá otra vez.',640,634,21,white,'center','B')
footer(reading?'1  2  3   Elegir     RE PÁG / AV PÁG   Cambiar página     ESC   Menú':'1  2  3   Elegir      ← →  y  ENTER   Confirmar      ESC   Seguir sin responder')
}

function seaAction(k){
if(sea.arrive){if(k==='Enter')openLeaf(0);return}
if(k==='Escape'){openLeaf(0);return}
if(k==='Space'||k==='Enter')sea.wind=true
if(sea.open<1||sea.travel>0)return
if(k==='ArrowLeft'||k==='ArrowRight')sea.lane=clamp(sea.lane+(k==='ArrowLeft'?-1:1),-1,1)
}
function crossing(d){
let a=sea
if(!a.wind||a.arrive)return
if(a.open<1){
let u=a.open;a.open=min(1,a.open+d*.41)
if(~~(u*7)!==~~(a.open*7))sound(98+a.open*98,.58,.1,'sine',176)
return}
if(a.lane===route[a.part]||a.travel>0){
let prev=a.travel;a.travel+=d*.52
if(~~(prev*6)!==~~(a.travel*6))sound(120,.085,.063,'triangle',52)
if(a.travel>=1){
a.travel=0;a.part++;chime(a.part-1)
if(a.part===3){a.arrive=true;for(let j=0;j<5;j++)sound([294,370,392,440,587][j],.7,.13,'triangle',undefined,ac.currentTime+.28*j)}
}}
}
function seaView(){
let a=sea,t=time,u=a.open*a.open*(3-2*a.open),travel=a.travel+a.part
rect(0,0,W,H,skyGrad(0,346,'#050f39','#284879','#f5a669'))
for(let j=0;j<150;j++)circle(j*153.2%W,j*41%305,1.1+sin(t+j),'#ffffffaa')
glow(640,242,185,'#ffbd548f',c);circle(640,242,65,'#ffedb4')
for(let j=0;j<20;j++)fillPath('#392859',[j*76-180,352],[j*76,268+sin(j*36)*34],[j*76+166,352])
c.drawImage(gl.domElement,0,0,W,H)
if(u>.97&&!a.arrive)for(let i=-1;i<=1;i++){
let x=640+i*128
circle(x,353,30,ink);circle(x,353,26,i===route[a.part]?gold:'#367098')
if(i===route[a.part])glow(x,353,86,'#ffdd6cb9',c)
txt(i===-1?'←':i===1?'→':'•',x,353,29,white,'center','B')}
rect(0,0,W,158,'#08102cbd')
txt(a.arrive?'LA OTRA ORILLA':'EL PASO DEL MAR',640,46,47,white)
txt(a.arrive?'Miriam toma el pandero. Esta vez, todos pueden responder.':a.open<1?'Moshé extiende su mano. Un viento fuerte del este divide las aguas.':'Guiá al grupo con el farol. Nadie se queda atrás.     '+a.part+' / 3',640,102,27,gold,'center','B')
txt('Éxodo 14, 21–22  ·  15, 20–21   /   Adaptación libre',640,136,19,aqua,'center','B')
rect(0,645,W,75,ink)
footer(a.arrive?'ENTER   •   Continuar':!a.wind?'ESPACIO   •   Abrir el mar':a.open<1?'El viento sopla desde el este…':'←   →   Llevá el farol al círculo dorado      ESC   Saltar')
}

function gate(){
if(duel||wave!==1||![4,7,9].includes(step)){advance();return}
let seq=[0,1,2,~~(r()*3),~~(r()*3)]
for(let j=4;j>0;j--){let k=~~(r()*(j+1));[seq[j],seq[k]]=[seq[k],seq[j]]}
let p=puzzle={seq,pos:0,ans:[],sel:1,turns:0,clocks:[0,0,0],tip:'',won:false,demo:-1,lit:-1}
if(step===7){
do{
p.clocks.fill(0)
for(let j=0;j<3;j++){
let times=~~(r()*3)
for(let k=0;k<times;k++)dial(p.clocks,j)}
}while(p.clocks.filter(Boolean).length<2)
}
p.initial=p.clocks.slice();show('puzzle')
if(step===9)replay()
}
function dial(v,j){for(let q of [j,(j+1)%3])v[q]=(v[q]+1)%4}
function replay(){let p=puzzle;p.demo=age+.55;p.lit=-1;p.pos=0}
function chime(j){sound([294,370,440][j],.42,.2,'triangle');sound([588,740,880][j],.23,.05,'sine')}
function puzzleKey(k){
let p=puzzle
if(p.won||k==='Escape'){
if(!p.won||k==='Enter'||k==='Escape'){show('play');advance()}
return}
if(k==='Space'){
p.tip='';p.pos=0
if(step===9)replay()
else if(step===7){p.clocks=p.initial.slice();p.turns=0}
return}
if(p.demo>=0)return
if(k==='ArrowLeft'||k==='ArrowRight'){p.sel=(p.sel+(k==='ArrowLeft'?2:1))%3;sound(400,.08,.07);return}
let j=['Digit1','Digit2','Digit3'].indexOf(k)
if(k==='Enter')j=p.sel
if(j<0)return
p.sel=j;p.turns++;p.tip=''
if(step===7){
dial(p.clocks,j);chime(j)
if(p.clocks.some(Boolean))return
}else{
if(j!==p.seq[p.pos]){
sound(188,.2,.13,'triangle',71);p.tip=step===4?'Fijate en las puntas de la corona.':'Escuchá y mirá otra vez.'
if(step===9)replay()
return}
chime(j);p.pos++
if(p.pos<(step===4?3:5))return
}
p.won=true;p.tip='';score+=3000
for(let a of heroes){a.hp=max(60,a.hp);a.mp=100;a.inv=1.5;a.root.visible=true}
sound(440,.52,.15,'triangle',880)
}
function mask(x,y,j,col,s){
c.save();c.translate(x,y);c.scale(s,s)
c.fillStyle=col;c.beginPath();c.moveTo(-67,-21)
let spikes=j+1
for(let i=0;i<spikes;i++){
c.lineTo(-67+134*(i+.5)/spikes,-78);c.lineTo(-67+134*(i+1)/spikes,-21)}
c.lineTo(62,17);c.quadraticCurveTo(38,58,0,67);c.quadraticCurveTo(-38,58,-62,17);c.closePath();c.fill()
for(let q of [-1,1]){
c.fillStyle=ink;c.beginPath();c.ellipse(29*q,6,20,10,-q*.36,0,pi*2);c.fill()
if(col!==ink)circle(q*42,30,5,white)}
if(col!==ink){circle(0,-11,9,ink);circle(0,-11,5,white)}
c.restore()}
function puzzleView(){
let p=puzzle,kind=step===4?0:step===7?1:2
if(p.demo>=0){
let k=Math.floor((age-p.demo)/.62)
if(k>=5){p.demo=-1;p.lit=-1;p.tip='Tu turno'}
else if(k>=0&&p.lit!==k){p.lit=k;chime(p.seq[k])}}
rect(0,0,W,H,'#0c0621cb')
txt(['EL BAILE DE LAS SOMBRAS','EL RELOJ DEL BARRIO','EL ECO DE RAQUEL'][kind],640,83,56,gold,'center','A',8)
txt(['Elegí la máscara que coincide con la sombra. Son tres rondas.','Llevá las tres agujas a las doce. Cada giro mueve también el reloj siguiente.','Mirá los cinco destellos y repetí el orden a tu ritmo.'][kind],640,154,28,white,'center','B',5)
if(!kind){circle(640,240,60,white);mask(640,240,p.seq[min(2,p.pos)],ink,.67)}
else if(kind===1)txt('1  →  2      •      2  →  3      •      3  →  1',640,256,33,aqua)
else txt(p.demo>=0?'ESCUCHÁ':'TU TURNO',640,251,32,aqua)
for(let j=0;j<3;j++){
let x=380+260*j,y=423,lit=p.demo>=0&&p.seq[p.lit]===j&&((age-p.demo)%.62)<.45
let col=[gold,aqua,'#ff729e'][j]
circle(x,y,97,lit?white:p.sel===j&&p.demo<0?gold:'#514272');circle(x,y,90,ink)
if(!kind)mask(x,y,j,col,1)
else if(kind===1){
let a=p.clocks[j]*pi/2
for(let i=0;i<12;i++)circle(x+sin(i*pi/6)*72,y-cos(i*pi/6)*72,i%3?3:6,i===0?aqua:white)
c.save();c.translate(x,y);c.rotate(a);rect(-5,-61,10,67,p.clocks[j]?gold:aqua);circle(0,0,12,white);c.restore()
}else{circle(x,y,lit?82:61,lit?white:col);txt(String(j+1),x,y,lit?83:54,ink)}
if(kind!==2)txt(String(j+1),x,545,25,white)
}
if(kind!==1){let len=kind?5:3;for(let j=0;j<len;j++)circle(640+(j-(len-1)/2)*28,kind?549:313,7,j<p.pos?aqua:'#826e92')}
txt(p.won?'¡Puerta abierta!   +3000   •   Equipo recuperado y especial listo':p.tip||(kind===1?'Cada toque avanza un cuarto de vuelta.':'Premio   •   3000 puntos y energía para el equipo'),640,600,26,p.won?aqua:gold,'center','B',4)
footer(p.won?'ENTER   •   Ir al jefe':'1   2   3   Elegir      ← →   y   ENTER   Alternativa      ESPACIO   Reiniciar      ESC   Saltar')
}

function advance(){resetArcade();
wave++;scroll=1.2
let old=canvas();old.getContext('2d').drawImage(bg,0,0)
land(step)
let fresh=canvas();fresh.getContext('2d').drawImage(bg,0,0)
slide={old,fresh,starts:heroes.map(a=>a.x)}
heroes.forEach(a=>{if(a.hp>0){a.hp=min(120,a.hp+25);a.mp=min(100,a.mp+20);a.dir=1;a.atk=0;a.y=0}})
sound(213,.7,.12,'triangle',800)
}
let slide
function spawn(j){
if(step>=4){
let a=actor((j+step+wave)%4?4:6,j%2?7.18:4.38+(j%3)*.36,-2.7+(j>>1)*1.77)
dress(a,step-4,false);outfit(a,j);a.cd=1+j*.12;foes.push(a);return}
let a=actor((step===2&&j%2===0)||(step===1&&wave&&j%3===0)?6:4,step===3?(r()<.5?-7.2:7.2):step>=1&&j%3===1?7.15:3+j%4*1.23,-2+j%5);outfit(a,j);a.cd=.75+r();foes.push(a)}
function say(s,d=1.6){msg=s;ttl=d}
import {impacto} from './impactos.js'
function pop(a,s,f=gold,dir=1,kind,actor){
let x=a.x*80+640,y=328+a.z*24-a.y*75,impact=['¡OY!','¡PÁF!','¡TAC!','¡PUM!'].includes(s)
for(let o of fx)if(abs(o.x-x)<153&&o.t>.09){
if(impact&&o.impact&&o.t>.555)return
if(impact&&!o.impact)s=''
else o.hide=true}
fx.push({x,y,s,f,t:.6,impact,dir,kind,actor})
}
const heavyKeys=['ShiftLeft','KeyQ','KeyU','NumpadEnter']
let lens=1,pan=0,tilt=0,kickTime=-1,shock=0,sideHit=1,dust=[],lastThud=-1
function thud(a,dir,big){
let t=time
if(t-lastThud>.05){
lastThud=t; sound(big?156:225,big?.36:.17,big?.35:.19,'sine',big?32:61)
if(ac?.createBuffer){
let size=Math.floor(ac.sampleRate*(big?.24:.095)),buf=ac.createBuffer(1,size,ac.sampleRate),samples=buf.getChannelData(0),v=0
for(let i=0;i<size;i++){v=.72*v+.28*(r()*2-1);samples[i]=v*(1-i/size)**4}
let src=ac.createBufferSource();src.buffer=buf;src.connect(master);src.start()
}}
kickTime=t;shock=big?1:.32;sideHit=dir
if(big)dust.push({x:a.x,z:a.z,t})
}
function frameFight(d){
let live=state==='play'||state==='pause'
if(!live){lens=1;pan=tilt=shock=0;dust=[];if(cam.view?.enabled)cam.clearViewOffset();return}
let cast=[...heroes,...foes].filter(a=>a.hp>0&&!a.fly)
let l=min(...cast.map(a=>a.x),7),h=max(...cast.map(a=>a.x),-7)
let u=time-kickTime,p=shock*max(0,1-u/.245)**2
let z=boss||scroll||!cast.length||objective()?1:min(1.32+.07*p,16/(h-l+2.9))
z=max(1,z)
let rate=1-Math.exp(-d*(z<lens?13:5))
lens+=(z-lens)*rate
let x=clamp((l+h)*40,-640*(1-1/lens),640*(1-1/lens))
pan+=(x-pan)*(1-Math.exp(-d*9))
let up=max(0,...cast.map(a=>a.y))
tilt+=((lens-1)*(55-155*min(1,up)) -tilt)*rate
let dx=pan+sideHit*p*9*cos(73*u),dy=tilt+p*6*sin(94*u)
cam.setViewOffset(W,H,640+dx-640/lens,360+dy-360/lens,W/lens,H/lens)
}
function world(){
let v=cam.view
if(v?.enabled)c.setTransform(lens,0,0,lens,-v.offsetX*lens,-v.offsetY*lens)
}
function debris(){
dust=dust.filter(o=>time-o.t<.46)
for(let o of dust){
let t=(time-o.t)/.46
c.save();c.translate(640+80*o.x,476+24*o.z);c.globalAlpha=(1-t)**2
c.beginPath();c.ellipse(0,0,160*Math.sqrt(t),31*Math.sqrt(t),0,0,7);c.strokeStyle='#ffe6ad';c.lineWidth=5*(1-t);c.stroke()
for(let j=1;j<=23;j++){
let x=sin(j*7)*t*(120+j*4),y=cos(j*3)*t*28-4*t*(1-t)*(j%6)*14
glow(x,y*.23,15+t*27,'#ffc27d54',c)
rect(x,y,3+j%6,2+j%4,j%3?'#663423':'#ffe496')}
c.restore()}}
function hit(a,d,dir,force=.33,kind,actor){
if(a.inv>0||a.hp<=0||a.fly||a===boss||a.caught)return
if(a.leader&&a.mark&&(a.mark.shadow||a.mark.leap))return
// JF-01: each act has a damage cap and the pause between acts does not hurt.
if(a.glass)return
if(a.actHp){d=capDamage(a,d);if(!d)return}
// JF-06: al vaciarse la barra del Coleccionista queda tambaleando; dos golpes lo abren.
if(a.finale!=null||(a.leader==='COLECCIONISTA'&&a.actHp&&a.act===2&&a.hp-d<=0)){
 if(a.finale==null){a.finale=0;a.hp=1;a.mark=null;a.clk=null;a.wave=null;a.y=0;a.stun=0;notice='¡DOS GOLPES!';cue=time+4;pop(a,'¡DOS GOLPES!',gold);sound(262,.6,.16,'triangle',523);return}
 if(a.inv>0)return
 a.finale++;a.inv=.25;shake=.2;pop(a,a.finale===1?'¡UNO!':'¡DOS!',gold);sound(a.finale===1?392:523,.35,.16,'triangle',784)
 if(a.finale<2){slowmo=.35;return}
 slowmo=1.4;d=a.hp
}
if(clockKey(a,dir)){pop(a,'¡LA LLAVE!',gold);sound(700,.2,.1,'triangle',900)}
if(a.antiochus&&dir===-a.dir&&(a.wind>0||a.dash>0||a.charge)){pop(a,'¡ESCUDO!',aqua);return}
if(step<4&&a===chief&&(a.dash>0||a.wind>0)){pop(a,'¡BLOQUEO!',aqua);return}
rings=rings.filter(o=>o.source!==a);a.air=0
if(a.i<4){rush=streak=0}else{
streak++;rush=1.85;peak=max(streak,peak);score+=min(15,streak)*10
freeze=max(freeze,pilot?(force>=1?.048:.022):(force>=1?.084:.038))
if(a.hp<=d&&a!==chief&&loot.length<2&&foes.filter(b=>b.hp>0).length===3)loot.push({x:a.x,z:a.z,power:(wave+step)%2===1})
}
const braced=(a.captain||a.troop==='grandote')&&force<1&&a.wind
// ENE-02: el grandote agotado recibe más daño.
if(a.troop==='grandote'&&a.tired>0&&a.hp>0){d=Math.round(d*1.5);if(!a.told){a.told=true;pop(a,'¡AHORA!',gold)}}
a.hp-=d;if(a===chief&&a.hp<=0)resetFight();
if(a.actHp){const act=afterDamage(a);if(act){notice='¡'+nombre(a.leader)+' SE LEVANTA!  ·  '+(act+1)+' / 3';cue=time+1.5;sound(330,.5,.16,'triangle',660);shake=.2;return}}
a.stun=a===chief?(step>=4?0:.19):.32;a.atk=0;a.pending=null;a.wind=0;a.dash=0;a.vx=a===chief&&step>=4?0:dir*force*9
// Jabs do not interrupt the captain's swing. Kick him, use the power or dodge.
if(braced>0&&a.hp>0){a.stun=a.vx=0;a.wind=braced}
// El grandote apenas se frena con los golpes, salvo cuando está agotado.
if(a.troop==='grandote'&&a.hp>0&&!(a.tired>0)){a.stun=Math.min(a.stun,.1);a.vx*=.25}
if(a.troop==='ligero'&&a.hp>0){a.lunge=0}
if(a.i<4){
 if(pilot&&d>=15){a.stun=.62;a.vy=3.4;a.down=time+.64}
 a.inv=1.1;drop(a)
}
else {
if(pilot){a.bodyBlow=force<1&&!a.bodyBlow;a.hitDuration=a.stun;a.dir=-dir}
score+=d*5;if(a.hp<=0){a.dead=pilot?.76:.48;a.vy=5;a.vx=dir*6}}
pop(a,a.i<4?'¡OY!':['¡PÁF!','¡TAC!','¡PUM!'][~~(r()*3)],a.i<4?red:gold,dir,kind,actor)
shake=.095;thud(a,dir,force>=1||a.hp<=0);sound(147,.105,.105,'triangle',33)}
function drop(a){if(a.grip){a.grip.caught=false;a.grip.stun=.6;a.grip=null}}
function near(a,b,x,z){return abs(a.x-b.x)<x&&abs(a.z-b.z)<z}
// PJ-02: the two heroes of the illustrated demo. Bórem needs three hits up close
// and clears space with the kick; Shlomi needs four, faster and from further away.
const kits=[
 {speed:3.9,tempo:1.08,jab:20,kick:34,push:.25,shove:2.1,reach:0,kickReach:0,power:90,wave:3},
 {speed:5.4,tempo:.86,jab:15,kick:28,push:.25,shove:1.25,reach:.72,kickReach:.35,power:45,wave:4.7}
]
function attack(a,k){
const kit=pilot&&kits[a.i]
a.kind=k;a.atk=a.len=(kit&&k<3?kit.tempo:1)*(k===5?.54:k===6?.43:k===4?.61:k===2?(pilot?.48:.39):pilot&&k<2?.34:.26);a.cd=a.len-.035
let special=k===4,range=k>=5?2.45:special?(kit?kit.wave:[3.9,3,3.4,5.3][a.i]):k===2?2.32:1.89
sound(special?145:322,special?.5:.1,.11,'triangle',special?1190:54)
if(special){
if(a.i===2){a.roll=.23;a.inv=.6}
if(a.i===3)for(let ally of heroes)if(ally.hp>0)ally.hp=min(120,ally.hp+13)
burst.push({a,t:.64,range});a.mp=0;a.inv=.72;pop(a,['¡GEFILTE!','¡JALÁ!','¡DALE!','¡MAZAL TOV!'][a.i],aqua)}
// Close the small gap left by the two jabs before planting the kicking foot.
if(pilot&&k===2&&!a.y&&a.vy===0){
 const gaps=foes.filter(b=>b.hp>0&&!b.fly&&!b.caught&&near(a,b,3.04,1.13))
  .map(b=>(b.x-a.x)*a.dir).filter(x=>x>0)
 a.stride=gaps.length?clamp(min(...gaps)-leonSpacing,0,1.14):0
}else a.stride=0
a.pending={k,delay:a.len*(pilot?contactAt(k):k===5?.44:k===6?.5:k===2?.32:.29),range}
if(k>=5){a.vx=a.dir*3.5;a.inv=max(a.inv,.17);sound(90,.22,.14,'triangle',480)}
}
function connect(a,k,range){
let special=k===4
if(pilot){
 // EG-06: the cross also covers the step the jab just pushed the guard back,
 // or Bórem's standing combo whiffs its second hit.
 if(!special)range+=k===2?kits[a.i].kickReach:kits[a.i].reach+(k===1?kits[a.i].push:0)
 for(const jar of jars)if(!jar.broken&&near(a,jar,range,special?3:1.13)&&(special||a.dir*(jar.x-a.x)>-.52)){
  jar.broken=true;loot.push({x:jar.x,z:jar.z,power:jar.power,recuerdo:jar.recuerdo&&!tieneRecuerdo(jar.recuerdo)?jar.recuerdo:null});score+=100
  thud(jar,a.dir,true);sound(680,.17,.12,'square',85)
 }
 for(const o of shots)if(!o.gone&&near(a,o,range,special?3:1.13)&&(special||a.dir*(o.x-a.x)>-.52)){
  o.gone=true;score+=50;pop({x:o.x,z:o.z,y:.6},'¡ANULADA!',aqua);sound(540,.12,.1,'square',180)
 }
}
for(let b of foes){
if(b===boss||b.fly||b.caught||b.hp<=0)continue
if(near(a,b,range,special?3:1.13)&&(special||a.dir*(b.x-a.x)>-.52)){
if(!special&&blocks(b,a)){
 // A kick, or any charged blow, splits the shield; jabs bounce off it.
 if(k<2||b.troop==='escudero'){pop(b,'¡ESCUDO!',aqua);sound(720,.09,.1,'square',360);b.vx=a.dir*1.2;continue}
 b.shielded=false;pop(b,'¡ESCUDO ROTO!',gold);sound(190,.3,.2,'square',60);score+=150
}
if(b.leader==='INSPECTORA'){
 const current=style(k,special)
 // JF-05: mientras tira del sello pegado no bloquea nada (es la ventana).
 if(b.memory===current&&!(b.tired>0)){pop(b,'¡BLOQUEO!',aqua);continue}
 if(!b.inv)b.memory=current
}
if(b===chief&&step>=4){
let style=special?2:k===2?1:0
if((b.guard&&b.dir*(a.x-b.x)>0)||(mode===4&&b.last===style)||b.y>1){pop(b,'¡BLOQUEO!',aqua);continue}
b.last=style
}
if(objective()&&step===9){
let type=special?2:k===2?1:0
if(type!==prior){goal++;prior=type;award()}}
if(k>=5){
let before=b.hp
hit(b,k===5?24:51,a.dir,k===5?1:1.6)
if(k===6&&b.hp<before&&b!==chief){b.vy=-15;b.vx=a.dir*5;b.slammed=true}
if(b.hp<before&&b!==chief&&b.hp>0){
if(k===5){b.vy=8.1;b.vx=a.dir*2;b.stun=.82;a.follow=.64}
else{b.vy=-13;b.stun=.53}}
continue}
if(pilot&&b.partner!==undefined&&b.partner!==a.id&&time-b.contact<.85){
 hit(b,24,a.dir,.38,k,a.i);score+=300;duo=time+1
}
if(pilot){b.partner=a.id;b.contact=time}
const kit=pilot&&kits[a.i]
if(kit)hit(b,special?kit.power:k===2?kit.kick:kit.jab,b.x>a.x?1:-1,special?1.55:k===2?kit.shove:kit.push,k,a.i)
else hit(b,special?[60,72,49,42][a.i]:[18,15,13,16][a.i]+(k===2?14:0),b.x>a.x?1:-1,k>=2?1.55:.25)
if(special&&b!==chief&&!b.dead){
if(a.i===0)b.vy=7
if(a.i===1)b.stun=pilot?1.9:1.32
if(a.i===2)b.vx=a.dir*19
}
if(!special)a.mp=min(100,a.mp+12)
}}
}
function player(a,d){
let [l,h,u,b,z,x,v,m]=controls[a.id],dx=+held.has(h)-held.has(l),dz=+held.has(b)-held.has(u)
a.mp=min(100,a.mp+d*5);a.chain-=d
collect(a)
if(pilot&&toolKeys[a.id]&&a.stun<=0&&!a.glass){const [use,next]=toolKeys[a.id];if(press.has(next))cycleTool(tools,a);if(press.has(use))useTool(tools,a,toolEnv)}
a.dodge=max(0,(a.dodge||0)-d)
// JF-06: encerrado en la vitrina; sale con cinco golpes o con uno del compañero.
if(a.glass){a.vx=a.atk=a.walk=0;a.stun=0;if(press.has(z)){a.glass.left--;sound(900,.08,.08,'square',1200);if(a.glass.left<=0){a.glass=null;a.inv=.8;pop(a,'¡LIBRE!',aqua)}}return}
if(pilot&&desafio)tocarDesafio(desafio,a,{golpe:press.has(z),abajo:press.has(b),salto:press.has(x)},desafioEnv)
if(press.has(z))for(const o of heroes)if(o!==a&&o.glass&&abs(o.x-a.x)<1.8&&abs(o.z-a.z)<1){o.glass=null;o.inv=.8;pop(o,'¡LIBRE!',aqua)}
if(a.stun>0)return
a.follow=max(0,(a.follow||0)-d)
a.heavy=press.has(heavyKeys[a.id])?.21:max(0,(a.heavy||0)-d)
if(a.follow&&press.has(z)&&a.atk<.29&&!a.grip){
a.follow=0;a.heavy=0;a.vy=6.6;attack(a,6);return}
if(press.has(v)){
 if(pilot&&matraca(corte,a,foes)){
  a.buffer=0
  sound(175,.095,.09,'sawtooth',58)
 }else a.buffer=.19
}
if(press.has(m))a.power=.2
if(a.roll>0){a.roll-=d;a.x+=a.dir*13*d;a.walk=sin(time*29);return}
if(!a.grip&&a.y===0&&dx&&press.has(dx>0?h:l)){
if(a.tap===dx&&time-a.when<.26&&!a.dodge){a.roll=.18;a.dodge=.72;a.inv=.32;a.dir=dx;a.atk=0;a.pending=null;a.tap=0;sound(530,.16,.07,'triangle',92);return}
a.tap=dx;a.when=time}
if(a.grip){
// FI-07: en el mar se camina con el guardia agarrado, para ponerse enfrente del carro.
if(mar){const v=kits[a.i].speed*.7*d;a.x=clamp(a.x+dx*v,-6.2,6.2);a.z+=dz*v;a.walk=dx||dz?sin(time*11):0}
if(dx)a.dir=dx;let e=a.grip;e.x=a.x+1.06*a.dir;e.z=a.z;e.y=.27;e.dir=-a.dir
if(press.has(v)||press.has(z)||a.hold<=0){
drop(a);a.buffer=0
if(press.has(z)&&!boss){
a.len=.38;a.atk=.255;a.kind=3;a.cd=.31
for(let q of foes)if(q!==e&&q!==chief&&q.hp>0&&near(q,e,5,1.4)&&(q.x-e.x)*a.dir>-.5){
 // JF-02: un guardia lanzado de frente le baja el escudo a Antíoco.
 if(q.antiochus&&q.actHp&&!(q.pause>0)&&!(q.tired>0)){q.charge=null;q.wind=q.dash=0;q.tired=2.4;pop(q,'¡SIN ESCUDO!',gold)}
 hit(q,40,a.dir,1.4)}
hit(e,100,a.dir,1.6);e.vy=6;pop(a,'¡BOLOS!',aqua);return}
e.fly=.68;e.from=e.x;e.depth=e.z;e.target=boss?.x??e.x;e.stun=1;a.cd=.38;a.kind=3;a.len=.38;a.atk=.255
sound(120,.55,.17,'sawtooth',800)
}else a.hold-=d
return}
if(dx&&!a.atk)a.dir=dx
// EG-04: the opening punch cel plants the rear boot, so on the ground the demo
// only carries the run's momentum into its wind-up. Later combo hits keep
// following the guard they pushed back, or the chain would whiff.
const glide=pilot&&a.atk&&a.kind===0&&!a.y&&a.vy===0?Math.max(0,1-(a.len-a.atk)/.1):1
let speed=(pilot?kits[a.i].speed:[4,5,6,4.5][a.i])*(a.atk?.42*glide:1)*(pilot&&a.absorb>time?0:1)
// EG-05: every recovery cel keeps both boots on the floor, and the hero faces
// the attack, so on the ground nothing slides after contact or backwards.
const planted=pilot&&a.atk&&!a.y&&a.vy===0&&(!a.pending||dx===-a.dir)
if(pilot&&a.stride&&a.pending&&a.kind===2&&dx!==-a.dir){
 const strideAt=t=>.5-.5*cos(pi*clamp(t/.15,0,1))
 const t=a.len-a.atk
 a.x+=a.dir*a.stride*(strideAt(t)-strideAt(t-d))
}
a.x+=dx*d*(planted?0:speed);a.z+=dz*d*speed;a.walk=dx||dz?sin(time*14):0
if(press.has(x)&&a.y===0){a.vy=8.9;sound(233,.2,.1,'triangle',641)}
a.buffer=max(0,(a.buffer||0)-d);a.power=max(0,(a.power||0)-d)
if(a.cd>0)return
if(a.heavy&&!a.y&&!a.grip){a.heavy=0;a.follow=0;attack(a,5);return}
if(pilot&&a.buffer&&a.y===0&&courier&&!foes.length&&useCourier(a))a.buffer=0
if(pilot&&a.buffer&&a.y===0&&seal&&!foes.length&&useSeal(a))a.buffer=0
if(pilot&&a.buffer&&a.y===0&&gears&&!foes.length&&useClock(a))a.buffer=0
if(pilot&&a.buffer&&a.y===0&&carts&&!foes.length&&useCarts(a))a.buffer=0
if(pilot&&a.buffer&&a.y===0&&fiesta&&prenderFogata(fiesta,a)){a.buffer=0;pop(a,'¡LAG BAOMER!',gold);sound(196,.7,.18,'sawtooth',392);return}
if(pilot&&a.buffer&&a.y===0&&arco&&tomarPelota(arco,a,arcoEnv)){a.buffer=0;return}
// MG-02: con la pelota en la mano, el agarre en el aire es el tiro en salto.
if(pilot&&a.buffer&&a.y>0&&arco&&arco.pelota.mano===a&&tomarPelota(arco,a,arcoEnv))a.buffer=0
if(a.buffer&&a.y===0){a.buffer=0
let e=foes.filter(e=>e!==boss&&e!==chief&&!e.captain&&!e.arquero&&e.troop!=='grandote'&&!(e.vanish>0)&&e.hp>0&&!e.fly&&!e.caught&&near(a,e,2.03,1.34)).sort((p,q)=>abs(p.x-a.x)-abs(q.x-a.x))[0]
if(e){a.grip=e;e.caught=true;if(pilot){e.dir=e.x>a.x?-1:1;e.atk=0;}e.air=0;rings=rings.filter(o=>o.source!==e);e.vx=e.vy=e.wind=e.dash=0;a.hold=3;a.dir=e.x>a.x?1:-1;sound(384);pop(a,boss?'¡OTRA VEZ!':'¡TIRÁ!',aqua)}
else if(pilot&&foes.some(e=>(e.captain||e.troop==='grandote')&&e.hp>0&&near(a,e,2.03,1.34)))pop(a,'¡PESA MUCHO!',aqua)
else say('Acercate más y alineate con el guardia',1)
}else if(a.power&&a.mp>=100){a.power=0;attack(a,4)}
else if(held.has(z)||press.has(z)){a.combo=a.chain>0?(a.combo+1)%3:0;a.chain=.72;attack(a,a.y>.1||a.vy>0?2:a.combo)}
}
// Keep the 2D guard stance inside both the wind-up and hit ranges.
const leonSpacing=1.73
function enemy(a,d){
if(a.caught||a.dead>0)return
if(a.fly){
a.fly=max(0,a.fly-d);let t=1-a.fly/.68
a.x=a.from+((boss?.x??a.target)-a.from)*t;a.z=a.depth+(7-a.depth)*t;a.y=sin(pi*t)*3.34
a.root.scale.setScalar(1+t*t*(boss?1:3))
if(!a.fly){a.root.visible=false;a.hp=0;a.dead=.001;if(objective()&&step===4){goal++;award()}score+=500;shake=.24;sound(225,.36,.34,'sawtooth',30)
if(pilot&&chapter===2&&crown>0){
 // Each hit raises a longer ward: one, two and then three plagues to survive.
 // EG-07: a valid throw says so. A second guard landing while the pharaoh still
 // reels (two players throwing together) keeps that message instead of the shield's.
 if(ward){if(recoil<=0)notice='¡EL ESCUDO LO PROTEGE!',cue=time+1.3}
 else{crown--;ward=4-crown;recoil=.77;hazard=null;curse=.85;score+=1000
  notice=crown?'¡LE DISTE AL FARAÓN!  ·  '+crown+' / 3':'¡EL FARAÓN SE ENFURECE!';cue=time+1.5}
}
if(pilot&&mar){impactoMar(a);return}
if(boss&&boss.shield>0){pop(boss,'¡BLOQUEO!')}
else if(boss){boss.hp--;boss.stun=.52;boss.wind=0;boss.cd=0;boss.shield=5.8;boss.round=0;say(['¡Shalom, Faraón!','¡Uno más!','¡Dos más!'][boss.hp],1.5)}
else say('¡Hasta la vista, javer!',1)}
return}
if(pilot&&corte&&(corte.edad<1.5||corte.dados||corte.cruce||a.haman&&corte.mareo>0))return
if(a.arquero&&arco){moverArquero(arco,a,d,arcoEnv);return}
if(a.stun>0&&!a.leader)return
let target=heroes.filter(b=>b.hp>0).sort((p,q)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(q.x-a.x,q.z-a.z))[0]
if(!target)return
if(a.antiochus&&a.actHp){if(bossTimers(a,d))return;const run=moveAntiochus(a,target,d,heroes,hit);if(run==='crash'){shake=.3;sound(140,.5,.2,'sawtooth',60);pop(a,'¡CHOCÓ CONTRA LA COLUMNA!',gold)}if(run)return}
if(a.leader==='FARAÓN'){
 if(bossTimers(a,d))return
 const run=moverFaraon(a,target,d,heroes,hit)
 if(run==='corre')sound(150,.4,.15,'sawtooth',300)
 if(run==='choca'){shake=.25;sound(140,.5,.2,'sawtooth',60);pop(a,'¡PASÓ DE LARGO!',gold)}
 if(run||a.stun>0)return
}
else if(a.leader==='COLECCIONISTA'&&a.actHp){if(a.finale!=null){a.walk=.4*sin(time*9);a.vx=a.wind=a.atk=0;return}if(bossTimers(a,d))return;if(moveCollector(a,target,d,heroes,hit,k=>{for(let j=0;j<k;j++){spawn(0);const e=foes.at(-1);e.x=a.x>0?-7:7;e.z=[-1.8,1.6,0][j%3];e.era='grieta';e.masked=true}pop(a,'¡LOS DOBLES!',gold)})||a.stun>0)return}
else if(a.leader==='INSPECTORA'&&a.actHp){if(bossTimers(a,d))return;if(moveInspector(a,target,d,heroes,hit,foes,k=>{for(let j=0;j<k;j++){spawn(0);const e=foes.at(-1);e.x=a.x>0?-7:7;e.z=[-1.6,1.4][j%2];e.era='presente'}pop(a,'¡INSPECTORES!',gold)})||a.stun>0)return}
else if(a.leader==='RELOJERO'&&a.actHp){if(bossTimers(a,d))return;const run=moveClock(a,target,d,heroes,hit);if(run==='unwound'){pop(a,'¡SIN CUERDA!',gold);sound(180,.5,.16,'square',90)}if(run||a.stun>0)return}
else if(a.leader&&((()=>{const o=prefectTag(a,heroes,d);if(o){pop(o,'«YO ME QUEDO EN SU LUGAR»',aqua);sound(660,.3,.12,'triangle',880)}})(),bossTimers(a,d)||(a.act?movePrefect(a,target,d,heroes,hit):moveBoss(a,target,d,heroes,hit))||a.stun>0))return
// JF-01: while a boss marks the floor, the escort holds back.
if(!a.leader&&(marking(foes)||mar?.ataque)&&!(a.wind>0)&&!(a.atk>0)&&!(a.dash>0)){a.walk=0;return}
if(a.troop&&moveTroop(a,target,d,troopEnv))return
if(step>=4&&a===chief)return pattern(a,d,target)
if(a!==boss&&a!==chief&&tactic(a,target,d))return
let dx=target.x-a.x,dz=target.z-a.z,jack=a.i===6||a.antiochus&&!a.actHp
if(a===boss){
a.x=4+sin(time*1.3)*1.62;
if(a.shield>0){a.shield-=d;if(a.shield<=0){say('¡Ahora! Lanzá un guardia contra el Faraón',2);sound(910,.27,.13,'triangle',430)}}
if(a.wind>0){
a.wind-=d
if(a.wind<=0){for(let b of heroes)if((a.row?abs(b.z-a.mark)<1.4:abs(b.x-a.mark)<1.21)&&b.y<.5)hit(b,17,-1);a.cd=a.shield>0?.47:1.7;sound(780,.32,.13,'sawtooth',42);shake=.14}
}else if(a.cd<=0){a.row=(a.round++%2===1);a.mark=a.row?target.z:target.x;a.wind=1.25;sound(260,.4,.08,'square',520)}
return}
if(a.dash>0){a.dash-=d;a.x+=a.dir*d*(a===chief?12:9);a.walk=sin(time*22);for(let b of heroes)if(near(a,b,1.15,.85)&&b.y<.72)hit(b,15,a.dir,1);return}
if(a.wind>0){
a.wind-=d
if(a.wind<=0){a.cd=a.antiochus?2.25:a===chief?1.85:1.34;a.len=.34;a.atk=.232;a.kind=0
if(jack)a.dash=a===chief?.82:.56
else for(let b of heroes)if(near(a,b,pilot?leonSpacing+.17:1.78,.96)&&b.y<.75)hit(b,a.captain&&a.leader!=='INSPECTORA'?14:10,a.dir,.64)}
return}
a.dir=dx>0?1:-1;a.walk=0
if(pilot){
 if(a.flank&&Math.sign(dx)===a.side&&abs(target.x)<5){
  const lane=target.z>0?-2.4:2.4
  a.z+=clamp(lane-a.z,-3*d,3*d)
  if(abs(dz)>1.25||abs(dx)>2.2)a.x+=a.dir*d*3.1
  a.walk=sin(time*10);return
 }
 a.flank=false
 if(a.evade&&target.atk&&abs(dx)<2.7&&abs(dz)<1){
  a.evade=false;a.dip=.28
 }
 if(a.dip>0){a.dip-=d;a.z+=d*(target.z>0?-5:5);a.walk=sin(time*13);return}
 if(nextStrike>time&&abs(dx)<1.9&&abs(dz)<.8)return
}
if(abs(dx)<(a===chief?10:jack?4.64:pilot?leonSpacing+.09:1.48)&&abs(dz)<.8&&a.cd<=0){if(pilot)nextStrike=time+(n===1?.78:.43);a.wind=jack?.81:.51;return}
let speed=jack?2.74:1.97+step*.21
if(abs(dx)>(pilot?leonSpacing:1.11)){a.x+=a.dir*d*speed;a.walk=sin(time*9)}
if(abs(dz)>.39)a.z+=Math.sign(dz)*d*speed*.85
for(let e of foes)if(e!==a&&near(a,e,.94,.68))a.z+=(a.z>e.z?1:-1)*d*1.1
}
function tick(d){
ttl-=d;shake-=d
if(scroll>0){
scroll=max(0,scroll-d);let u=1-scroll/1.2,f=u*u*(3-2*u)
g.drawImage(slide.old,-Math.round(f*W),0);g.drawImage(slide.fresh,W-Math.round(f*W),0)
heroes.forEach((a,j)=>{a.x=slide.starts[j]*(1-f)+(-5.22+j*1.56)*f;a.root.position.set(a.x,0,a.z);a.root.rotation.y=1.2;pose(a,time,sin(time*15))})
if(!scroll){
if(step>=4){if(wave===2)leader();else{for(let j=0;j<n+3;j++)spawn(j);say('¡Última guardia!  •  '+villains[step-4]+' te espera',2)}return}
for(let j=0;j<(step===2?n:step+3+n);j++)spawn(j)
if(step===2){
makeCaptain()
}else say(['¡Otra ronda!','¡Se armó el balagán!'][step],2)
}
return}
arcade(d);burst=burst.filter(o=>(o.t-=d)>0)
for(let a of [...heroes,...foes]){
if(a.dead>0){a.dead-=d;if(a.dead<=0){scene.remove(a.root);foes.splice(foes.indexOf(a),1);continue}}
if(a.hp<=0&&a.i<4){a.root.visible=false;continue}
for(let k of ['cd','inv','stun','atk'])a[k]=max(0,a[k]-d)
if(!a.fly&&!a.caught){a.x+=a.vx*d;a.vx*=Math.exp(-9*d);a.vy-=22*d;a.y=max(0,a.y+a.vy*d);if(!a.y)a.vy=0}
const prevX=a.x,prevZ=a.z
if(a.i<4)enEscena(mar)?caminar(mar,a,d):subiendo(fiesta)?subir(fiesta,a,d):player(a,d);else enemy(a,upbeat>0?.32*d:d)
if(!a.fly&&a!==boss){if(ruta)limitarRuta(ruta,a,heroes);else{a.x=clamp(a.x,-7.25,7.25);a.z=clamp(a.z,-3.3,fondoZ())}}
if(a.pending&&(a.pending.delay-=d)<=0){let hit=a.pending;a.pending=null;connect(a,hit.k,hit.range)}
if(a.y>.001)a.raised=true
else if(a.raised){if(a.slammed){thud(a,-a.dir,true);a.slammed=false}else if(a.kind===6||a.stun>0||pilot&&(a.i<4||a.dead))dust.push({x:a.x,z:a.z,t:time});a.landed=time+.19;a.raised=false
 // EG-05: an air kick that already connected hands over to the landing crouch,
 // so the hero absorbs the fall instead of touching down in the kick cel.
 // The crouch cel is planted, so the hero holds still for as long as it shows.
 if(pilot&&a.i<4&&a.atk&&a.kind===2&&!a.pending){a.atk=0;a.absorb=time+.105}}
if(pilot){
 if(a.i<4)updateMotion(a,d,travel?4*d:a.x-prevX,a.z-prevZ)
 continue
}
let p=a.atk?sin(pi*a.atk/a.len):0
a.root.position.set(a.x,a.y,a.z);a.facing??=a.dir*1.31;a.facing+=(a.dir*(a===boss?.16:1.31)-a.facing)*min(1,31*d);a.root.rotation.y=a.facing+(a.atk&&a.kind===4&&(a.i===1||a.i===2)?a.dir*pi*2*ease(1-a.atk/a.len):0)
a.root.rotation.z=a.fly?(a.fly-.68)*9.24:a.dead?-a.dir*(1.43-a.dead*1.7):0
a.root.visible=a.dead!==.001
a.shadow.visible=!a.fly&&!a.dead;a.shadow.position.y=.006-a.y/a.root.scale.x
pose(a,time,a.y>.1?.63:a.walk,a.grip?.78:a.wind?.35:p,a.grip?3:a.kind)
}
if(heroes.every(a=>a.hp<=0)){show('lost');sound(300,.9,.2,'triangle',51)}
else if(pilot)advanceEgypt(d)
else if(!boss&&wave<(step===1||step>=4?2:1)&&!foes.length)gate()
else if(boss?boss.hp<=0:!foes.length){page=taps=0;if(!duel&&step===3){passover(9);return}if(!duel&&step>=4){openLeaf(leaves.findIndex(v=>v[0]===step));return}if(duel&&step===9)saveTime();show('win');for(let j=0;j<6;j++)sound(293*2**([0,4,7,12,16,19][j]/12),.52,.13,'triangle',undefined,ac.currentTime+j*.106)}
else if(boss&&foes.length<2+n)spawn(~~(r()*5))
fx=fx.filter(o=>(o.t-=d)>0)
}
const titles=['BIENVENIDOS AL NILO','ENVÍO ESPECIAL','LA GUARDIA DEL JACAL','EL FARAÓN'],tips=['Mantené el golpe para encadenar dos piñas y una patada.','Acercate a un guardia. Agarralo y repetí la tecla para lanzarlo.','Cuando veas el signo de alerta, saltá o cambiá de fila.','Lanzá tres guardias a la cámara. Es la única forma de ganarle.']
function footer(s){txt(s,640,677,26,white,'center','B',4)}
function button(s,x,y,w){panel(x-w/2+6,y-25,w,58,ink);panel(x-w/2,y-31,w,58,gold);txt(s,x,y,28,ink)}
let exhibit,featured=-1
function feature(){
if(state!=='intro'||inStory()){
if(exhibit){scene.remove(exhibit.root);exhibit=null;featured=-1}
return}
if(featured!==step){
if(exhibit)scene.remove(exhibit.root)
featured=step
exhibit=doll(step===2?6:step===3?5:4)
if(step>=4)dress(exhibit,step-4,true)
exhibit.dir=-1
exhibit.root.scale.setScalar(1.95)
exhibit.root.position.set(4.66,-.22,1.72)}
exhibit.root.rotation.y=-.51+.22*sin(age*1.38)
pose(exhibit,time,0,.21+.16*sin(age*2.2),1)
}
function titleScene(){
let e=max(0,step-3),color=scheme[e][7]
let fade=c.createLinearGradient(0,0,926,0)
fade.addColorStop(0,'#080922ff');fade.addColorStop(.66,'#0d0c28f9');fade.addColorStop(1,'#11062e00')
rect(0,0,W,H,fade)
let p=duel?step-2:step,chapter=duel?'JEFE   '+(step-1)+' / 8':step>=4?'0'+(step-2)+' / 07    •    '+eras[step-4]:'EGIPTO    /    '+(step+1)+' DE 4'
txt(chapter,70,126,28,aqua,'left','B')
for(let j=0;j<(duel?8:10);j++)panel(70+j*46,158,38,6,j<=p?gold:'#464868')
let name=step>=4?subtitles[step-4]:titles[step]
let size=87
do{c.font=size+'px A';if(c.measureText(name).width<672)break;size--}while(size>35)
txt(name,65,263,size,white,'left','A',5)
let words=(step>=4?hints[step-4]:tips[step]).split(' '),buf='',y=366
c.font='33px B'
for(let w of words){if(c.measureText(buf+w).width>616){txt(buf,70,y,33,white,'left','B');y+=43;buf=''}buf+=w+' '}
txt(buf,70,y,33,white,'left','B')
panel(78,528,306,66,gold);txt('ENTER    /    A JUGAR',225,561,26,ink)
panel(820,570,388,62,ink);panel(820,570,388,5,color)
txt(step>=4?villains[step-4]:['GUARDIA DEL NILO','GUARDIA DEL PALACIO','CAPITÁN JACAL','FARAÓN'][step],1008,604,29,white)
}

function draw(){
c.clearRect(0,0,W,H);aura()
if(state==='menu'){
if(cover.complete && cover.naturalWidth){
  rect(0,0,W,H,'#10102c')
  c.drawImage(cover,W-H,0,H,H)
  fillPath(gold,[554,0],[591,0],[566,H],[553,H])
}
fillPath('#090a21eb',[0,0],[551,0],[446,H],[0,H])
let f=c.createLinearGradient(0,412,0,709);f.addColorStop(0,'#06091a00');f.addColorStop(1,'#06081c');rect(0,412,W,310,f)
for(let i=0;i<36;i++){
let x=520+(i*141.7+tMenu()*30)%795,y=646+51*sin(i*12+tMenu())
fillPath(i%4?'#ff852e89':'#fff0ad',[x,y],[x+5,y+3],[x+34,y-21])}
function tMenu(){return time}
c.save();c.translate(311,268);c.rotate(-.084);c.transform(1,0,-.085,1,0,0)
for(let [s,y,h,col] of [['RABBIS',-60,153,white],['IN TIME',79,138,gold]]){
for(let [off,color,line] of [[14,ink,24],[11,red,12],[0,col,13]])txt(s,0,y+off,h,color,'center','A',line)
}
c.restore()
txt('✦    E L   L A D O   B    /    S I E T E   É P O C A S    ✦',317,89,21,gold,'center','B')
button('JUGAR',277,492,338)
txt('ENTER   Historia     B   Jefes     T   Álbum     C   Controles',305,559,22,white,'center','B')
try{if(localStorage.ritLevel)txt('R   /   Retomar último tramo',305,612,20,aqua,'center','B')}catch{};txt('1 — 4  JUGADORES     •     COOPERATIVO LOCAL',306,668,22,gold,'center','B')
}else if(state==='select'){
rect(0,0,W,130,'#080b23dc')
txt(duel?'CONTRARRELOJ   /   8 JEFES':'ARMÁ TU EQUIPO',640,49,55)
txt('←   '+n+'   '+(n===1?'JUGADOR':'JUGADORES')+'   →',640,104,25,gold)
for(let j=0;j<4;j++){
let x=178+j*308,id=choices.indexOf(j),on=id<n
if(slot===id)txt('J'+(slot+1),x,479+sin(time*6)*6,35,aqua,'center','A',8);panel(x-121,526,250,81,on?gold:ink)
txt((on?'J'+(id+1)+'  ':'')+names[j],x,553,30,on?ink:white)
txt(['Fuerza  •  Gefilte','Técnica  •  Jalá','Velocidad  •  Torbellino','Alcance  •  Onda'][j],x,589,20,on?ink:aqua,'center','B')
}
rect(0,641,W,79,ink);footer('↑ ↓  Elegir J'+(slot+1)+'      ESPACIO  Cambiar jugador      C  Teclas      ENTER  Viajar      ESC  Volver')
}else if(state==='keys'){
rect(0,0,W,H,'#100d29f7');txt('CONTROLES',640,68,59,gold)
for(let i=0;i<4;i++)txt('J'+(i+1),490+i*186,146,29,aqua)
for(let j=0;j<8;j++){
txt(['Izquierda','Derecha','Arriba','Abajo','Golpe','Salto','Agarrar / tirar','Especial'][j],150,206+j*48,26,white,'left','B')
for(let i=0;i<4;i++){
let on=cursor===i*8+j
panel(417+i*186,186+j*48,151,40,on?gold:'#362c54')
txt(on&&editing?'…':key(controls[i][j]),490+i*186,207+j*48,22,on?ink:white,'center','B')
}}
txt('Doble toque lateral  •  Esquiva       Agarre + golpe  •  Barrida       Agarre ×2  •  A cámara',640,609,23,aqua,'center','B')
footer(editing?'Pulsá una tecla nueva   /   ESC para cancelar':'Flechas  Elegir      ENTER  Cambiar      ESC  Volver')
}else if(state==='intro'){
if(!inStory())titleScene()
}else if(state==='play'||state==='pause'){
heroes.forEach((a,j)=>{
let x=26+j*267;panel(x,21,250,75,'#0b0d29ed');panel(x,21,6,75,tints[j])
txt(a.hp<=0?'KO':Math.ceil(a.hp),x+224,43,21,white,'right','B')
txt('J'+(j+1)+'    '+names[a.i],x+12,43,22,tints[j],'left')
rect(x+8,62,214,13,'#44324b');rect(x+8,62,max(0,a.hp/120)*214,13,a.hp>30?gold:red);rect(x+8,80,a.mp*2.14,6,aqua)
for(let j=1;j<6;j++)rect(x+8+214*j/6,62,1.7,13,ink)
})
txt(String(score).padStart(7,'0'),1245,49,34,gold,'right','A',7);if(!duel)txt(['EGIPTO','SHUSHÁN','JUDEA','ROMA','JERUSALÉN','TERMINAL','LA GRIETA'][max(0,step-3)],1245,88,20,white,'right','B',5)
c.save();world();debris();if(boss){txt('FARAÓN    '+boss.hp+' / 3',1149,339,28,white,'center','A',7)
if(boss.wind>0){
if(boss.row)rect(0,440+boss.mark*24,W,68,'#ff173976')
else rect(boss.mark*80+543,371,194,217,'#ff173985')
txt('!',boss.row?640:boss.mark*80+640,boss.row?474+boss.mark*24:365,48,gold,'center','A',6)}
if(boss.shield>0){
let bx=640+boss.x*80
circle(bx,488,147,'#2dffe82a')
c.beginPath();c.arc(bx,488,147,-pi/2,-pi/2+2*pi*boss.shield/(boss.hp===3?3.5:5.8));c.strokeStyle=aqua;c.lineWidth=7;c.stroke()
txt('ESCUDO',bx,578,26,aqua,'center','A',6)}}
for(let a of foes)if(a!==boss&&!(step>=4&&a===chief)&&!a.fly&&a.hp>0){
let x=640+a.x*80,y=254+a.z*24-a.y*76
rect(x-32,y,64,8,ink);rect(x-30,y+2,60*a.hp/(a.total||(a.i===6?85:72)),4,red)
if(a===chief&&step<4)txt('CAPITÁN',x,y-72,21,gold,'center','A',5);if(a.wind>0)txt('!',x,y-31,49,gold,'center','A',6)}
if(!scroll){groundUI();c.save();c.resetTransform();goalsUI();c.restore()}if(step>=4)overlay();for(let {a,t,range} of burst){
let u=1-t/.64,x=640+a.x*80,y=421+a.z*24-a.y*76,R=range*80*Math.sqrt(u)
c.save();c.globalAlpha=min(1,t*4)
for(let j=0;j<3;j++){
c.strokeStyle=[gold,white,aqua][j];c.lineWidth=6*(1-u)+1;c.beginPath();c.ellipse(x,y+j*8,R*(1-j*.086),R*.26,0,0,2*pi);c.stroke()}
for(let j=0;j<8;j++){
let q=u*5+pi*j/4;c.save();c.translate(x+R*cos(q),y+R*.28*sin(q));c.rotate(q+pi/2)
if(a.i===0){
c.fillStyle='#ffecc1';c.beginPath();c.ellipse(0,0,29,15,0,0,7);c.fill();circle(0,0,9,'#ff7920');circle(0,0,5,'#ffac28')
}else if(a.i===1){for(let k=-2;k<=2;k++){c.fillStyle=k%2?'#d76816':'#ffbf4c';c.beginPath();c.ellipse(k*12,0,9,16,.45,0,7);c.fill();circle(k*12,-5,2,F)}}
else txt(a.i===2?'ϟ':'✦',0,0,46,a.i===2?gold:aqua,'center','B',3)
c.restore()}
c.restore()}
for(let o of fx){
let u=(.6-o.t)*4.4
if(o.impact&&u<1){
c.save();c.translate(o.x,o.y+27);c.globalAlpha=1-u
c.rotate(-.48)
for(let j=0;j<11;j++){
c.rotate(pi*2/11)
let r=j%3?38:66
fillPath(j%2?gold:white,[4+u*44,0],[13+u*46,-5],[r+u*76,-1],[12+u*47,5])}
glow(0,0,71,'#ffcc53cc',c)
c.restore()}
if(!o.hide&&o.s&&(!o.impact||u<1.42)){
c.save();c.translate(clamp(o.x,119,1161),o.y-94-76*(.6-o.t));c.rotate(-.135)
c.globalAlpha=min(1,o.t*5)
txt(o.s,0,0,o.impact?26:30,o.f,'center','A',6);c.restore()}}
c.restore()
heroes.forEach((a,j)=>{if(a.follow>0&&a.hp>0)txt(key(controls[j][4])+'   REMATE',n===1?640:151+267*j,n===1?548:116,n===1?32:22,tints[j],'center','A',6)})
if(scroll>0)txt('¡VAMOS!   →',640,158,50,gold,'center','A',8);if(ttl>0&&!(step===0&&streak>0))txt(msg,640,138,31,gold,'center','B',8)
let keys=controls[0].slice(4).map(key)
footer(keys[0]+'  Golpe    Shift izq.  Ascendente    '+keys[1]+'  Salto      '+keys[2]+' ×2  Lanzar      '+keys[3]+'  Especial       ESC  Pausa       M  Audio '+(muted?'off':'on'))
if(state==='pause'){rect(0,0,W,H,'#110c29da');txt('PAUSA',640,281,89,gold);txt('ENTER  Seguir      C  Controles      Q  Salir',640,412,32,white,'center','B')}
}else{
let win=state==='win',end=win&&step===9
rect(0,0,W,H,'#10092be0')
glow(640,246,495,win?'#4b3dad9e':'#dc214b79',c)
if(win)for(let j=0;j<58;j++){
let x=(j*713.2)%W,y=(time*66+j*152.12)%H
if(x<222||x>1058||y<141){c.save();c.translate(x,y);c.rotate(j+time*1.68);rect(0,0,6,16,tints[j%4]);c.restore()}}
txt(duel?'CONTRARRELOJ':step<4?'EGIPTO':eras[step-4],640,129,28,white,'center','B')
txt(end?'¡MAZAL TOV!':win?'¡NIVEL SUPERADO!':'¡OY VEY!',640,242,90,gold)
txt(duel?'Tiempo   '+elapsed.toFixed(2)+' s'+(end?'     •     Récord   '+best.toFixed(2)+' s':''):end?'Siete épocas, cuatro amigos y un portal de vuelta a casa.':win?'El portal está abierto. ¡Vamos, javerim!':'Todavía hay tiempo para otra vuelta.',640,351,32,white,'center','B')
txt(score+' PUNTOS     /     RACHA MÁXIMA   '+peak,640,424,34,aqua);button(end?'VOLVER AL MENÚ':win?'CONTINUAR':'REINTENTAR',640,535,367);footer('ENTER   •   Confirmar        ESC   •   Menú')
}
if(state==='album')albumView();if(state==='pesaj')memory();if(state==='sea')seaView();if(state==='puzzle'){c.clearRect(0,0,W,H);puzzleView()}
if(inStory()){c.clearRect(0,0,W,H);tape()}
if(age<.32)rect(0,0,W*(1-age/.32),H,ink)
}
function input(k){
if(!ac&&window.AudioContext){ac=new AudioContext();master=ac.createGain();master.gain.value=.56;master.connect(ac.destination)}
if(pilot)return leonInput(k)
if(editing){
editing=false
if(!['Escape','Enter','KeyM','KeyQ','Tab','F11'].includes(k)&&!k.startsWith('Meta')){
let row=cursor>>3,col=cursor%8,old=controls[row][col]
for(let a of controls)if(a.includes(k))a[a.indexOf(k)]=old
controls[row][col]=k;try{localStorage.rabbis=JSON.stringify(controls)}catch{}}
return}
if(k==='KeyM'){muted=!muted;master.gain.value=muted?0:.56;return}
if(state==='pesaj'){
if(k==='Enter')remember()
else if(k==='Space'&&plague!==9)start()
return}
if(state==='album'){turnLeaf(k);return}
if(state==='sea'){seaAction(k);return}
if(state==='puzzle'){puzzleKey(k);return}
if(turn(k))return
let ok=k==='Enter',esc=k==='Escape',dx=+(k==='ArrowRight')-(k==='ArrowLeft'),dy=+(k==='ArrowDown')-(k==='ArrowUp')
if(state!=='play')sound(490,.12,.07,'triangle',735)
if(state==='keys'){cursor=((cursor>>3)+dx+4)%4*8+(cursor%8+dy+8)%8;if(ok)editing=true;if(esc)show(back);return}
if(['menu','select','pause'].includes(state)&&k==='KeyC'){back=state;show('keys');return}
if(state==='menu'){if(k==='KeyT'){openLeaf(0,true);return}if(ok||k==='KeyB'){duel=k==='KeyB';show('select')}if(k==='KeyR'){try{if(!localStorage.ritLevel)return;let v=JSON.parse(localStorage.ritLevel);peak=v.peak||0;score=v.score||0;n=v.n;choices=v.choices;intro(clamp(v.k,0,9))}catch{intro(0)}}}
else if(state==='select'){
n=clamp(n+dx,1,4);slot=min(slot,n-1)
if(k==='Space')slot=(slot+1)%n
if(dy){let j=choices.indexOf((choices[slot]+dy+4)%4);[choices[slot],choices[j]]=[choices[j],choices[slot]]}
if(ok){elapsed=score=peak=0;intro(duel?2:0)}if(esc)menu()
}else if(state==='play'){if(esc)show('pause');else{held.add(k);press.add(k)}}
else if(state==='pause'){if(ok||esc)show('play');if(k==='KeyQ')menu()}
else if(esc)menu()
else if(ok){if(state==='intro'){if(!duel&&step<3)passover(step*3);else start()}else if(state==='lost'){score=checkpoint;intro(step);page=book[step].length-2}else if(step===9)menu();else intro(step+1)}
}
// Gabriel (30/12): jugando solo en Leon.html, J1 usa flechas y seis botones: Z X C y A S D (poder, objeto, cambiar).
// De a dos, A S D mueven a J2, así que J1 sigue con V B N.
const soloKeys={KeyA:'KeyV',KeyS:'KeyB',KeyD:'KeyN'},keyOf=code=>pilot&&n===1&&leonMode!=='ready'&&soloKeys[code]||code
onkeydown=e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.code==='F11')return;e.preventDefault();if(!e.repeat)input(keyOf(e.code))}
onkeyup=e=>held.delete(keyOf(e.code))
onblur=()=>{if(pilot){if(leonMode==='live')leonInput('Escape');else if(leonMode==='trans')pausar(transicion,true);return}held.clear();press.clear();if(state==='play')show('pause')}
ui.onclick=e=>{if(['menu','intro','lost','win','pesaj','sea'].includes(state))input('Enter')}
import {updateMotion} from './movimiento.js'
import {contactAt} from './combo.js'
import {drawShards} from './mascaras.js'
import {createBorem,drawGuard,drawFlight} from './borem2d.js'
import {illustrate} from './leon.js'

import {shlomi,royal} from './egipto.js'
let touchHints=false
let art2,drawBorem,leonMode='ready',pick=0,chapter=0,travel=0,crown=3
let focus=0,hazard=null,curse=3,recoil=0,jars=[],nextStrike=0,duo=0,opening=0
// Guards arrive in three hordes; the last one brings a captain who cannot be thrown.
const hordes=3
let horde=1,ward=0,notice='',cue=0,slowmo=0
import {drawPlaza,drawBasket} from './shushan.js'
import {drawCourier,drawSweep} from './mensaje.js'
import {drawSeal} from './sello.js'
import {drawClock} from './reloj.js'
import {drawCarts,cell as cartCell,dibujarCarro} from './carros.js'
import {eraAt,erasFinales,first,last as finalZone,group as lateGroup,marker,moveBoss,style} from './epocas.js'
import {setupActs,capDamage,afterDamage,bossTimers,marking,movePrefect,prefectMarker,moveAntiochus,antiochusMarker,moveClock,clockKey,clockMarker,moveInspector,inspectorMarker,moveCollector,glassMarker,prefectTag,tagMarker} from './jefes.js'
import {coronar,moverFaraon,faraon,bajada,huida,BAJADA,HUIDA} from './faraon.js'
import {nuevaFiesta,moverFiesta,prenderFogata,fogataLista,subiendo,subir,fiestaFondo,fiestaPiso,fiestaFrente,nombre} from './fiestas.js'
import {nuevasLuces,moverLuces,dibujarLuces} from './luces.js'
import {nuevoMar,enEscena,saltarEscena,caminar,avanzarMar,golpeMar,actoMar,camaraMar,marcasMar,moshe,carro,regaloMar,tituloMar,FONDO,PUNTERIA} from './mar.js'
import {panorama} from './panorama.js'
// FI-01: el faraón mano a mano en el palacio (baja, pelea, huye). FI-07: batalla final en el mar.
let trono=null,mar=null
// FI-02: las ocho luces del atrio, en la pelea contra Antíoco.
let luces=null
// FI-03 a FI-06: la fiesta de cada época en la zona de su jefe.
let fiesta=null
// PROG-03: transición con imágenes fijas entre zonas (por ahora, del Mar Rojo a la zona siguiente).
import {nuevaTransicion,moverTransicion,dibujarTransicion,omitir,pausar} from './transiciones.js'
let transicion=null
function entrarConTransicion(dest){
 const tr=nuevaTransicion([{img:'mar',texto:places[3],dur:2.2,paneo:1},{img:'fondo'+dest,texto:places[dest],dur:2.4,paneo:-1}],dest)
 if(!tr.cuadros.length){enterEgypt(dest);return}
 transicion=tr;leonMode='trans';held.clear();press.clear()
}
const fondoZ=()=>mar&&!enEscena(mar)&&mar.fase!=='orilla'?FONDO:3.26
import {judea} from './judea.js'
import {createTools,enterZone as toolsZone,useTool,cycle as cycleTool,updateTools,blocking as toolLock,drawToolsWorld,drawToolsOverlay,markReal} from './herramientas.js'
import {enlist,forgetTroops,moveTroop,moveShots,blocks,drawThreat,drawGear,drawShot,drawEcho,echoAlpha} from './tropas.js'
// ENE-01: one rival per era, see tropas.js.
let shots=[]
// HERR-01: herramientas (soga, lentes, pañuelo). J1 B usa y N cambia; J2 K usa y L cambia.
const tools=createTools(),toolKeys=[['KeyB','KeyN'],['KeyK','KeyL']]
// JOY-01: joysticks (PS4, Xbox o genéricos). El primero es J1 y el segundo J2.
import {crearJoysticks,leerJoysticks} from './joystick.js'
const joy=crearJoysticks()
let toolDemo=false
// MG-01: el arco del guardián (Leon.html#arco), práctica en La Arena de Roma.
import {crearArco,moverArco,moverArquero,tomarPelota,dibujarArco,dibujarPelota,dibujarMarcador} from './arco.js'
let arco=null,arcoDemo=false,cestaDemo=false
// RUTA-01: el camino gira hacia el fondo (Leon.html#ruta), práctica en la Vía Apia.
import {crearRuta,moverRuta,limitarRuta,zoomRuta,dibujarRuta} from './ruta.js'
let ruta=null,rutaDemo=false
// REC-01: colección persistente de recuerdos (aparte de la partida guardada).
import {registrar as guardarRecuerdo,tiene as tieneRecuerdo,vasijaRecuerdo,dibujarRecuerdo,dibujarContador,dibujarPanel,zonaContador,RECUERDOS} from './recuerdos.js'
let panelRecuerdos=false
// RUTA-02: persecución con avance automático (Leon.html#persecucion), práctica en La Terminal.
import {crearPersecucion,moverPersecucion,fondoPersecucion,dibujarPersecucion} from './persecucion.js'
let perse=null,perseDemo=false
// MG-03: desafíos breves (Leon.html#pendulo en El Taller, #empujar en el mercado).
import {crearDesafio,tocarDesafio,moverDesafio,dibujarDesafio} from './desafios.js'
let desafio=null,desafioDemo=null
// MG-05: en la campaña cada desafío aparece al final de su zona, sin guardias y antes de salir (una vez por visita).
let desafioListo=false
const DESAFIO_CAMPANA=()=>({0:'vasijas',1:'empujar',[gateIndex]:'mascaras',[windowIndex]:'memoria',[first]:'estatuas',[workshopIndex]:'pendulo',[first+9]:'piso'})
// Zona de práctica de cada desafío (MG-04: la memoria con luces va en La Ventana, con la menorá de fondo;
// las máscaras de Purim, en la Puerta del Rey de Shushán; la estatua, en la Vía Apia; el piso que se rompe,
// en Los Recuerdos de La Grieta; las vasijas, en el muelle del Nilo).
const DESAFIO_ZONA={pendulo:first+4,empujar:1,memoria:8,mascaras:5,estatuas:first,piso:first+9,vasijas:0}
const toolEnv={
 get heroes(){return heroes},get foes(){return foes},hit:(a,d,dir,f)=>hit(a,d,dir,f),
 pop:(a,t)=>pop(a,t,gold),sound:(...a)=>sound(...a),say:(t,d)=>say(t,d),
 notice(t){notice=t;cue=time+1.6},
 reward(k,x,z,p){
  // REC-02: un secreto deja la tarjeta del recuerdo; si ya estaba guardado, da puntos.
  if(k==='recuerdo'){if(p&&p.recuerdo&&!tieneRecuerdo(p.recuerdo))loot.push({x,z,recuerdo:p.recuerdo});else score+=500}
  else if(k==='puntos')score+=500
  else if(k==='casete'){score+=1000;shake=.21;for(const h of heroes)if(h.hp>0)h.mp=100;sound(180,.34,.22,'sawtooth',38)}
  else loot.push({x,z,power:k==='poder'})
 }
}
const troopEnv={
 get time(){return time},get heroes(){return heroes},get foes(){return foes},get shots(){return shots},hit,
 busy:()=>nextStrike>time,claim(){nextStrike=time+(n===1?.78:.43)},
 swing(a){sound(a.troop==='inspector'?620:240,.16,.1,'triangle',a.troop==='inspector'?980:90)},
 fade(a){sound(880,.3,.08,'sine',180);pop(a,'¡PUF!',aqua)}
}
function enlistTroops(){
 // ENE-02: Egipto (muelle, mercado) y Shushán (calles, puerta) tienen sus propias clases.
 const early=chapter<2?'egipto':chapter===plazaIndex||chapter===gateIndex?'shushan':''
 const era=early||(chapter>=first?erasFinales[~~((chapter-first)/3)].id:chapter>=oliveIndex?'judea':'')
 const tip=enlist(era,early==='egipto'?chapter:early?chapter-plazaIndex:(chapter-oliveIndex)%3,horde,foes,n)
 if(tip)say(tip,5.5)
}
const oliveIndex=7,windowIndex=8,templeIndex=9
const wavesHere=()=>chapter>=oliveIndex?2:hordes
function judeanGroup(){
 for(const [i,e] of foes.entries()){
  e.judea=true
  e.evade=chapter===windowIndex&&i%2===1
  if(i===0&&chapter===templeIndex&&horde===wavesHere()&&!e.antiochus){
   e.antiochus=true
   e.total=e.hp=180+40*(n-1)
   e.cd=.6
   setupActs(e,n);e.rest=1.2
  }
 }
}
const plazaIndex=4,gateIndex=5,courtIndex=6
const districts=['CALLES DE SHUSHÁN','LA PUERTA DEL REY','PATIO DEL PALACIO']
// Purim challenge (DESAFIOS-TEMATICOS.md): after the street fight, deliver Mordejai's
// message to the only masked messenger whose shadow shows when the lamp sweeps the wall.
let courier=null
function startCourier(){
 const real=~~(r()*3)
 courier={real,errors:0,done:false,light:0,lit:false,lamp:{x:-6.4,z:-2.6},
  figures:[0,1,2].map(j=>({x:1.2+2.2*j,z:[-.9,.9,-.2][j],gone:false,fade:0,real:j===real}))}
 notice='¡LLEVÁ EL MENSAJE A MORDEJAI!';cue=time+2.4
 say(n>1?'Uno prende el farol con C, el otro entrega el mensaje':'Prendé el farol con C y mirá la pared',3)
}
// Janucá challenge (DESAFIOS-TEMATICOS.md): in La Ventana, find the jar whose seal
// matches the impression on the wall, intact, and carry it to the lamp by the window.
let seal=null
function startSeal(){
 const kinds=[0,1,2,3].sort(()=>r()-.5)
 seal={done:false,errors:0,ref:{x:-6,z:-2.8},dest:{x:6.2,z:-1.6},
  jars:kinds.map((kind,j)=>({kind,home:{x:-3.4+2.2*j,z:-2.5},x:-3.4+2.2*j,z:-2.5,held:null,look:0,lookBy:-1}))}
 notice='¡BUSCÁ EL ACEITE SELLADO!';cue=time+2.4
 say('Compará el sello de la pared con el de cada vasija. C para mirar de cerca.',3.4)
}
function useSeal(a){
 const k=seal
 if(!k)return false
 if(k.done)return true
 const carried=k.jars.find(j=>j.held===a.id)
 if(carried){
  if(abs(a.x-k.dest.x)<1.5&&abs(a.z-k.dest.z)<1.4){
   if(!carried.kind){
    k.done=true;carried.held=null;carried.x=k.dest.x-.6;carried.z=k.dest.z+.2;score+=1500
    notice='¡EL ACEITE ESTÁ INTACTO!';cue=time+2.4;sound(392,.8,.19,'triangle',784)
    say('La luz vuelve a la ventana. El camino al atrio está abierto.',2.6);return true
   }
   k.errors++;pop(a,carried.kind===1?'¡EL SELLO ESTÁ CORTADO!':'¡ES OTRO SELLO!',aqua);sound(200,.3,.12,'sine',90)
   carried.held=null;carried.x=carried.home.x;carried.z=carried.home.z
   if(k.errors>=2)say('Mirá la forma, los puntos y que la línea no esté cortada',3)
   return true
  }
  carried.held=null;carried.x=carried.home.x;carried.z=carried.home.z;say('La vasija vuelve a su lugar',1.2);return true
 }
 const j=k.jars.filter(j=>j.held==null&&abs(j.x-a.x)<1.3&&abs(j.z-a.z)<1.2).sort((p,q)=>abs(p.x-a.x)-abs(q.x-a.x))[0]
 if(!j){say('Acercate a una vasija y pulsá C',1.4);return true}
 if(j.look>0&&j.lookBy===a.id){j.look=0;j.held=a.id;pop(a,'¡LA LLEVO!',gold);sound(520,.15,.1,'triangle',700);return true}
 // Whoever looked first keeps the turn, or two players pressing together never lift it.
 if(j.look>0&&j.lookBy!==a.id)return true
 j.look=3;j.lookBy=a.id;sound(440,.12,.08,'triangle',560);return true
}
// Jerusalem challenge (DESAFIOS-TEMATICOS.md): in El Taller, three gears on the wall.
// Turning one also turns the next; leave the three hands pointing up. The lever
// resets the mechanism to where it started, with no penalty.
const workshopIndex=first+4
let gears=null
function clockSolution(pos){const q=[];let carry=0;for(let i=0;i<3;i++){q[i]=(4-(pos[i]+carry)%4)%4;carry=q[i]};return q}
function startClock(){
 let pos
 do pos=[0,1,2].map(()=>~~(r()*4));while(clockSolution(pos).reduce((t,v)=>t+v,0)<4)
 gears={done:false,start:pos.slice(),turns:0,pull:0,lever:{x:-6.2,z:-2.4},
  gears:pos.map((p,i)=>({x:-3.6+2.6*i,z:-2.4,steps:p,shown:p}))}
 notice='¡PONÉ EN HORA EL RELOJ!';cue=time+2.4
 say('Cada rueda mueve también la siguiente. Dejá las tres agujas arriba.',3.4)
}
function clockNear(a){
 const k=gears;if(!k||k.done)return null
 if(abs(a.x-k.lever.x)<1.1&&abs(a.z-k.lever.z)<1.4)return 'lever'
 const g=k.gears.map((g,i)=>[i,abs(a.x-g.x)]).filter(([i,dx])=>dx<1.1&&abs(a.z-k.gears[i].z)<1.4).sort((p,q)=>p[1]-q[1])[0]
 return g?g[0]:null
}
function useClock(a){
 const k=gears
 if(!k)return false
 if(k.done)return true
 const near=clockNear(a)
 if(near==null){say('Acercate a una rueda y pulsá C',1.4);return true}
 if(near==='lever'){
  k.gears.forEach((g,i)=>{g.steps+=(k.start[i]-g.steps%4+4)%4});k.pull=.5;k.turns=0
  say('El mecanismo vuelve a empezar',1.4);sound(260,.25,.1,'square',130);return true
 }
 k.gears[near].steps++;if(near<2)k.gears[near+1].steps++
 k.turns++;sound(620+near*80,.08,.08,'square',420)
 if(k.gears.every(g=>g.steps%4===0)){
  k.done=true;score+=1500;notice='¡EL RELOJ ESTÁ EN HORA!';cue=time+2.4;sound(392,.8,.19,'triangle',784)
  say('Las campanas abren el paso a la torre.',2.6)
 }else if(k.turns===9)say('Empezá por la rueda de la izquierda: después ya no se mueve',3.2)
 return true
}
// Passover challenge (DESAFIOS-TEMATICOS.md): in the market, three carts are jammed in
// an alley. Slide the narrow cart into the side gap so the big one can roll down and
// the family's cart can leave. C pushes a cart one cell; the post undoes the last move.
let carts=null
function startCarts(){
 carts={done:false,out:0,moves:0,history:[],undoAt:{x:-1.6,z:-1.8},
  walls:[{col:0,row:3},{col:3,row:3}],
  carts:[{id:'family',axis:'x',row:1,len:2,pos:0,min:0,max:2},
   {id:'big',axis:'z',col:2,len:2,pos:1,min:0,max:2},
   {id:'narrow',axis:'x',row:3,len:1,pos:2,min:0,max:3}]}
 for(const k of carts.carts){k.show=k.pos;k.bump=0}
 notice='¡AYUDÁ A LA FAMILIA A SALIR!';cue=time+2.4
 say('Están apurados: la masa no llega a leudar. Destrabá los carros con C.',3.4)
}
function cartCells(k,pos=k.pos){const o=[];for(let i=0;i<k.len;i++)o.push(k.axis==='x'?[pos+i,k.row]:[k.col,pos+i]);return o}
function cartFree(k,pos){
 if(pos<k.min||pos>k.max)return false
 const taken=new Set(carts.walls.map(w=>w.col+','+w.row))
 for(const o of carts.carts)if(o!==k)for(const [x,z] of cartCells(o))taken.add(x+','+z)
 return cartCells(k,pos).every(([x,z])=>!taken.has(x+','+z))
}
function cartNear(a){
 const k=carts;if(!k||k.done)return null
 if(abs(a.x-k.undoAt.x)<.9&&abs(a.z-k.undoAt.z)<.9)return 'undo'
 let best=null,dist=9
 for(const o of k.carts)for(const [x,z] of cartCells(o)){const p=cartCell(x,z),dx=abs(a.x-p.x),dz=abs(a.z-p.z);if(dx<1.3&&dz<.8&&dx+dz<dist){dist=dx+dz;best=o.id}}
 return best
}
function useCarts(a){
 const k=carts
 if(!k)return false
 if(k.done)return true
 const near=cartNear(a)
 if(near==null){say('Acercate a un carro y pulsá C',1.4);return true}
 if(near==='undo'){
  const last=k.history.pop()
  if(!last){say('No hay nada para deshacer',1.2);return true}
  last.cart.pos=last.from;sound(300,.15,.08,'triangle',220);return true
 }
 const cart=k.carts.find(o=>o.id===near),cells=cartCells(cart).map(([x,z])=>cartCell(x,z))
 const mid=cells.reduce((t,p)=>t+(cart.axis==='x'?p.x:p.z),0)/cells.length,me=cart.axis==='x'?a.x:a.z
 const away=abs(mid-me)<.3?(cart.axis==='x'?(a.dir||1):1):Math.sign(mid-me)
 const step=[away,-away].find(s=>cartFree(cart,cart.pos+s))
 if(!step){cart.bump=.3;sound(160,.2,.1,'square',90);pop(a,'¡ESTÁ TRABADO!',aqua);return true}
 k.history.push({cart,from:cart.pos});cart.pos+=step;k.moves++;sound(240,.18,.1,'triangle',180)
 if(cart.id==='family'&&cart.pos===cart.max){
  k.done=true;score+=1500;notice='¡LA FAMILIA SALE DE EGIPTO!';cue=time+2.6;sound(392,.8,.19,'triangle',784)
  say('Nos muestran un atajo hacia el palacio. ¡Vamos!',2.8)
 }else if(k.moves===8)say('Mové el carro angosto al hueco: así baja el grande',3.2)
 return true
}
// Returns true when the grab press belongs to the challenge.
function useCourier(a){
 const k=courier
 if(!k)return false
 if(k.done)return true
 if(abs(a.x-k.lamp.x)<1.4&&abs(a.z-k.lamp.z)<1.3){
  k.light=n>1?3.6:1e9;k.lit=true;sound(660,.2,.1,'triangle',990);pop(a,'¡LUZ!',gold);return true
 }
 const f=k.figures.filter(f=>!f.gone&&abs(f.x-a.x)<1.4&&abs(f.z-a.z)<1.1).sort((p,q)=>abs(p.x-a.x)-abs(q.x-a.x))[0]
 if(!f){say(k.lit?'Acercate a un mensajero y pulsá C':'Primero prendé el farol de la izquierda',1.4);return true}
 if(f.real){
  k.done=true;score+=1500;notice='¡MENSAJE ENTREGADO!';cue=time+2.2;sound(392,.8,.19,'triangle',784)
  say('Las familias se reúnen. El camino al palacio está abierto.',2.4);return true
 }
 f.gone=true;f.fade=.8;k.errors++;pop(a,'¡ERA UN DOBLE!',aqua);sound(200,.3,.12,'sine',90)
 if(k.errors>=2)say('Mirá la pared cuando pasa la luz',3)
 return true
}
import {nuevaCorte,turnoCorte,matraca,pisoCorte,cartelCorte} from './palacio.js'
let corte=null
function persianGroup(){
 // PU-02: in the court Hamán wears the same mask and colours as his doubles and
 // hides in a random place; only his shadow on the lit wall gives him away.
 const masked=chapter===courtIndex?~~(r()*foes.length):-1
 for(const [j,e] of foes.entries()){
  e.persian=true
  if(chapter===courtIndex){e.courtMask=horde;e.captain=false}
  if(j===masked){
   e.haman=e.captain=true
   e.total=e.hp=165+15*horde+70*(n-1)
   e.evade=false
  }else if(chapter===courtIndex||horde===2){
   e.double=true;e.total=e.hp=1
   e.cd=.65+.2*j
  }else e.evade=chapter===gateIndex&&j%2===1
 }
 if(chapter===courtIndex){
  if(horde>1){
   for(const [i,e] of foes.entries()){
    e.x=[6,-6,2,-1.5][i];e.z=[.5,-2,2.4,-.7][i]
   }
   say(horde===2?'Tres casillas son seguras. Buscá la marca ✓.':'Seguí la sombra con corona en el piso.',3.6)
  }
  corte=nuevaCorte(horde,foes)
  corte.duo=n===2
 }
}
const starts=[0,plazaIndex,oliveIndex,...erasFinales.map((_,i)=>first+i*3)]
const startNames=['EGIPTO','SHUSHÁN','JUDEA',...erasFinales.map(e=>e.name)]
// Modo «Solo jefes» (tecla 6 en el selector): encadena las siete peleas de jefe, del
// faraón al Coleccionista, salteando las zonas de paso y la primera oleada.
let bossRun=false,practice=false
function toggleMode(single){
 if(single){practice=!practice;bossRun=practice}
 else{bossRun=practice||!bossRun;practice=false}
}
// MG-01: entorno del arco y su vuelta de juego (pelota, guardias que siguen llegando y cierre).
const arcoEnv={
 get heroes(){return heroes},get foes(){return foes},
 apunta:a=>{const k=controls[a.id];return held.has(k[3])?1:held.has(k[2])?-1:0},
 pop:(a,t)=>pop(a,t,gold),say:(t,d)=>say(t,d),notice(t){notice=t;cue=time+1.4},sound:(...a)=>sound(...a),azar:()=>r()
}
// RUTA-01: guardias de cada tramo (a la derecha en el costado, arriba en el giro).
function rutaGuardias(k,donde){
 for(let j=0;j<k;j++){
  spawn(foes.length);const e=foes.at(-1);e.era=eraAt(chapter).id;e.flank=false
  if(donde==='arriba'){e.x=-1.8+j*1.8;e.z=-9.4+(j%2)*.6;e.side=0}
  else{e.x=3.6+j*1.1;e.z=[-1.6,1.4,0,-2.6,2.2][j%5];e.side=-1}
 }
}
const desafioEnv={get heroes(){return heroes},premio(p){score+=p;for(const h of heroes)if(h.hp>0)h.mp=100},pop:(a,t,bien)=>pop(a,t,bien?gold:'#ff6a5a'),notice(t){notice=t;cue=time+2},
 sonido:bien=>bien?sound(523,.6,.16,'triangle',1046):sound(220,.4,.14,'sawtooth',150),sonidoCorto:()=>sound(700,.08,.08,'square',900),
 sonidoNota:k=>sound([392,494,587,698][k],.3,.12,'triangle',[784,988,1175,1397][k])}
const perseEnv={get heroes(){return heroes},golpe:(h,dmg)=>hit(h,dmg,-1,.6),pop:(a,t)=>pop(a,t,gold),notice(t){notice=t;cue=time+1.6}}
const rutaEnv={get heroes(){return heroes},foes:()=>foes,spawn:rutaGuardias,notice(t){notice=t;cue=time+1.5},say:(t,d)=>say(t,d)}
function jugarArco(d){
 moverArco(arco,d,arcoEnv)
 if(arco.fin!=null){
  for(const e of foes)if(!e.arquero&&e.hp>0){e.hp=0;e.dead=.76;e.vy=5}
  if(arco.fin>1.6)practiceWin()
  return
 }
 // Siempre hay pelea: uno o dos guardias por jugador, que vuelven cada pocos segundos.
 arco.guardias-=d
 if(arco.guardias<=0&&foes.filter(e=>!e.arquero&&e.hp>0).length<n){
  arco.guardias=4;spawn(foes.length);const e=foes.at(-1);e.x=-7.1;e.z=-1.5+r()*3;e.side=1;e.era=eraAt(chapter).id
 }
}
function practiceWin(){
 cue=ttl=0;leonMode='finished';held.clear();press.clear()
}
// GUARDA-01: la última zona alcanzada queda guardada en el navegador (zona, modo,
// personajes y puntaje al entrar). En el selector, C o el botón «Continuar» la retoma.
// Si el navegador no deja guardar, el juego sigue igual y no aparece el botón.
const SAVE='rabbisLeonPartida'
function loadGame(){try{const g=JSON.parse(localStorage.getItem(SAVE));return g&&g.chapter>0&&g.chapter<=finalZone?g:null}catch{return null}}
function saveGame(){try{localStorage.setItem(SAVE,JSON.stringify({chapter,n,pick:choices[0],score:checkpoint,bossRun,tools:tools.have,toolsGot:[...tools.got,...(chapter!==tools.zone?tools.pending:[])]}))}catch{}}
function forgetGame(){try{localStorage.removeItem(SAVE)}catch{}}
let saved=loadGame()
function resume(){
 const g=saved;if(!g)return
 practice=false;n=g.n===2?2:1;pick=g.pick?1:0;bossRun=!!g.bossRun
 clear();choices=[pick,1-pick];start();score=g.score||0;tools.have=(g.tools||[]).filter(t=>typeof t==='string');tools.got=(g.toolsGot||[]).filter(t=>typeof t==='string');tools.zone=-1;enterEgypt(g.chapter);leonMode='live'
}
const bossZones=()=>[2,3,courtIndex,templeIndex,first+2,first+5,first+8,finalZone]
const nextZone=i=>bossRun?(bossZones().find(z=>z>i)??finalZone):i+1
const hashes=['egipto','shushan','judea',...erasFinales.map(e=>e.id)]
let startAt=0,directo=0
function readStart(){
 const hash=location.hash.slice(1),single=hash.startsWith('practica-')
 toolDemo=hash==='herramientas'
 // #practica-mar: directo a la batalla del Mar Rojo.
 if(hash==='practica-mar'){startAt=0;practice=bossRun=true;directo=3;return true}
 directo=0
 arcoDemo=hash==='arco';rutaDemo=hash==='ruta';cestaDemo=hash==='cesta';perseDemo=hash==='persecucion'
 if(perseDemo){startAt=0;practice=true;bossRun=false;directo=first+7;return true}
 desafioDemo=DESAFIO_ZONA[hash]!=null?hash:null
 if(desafioDemo){startAt=0;practice=true;bossRun=false;directo=DESAFIO_ZONA[hash];return true}
 if(cestaDemo){startAt=0;practice=true;bossRun=false;directo=first+1;return true}
 if(rutaDemo){startAt=0;practice=true;bossRun=false;directo=first;return true}
 if(arcoDemo){startAt=0;practice=true;bossRun=false;directo=first+2;return true}
 if(toolDemo){startAt=0;practice=bossRun=false;return true}
 const idx=hashes.indexOf(single?hash.slice(9):hash)
 if(idx<0)return false
 startAt=idx;practice=bossRun=single
 return true
}
readStart()
const places=['MUELLE DEL NILO','EL MERCADO','EL FARAÓN','MAR ROJO',...districts,'LOS OLIVOS','LA VENTANA','ATRIO DE JUDEA',...erasFinales.flatMap(e=>e.areas)]
import {aire,reflejo} from './ambiente.js'
import {entrance,tile as duelTile,drawDuel,seconds as duelSeconds} from './duelos.js'
let journey=null,duelCard=null
function introduce(i){
 duelCard=entrance(i)
 if(duelCard){cue=0;held.clear();press.clear()}
}
function resetLeon(){
 duelCard=journey=null
 clear();n=1;choices=[0,1];duel=false;score=step=wave=scroll=0
 burst=[];chief=null;leonMode='ready';start()
 art2=illustrate(c);drawBorem=createBorem(c);gl.domElement.hidden=true
}
// JF-07: life carries over between waves; nobody should meet a boss half beaten.
function breathe(){
 if(chapter<templeIndex||chapter%3||horde!==wavesHere())return
 for(const a of heroes)if(a.hp>0&&a.hp<120){a.hp=120;pop(a,'¡RESPIRO!',aqua)}
}
function enterEgypt(index){
 duelCard=journey=null
 transicion=null;tools.useKey=n===1?'S':'B / K';corte=trono=mar=null;luces=index===templeIndex?nuevasLuces():null;fiesta=index>=first&&(index-first)%3===2?nuevaFiesta(eraAt(index).boss):null;ttl=0;chapter=index;travel=0;checkpoint=score;courier=null;seal=null;gears=null;carts=null
 crown=3;ward=1;horde=1;cue=0;recoil=opening=0;hazard=null;curse=2;nextStrike=duo=0
 if(index>0&&!practice){saveGame();saved=loadGame()}
 for(const a of foes)scene.remove(a.root)
 foes=[];loot=[];burst=[];fx=[];dust=[];jars=[];shots=[]
 for(const a of heroes){
  drop(a);a.x=-4.3+a.id*1.5;a.z=n===1?1:a.id?1.7:-1.35;a.dir=1
  a.running=false;a.landed=a.gait=a.lift=a.flutter=0;a.down=0;a.hp=max(a.hp,52);a.inv=1;a.vx=a.vy=a.y=a.atk=a.stun=a.walk=a.roll=0;a.pending=null
 }
 if(index===3){mar=nuevoMar(n);toolsZone(tools,index,false);return}
 for(let j=0;j<n+(index===1?3:2);j++){
  spawn(j)
  const e=foes[j];e.x=[-.48,3.6,5.65,1.7,6.8][j];e.z=[1,-2.45,2.6,-.45,-1.45][j]
  e.flank=j===1;e.side=-1;e.evade=index===1&&j%2
 }
 if(index>=first){
  notice=lateGroup(index,foes,n,horde);cue=time+1.55
  for(const e of foes)if(e.leader&&e.act==null)setupActs(e,n)
  if((index-first)%3===1)jars=[{x:-6,z:2},{x:5,z:-2,power:true}]
 }else if(index>=oliveIndex){
  judeanGroup()
  notice=['JUDEA  ·  JANUCÁ','LA SILLA JUNTO A LA VENTANA','¡ABRÍ PASO AL ATRIO!'][index-oliveIndex]
  cue=time+2
  if(index===windowIndex)jars=[{x:-6,z:1.8},{x:5,z:-2,power:true}]
 }else if(index>=plazaIndex){
  persianGroup()
  if(index===gateIndex)jars=[{x:-6,z:2},{x:5,z:-2.8,power:true}]
  notice=['¡ABRÍ PASO A LOS MENSAJEROS!','¡DESPEJÁ LA PUERTA!','NOCHE   ·   TRES MÁSCARAS'][index-plazaIndex]
  if(index===courtIndex)say('Todos llevan la misma máscara. Mirá qué sombra pasa por la pared.',3.2)
  cue=time+2
 }
 if(index===1)jars=[{x:-6,z:2},{x:5,z:-2.8,power:true}]
 {const v=vasijaRecuerdo(index);if(v)jars.push(v)}
 enlistTroops()
 toolsZone(tools,index,toolDemo&&index===0)
 // Sala de prueba de herramientas: sin guardias en el muelle.
 if(toolDemo&&index===0){for(const e of foes){e.hp=0;e.dead=.001};horde=wavesHere();say('Sala de herramientas: juntá la soga, los lentes y el pañuelo',4)}
 // MG-01: en la práctica del arco no hay jefe ni fiesta: un guardián en el arco y guardias que siguen llegando.
 // MG-02: la cesta (Leon.html#cesta) usa el mismo módulo en Los Arcos, con un aro elevado y un defensor.
 arco=arcoDemo&&index===first+2?crearArco(n):cestaDemo&&index===first+1?crearArco(n,'cesta'):null
 if(arco){
  const cesta=arco.tipo==='cesta'
  for(const e of foes){scene.remove(e.root)};foes=[];fiesta=null;jars=[];horde=9;tools.points=[]
  spawn(0);const k=foes.at(-1);Object.assign(k,{arquero:true,x:cesta?4.9:5.75,z:0,dir:-1,hp:900,cd:9,flank:false,leader:null,era:eraAt(index).id})
  for(let j=0;j<n;j++){spawn(1+j);const e=foes.at(-1);e.x=2+j*1.5;e.z=j?-1.5:1.5;e.side=-1;e.era=eraAt(index).id}
  notice=cesta?'LA CESTA DE LOS ARCOS':'EL ARCO DEL GUARDIÁN';cue=time+1.8
  say(cesta?'Agarrá la pelota, saltá y lanzala en el aire. Solo cuenta si baja por el aro.':'Pateá la pelota con el golpe o agarrala y lanzala. Aturdí al guardián para que no ataje.',5)
 }
 // MG-03: el desafío va primero; al terminar (con premio o sin él) llega la última oleada de la zona.
 desafio=desafioDemo&&index===DESAFIO_ZONA[desafioDemo]?crearDesafio(desafioDemo,n):null;desafioListo=false
 if(desafio){
  for(const e of foes){scene.remove(e.root)};foes=[];fiesta=null;jars=[];tools.points=[];horde=wavesHere()-1
  notice='';cue=0;ttl=0
 }
 // RUTA-02: sin guardias; obstáculos anunciados y el fondo que corre solo.
 perse=perseDemo&&index===first+7?crearPersecucion(n):null
 if(perse){
  for(const e of foes){scene.remove(e.root)};foes=[];fiesta=null;jars=[];horde=9;tools.points=[]
  notice='LA TERMINAL  ·  ¡QUE NO SE ESCAPE EL TREN!';cue=time+1.8
  say('Avanzá hacia la derecha. Saltá las valijas y cambiá de fila con los carros.',4)
 }
 // RUTA-01: oleada lateral, giro hacia el fondo con otra oleada arriba y vuelta al costado.
 ruta=rutaDemo&&index===first?crearRuta(n):null
 if(ruta){
  for(const e of foes){scene.remove(e.root)};foes=[];fiesta=null;jars=[];horde=9
  // Práctica limpia: sin el polvo ni los premios de herramientas de la Vía Apia.
  tools.points=[];rutaGuardias(n+1,'derecha')
  notice='LA VÍA APIA  ·  EL CAMINO GIRA';cue=time+1.8
 }
 if(index===2||index===courtIndex)introduce(index===2?0:1)
 // Solo jefes: la primera oleada no cuenta, el jefe llega enseguida.
 if(bossRun&&index!==courtIndex&&index!==2&&wavesHere()>1)for(const e of foes){e.hp=0;e.dead=.001}
}
function reinforce(){
 horde++
 const last=horde===wavesHere()
 for(let j=0;j<n+(chapter===1?2:1)+(last||chapter===courtIndex?1:0);j++){
  spawn(j)
  const e=foes.at(-1),left=j%2
  e.x=left?-7.2:7.2;e.z=[1,-2.45,2.6,-.45,-1.45][j];e.cd=.9+j*.25
  e.flank=false;e.evade=chapter===1&&j%2===0
  if(last&&!j){e.captain=true;e.total=e.hp=150;e.evade=false}
 }
 notice=last?'¡LLEGA EL CAPITÁN!':'OLEADA '+horde+' / '+hordes;cue=time+1.8
 if(chapter>=first){notice=lateGroup(chapter,foes,n,horde);for(const e of foes)if(e.leader&&e.act==null)setupActs(e,n)}
 else if(chapter>=oliveIndex){
  judeanGroup()
  if(chapter===templeIndex)notice='¡ANTÍOCO!'
 }else if(chapter>=plazaIndex){
  persianGroup()
  if(chapter===courtIndex)notice=horde===2?'SUERTES   ·   MIRÁ EL PISO':'AMANECER   ·   BUSCÁ LA SOMBRA'
  else if(horde===2)notice='¡DOBLES ENMASCARADOS!'
 }
 if(last&&chapter>=templeIndex&&bossZones().includes(chapter))introduce(starts.findLastIndex(zone=>zone<=chapter))
 breathe()
 enlistTroops()
 sound(last?131:196,.6,.16,'sawtooth',last?98:262)
}
function festejar(d){
 const jefe=foes.find(e=>e.leader),que=moverFiesta(fiesta,jefe,foes,d,hit),cartel=(s,t=1.6)=>{notice=s;cue=time+t}
 if(que==='lena'&&fiesta.acto===1)say('Atraé a Turno Rufo a la fogata y prendela con C',4)
 if(que==='flechas')sound(900,.5,.14,'sawtooth',240)
 if(que==='mareado'){pop(jefe,'¡AHORA!',gold);shake=.2;sound(150,.5,.2,'sawtooth',60)}
 if(que==='adelanta'){cartel('¡ADELANTÓ EL SOL!',1.2);sound(700,.6,.12,'square',220)}
 if(que==='shabat'){cartel('¡SHABAT SHALOM!',2);sound(392,1.2,.18,'triangle',523)}
 if(que==='pase'){cartel('¡PASE!  ·  SUBAN AL ÓMNIBUS',2.2);shake=.2;sound(130,.25,.24,'square',60)}
 if(que==='ronda')say('Empujalo contra la ronda: te lo devuelven',4)
 if(que==='devuelve'){pop(jefe,'¡LA RONDA!',gold);sound(523,.4,.17,'triangle',1046)}
 if(que==='vence'){
  // La escolta se va con el jefe solo si el final es una escena.
  if(fiesta.tipo==='pasaje'||fiesta.tipo==='sol')for(const e of foes)if(e.hp>0&&!e.fly){if(e.caught)for(const h of heroes)if(h.grip===e)drop(h);e.hp=0;e.dead=.76;e.vy=5}
 }
}
function encender(d){
 const jefe=foes.find(e=>e.antiochus),que=moverLuces(luces,jefe,d)
 if(que==='apaga')sound(330,1,.16,'triangle',82)
 // Cada luz suena un poco más aguda que la anterior.
 if(que==='prende')sound([262,294,330,349,392,440,494,523][luces.n-1],.6,.17,'triangle',[262,294,330,349,392,440,494,523][luces.n-1])
 if(luces.volteo){
  luces.volteo=false
  pop(jefe,'¡LUZ '+luces.n+'!',gold)
  // Cae, salvo que esté embistiendo o levantándose para el acto que sigue.
  if(!jefe.charge&&!(jefe.pause>0)){jefe.down=time+.64;jefe.stun=max(jefe.stun,.64);jefe.wind=jefe.atk=0}
 }
 if(que==='ocho'){notice='¡OCHO LUCES!';cue=time+1.5;sound(523,1,.19,'triangle',1046)}
}
// FI-01: tras el tercer impacto el faraón baja con el afikomán y pelea mano a mano.
function duelo(d){
 if(!trono){
  trono={fase:'baja',t:0}
  // La guardia se retira: es mano a mano.
  for(const h of heroes)drop(h)
  for(const e of foes)if(!e.fly&&e.hp>0){e.hp=0;e.dead=.76;e.vy=5}
  notice='¡TIENE EL AFIKOMÁN!';cue=time+1.3
  say('Faraón   «De acá no sale nadie, y esto tampoco.»',4)
  sound(131,.8,.18,'sawtooth',98)
 }
 trono.t+=d
 if(trono.fase==='baja'){
  if(trono.t<BAJADA)return
  spawn(0);coronar(foes.at(-1),n)
  trono.fase='pelea';shake=.3;dust.push({x:0,z:0,t:time});sound(90,.5,.24,'sine',32)
  // Nadie empieza la pelea final golpeado (como en JF-07).
  for(const a of heroes)if(a.hp>0&&a.hp<120){a.hp=120;pop(a,'¡RESPIRO!',aqua)}
  return
 }
 if(trono.fase==='pelea'){
  const e=foes.find(e=>e.leader==='FARAÓN')
  if(e&&e.hp>0)return
  trono={fase:'huye',t:0,x:e?e.x:0,z:e?e.z:0,dir:e?e.dir:-1}
  if(e){scene.remove(e.root);foes.splice(foes.indexOf(e),1)}
  notice='¡SE ESCAPA CON EL AFIKOMÁN!';cue=time+HUIDA+1.4
  score+=1000;ttl=0;sound(196,.7,.17,'sawtooth',392)
  return
 }
 // Sigue de largo hacia la orilla, como en cualquier cambio de zona.
 if(trono.t<HUIDA)return
 travel+=d*695
 for(const a of heroes)if(a.hp>0){a.x+=(-4.3+a.id*1.5-a.x)*min(1,3*d);a.walk=sin(time*15)}
 if(travel>=1280)enterEgypt(3)
}
// FI-07: un guardia lanzado a cámara contra el carro.
function impactoMar(a){
 const que=golpeMar(mar,a.from)
 if(que==='lejos'){say('¡Pasó de largo! Ponete enfrente del carro antes de lanzar',2);return}
 if(!que||que==='cubierto')return
 score+=1000;shake=.3;sound(105,.5,.24,'sawtooth',36)
 notice={golpe:'¡LE DISTE AL CARRO!',rueda:'¡SE ROMPIÓ UNA RUEDA!',ruedas:'¡SE ROMPIÓ LA OTRA RUEDA!',final:'¡EL CARRO QUEDÓ CLAVADO!'}[que];cue=time+1.5
 if(que==='final'){
  slowmo=.6;ttl=0
  for(const h of heroes)drop(h)
  for(const e of foes)if(e!==a&&!e.fly&&e.hp>0){e.hp=0;e.dead=.76;e.vy=5}
 }
}
function batallaMar(d,alive){
 const que=avanzarMar(mar,d,alive,foes,hit,r,time)
 if(que==='abre')sound(330,1.7,.17,'triangle',990)
 if(que==='persigue')sound(82,1.6,.22,'sawtooth',55)
 if(que==='aviso')sound(260,.4,.08,'square',520)
 if(que==='latigo'||que==='lanza'){shake=.14;sound(que==='latigo'?900:170,.2,.17,'sawtooth',70)}
 if(que==='pelea'){
  for(const a of alive)if(a.hp<120){a.hp=120;pop(a,'¡RESPIRO!',aqua)}
 }
 if(que==='orilla'){notice=n>1?'¡RECUPERARON EL AFIKOMÁN!':'¡RECUPERASTE EL AFIKOMÁN!';cue=time+2.4;sound(392,.8,.19,'triangle',784)}
 if(mar.fase!=='pelea')return
 const tope=n+(actoMar(mar)?2:1)
 if(foes.filter(e=>!e.dead).length<tope&&(mar.llega=(mar.llega??.1)-d)<=0){
  mar.llega=.9;spawn(0);const e=foes.at(-1);e.x=(mar.lado=!mar.lado)?-7.2:7.2;e.z=-2.7+r()*2.6
 }
}
function advanceEgypt(d){
 if(shots.length)shots=moveShots(shots,d,heroes,hit)
 updateTools(tools,d,toolEnv)
 dust=dust.filter(o=>time-o.t<.4)
 const alive=heroes.filter(a=>a.hp>0)
 if(chapter===3){
  if(!travel)batallaMar(d,alive)
  opening=mar.apertura*1.6
  // EG-11: reaching the far shore is celebrated and slides into Shushán like
  // every other zone change, instead of cutting straight to the next scene.
  if(!travel&&mar.fase==='orilla'&&alive.some(a=>a.x>5.2)){
   if(practice){practiceWin();return}
   travel=1;score+=2000;notice=n>1?'¡CRUZARON EL MAR!':'¡CRUZASTE EL MAR!';cue=time+2.2
   sound(392,.8,.19,'triangle',784)
  }
  if(travel){
   travel+=d*695
   for(const a of alive){a.x+=(-4.3+a.id*1.5-a.x)*min(1,3*d);a.walk=sin(time*15)}
   // El mar vuelve a cerrarse detrás de ellos.
   opening=1.6*clamp(1-travel/760,0,1)
   if(travel>=1280)entrarConTransicion(nextZone(3))
  }
  return
 }
 if(chapter===2){
  if(!alive.length)return
  recoil-=d
  if(!crown){if(recoil<=0)duelo(d);return}
  if(foes.length<n+2){spawn(0);const a=foes.at(-1);a.x=alive[0].x>0?-7:7;a.z=alive[0].z}
  curse-=d
  if(curse<=0&&!hazard){
   const a=alive[~~(r()*alive.length)]
   hazard={x:a.x,z:a.z,t:1.28,vertical:crown===3}
   sound(220,.42,.11,'triangle',720)
  }
  if(hazard&&(hazard.t-=d)<0){
   const dentro=a=>a.y<.52&&(hazard.vertical?abs(a.x-hazard.x)<1.6:abs(a.z-hazard.z)<1.18)
   for(const a of alive)if(dentro(a))hit(a,15,-1,.82)
   for(const e of foes)if(e.hp>0&&!e.caught&&!e.fly&&dentro(e)){
    e.stun=1.5;e.wind=e.atk=e.vx=e.dash=0;e.pending=null;e.down=time+.64
   }
   if(crown===1&&!hazard.segunda){
    hazard={...hazard,segunda:true,z:hazard.z+(hazard.z>0?-2.4:2.4),t:1}
    shake=.12
    return
   }
   hazard=null;curse=.7+crown*.44
   if(ward&&!--ward){notice='¡CAYÓ EL ESCUDO!';cue=time+1.3;sound(910,.27,.13,'triangle',430)}
   shake=.15;sound(124,.26,.19,'sawtooth',31)
  }
  return
 }
 if(corte){
  turnoCorte(corte,d,foes,alive,hit,r)
  const h=corte.real
  if(h.revelado>0)h.unmaskedAt??=time
  else h.unmaskedAt=null
 }
 if(luces)encender(d)
 if(fiesta)festejar(d)
 if(arco){jugarArco(d);return}
 if(ruta){if(moverRuta(ruta,d,rutaEnv)==='fin')practiceWin();return}
 if(perse){if(moverPersecucion(perse,d,perseEnv)==='fin')practiceWin();return}
 if(desafio){if(moverDesafio(desafio,d,desafioEnv)==='fin')desafio=null;return}
 if(foes.length)return
 if(horde<wavesHere()){reinforce();return}
 if(luces&&luces.fase!=='listo')return
 if(fiesta&&!fiesta.listo)return
 if(practice){practiceWin();return}
 if(chapter===finalZone){
  cue=0;score+=1500;leonMode='finished';journey=readTrack(7);forgetGame();saved=null;sound(392,.8,.19,'triangle',784)
  return
 }
 if(chapter===plazaIndex&&!travel){
  if(!courier)startCourier()
  courier.light=max(0,courier.light-d)
  for(const f of courier.figures)f.fade=max(0,f.fade-d)
  if(!courier.done)return
 }
 if(chapter===windowIndex&&!travel){
  if(!seal)startSeal()
  for(const j of seal.jars){
   j.look=max(0,j.look-d)
   const h=j.held!=null&&heroes.find(a=>a.id===j.held)
   if(h&&h.hp<=0){j.held=null;j.x=j.home.x;j.z=j.home.z}else if(h){j.x=h.x;j.z=h.z}
  }
  if(!seal.done)return
 }
 if(chapter===workshopIndex&&!travel){
  if(!gears)startClock()
  gears.pull=max(0,gears.pull-d)
  for(const g of gears.gears)g.shown+=(g.steps-g.shown)*min(1,12*d)
  if(!gears.done)return
 }
 if(chapter===1&&!travel){
  if(!carts)startCarts()
  for(const o of carts.carts){o.bump=max(0,o.bump-d);o.show+=(o.pos-o.show)*min(1,12*d)}
  if(carts.done){const f=carts.carts[0];carts.out+=d*4;f.show=f.pos+carts.out}
  else return
 }
 // MG-05: el desafío de la zona, con la zona ya limpia; al terminar (o saltearlo) se sigue hacia la salida.
 if(!travel&&!desafioListo&&!practice&&!bossRun&&!toolDemo&&DESAFIO_CAMPANA()[chapter]){
  desafioListo=true;desafio=crearDesafio(DESAFIO_CAMPANA()[chapter],n);desafio.campana=true;notice='';cue=0;ttl=0;return
 }
 // HERR-01: un punto que bloquea (por ejemplo, una puerta escondida) hay que resolverlo antes de salir.
 const lock=!travel&&toolLock(tools)
 if(lock){if(alive.some(a=>a.x>4&&held.has(controls[a.id][1]))&&ttl<=0)say(lock.kind==='oculto'?'Algo está escondido acá: probá con los lentes':'Falta resolver algo antes de seguir',2.2);return}
 if(!travel&&!fiesta?.pase&&!alive.some(a=>a.x>1&&held.has(controls[a.id][1])))return
 travel+=d*695
 for(const a of alive){a.x+=(-4.3+a.id*1.5-a.x)*min(1,3*d);a.walk=sin(time*15)}
 if(travel>=1280)enterEgypt(nextZone(chapter))
}
function gallery(index){
 journey=readTrack(sequence[index])
 if(journey)journey.gallery=true
}
function finishJourney(){
 if(journey.gallery){gallery(sequence.indexOf(journey.track)+1);return}
 if(leonMode==='finished'){journey=null;return}
 const destination=chapter+1
 held.clear();press.clear()
 enterEgypt(destination)
}
function leonInput(k){
 if([...document.images].some(img=>!img.complete))return
 if(k==='KeyR'){resetLeon();return}
 if(duelCard){
  if(k==='Escape'||leonMode==='pause'&&k==='Enter')leonMode=leonMode==='pause'?'live':'pause'
  else if(leonMode==='live'&&['Enter','Space','KeyZ','KeyF'].includes(k))duelCard=null
  return
 }
 if(journey&&journey.gallery){
  if(k==='Escape')journey=null
  else if(k==='ArrowLeft')gallery(Math.max(0,sequence.indexOf(journey.track)-1))
  else if(['Enter','ArrowRight','Space','KeyZ'].includes(k))finishJourney()
  return
 }
 if(journey&&leonMode==='finished'){if(k==='Enter')finishJourney();return}
 if(journey&&leonMode==='live'&&k!=='Escape'){
  if(k==='Enter'||k==='KeyZ'||k==='KeyF')finishJourney()
  return
 }
 if(leonMode==='finished'){if(k==='Enter')resetLeon();return}
 if(leonMode==='lost'){
  // HERR-05: al reintentar se conservan las herramientas y los premios cobrados antes de esta zona.
  if(k==='Enter'){const have=[...tools.have],got=[...tools.got];score=checkpoint;clear();start();Object.assign(tools,{have,got,zone:-1});enterEgypt(chapter);leonMode='live'}
  return
 }
 if(leonMode==='ready'){
  if(panelRecuerdos){if(['KeyM','Escape','Enter','Space'].includes(k))panelRecuerdos=false;return}
  if(k==='Digit8'){gallery(0);return}
  if(k==='ArrowLeft'||k==='ArrowRight'){pick=1-pick;return}
  if(k==='Digit5'){startAt=(startAt+1)%starts.length;return}
  if(k==='Digit6'||k==='Digit7'){toggleMode(k==='Digit7');return}
  if(k==='KeyM'){panelRecuerdos=true;return}
  if(k==='KeyC'){resume();return}
  if(k==='Digit2')n=2
  else if(!['Enter','Digit1','KeyZ'].includes(k))return
  clear();choices=[pick,1-pick];start();enterEgypt(directo||bossRun?directo||bossZones().find(z=>z>=starts[startAt]):starts[startAt]);directo=0;leonMode='live';return
 }
 // PROG-03: Esc pausa la transición; Enter, un toque o un golpe la saltean (o la reanudan si está en pausa).
 if(leonMode==='trans'){
  if(k==='Escape')pausar(transicion)
  else if(transicion.pausa){if(k==='Enter')pausar(transicion,false)}
  else if(['Enter','Space',controls[0][4],controls[1][4]].includes(k))omitir(transicion)
  return
 }
 if(k==='Escape'){leonMode=leonMode==='pause'?'live':'pause';held.clear();press.clear();return}
 if(leonMode==='pause'&&k!=='Enter')return
 if(k==='Enter'&&leonMode==='live'&&enEscena(mar)){saltarEscena(mar);return}
 // Enter también pausa (Esc sigue andando); en la pausa, Enter continúa.
 if(k==='Enter'&&leonMode==='live'){leonMode='pause';held.clear();press.clear();return}
 leonMode='live';held.add(k);press.add(k)
}
function backdrop(d){
 const {bar,nile}=art2
 let view=0
 // EG-09: the backdrop follows the middle of the living players, eased, so in
 // co-op it reacts to either of them and does not jump when one falls.
 const alive=heroes.filter(a=>a.hp>0),target=alive.length?alive.reduce((t,a)=>t+a.x,0)/alive.length:focus
 focus+=(target-focus)*min(1,6*d)
 function paint(i,x){
  c.save();c.translate(x,0);c.beginPath();c.rect(0,0,W,H);c.clip()
  const illustration=i>=plazaIndex&&document.getElementById('fondo'+i)
  if(illustration?.naturalWidth){
   c.save()
   c.translate(-24-focus*3,-14);c.scale(1328/1280,747/720)
   c.drawImage(illustration,0,0)
   // La ventana: ocho luces y el shamash elevado en el centro.
   if(i===windowIndex){
    for(const x of [521,701])c.drawImage(illustration,545,223,25,82,x,223,25,82)
   }
   c.restore()
   if(i===templeIndex&&luces)dibujarLuces(c,luces,time,focus)
   if(fiesta&&i===chapter)fiestaFondo(c,fiesta,time,focus)
  }else if(i>=first)panorama(c,i-first,time)
  else if(i>=oliveIndex)judea(c,i-oliveIndex,time)
  else if(i>=plazaIndex)drawPlaza(c,i-plazaIndex)
  else if(!i)view=nile(time,target,leonMode==='live'?d:0)||0
  else{
   const img=document.getElementById(['','mercado','palacio','mar'][i])
   if(img.naturalWidth){
    const parallax=travel?0:focus*3
    c.drawImage(img,-25-parallax,0,1330,720)
    if(i===3){
     // Feather the foam into the opening, with the near water receding first.
     const k=min(1,opening/1.6)
     if(k<1){
      for(const side of [-1,1]){
       c.save();c.translate(640,0);c.scale(side,1)
       for(let line=0;line<720;line+=4){
        const wobble=9*sin(line*.06+time*4)+4*cos(line*.17-time*6)
        const dx=max(0,(435+line*.55)*k*k+wobble-17)
        c.globalAlpha=min(1,(1-k)*3)
        c.drawImage(img,img.naturalWidth*.69,line*img.naturalHeight/720,img.naturalWidth*.31,4*img.naturalHeight/720,dx,line,680,4)
        if(dx>0){bar(dx,line,6,4,'#fff8cecc');bar(dx+6,line,12,4,'#62f8f876')}
       }
       c.restore()
      }
     }
     for(let j=0;j<45;j++){
      const y=410+(j*59)%254,x=637+sin(j*52)*y*.37
      bar(x+sin(time*2+j)*13,y,7+8*cos(j+time*3),2,'#fffce39f')
     }
    }
   }
  }
  aire(c,i,time)
  c.restore()
 }
 paint(chapter,-travel)
 if(travel){paint(chapter+1,W-travel);bar(W-travel-6,0,12,H,ink);bar(W-travel-2,0,4,H,gold)}
 return view
}
// EG-08: each plague has its own silhouette and motion, and the danger zone is
// drawn twice: tinted on the floor under the fighters and outlined above them,
// so it stays readable when both players stand inside it.
function plagueZone(){
 const {x,z,t,vertical}=hazard
 return vertical?[640+x*74-118,411,236,246]:[0,539+31*z-37,W,74]
}
function warning(){
 const {bar}=art2
 const [left,top,w,h]=plagueZone()
 bar(left,top,w,h,crown===1?'#12052e99':sin(hazard.t*24)>0?'#fa133993':'#b5004266')
}
function plagueOver(){
 const {oval}=art2
 const [left,top,w,h]=plagueZone(),late=hazard.t<.3,u=1-hazard.t/1.28
 c.save()
 c.beginPath();c.rect(left,top-(hazard.vertical?0:150),w,h+(hazard.vertical?0:150));c.clip()
 if(crown===3){
  // Hail: round stones dropping straight down, bursting on the floor line.
  for(let i=0;i<40;i++){
   const px=left+(i*97+i*i*13)%w,fall=(time*2.4+i*.137)%1,py=top-150+(h+150)*fall
   if(hazard.vertical||py<top+h-8){oval(px,py+2,10,10,'#5d7c9a');oval(px,py,10,10,'#e9ffff');oval(px-3,py-3,4,4,white)}
   else{c.globalAlpha=.8;c.beginPath();c.ellipse(px,top+h-6,10+12*fall,4,0,0,7);c.strokeStyle='#e9ffff';c.lineWidth=2;c.stroke();c.globalAlpha=1}
  }
 }else if(crown===2){
  // Locusts: a swarm crossing sideways in waves, wings beating.
  for(let i=0;i<18;i++){
   const drift=(time*.9+i*.071)%1,px=left+w*drift,py=top+h*((i*.383)%1)+18*sin(time*5+i)
   const flap=sin(time*42+i)*.5+.5
   c.save();c.translate(px,py);c.rotate(.25*sin(time*5+i));c.scale(1.7,1.7)
   oval(0,0,12,4,'#3d5a12');oval(10,-1,4,3,ink);oval(-6,4,7,2,'#3d5a12')
   c.globalAlpha=.8;oval(-2,-5-5*flap,9,3+3*flap,'#f6e7a6');oval(3,-4-4*flap,8,2+3*flap,'#f6e7a6')
   c.restore()
  }
 }else{
  // Darkness: slow curls of shadow gathering over the strip.
  for(let i=0;i<9;i++){
   const px=left+w*((i*.121+time*.04)%1),py=top+h*((i*.57)%1),r=26+18*sin(time*1.3+i)+30*u
   c.globalAlpha=.55;oval(px,py,r*1.6,r*.7,'#0c0420');c.globalAlpha=1
  }
 }
 c.restore()
 c.save();c.setLineDash(late?[]:[16,10]);c.lineDashOffset=-time*60
 c.strokeStyle=late?red:'#ffeb90';c.lineWidth=late?6:4;c.strokeRect(left,top,w,h)
 c.restore()
}
function leonFrame(d){
 leerJoysticks(joy,input,held,j=>controls[j],j=>toolKeys[j],()=>leonMode)
 if(leonMode==='trans'){const z=moverTransicion(transicion,d);if(z!=null){enterEgypt(z);leonMode='live'}}
 if(journey){
  document.body.classList.remove('playing')
  if(leonMode!=='pause')journey.elapsed+=d
  if(!journey.gallery&&journey.elapsed>=memoryDuration){
   finishJourney()
   if(journey){drawMemory(c,journey,false);return}
  }
  else{drawMemory(c,journey,leonMode==='pause');return}
 }
 if(duelCard&&leonMode==='live'&&(duelCard.t+=d)>=duelSeconds)duelCard=null
 if(leonMode==='live'&&!duelCard){
  time+=d;age+=d;music()
  // JF-06: cámara lenta en el remate del Coleccionista.
  if(slowmo>0){slowmo-=d;d*=.35}
  if(freeze>0&&!press.size)freeze-=d;else tick(d)
  // Keep a small gap for the illustrated silhouettes in the same lane.
  for(const hero of heroes)if(hero.hp>0)for(const guard of foes){
   if(corte&&corte.edad<1.5||hero.grip||hero.roll>0||hero.y>.3||guard.fly||guard.dead||guard.caught||guard.dash>0||guard.mark||abs(hero.z-guard.z)>.8)continue
   const dx=guard.x-hero.x,side=Math.sign(dx)||hero.dir
   if(abs(dx)<leonSpacing){
    guard.x=clamp(hero.x+side*leonSpacing,-7.25,7.25)
    hero.x=guard.x-side*leonSpacing
   }
  }
  press.clear()
  if(state==='lost')leonMode='lost'
  if(chapter!==3&&travel>0&&!bossRun&&leonMode==='live'&&starts.includes(chapter+1)){
   journey=readTrack(starts.indexOf(chapter+1)-1)
   if(journey){held.clear();press.clear();drawMemory(c,journey,false);return}
  }
 }
 const {nile,foreground,fighter,face,bar,oval,local,path}=art2
 const a=heroes[0],X=b=>640+74*b.x,alto=mar?.alto||(ruta?ruta.cam:0),Y=b=>539-alto+b.z*31
 if([...document.images].some(img=>!img.complete)){
  bar(0,0,W,H,ink);txt('CARGANDO EGIPTO…',640,360,34,gold);return
 }
 document.body.classList.toggle('playing',leonMode==='live'&&!duelCard)
 if(leonMode==='ready'){selection();return}
 if(leonMode==='trans'){dibujarTransicion(c,transicion,W,H,txt,touchHints);return}
 if(duelCard){backdrop(0);drawDuel(c,duelCard,leonMode==='pause',touchHints||navigator.maxTouchPoints>0);return}
 c.save();if(mar&&!travel)camaraMar(c,mar)
 if(ruta){c.save();zoomRuta(c,ruta)}
 let primero=true
 const view=perse?(fondoPersecucion(c,perse,()=>{backdrop(primero?d:0);primero=false}),0):backdrop(d)
 if(ruta)c.restore()
 if(mar&&!travel){moshe(c,mar,time);marcasMar(c,mar,Y)}
 if(chapter===2){
  const negativa=crown&&curse<.8&&!hazard&&recoil<=0
  if(!trono)royal(c,recoil>0||hazard?2:negativa?1:0,640,385+sin(time*4)*3,250)

  if(ward&&crown){
   c.save();c.globalAlpha=.2+.05*sin(time*5);oval(640,262,142,140,aqua)
   c.globalAlpha=.85
   for(let j=0;j<ward;j++){c.beginPath();c.ellipse(640,262,142-j*9,140-j*9,0,0,7);c.lineWidth=4;c.strokeStyle=j%2?white:aqua;c.stroke()}
   c.restore()
  }
  if(hazard)warning()
 }
 c.save()
 c.translate(-view,0)
 if(shake>0&&leonMode==='live')c.translate(4*sin(time*145),2*cos(time*85))
 if(chapter===plazaIndex)drawCourier(c,courier,time,X,Y,txt)
 // MG-05: mientras dura el desafío de la campaña, lo que quedó del acertijo de la zona (ya resuelto) no se dibuja.
 const acertijo=!desafio?.campana
 if(chapter===windowIndex&&acertijo)drawSeal(c,seal,time,X,Y,heroes,txt)
 if(chapter===1&&acertijo)drawCarts(c,carts,time,X,Y,txt,heroes.map(cartNear).find(v=>v!=null))
 if(chapter===workshopIndex&&acertijo)drawClock(c,gears,time,X,Y,txt,heroes.map(clockNear).find(v=>v!=null))
 if(corte&&corte.real.hp>0)pisoCorte(c,corte,X,Y,txt)
 // MG-03/MG-04: los objetos de los desafíos van antes que los personajes, como los carros y el reloj.
 if(desafio)dibujarDesafio(c,desafio,X,Y,txt,time,(c,x,z,em,t)=>dibujarCarro(c,X,Y,x+(em>0?.06*sin(t*90):0),z,t),'mundo')
 drawToolsWorld(c,tools,X,Y,time,touchHints,n===2)
 if(arco)dibujarArco(c,arco)
 if(!travel)fiestaPiso(c,fiesta,X,Y,time)
 if(corte&&horde!==3&&foes.some(e=>e.haman&&e.hp>0))drawSweep(c,time,foes.filter(e=>e.haman&&e.hp>0&&!e.fly&&!e.caught).map(X))
 for(const b of jars)if(!b.broken){oval(X(b),Y(b),46,9,'#42133088');chapter===gateIndex?drawBasket(c,X(b),Y(b)):royal(c,3,X(b),Y(b),104)}
 for(let b of loot){
  oval(X(b),Y(b),22,7,'#39163269')
  const y=Y(b)-25+4*sin(time*6)
  if(b.recuerdo)dibujarRecuerdo(c,X(b),y,time)
  else if(b.power)txt('★',X(b),y,39,aqua,'center','B',5)
  else local(X(b),y,-.25,()=>{
   oval(0,0,27,15,ink);oval(0,0,24,12,'#db7026');oval(-2,-3,21,8,gold)
   for(let i=-11;i<=11;i+=11)path('M'+i+' -9l-5 11',null,3,'#993916')
  })
 }
 for(const e of foes)if(e.mark&&e.hp>0)(e.mark.plan?prefectMarker:marker)(c,e.mark)
 for(const e of foes)if((e.antiochus||e.leader==='FARAÓN')&&e.charge&&e.hp>0)antiochusMarker(c,e,X,Y)
 for(const e of foes)if(e.leader==='RELOJERO'&&e.actHp&&e.hp>0)clockMarker(c,e,X,Y)
 for(const e of foes)if(e.leader==='INSPECTORA'&&e.actHp&&e.hp>0)inspectorMarker(c,e,X,Y)
 for(const e of foes)if(e.leader==='COLECCIONISTA'&&e.act===2&&e.hp>0&&e.finale==null)clockMarker(c,e,X,Y)
 for(const e of foes)if(e.antiochus&&e.wind>0&&e.hp>0&&!e.actHp){
  const x=X(e),y=Y(e)
  bar(x,y-26,e.dir*373,52,'#d72848aa')
  bar(x,y-26,e.dir*373,3,gold)
  bar(x,y+23,e.dir*373,3,gold)
 }
 const cast=[...heroes.filter(b=>b.hp>0),...foes.filter(e=>!e.fly&&e.dead!==.001)].sort((u,v)=>u.z-v.z)
 if(chapter>=4&&chapter<=6||chapter>=16&&chapter<=18){
  for(const b of heroes)if(b.hp>0&&!(b.down>time)&&!b.roll)
   reflejo(c,b,X(b),Y(b),()=>b.i?shlomi(c,b,time):drawBorem(b,time))
 }
 // MG-01: la pelota se dibuja en su profundidad, entre los personajes.
 let pelotaLista=!arco
 for(let b of cast){
  if(!pelotaLista&&arco.pelota.z<b.z){dibujarPelota(c,arco,time);pelotaLista=true}
  const ground=b.y<.05&&!b.fly
  const width=(b.i?85:99)*(1-.13*min(3,b.y))*(b.size||1)
  oval(X(b)-10,Y(b),width,11,ground?'#39163269':'#4a204441')
  if(ground&&!(b.i<4&&fiesta?.sube>.5))oval(X(b),Y(b),width*.86,6,'#2c102b94')
 }
 if(trono?.fase==='baja')bajada(c,trono.t,(x,y,w)=>oval(x,y,w,11,'#39163288'))
 if(trono?.fase==='huye'&&!travel)huida(c,trono,X(trono),Y(trono))
 for(const b of cast)drawThreat(c,b,X(b),Y(b))
 for(let b of cast){
  let x=X(b),y=Y(b)-b.y*75
  local(x,y,0,()=>{
   if(b.inv>.1&&b.hp<120&&sin(time*28)>0)c.globalAlpha=.65
   if(b.i<4&&subiendo(fiesta))c.globalAlpha=1-fiesta.sube
   if(b.caught)return
   c.save()
   if(b.down>time){
    const u=1-(b.down-time)/.64
    c.rotate(-b.dir*1.28*sin(pi*u))
   }
   if(b.captain&&!(b.haman&&!b.revelado))c.scale(1.18,1.18)
   if(b.size)c.scale(b.size,b.size)
   if(b.troop==='eco'&&!b.dead){drawEcho(c,b,time);c.globalAlpha=echoAlpha(b)}
   if(b.leader==='FARAÓN')faraon(c,b,time)
   else if(!(b.i===1?shlomi(c,b,time):b.i?drawGuard(c,b,time):drawBorem(b,time)))fighter(b,time)
   drawGear(c,b,time)
   if(b.unmaskedAt!=null)drawShards(c,b.dir,time-b.unmaskedAt,b.courtMask)
   c.restore()
   if(b.i>=4&&b.hp>0&&!(b.vanish>0)){
    // PU-02: a masked Hamán shows a double's bar until he is hit.
    const boss=b.captain&&!(b.haman&&!b.revelado)
    if(boss)c.translate(0,-36)
    if(b.leader||b.antiochus)c.translate(0,-28)
    bar(-28,-221,56,7,ink);bar(-26,-219,52*(b.haman&&!b.revelado?1:min(1,b.hp/(b.total||72))),3,boss?gold:red)
    if(b.haman&&b.revelado>0||b.antiochus)txt(b.antiochus?'ANTÍOCO':'HAMÁN',0,-236,16,b.haman?gold:white,'center','B',4)
    // EG-06: the warning badge fills up as the swing approaches and turns red
    // for the last 150 ms, so the dodge window reads at any depth or in a crowd.
    if(b.wind>0){
     const u=clamp(1-b.wind/(b.i===6||b.antiochus?.81:b.windup||.51),0,1),late=b.wind<.15,s=1+(late?.14:.05)*sin(time*(late?30:12))
     c.save();c.translate(0,-252);c.scale(s,s)
     c.beginPath();c.arc(0,0,21,0,pi*2);c.fillStyle=ink;c.fill()
     c.beginPath();c.arc(0,0,18,-pi/2,-pi/2+pi*2*u);c.strokeStyle=late?red:gold;c.lineWidth=5;c.stroke()
     txt('!',0,1,30,late?red:gold,'center','A',4)
     c.restore()
    }
   }
  })
 }
 for(const o of shots)if(!o.gone)drawShot(c,o,X(o),Y(o))
 if(!travel)fiestaFrente(c,fiesta,X,Y,time,txt,heroes)
 for(const o of dust){
  const k=(time-o.t)/.4
  if(k>=0&&k<1)for(let j=0;j<6;j++){
   c.save();c.globalAlpha=(1-k)*.64
   oval(X(o)+(j-2.5)*(10+k*19),Y(o)-k*(j%2?28:51),7+k*8,6+k*4,'#fff2bc')
   c.restore()
  }
 }
 // FX-01: la onda conserva el radio de combate. El dibujo se aplana contra el piso.
 for(const {a,t,range} of burst){
  const u=clamp(1-t/.64,0,1),r=range*74*Math.sqrt(u),water=!!a.i
  const tone=water?aqua:gold,shade=water?'#005bc5':'#bc3215'
  c.save()
  c.globalAlpha=min(1,t*4)
  c.save()
  c.translate(X(a),Y(a)-29)
  c.scale(r,r*.30)
  const glow=c.createRadialGradient(0,0,.47,0,0,1)
  glow.addColorStop(0,'transparent')
  glow.addColorStop(.88,water?'#10eaff55':'#ff921755')
  glow.addColorStop(1,'transparent')
  c.fillStyle=glow;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill()
  c.lineJoin='round'
  const count=water?10:20
  c.rotate(water?u*1.7:-u*.4)
  for(let j=0;j<count;j++){
   c.rotate(2*Math.PI/count)
   c.beginPath()
   c.moveTo(.67,0)
   if(water){
    c.bezierCurveTo(.93,-.34,1.16,-.12,1.03,.21)
    c.bezierCurveTo(1,.04,.91,.01,.67,0)
   }else{
    c.lineTo(.92,-.09);c.lineTo(j%2?1.09:1.25,0);c.lineTo(.91,.09)
   }
   c.closePath();c.strokeStyle=shade;c.lineWidth=.033;c.stroke()
   c.fillStyle=tone;c.fill()
   c.beginPath();c.ellipse(1.15+u*.19,.12,.045,.022,0,0,Math.PI*2)
   c.fillStyle=white;c.fill()
  }
  for(const [size,color,width] of [[.9,shade,.067],[.9,white,.024],[.75,tone,.028]]){
   c.beginPath();c.arc(0,0,size,0,Math.PI*2)
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  c.restore()
  // Separar rótulos incluso cuando los dos jugadores están en la misma fila.
  const offset=a.id&&burst.length>1?48:0
  txt(water?'PULSO DEL NILO':'LEÓN DE JUDÁ',clamp(X(a),130,1150),Y(a)-244-offset,36,tone,'center','A',7)
  c.restore()
 }
 for(let b of fx)if(b.impact&&!b.hide)local(640+(b.x-640)*74/80,b.y+57-alto,0,()=>{
  c.globalAlpha=min(1,b.t*4)
  impacto(c,b)
  const label=['¡PÁF!','¡TAC!','¡PUM!'][b.kind]
  if(b.s)txt(label||b.s,0,-67-84*(.6-b.t),b.kind===2?36:28,b.kind===2?gold:white,'center','A',5)
 })
 c.restore()
 if(chapter===2&&hazard)plagueOver()
 if(!enEscena(mar))drawToolsOverlay(c,tools,heroes,X,Y,time,1280,720)
 if(corte)markReal(c,tools,corte.real,X,Y)
 for(const h of heroes)if(h.glass&&h.hp>0)glassMarker(c,h,X,Y)
 for(const e of foes)if(e.leader==='PREFECTO'&&e.act===2&&e.tag!=null&&e.hp>0&&heroes[e.tag]&&heroes[e.tag].hp>0)tagMarker(c,heroes[e.tag],X,Y,time)
 if(chapter===windowIndex&&!desafio?.campana)drawSeal(c,seal,time,X,Y,heroes,txt,true)
 if(!chapter&&!travel)foreground()
 if(mar&&!travel){carro(c,mar,time);regaloMar(c,mar)}
 if(ruta)dibujarRuta(c,ruta,X,Y,txt,time)
 if(perse)dibujarPersecucion(c,perse,X,Y,txt,time)
 if(desafio)dibujarDesafio(c,desafio,X,Y,txt,time,null,'frente')
 if(arco){if(!pelotaLista)dibujarPelota(c,arco,time);c.save();c.setTransform(1,0,0,1,0,0);dibujarMarcador(c,arco,txt);c.restore()}
 for(const a of heroes)if(a.grip){
  c.save();c.translate(0,-alto);drawFlight(c,a.grip,view);c.restore()
  txt(mar&&abs(a.grip.x-mar.x)>PUNTERIA?'PONETE FRENTE AL CARRO':'OTRA VEZ PARA LANZAR',clamp(X(a)-view,150,1130),Y(a)-245,23,gold,'center','B',5)
 }
 for(const e of foes)if(e.fly){
  // En el mar vuela hacia el carro si está enfrente; si no, sigue derecho.
  const u=mar?1-e.fly/.68:0,meta=mar?(abs(e.from-mar.x)<=PUNTERIA?mar.x:e.from)*74:0
  c.save();c.translate(meta*u*u,-alto*(1-u));drawFlight(c,e,view);c.restore()
 }
 if(heroes.some(b=>b.stun>.17)){
  const edge=c.createLinearGradient(0,0,W,0)
  edge.addColorStop(0,'#ff19369c');edge.addColorStop(.2,'#ff193600')
  edge.addColorStop(.8,'#ff193600');edge.addColorStop(1,'#ff19369c')
  bar(0,0,W,H,edge)
 }
 c.restore()
 if(leonMode==='live'&&!travel&&enEscena(mar)){tituloMar(c,mar,txt,touchHints);return}
 const label=chapter===2?trono?'EL FARAÓN':['¡LIBRES!','OSCURIDAD','LANGOSTAS','GRANIZO'][crown]:places[chapter]
 plaque(421,10,438,76,night,gold)
 txt(label,640,33,28,gold)
 // Shushan still uses the original Egyptian guard poses.
 if(chapter>=plazaIndex&&chapter<=courtIndex&&!travel&&leonMode==='pause'){
  c.save();c.globalAlpha=.85
  bar(W-201,H-84,187,26,'#0b0e29c0')
  txt('POSES EN REVISIÓN',W-108,H-71,14,'#ffdb69','center','B')
  c.restore()
 }
 txt(chapter===2&&!trono?'FARAÓN    '+crown+' / 3':String(score).padStart(6,'0'),640,67,23,white,'center','B')
 for(const a of heroes)local(a.id?872:8,0,0,()=>{
  path('M18 15H394L372 96H18Z',ink,3,gold)
  const portrait=document.getElementById(a.i?'shlomi':'golpe')
  const badge=new Path2D('M6 56L29 10H90L111 56 87 102H29Z')
  c.save();c.clip(badge)
  bar(5,9,110,95,a.i?'#007074':'#941633')
  if(portrait.naturalWidth)c.drawImage(portrait,a.i?260:235,4,174,145,0,9,115,96)
  c.restore();c.strokeStyle=gold;c.lineWidth=3;c.stroke(badge)
  txt('J'+(a.id+1)+'   '+(a.i?'SHLOMI':'BÓREM'),114,36,23,white,'left','A')
  txt(Math.ceil(max(0,a.hp))+' PV',357,36,19,gold,'right','B')
  txt(a.mp>=100?'¡PODER LISTO!':'PODER',113,78,16,aqua,'left','B')
  for(let [y,w,f] of [[51,a.hp/120,a.i?'#41e4ae':'#ff644d'],[73,a.mp/100,aqua]]){
   const x=y===51?112:209,len=358-x
   bar(x,y,len,11,'#493045');bar(x,y,len*max(0,w),11,f)
   for(let j=1;j<5;j++)bar(x+j*len/5,y,2,11,ink)
   bar(x,y,len*max(0,w),3,'#ffffff63')
  }
 })
 if(streak>1||duo>time)txt(duo>time?'¡DÚO! +300':streak+'  COMBO',116,126,30,gold,'left','A',6)
 let hint=leonMode==='finished'||arco||ruta||perse||desafio||travel&&chapter===3?'':chapter>=plazaIndex?(foes.length?(chapter===courtIndex?'MÁSCARA ':'OLEADA ')+horde+' / '+wavesHere():courier&&!courier.done?(courier.lit?'ENTREGÁ EL MENSAJE  ·  C':'PRENDÉ EL FAROL  ·  C'):seal&&!seal.done?(seal.jars.some(j=>j.held!=null)?'LLEVALA A LA LÁMPARA  ·  C':'BUSCÁ EL SELLO INTACTO  ·  C'):gears&&!gears.done?'GIRÁ LAS RUEDAS  ·  C':luces&&luces.fase!=='listo'||fiesta&&!fiesta.listo?'':'AVANZÁ  →'):chapter===3?mar.fase==='orilla'?'CORRÉ A LA ORILLA  →':mar.fase!=='pelea'?'':mar.ataque?(mar.ataque.plan[mar.ataque.i].tipo==='latigo'?'¡SALTÁ O CAMBIÁ DE FILA!':'¡MOVETE DE COSTADO!'):'LANZÁ GUARDIAS CONTRA EL CARRO  •  C × 2':chapter===2?!crown?'':hazard?(hazard.segunda?'¡OTRA FILA!   ·   SALTÁ':'¡SALTÁ O SALÍ DE LA FRANJA!'):ward?'AGUANTÁ '+(ward>1?ward+' PLAGAS':'UNA PLAGA')+' PARA ROMPER EL ESCUDO':'LANZÁ GUARDIAS A CÁMARA  •  C × 2':carts&&!carts.done&&!foes.length?'DESTRABÁ LOS CARROS  ·  C':!foes.length&&horde===hordes?'AVANZÁ  →':chapter===1&&jars.some(b=>!b.broken&&!('recuerdo' in b))?'ROMPÉ LAS VASIJAS':''
 if(mar&&(mar.fase==='pelea'||mar.fase==='clavado')&&!travel){
  bar(468,136,344,13,ink)
  const w=338/mar.max
  for(let i=0;i<mar.max;i++)bar(471+i*w+1,139,w-3,7,i>=mar.max-mar.golpes?'#493045':i<mar.max/3?red:i<mar.max*2/3?'#ff9d3c':gold)
 }
 const leader=foes.find(e=>e.leader&&e.hp>0)
 if(leader){
  const action=leader.pause>0?'ACTO '+(leader.act+1)+' / 3':leader.finale!=null?'¡DOS GOLPES!':leader.tired>0?(leader.leader==='RELOJERO'?'¡SIN CUERDA! PEGALE EN LA LLAVE':leader.leader==='INSPECTORA'?'¡SELLO PEGADO! ¡AHORA!':'¡AHORA, EL COMBO!'):leader.stamp?(leader.bag&&leader.bag.t<1?'¡SALÍ DE LA FILA DE LAS VALIJAS!':'¡SALÍ DEL SELLO!'):leader.clk?(leader.clk.kind==='needle'?'¡SALTÁ LA AGUJA!':leader.clk.kind==='rewind'?'¡SALÍ DEL CAMINO!':'¡SALÍ DEL RECUADRO!'):leader.wave?'¡SALTÁ LA ONDA!':leader.mark?(leader.mark.leap?'¡SALÍ DEL RECUADRO!':leader.mark.shadow?'¡SALÍ DE LA SOMBRA!':'¡MOVETE DE COSTADO!'):
   leader.leader==='FARAÓN'?(leader.charge?'¡CAMBIÁ DE FILA!':'MANO A MANO'):leader.memory?'BLOQUEA '+leader.memory:leader.phase?'FASE '+leader.phase+' / 3':leader.actHp?'ACTO '+(leader.act+1)+' / 3':''
  hint=nombre(leader.leader)+(action?'   ·   '+action:'')
  bar(468,136,344,11,ink);bar(471,139,338*leader.hp/leader.total,5,red)
 }
 if(foes.some(e=>e.antiochus&&e.wind>0&&!e.actHp))hint='¡CAMBIÁ DE FILA!'
 const anti=foes.find(e=>e.antiochus&&e.actHp&&e.hp>0)
 if(anti){
  hint='ANTÍOCO   ·   '+(anti.pause>0?'ACTO '+(anti.act+1)+' / 3':anti.tired>0?'¡SIN ESCUDO! ¡AHORA!':anti.charge?(anti.charge.gap!=null?'¡BUSCÁ EL HUECO!':'¡CAMBIÁ DE FILA!'):'ACTO '+(anti.act+1)+' / 3')
  bar(468,136,344,11,ink);bar(471,139,338*anti.hp/anti.total,5,red)
 }
 if(corte&&corte.real.hp>0&&corte.real.revelado){
  bar(468,136,344,11,ink);bar(471,139,338*corte.real.hp/corte.real.total,5,gold)
 }
 if(corte&&corte.real.hp>0)hint=['','NOCHE','SUERTES','AMANECER'][horde]+'   ·   '+horde+' / 3'
 if(hint)txt(hint,640,115,25,white,'center','B',6)
 // say() tips: until now the illustrated edition never drew them.
 if(ttl>0&&leonMode==='live'){
  const tip=touchHints?msg.replace('(B)','(Objeto)'):msg
  c.font='700 25px B';const w=c.measureText(tip).width+44
  bar(640-w/2,628,w,38,'#151129e8');bar(640-w/2,628,w,3,aqua);txt(tip,640,648,25,white,'center','B')
 }
 if(cue>time){
  if(chapter>=first){
   bar(422,149,436,53,'#151129ee');bar(422,200,436,3,gold)
   txt(notice,640,174,32,gold,'center','A',4)
  }else txt(notice,640,205,52,gold,'center','A',8)
 }
 if(chapter===2&&crown&&curse<.8&&!hazard&&recoil<=0)txt('¡NO LOS DEJO IR!',640,180,28,gold,'center','A',6)
 if(corte)cartelCorte(c,corte,X,Y,txt,touchHints)
 bar(0,670,1280,50,'#130f25f5')
 if(touchHints&&n===1)txt(tools.have.length?'OBJETO   ·   Usá la herramienta cerca del objetivo':'AGARRAR   ·   Volvé a tocar para lanzar',640,695,22,white,'center','B')
 else txt(joy.conectados?(n===1||joy.conectados>1?'':'J2   WASD   F G H J        ')+'Mover   Palanca     □   Golpe     ✕   Salto     ○ × 2   Lanzar     △   Poder'+(tools.have.length?'     R1   Objeto     L1   Cambiar':'')+'     OPTIONS   Pausa':n===1?(tools.have.length?'Flechas   Mover     Z   Combo     X   Saltar     C × 2   Lanzar     A   Poder     S   Objeto     D   Cambiar     Enter   Pausa':'Flechas   Mover       Z   Combo       X   Saltar       C × 2   Lanzar a cámara       A   Poder       Enter   Pausa       R   Reiniciar'):'Mover • Golpe • Salto • Lanzar × 2 • Poder        J1   Flechas   Z X C V        J2   WASD   F G H J        Enter   Pausa',640,695,22,white,'center','B')
 if(leonMode!=='live'){
  const end=leonMode==='finished',lost=leonMode==='lost'
  bar(0,0,W,H,'#09061cb8')
  plaque(306,143,668,434,night,gold)
  txt(label+'    /    '+score+' PTS',640,190,25,gold,'center','B')
  txt(end?(practice?(arco?'¡PASO ABIERTO!':ruta?'¡CAMINO RECORRIDO!':perse?'¡LLEGARON AL ANDÉN!':desafioDemo?'¡ZONA SUPERADA!':'¡JEFE VENCIDO!'):'¡VOLVIMOS A CASA!'):lost?'CAÍSTE EN COMBATE':'PAUSA',640,260,58,lost?'#ff8264':white)
  if(end&&practice){
   txt(desafioDemo?({pendulo:'EL TALLER   ·   EL PÉNDULO',empujar:'EL MERCADO   ·   EL CARRO TRABADO',memoria:'LA VENTANA   ·   LAS LUCES',mascaras:'LA PUERTA DEL REY   ·   LAS MÁSCARAS',estatuas:'LA VÍA APIA   ·   LA ESTATUA',piso:'LOS RECUERDOS   ·   EL PISO',vasijas:'EL MUELLE   ·   LAS VASIJAS'}[desafioDemo]):perse?'LA TERMINAL   ·   PERSECUCIÓN':ruta?'LA VÍA APIA   ·   EL CAMINO GIRA':arco?(arco.tipo==='cesta'?'LA CESTA DE LOS ARCOS   ·   3 CESTAS':'EL ARCO DEL GUARDIÁN   ·   3 TANTOS'):'PRÁCTICA   ·   '+startNames[startAt],640,345,31,aqua)
   txt('Tu partida guardada sigue intacta',640,395,24,white,'center','B')
  }else if(end){
   txt('MONTEVIDEO   ·   CUATRO SEGUNDOS DE CINTA',640,326,22,gold,'center','B')
   txt('Dani   «¿Desde dónde arrancamos?»',640,368,26,white,'center','B')
   txt('Flash   «Desde donde te guste. Yo te sigo.»',640,408,26,aqua,'center','B')
  }else{
   txt(heroes.map(a=>a.i?'SHLOMI':'BÓREM').join('   +   '),640,340,30,aqua)
   txt(lost?'Reintentá desde esta zona':'Golpe   /   Salto   /   Agarre   /   Poder',640,386,24,white,'center','B')
  }
  menuButton(460,end?'VOLVER AL MENÚ':lost?'REINTENTAR':'CONTINUAR',touchHints?'TOCÁ':'ENTER',true)
  if(!end)txt('R    /    VOLVER AL MENÚ',640,546,21,white,'center','B')
 }
}
const night='#121028'
function plaque(x,y,w,h,fill,edge){
 const p=new Path2D('M'+(x+14)+' '+y+'h'+(w-14)+'v'+(h-14)+'l-14 14h-'+(w-14)+'v-'+(h-14)+'Z')
 c.fillStyle=fill;c.fill(p);c.strokeStyle=edge;c.lineWidth=3;c.stroke(p)
 return p
}
function menuButton(y,title,key,primary){
 const color=primary?gold:aqua
 plaque(441,y+6,398,60,night,night)
 plaque(441,y,398,60,primary?gold:night,color)
 txt(title,465,y+31,27,primary?night:white,'left')
 art2.bar(745,y+10,78,40,primary?night:aqua)
 txt(key,784,y+31,21,primary?gold:night,'center','B')
}
const cardX=i=>i?895:65
const tileX=i=>28+i*176
function selection(){
 const {bar,local,oval}=art2
 const scene=i=>document.getElementById(i?'fondo'+starts[i]:'mercado')
 bar(0,0,W,H,night)
 if(scene(startAt)?.naturalWidth)c.drawImage(scene(startAt),0,0,W,H)
 bar(0,0,W,H,'#10092999')
 const halo=c.createRadialGradient(640,310,20,640,310,450)
 halo.addColorStop(0,night);halo.addColorStop(1,'#120e2800')
 bar(0,0,W,H,halo)
 for(let i=0;i<2;i++){
  const left=cardX(i),x=left+160,chosen=i===pick
  const frame=plaque(left,60,320,430,i?'#086070':'#98283b',chosen?gold:night)
  c.save();c.clip(frame)
  local(x,275,0,()=>{
   for(let j=0;j<20;j++){
    c.rotate(Math.PI/10)
    c.fillStyle='#ffefb91c';c.fill(new Path2D('M0 0L400 -32V32Z'))
   }
  })
  oval(x,388,137,15,'#09051c90')
  local(x,385,0,()=>{
   c.scale(1.28,1.28)
   const actor={dir:i?-1:1,y:0}
   if(i)shlomi(c,actor,0);else drawBorem(actor,0)
  })
  bar(left,403,320,87,night)
  c.restore()
  c.strokeStyle=chosen?gold:'#9386a0';c.lineWidth=chosen?5:2;c.stroke(frame)
  txt(i?'SHLOMI':'BÓREM',x,432,36,chosen?gold:white)
  txt(i?'Alcance   /   Pulso del Nilo':'Fuerza   /   León de Judá',x,469,21,white,'center','B')
  panel(left+14,47,94,41,chosen?gold:night)
  txt(chosen?'J1':'ELEGIR',left+58,68,22,chosen?night:white)
 }
 txt('✦    L E Ó N   D E   J U D Á    ✦',640,58,21,gold,'center','B',5)
 const gild=c.createLinearGradient(0,94,0,209)
 gild.addColorStop(0,'#fffbd5');gild.addColorStop(.54,gold);gild.addColorStop(1,'#f68927')
 txt('RABBIS',640,164,132,'#ab3e20','center','A',18)
 txt('RABBIS',640,154,132,gild,'center','A',6)
 panel(493,225,304,70,'#a92035')
 txt('IN TIME',640,261,62,white,'center','A',5)
 txt('ELEGÍ TU RABINO',640,335,23,white,'center','B',5)
 menuButton(366,'JUGAR SOLO',touchHints?'TOCÁ':'ENTER',true)
 menuButton(449,'COOPERATIVO','2',false)
 if(saved){
  plaque(441,514,398,24,night,aqua)
  txt((touchHints?'TOCÁ':'C')+'   ·   CONTINUAR:  '+places[saved.chapter]+(saved.n===2?'  ·  DE A DOS':''),640,527,17,aqua,'center','B')
 }
 bar(0,542,W,178,night)
 bar(0,542,W,3,gold)
 txt(practice?'SIN GUARDAR':bossRun?'SOLO JEFES':'ÉPOCA INICIAL',29,570,22,gold,'left')
 panel(241,552,174,34,'#47223c')
 txt('8   /   HISTORIA',327,570,23,gold,'center','B')
 txt('5   /   ÉPOCA',730,570,20,white,'center','B')
 txt('6   /   SOLO JEFES',924,570,20,bossRun&&!practice?gold:white,'center','B')
 txt('7   /   PRÁCTICA',1145,570,20,practice?gold:white,'center','B')
 startNames.forEach((name,i)=>{
  const x=tileX(i),img=scene(i),active=startAt===i
  if(practice)duelTile(c,i,x)
  else if(img?.naturalWidth)c.drawImage(img,x,596,165,94)
  bar(x,654,165,36,active?gold:'#110e26e8')
  txt(practice?['FARAÓN','HAMÁN','ANTÍOCO',...erasFinales.map(e=>nombre(e.boss))][i]:name,x+82,673,21,active?night:white,'center','B')
  c.strokeStyle=active?gold:'#70617c';c.lineWidth=active?4:1;c.strokeRect(x,596,165,94)
 })
 dibujarContador(c,txt,touchHints)
 if(panelRecuerdos)dibujarPanel(c,txt,touchHints)
}
let last=performance.now()
function frame(now){
let d=min(.05,(now-last)/1000);last=now;if(pilot){leonFrame(d);requestAnimationFrame(frame);return}time+=d;age+=d;music()
if(state==='sea')crossing(d);if(team.length)display(time)
if(state==='play'){if(freeze>0&&!press.size)freeze-=d;else tick(d)}
press.clear()
frameFight(d)
art();feature();breeze();if(state==='album'&&templePage())museumView();else if(inStory())cassette();else if(state==='sea')water3();else gl.render(scene,cam);draw();requestAnimationFrame(frame)}
if(pilot){
 // Follow the last input on hybrid devices, including the on-screen pad.
 window.addEventListener('pointerdown',e=>{touchHints=e.pointerType==='touch'||e.pointerType==='pen'},true)
 window.addEventListener('keydown',()=>{touchHints=false},true)
 window.addEventListener('hashchange',()=>{
  if(readStart())resetLeon()
 })
 resetLeon()
 mandos(ui,input,held,controls[0],()=>leonMode,()=>!!heroes[0].grip,()=>tools.have.length)
 ui.onclick=e=>{
  if(duelCard){leonInput('Enter');return}
  if(journey?.gallery){
   const box=ui.getBoundingClientRect(),x=(e.clientX-box.left)*1280/box.width,y=(e.clientY-box.top)*720/box.height
   if(y>601&&x>1080)journey=null
   else if(x<280||y>601&&x>=850&&x<945)leonInput('ArrowLeft')
   else finishJourney()
   return
  }
  if(journey&&leonMode!=='pause'){finishJourney();return}
  if(journey&&leonMode==='pause'){leonInput('Escape');return}
  if(leonMode==='live'){if(enEscena(mar))saltarEscena(mar);return}
  if(leonMode==='ready'){
   const box=ui.getBoundingClientRect(),x=(e.clientX-box.left)*1280/box.width,y=(e.clientY-box.top)*720/box.height
   // Solo cuentan los límites visibles que dibuja selection(): tarjetas y botones
   const hit=(cx,cy,w,h)=>x>=cx&&x<=cx+w&&y>=cy&&y<=cy+h
   if(panelRecuerdos){panelRecuerdos=false;return}
   if(hit(zonaContador.x,zonaContador.y,zonaContador.w,zonaContador.h)){panelRecuerdos=true;return}
   for(let i=0;i<starts.length;i++)if(hit(tileX(i),596,165,94)){startAt=i;return}
   if(hit(20,550,205,40)){toggleMode(practice);return}
   if(hit(234,550,184,40)){input('Digit8');return}
   if(hit(650,550,160,40)){input('Digit5');return}
   if(hit(820,550,200,40)){input('Digit6');return}
   if(hit(1030,550,220,40)){input('Digit7');return}
   if(saved&&hit(441,514,398,26)){resume();return}
   for(let i=0;i<2;i++){
    if(hit(cardX(i),47,320,443)){pick=i;return}
    if(hit(441,366+i*83,398,60)){input(i?'Digit2':'Enter');return}
   }
   return
  }
  const box=ui.getBoundingClientRect()
  const y=(e.clientY-box.top)*720/box.height
  const x=(e.clientX-box.left)*1280/box.width
  input(x>=490&&x<=790&&y>=524&&y<=570&&leonMode!=='finished'?'KeyR':'Enter')

 }
}else menu();requestAnimationFrame(frame)
