import {createServer} from 'vite'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {watch} from 'node:fs'
const test=()=>execFileSync(process.execPath,['test.cjs','dist/index.html'],{stdio:'inherit'})
const build=()=>execFileSync(process.execPath,['build.mjs'],{stdio:'inherit'})
build()
test()
const server=await createServer({root:resolve('dist'),server:{host:'127.0.0.1',port:5173,strictPort:true,open:!process.env.NO_OPEN,watch:{ignored:['**/dist/index.html']}}})
await server.listen()
server.printUrls()
let timer
watch('src',()=>{clearTimeout(timer);timer=setTimeout(()=>{
 try{build();test();server.ws.send({type:'full-reload',path:'*'})}
 catch{console.error('Falha na validação. Corrija o código para recarregar.')}
},300)})

import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const run=promisify(execFile)
const git=async(...args)=>(await run('git',['-c','credential.helper=',...args],{timeout:25000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}})).stdout.trim()
async function sync(){
 try{
  if(await git('branch','--show-current')!=='dev'||await git('status','--porcelain'))return
  await git('fetch','--quiet','origin','dev')
  const head=await git('rev-parse','origin/dev')
  if(await git('rev-parse','HEAD')===head)return
  const paths=(await git('diff','--name-only','HEAD',head)).split('\n')
  if(paths.some(p=>!p.startsWith('src/')&&!p.endsWith('.md'))){
   console.log('Mudança de infraestrutura. Confira o GitHub e reinicie após atualizar manualmente.');return
  }
  if(await git('status','--porcelain')||await git('branch','--show-current')!=='dev')return
  await git('merge','--ff-only',head)
  console.log('Versão recebida',head.slice(0,8))
 }catch(e){console.warn('Sincronização pausada',e.code)}
 finally{setTimeout(sync,30000)}
}
if(process.env.CLAY_SYNC==='1')sync()
