import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
const read=name=>readFileSync('src/'+name,'utf8').replaceAll('\r\n','\n')
let page=read('app.html').replace('<!--LOBBY-->',()=>read('lobby.html').trimEnd())
const lib=existsSync('src/three.min.js')?read('three.min.js'):readFileSync('node_modules/three/build/three.min.js','utf8')
for(const [id,file] of Object.entries({STYLE:'style.css',THREE_JS:null,PIECES_JS:'pieces.js',BOARD3D_JS:'board3d.js',DIRECTOR:'director.js',ENTREGA:'entrega.js',ENGINE_JS:'engine.js',SHOWCASE:'showcase.js',UI:'ui.js',APP_JS:'app.js'})){
 page=page.replace('/*'+id+'*/',()=>file?read(file):lib)
}
page=page.replace('/*ROOMS*/',()=>read('rooms.js')+'\n'+read('study.js'))
page=page.replace('<!--PANEL-->',()=>read('panel.html')).replace('/*OPTIONS*/',"const Clay={mode:'casual',variant:0,speed:1,lab:false,fx:true,audio:true,cine:true,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,haptic:false};")
for(const [family,weight] of [['fraunces',900],['nunito-sans',500],['nunito-sans',800]]){
 const font=readFileSync('src/fonts/'+family+'-latin-'+weight+'-normal.woff2')
 page=page.replace('FONT_'+family+'_'+weight,font.toString('base64'))
}
for(const family of ['fraunces','nunito-sans'])page=page.replace('</body>',()=>'<template hidden>'+read('fonts/'+family+'-LICENSE.txt')+'</template></body>')
const threeLicense=readFileSync('node_modules/three/LICENSE','utf8')
page=page.replace('</body>',()=>'<template hidden>'+threeLicense+'</template></body>')
const assets={},parts=JSON.parse(read('parts.json'))
for(const k of 'pnbrqk'){
 const data=JSON.parse(read(k+'.json'))
 if(data.length!==3)throw Error('Malha inválida '+k)
 const count=Buffer.from(data[0],'base64').length/6
 if(count>65535||count!==Buffer.from(data[2],'base64').length/3)throw Error('Vértices inválidos '+k)
 if(k!=='k'){
  if(parts[k].reduce((n,[,size])=>n+size,0)!==count)throw Error('Partes incompatíveis com a malha '+k)
  data.push(parts[k])
 }
 assets[k]=data
}
page=page.replace('/*ART_DATA*/',()=>JSON.stringify(assets))
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',page)

mkdirSync('dist/server',{recursive:true})
const service=readFileSync('server/rooms.mjs','utf8')
writeFileSync('dist/server/index.js','const GAME='+JSON.stringify(page)+';\n'+read('engine.js')+'\n'+service)
