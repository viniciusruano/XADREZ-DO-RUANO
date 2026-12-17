import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
const read=name=>readFileSync('src/'+name,'utf8').replaceAll('\r\n','\n')
let page=read('app.html')
const lib=existsSync('src/three.min.js')?read('three.min.js'):readFileSync('node_modules/three/build/three.min.js','utf8')
for(const [id,file] of Object.entries({STYLE:'style.css',THREE_JS:null,PIECES_JS:'pieces.js',BOARD3D_JS:'board3d.js',DIRECTOR:'director.js',ENGINE_JS:'engine.js',UI:'ui.js',APP_JS:'app.js'})){
 page=page.replace('/*'+id+'*/',()=>file?read(file):lib)
}
page=page.replace('<!--PANEL-->',()=>read('panel.html')).replace('/*OPTIONS*/',"const Clay={mode:'casual',variant:0,speed:1,lab:false,fx:true,audio:true,cine:true,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,haptic:false};")
const assets={}
for(const k of 'pnqk')if(existsSync('src/'+k+'.json'))assets[k]=JSON.parse(read(k+'.json'))
page=page.replace('/*ART_DATA*/',()=>JSON.stringify(assets))
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',page)
