// Time each side of contact independently. A hit stop holds the contact cel,
// and a shorter recovery on a chained attack still reaches the guard pose.
export function contactAt(kind){
 return kind===5?.44:kind===6?.5:kind===2?.43:.33
}
const sequences={
 golpe:[[0,5,4,2],[3,2,2,4,4,5,5,0]],
 cruzado:[[0,1,1,2],[3,4,4,5,5,0,0,0]],
 remate:[[0,1,5,2,2,3],[4,3,3,2,5,1,0,0]],
 pulso:[[0,1,2,3,4],[5,4,4,3,2,1,0,0]],
 rodilla:[[0,1,5,2,2,3],[4,3,3,2,5,1,0,0]]
}
// Each anchor is the rear boot and the floor in sheet coordinates.
// The two kick sheets have different gutters between the rows.
const sheets={
 golpe:[[0,411,826,1254],[154,779,154,779,154,779],[395,395,814,814,1233,1233],.55,87],
 cruzado:[[0,411,826,1254],[154,779,154,779,154,779],[395,395,814,814,1233,1233],.55,87],
 remate:[[0,405,825,1254],[157,785,184,802,184,807],[392,392,815,815,1231,1231],.54,84],
 pulso:[[0,422,841,1254],[147,775,147,775,147,775],[411,411,829,829,1247,1247],.525,90],
 rodilla:[[0,407,826,1254],[214,823,273,876,271,867],[388,388,814,814,1238,1238],.55,89]
}
export function drawCombo(c,a,t,cloth){
 const kick=a.kind===2
 const key=a.i?(kick?'rodilla':'pulso'):kick?'remate':a.kind===1?'cruzado':'golpe'
 const sheet=document.getElementById(key)
 if(!sheet?.naturalWidth)return false
 const contact=contactAt(a.kind)
 const before=!!a.pending
 const p=1-a.atk/a.len
 const u=Math.min(1,Math.max(0,before?p/(contact*.89):(p-contact)/(1-contact)))
 const seq=sequences[key][before?0:1]
 const frame=seq[Math.min(seq.length-1,Math.floor(u*seq.length))]
 const [rows,feet,floors,scale,pivot]=sheets[key]
 const row=frame>>1,x=(frame%2)*627,y=rows[row],h=rows[row+1]-y
 const reach=before?u*u:Math.cos(u*Math.PI/2)**2
 c.save()
 c.scale(a.dir,1)
 if(cloth&&!kick){
  cloth()
  c.clip(new Path2D('M-240 -275H240V30H-240V-28L-101 -28L-78 -54L-40 -84L-29 -96H-240Z'))
 }
 c.translate(-pivot,0)
 // Pivot on the sole, keeping both boots grounded during a straight punch.
 if(kick)c.rotate(.048*reach)
 else c.transform(1,0,-reach*(a.kind===1?.082:.045),1,0,0)
 c.scale(scale,scale)
 c.drawImage(sheet,x,y,627,h,x-feet[frame],y-floors[frame],627,h)
 c.restore()
 return true
}
