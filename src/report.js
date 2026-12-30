import {tr} from './i18n'
import {coast} from './world'
export function report(image,{percent,chain,seconds,weapons,seed,wave,score,sandbox,rank,chapter,medal,sector,chapterIndex}){
 const card=document.createElement('canvas')
 card.width=1200;card.height=630
 const c=card.getContext('2d'),s=Math.max(1200/image.width,630/image.height)
 c.drawImage(image,(1200-image.width*s)/2,(630-image.height*s)/2,image.width*s,image.height*s)
 const shade=c.createLinearGradient(0,0,1100,0)
 shade.addColorStop(0,'#061728fa');shade.addColorStop(.54,'#061728a0');shade.addColorStop(1,'#06172820')
 c.fillStyle=shade;c.fillRect(0,0,1200,630)
 const gold='#ffbf54',sea='#83f2de'
 function write(t,x,y,size,color='white'){
  c.font='bold '+size+'px "Microsoft JhengHei", sans-serif';c.fillStyle=color;c.fillText(tr(t),x,y,1180-x)
 }
 const number=String(1+(chapterIndex>=0?chapterIndex:sector)).padStart(2,'0')
 write('斷層   /   '+coast[sector]+'     ‧     '+(sandbox?'自由拆除':chapter?number+'  '+medal:'防衛  第 '+wave+' 波'),58,74,26,gold)
 write(percent.toFixed(1)+'%',52,233,128)
 write('建築拆除率',62,279,25,sea)
 write(chain+' 塊',58,379,58);write('最大連鎖坍塌',62,420,23,sea)
 write(Math.floor(seconds/60)+' 分 '+Math.floor(seconds%60)+' 秒',360,379,46)
 write('作戰時間',362,420,23,sea)
 write('擊落 '+score+' 架    /    評級 '+rank,60,499,32)
 c.fillStyle='#061728ed';c.fillRect(0,548,1200,82)
 write(weapons.join('   ×   ')||'尚未開火',60,600,25,gold)
 write('別墅種子   '+seed,935,600,23)
 return card
}
export function download(card){
 const a=document.createElement('a')
 a.download='斷層-海岸別墅戰報.png';a.href=card.toDataURL();a.click()
}
