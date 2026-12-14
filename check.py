import subprocess
open('check.js','w').write(open('main.js').read()+open('simulate.js').read())
subprocess.run(['node_modules/.bin/esbuild','check.js','--bundle','--minify','--outfile=check.min.js'],check=True)
open('check.html','w').write(open('Rabbis.html').read().replace(open('game.js').read(),open('check.min.js').read()))
s=open('test.cjs').read().replace('Rabbis.html','check.html')
open('run.cjs','w').write(s[:s.index('for(let')] + """console.log(JSON.stringify(await p.evaluate(()=>[run(1),run(4)])));await p.evaluate(()=>direct(3));await p.waitForTimeout(800);await p.screenshot({path:'/tmp/boss.png'});await b.close()})()""")
