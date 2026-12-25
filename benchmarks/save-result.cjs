const fs=require('node:fs')
const path=require('node:path')

module.exports=function saveResult(file,result){
 for(const dir of ['../docs/results','../artifacts/baselines']){
  const relative=path.relative(path.resolve(__dirname,dir),file)
  if(!path.isAbsolute(relative)&&!relative.startsWith('..'+path.sep))throw Error('不得覆寫基準檔 '+file)
 }
 fs.mkdirSync(path.dirname(file),{recursive:true})
 fs.writeFileSync(file,JSON.stringify(result,null,2))
}
