const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']});try{let p=await b.newPage();p.on('pageerror',console.error);await p.setContent(fs.readFileSync('demo.html','utf8'));await p.evaluate(async()=>{await Promise.all(['A','B'].map(n=>document.fonts.load('40px '+n)))})
for(let k=+(process.argv[2]||0);k<+(process.argv[3]||720);k++){
let d=await p.evaluate(k=>clip(k),k);fs.writeFileSync('/tmp/jabad/'+String(k).padStart(4,'0')+'.jpg',Buffer.from(d[0],'base64'))
if(k%8===0)console.log(d[1])}}finally{await b.close()}})()
