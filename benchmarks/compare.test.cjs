const test=require('node:test')
const assert=require('node:assert/strict')
const compare=require('./compare.cjs')
const saveResult=require('./save-result.cjs')
const rx=require('../docs/results/rx-comparison.json')
const intel=require('../docs/results/perf-results.json')
const stress=require('../docs/results/spikes-final.json')
const current={...rx.new[0],height:1080}

test('量測腳本拒絕寫入基準目錄',()=>{
 for(const dir of ['docs/results','artifacts/baselines']){
  assert.throws(()=>saveResult(dir+'/check.json',{}),/不得覆寫/)
 }
})

test('排除啟動，合併三輪，按實際總幀數換算長幀',()=>{
 const report=compare(current,{...stress,frames:1000,over33:12},rx,stress)
 assert.match(report,/首次切換最慢 .* \| 11 \|/)
 assert.match(report,/每千幀.* \| 0.78 \| 12 \| 11.22 \|/)
 assert.doesNotMatch(report,/不可比，/)
})

test('舊版依解析度選輪次，缺少首幀時不算差值',()=>{
 const report=compare({...current,gpu:intel.after[3].gpu},stress,intel,stress)
 assert.match(report,/首幀中位數 .* \| — \| 10 \| — \|/)
 assert.doesNotMatch(report,/不可比，/)
})

test('顯卡、解析度或壓測時間不同，保留原值並略過差值',()=>{
 const report=compare({...current,height:720,gpu:null},{...stress,seconds:30},rx,stress)
 assert.match(report,/不可比，GPU 不同或未知、解析度不同或未知/)
 assert.match(report,/不可比，壓測時間不同/)
 assert.match(report,/總幀數 \| 58808 \| 58808 \| — \|/)
})

test('拒絕缺漏或失敗的量測',()=>{
 assert.throws(()=>compare({...current,cold:[1]},stress,rx,stress),/cold/)
 assert.throws(()=>compare(current,{...stress,errors:['error']},rx,stress),/壓測/)
})
