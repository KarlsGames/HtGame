const assert=require('node:assert/strict')
const fs=require('node:fs')

function median(values){
 const sorted=values.toSorted((a,b)=>a-b)
 const middle=Math.floor(sorted.length/2)
 return (sorted[middle]+sorted[Math.floor((sorted.length-1)/2)])/2
}

function perf(data,height){
 const runs=data.new??data.after?.filter((_,i)=>data.heights[i]===height)??[data]
 assert.ok(runs.length,'基準沒有指定解析度的跨區資料')
 const gpu=runs[0].gpu
 assert.ok(runs.every(run=>run.gpu===gpu),'跨區基準混用了不同 GPU')
 function samples(key,size){
  return runs.flatMap(run=>{
   const values=run[key]
   assert.ok(values?.length===size&&values.every(ms=>Number.isFinite(ms)&&ms>=0),'跨區資料錯誤 '+key)
   return key==='cold'?values.slice(1):values
  })
 }
 const first=samples('cold',6)
 const metrics={
  '首次切換中位數 (ms)':median(first),
  '首次切換最慢 (ms)':Math.max(...first),
  '回訪中位數 (ms)':median(samples('repeat',8)),
  '兩次動畫回呼間隔中位數 (ms)':median(samples('gap',15))
 }
 if(runs.some(run=>run.firstFrame))metrics['首幀中位數 (ms)']=median(samples('firstFrame',5))
 return {gpu,height:data.after?height:data.height,metrics}
}

function stress(data){
 const {gpu,height=720,frames,over33,over50,p95,p99,maxMs,seconds,requestedSeconds=seconds}=data
 assert.ok(!data.errors?.length&&[frames,over33,over50].every(Number.isInteger)&&frames>0&&
  frames>=over33&&over33>=over50&&over50>=0&&[p95,p99,maxMs,seconds,requestedSeconds].every(n=>Number.isFinite(n)&&n>0)&&
  seconds>=requestedSeconds-.05,'壓測資料錯誤或未完成')
 return {gpu,height,seconds:requestedSeconds,metrics:{
  '總幀數':frames,'超過 33.4 ms 的幀數':over33,'超過 50 ms 的幀數':over50,
  '每千幀超過 33.4 ms 的幀數':1000*over33/frames,
  'p95 (ms)':p95,'p99 (ms)':p99,'最長幀 (ms)':maxMs
 }}
}

function section(title,base,run){
 const reasons=[]
 if(!base.gpu||base.gpu!==run.gpu)reasons.push('GPU 不同或未知')
 if(!Number.isInteger(base.height)||base.height<=0||base.height!==run.height)reasons.push('解析度不同或未知')
 if(base.seconds!==run.seconds)reasons.push('壓測時間不同')
 const describe=x=>[x.gpu||'GPU 未知',x.height?x.height+'p':'解析度未知',x.seconds&&x.seconds+' 秒'].filter(Boolean).join(' · ')
 const lines=['## '+title,'','- 基準 '+describe(base),'- 本次 '+describe(run)]
 if(reasons.length)lines.push('- 不可比，'+reasons.join('、'))
 lines.push('','| 指標 | 基準 | 本次 | 差值 |','|---|---:|---:|---:|')
 const round=x=>x==null?'—':Number(x.toFixed(2))
 for(const key of Object.keys({...base.metrics,...run.metrics})){
  const a=base.metrics[key],b=run.metrics[key]
  const delta=reasons.length||a==null||b==null?'—':round(b-a)
  lines.push('| '+[key,round(a),round(b),delta].join(' | ')+' |')
 }
 return lines.join('\n')
}

function compare(current,soak,baseline,prior){
 return ['# 效能比較','差值為本次減去基準。破折號表示不可比或缺少資料。',
  section('跨區',perf(baseline,current.height),perf(current)),
  section('長幀',stress(prior),stress(soak))].join('\n\n')+'\n'
}
module.exports=compare

if(require.main===module){
 const defaults=['artifacts/measurements/perf.json','artifacts/measurements/stress.json',
  'docs/results/rx-comparison.json','docs/results/spikes-final.json']
 const files=defaults.map((file,i)=>process.argv[i+2]||file)
 const report=compare(...files.map(file=>JSON.parse(fs.readFileSync(file,'utf8'))))
 fs.mkdirSync('artifacts/measurements',{recursive:true})
 fs.writeFileSync('artifacts/measurements/comparison.md',report)
 console.log(report)
}
