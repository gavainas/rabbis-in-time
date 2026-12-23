// Ruta del Chromium para las pruebas (EG-13).
// Orden: la variable CHROMIUM, /usr/bin/chromium, /opt/pw-browsers/chromium
// y, si no hay ninguno, el navegador que trae Playwright.
const fs=require('fs')
const candidates=[process.env.CHROMIUM,'/usr/bin/chromium','/opt/pw-browsers/chromium']
module.exports=candidates.find(p=>p&&fs.existsSync(p))
if(process.env.CHROMIUM&&module.exports!==process.env.CHROMIUM)throw new Error('CHROMIUM apunta a un archivo que no existe: '+process.env.CHROMIUM)
