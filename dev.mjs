import {createServer} from 'vite'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {watch} from 'node:fs'
const test=()=>execFileSync(process.execPath,['test.cjs','dist/index.html'],{stdio:'inherit'})
const build=()=>execFileSync(process.execPath,['build.mjs'],{stdio:'inherit'})
build()
test()
const server=await createServer({root:resolve('dist'),server:{host:'127.0.0.1',port:5173,strictPort:true,open:true,watch:{ignored:['**/dist/index.html']}}})
await server.listen()
server.printUrls()
let timer
watch('src',()=>{clearTimeout(timer);timer=setTimeout(()=>{
 try{build();test();server.ws.send({type:'full-reload',path:'*'})}
 catch{console.error('Falha na validação. Corrija o código para recarregar.')}
},300)})
