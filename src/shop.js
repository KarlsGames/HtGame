export function shop(){
 const storageKey='htgame-supply-v1'
 const items=[
  {name:'閃避晶片',desc:'延長完美閃避判定時間 +0.06 秒',price:20},
  {name:'傷害改裝',desc:'武器傷害提升 25%',price:30},
  {name:'自動慢動作晶片',desc:'受傷時減速 0.9 秒，冷卻 15 秒',price:40}
 ]
 let balance=0,owned=[false,false,false],selected=0,opened=false
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey))
  if(saved&&Number.isSafeInteger(saved.balance)&&saved.balance>=0&&Array.isArray(saved.owned)&&saved.owned.length===3&&saved.owned.every(v=>typeof v==='boolean')){
   balance=saved.balance;owned=saved.owned
  }
 }catch{}
 const root=document.createElement('div')
 root.className='supply-overlay';root.hidden=true
 root.innerHTML=`<style>
 .supply-overlay[hidden]{display:none}.supply-overlay{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:16px;background:#020a14d9;color:#edf6f8;font:600 15px "Microsoft JhengHei",sans-serif;user-select:none}
 .supply-overlay *{box-sizing:border-box}.supply-panel{width:min(680px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#0B1B33;border:1px solid #4c7184;box-shadow:0 16px 70px #000b;padding:clamp(18px,4vw,32px)}
 .supply-top{display:flex;justify-content:space-between;align-items:start;gap:15px;border-bottom:1px solid #42606b;padding-bottom:16px}.supply-tag{color:#3DDC97;letter-spacing:.18em;font-size:12px}.supply-top h2{font-size:26px;letter-spacing:.12em;margin:5px 0}.supply-top p{margin:0;color:#a3b8c5;font-size:12px}.supply-close{color:#dbe8ed;background:transparent;border:1px solid #65808a;padding:7px 12px;cursor:pointer}
 .supply-balance{display:flex;justify-content:space-between;align-items:center;margin:20px 0 12px;color:#a3b8c5;letter-spacing:.1em}.supply-balance strong{color:#FFC93C;font-size:24px}.supply-items{display:grid;gap:8px}.supply-item{display:flex;align-items:center;text-align:left;gap:14px;width:100%;padding:14px;border:1px solid #3e5b68;background:#10283d;color:#eef7f9;font:inherit;cursor:pointer}.supply-item.selected,.supply-item:focus-visible{outline:2px solid #FFC93C;outline-offset:-2px}.supply-item .number{color:#3DDC97;font:bold 20px Arial}.supply-item .copy{flex:1}.supply-item b,.supply-item small{display:block}.supply-item small{margin-top:5px;color:#acc0c9;font-size:12px}.supply-item .price{color:#FFC93C;white-space:nowrap}.supply-item.owned .price{color:#3DDC97}.supply-status{min-height:1.5em;color:#FFC93C;margin:14px 0 0}.supply-help{border-top:1px solid #42606b;padding-top:12px;margin-top:10px;color:#a3b8c5;font-size:12px;line-height:1.6}
 </style><section class="supply-panel" role="dialog" aria-modal="true" aria-labelledby="supply-title"><div class="supply-top"><div><div class="supply-tag">✚　海岸補給網 / SUPPLY</div><h2 id="supply-title">殘骸補給站</h2><p>無線電連線中 · 選擇裝備以支援下一場戰鬥</p></div><button class="supply-close" type="button" aria-label="關閉補給站">✕</button></div><div class="supply-balance"><span>可用殘骸點數</span><strong></strong></div><div class="supply-items"></div><p class="supply-status" role="status" aria-live="polite"></p><div class="supply-help"><span class="keyboardOnly">1 / 2 / 3 購買　｜　↑ ↓ 選擇　｜　Enter 確認　｜　Esc 關閉</span><span class="padOnly">↑ ↓ 選擇　｜　A 購買　｜　B 關閉</span></div></section>`
 document.body.append(root)
 const list=root.querySelector('.supply-items'),total=root.querySelector('.supply-balance strong'),status=root.querySelector('.supply-status')
 const buttons=items.map((item,i)=>{
  const button=document.createElement('button');button.type='button';button.className='supply-item'
  button.innerHTML=`<span class="number">0${i+1}</span><span class="copy"><b>${item.name}</b><small>${item.desc}</small></span><span class="price"></span>`
  button.onclick=()=>{selected=i;buy(i)};list.append(button);return button
 })
 function save(){try{localStorage.setItem(storageKey,JSON.stringify({balance,owned}))}catch{}}
 function render(){
  total.textContent=balance+' 點'
  buttons.forEach((button,i)=>{button.classList.toggle('selected',i===selected);button.classList.toggle('owned',owned[i]);button.querySelector('.price').textContent=owned[i]?'已裝備':items[i].price+' 點'})
 }
 function buy(i){
  if(owned[i])status.textContent='此裝備已安裝。'
  else if(balance<items[i].price)status.textContent='殘骸點數不足，繼續收集補給。'
  else{balance-=items[i].price;owned[i]=true;status.textContent=items[i].name+'已安裝。';save()}
  render()
 }
 function close(){opened=false;root.hidden=true}
 root.querySelector('.supply-close').onclick=close
 root.addEventListener('mousedown',e=>e.stopPropagation());root.addEventListener('mouseup',e=>e.stopPropagation());root.addEventListener('click',e=>e.stopPropagation())
 render()
 return {
  earn(n){if(Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(balance+n)){balance+=n;save();render()}},
  toggle(){opened=!opened;root.hidden=!opened;if(opened){status.textContent='';render()}},close,
  key(code){if(!opened)return;if(code==='Escape')close();else if(code==='ArrowUp'||code==='ArrowDown'){selected=(selected+(code==='ArrowUp'?2:1))%3;render()}else if(code==='Enter')buy(selected);else if(/^Digit[1-3]$/.test(code)){selected=Number(code.slice(-1))-1;buy(selected)}},
  get opened(){return opened},get balance(){return balance},get windowBonus(){return owned[0]?.06:0},get power(){return owned[1]?1.25:1},get rescue(){return owned[2]}
 }
}
