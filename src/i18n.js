const entries = [
["閘桿蜂后","Gate Queen","遮断女王"],
["潮鰩","Tide Ray","潮のエイ"],
["車陣砲車","Convoy Cannon","車列砲"],
["薔薇冠","Rose Crown","薔薇の冠"],
["冰閘","Ice Gate","氷の水門"],
["金翅蜂后","Gilded Queen","金翼の女王"],
["電弓","Pantograph","集電弓"],
["深塢雙錨","Twin Anchors","双錨"],
["吊錘鐵堡","Hammer Fort","鉄槌要塞"],
["回音叉","Tuning Fork","反響音叉"],
["燈塔稜鏡","Beacon Prism","灯台プリズム"],
["折光鏡","Split Mirror","屈折鏡"],
["風剪","Wind Shear","風切り"],
["裂橋","Fault Span","裂橋"],
["槍刃日蝕","Blade Eclipse","槍刃の蝕"],
["城垛","Battlements","胸壁"],
["四極日蝕","Polar Eclipse","四極の蝕"],
["歸航翼","Homeward Wing","帰還の翼"],
["閘線掃射","Gate sweep","遮断掃射"],
["逐浪連射","Tide sweep","波状掃射"],
["車道轟炸","Lane bombs","車線爆撃"],
["花瓣散射","Petal fan","花びら弾"],
["水道突刺","Canal rush","水路突進"],
["蜂群夾擊","Pincer sting","挟撃針"],
["電軌點射","Rail burst","軌道連射"],
["雙岸砲擊","Dock barrage","両岸砲撃"],
["吊架重砲","Gantry salvo","吊り砲撃"],
["洞穴回音","Cave echo","反響弾"],
["旋光掃射","Beacon sweep","回転掃射"],
["鏡面狙擊","Mirror shot","鏡面狙撃"],
["側風衝鋒","Gust rush","横風突進"],
["斷橋爆破","Bridge blast","落橋爆破"],
["穿橋衝鋒","Pier rush","橋上突進"],
["城垛齊射","Rampart salvo","城壁斉射"],
["核心封環","Core orbit","炉心包囲"],
["撤離截擊","Interception","撤退阻止"],
["交錯砲火","Crossfire","交差砲火"],
["蜂巢封鎖","Hive blockade","蜂巣封鎖"],
["十字落砲","Cross barrage","十字砲撃"],
["橋心封鎖","Pier blockade","橋上封鎖"],
["核心崩裂","Core rupture","炉心崩壊"],
['炸紅色開關，落閘砸敵','Blast the red switch to drop the barrier','赤いスイッチを爆破して遮断機を落とす'],
['引低飛敵機撞潮線暈眩','Lure low drones into the tide to stun','低空の敵を潮目に誘って気絶させる'],
['黃線車道閃紅後撞擊敵機','Red flashes warn of a strike in the yellow lane','黄線内が赤く点滅した後に敵を攻撃'],
['站進亮起的花亭回血','Heal in the lit rose arbor','光る花壇で回復'],
['踩藍閥冰封橫向水道','Stand on the blue valve to freeze the channel','青い弁に乗って横の水路を凍らせる'],
['踩亮金板充能並干擾蜂后召喚','Charge on gold to delay queen summons','金色の床で充電し女王の召喚を遅らせる'],
['引敵聚到電軌，連鎖放電','Group drones on the rail for chain lightning','敵を電撃レールに集めて連鎖放電'],
['踩綠泵回血，水柱打擊對面','Stand on green to heal and blast the opposite lane','緑のポンプで回復し反対側を放水攻撃'],
['引敵進黃框，紅燈後落錘','Lure drones into yellow. Red warns of impact','黄枠に誘導。赤い光の後に重りが落下'],
['把敵機引到結霜的氣孔','Lure drones to the frosty vent','冷気の噴出口に敵を誘導'],
['踩亮黃光帶累積處決能量','Stand in yellow light to charge finishers','黄色の光に乗ってフィニッシュを充填'],
['移動鏡像紫框灼傷敵機','Move the mirrored purple square to burn drones','鏡映しの紫枠で敵を焼く'],
['躲風牆背面震暈近敵','Stun nearby foes behind the windbreak','風よけの裏で近敵を気絶'],
['靠亮起的防爆板充能','Charge beside the lit blast shield','光る防壁の横で充電'],
['踩金色踏板重擊橋心','Step on gold plates to strike the center','金の床で橋の中央を強打'],
['紅標鎖定後引敵入砲區','Lure foes into the marked strike','赤い照準に敵を誘う'],
['引敵進藍色冷凍環','Lure foes into the blue frost ring','青いリングに敵を誘う'],
['跟著綠燈領取空投','Follow green lights for supply drops','緑の灯を追って補給'],
['潮池與防波堤','Tide pools','潮だまりと防波堤'],['三岔交流道','Interchange','分岐ランプ'],['庭園環廊','Garden arcade','庭園回廊'],
['雙層輸水渠','Aqueduct','二層水路'],['層疊屋脊','Rooftops','連なる屋根'],['貨櫃編組場','Freight yard','コンテナヤード'],
['下沉船塢','Sunken dock','掘込ドック'],['吊臂折梯','Crane gantry','クレーン階段'],['雙洞匯流','Twin caves','双子洞窟'],
['環塔步道','Spiral walk','塔の回廊'],['折光長廊','Prism hall','屈折回廊'],['逆風雙跨','Wind bridges','逆風の二重橋'],
['斷橋檢修層','Service deck','橋下点検路'],['交錯橋墩','Scissor spans','交差橋'],['三座城樓','Watchtowers','三つの望楼'],
['核心雙環','Core rings','炉心の双環'],['撤離跳板','Escape ramps','脱出路'],
['巡邏隊','Patrol','巡回隊'],['增援','Reinforcements','増援'],
['離開探索區後追擊藍車','Chase the van beyond the district','探索エリアを出たら青い車を追え'],
['港印','Harbor seal','港の印'],['捷徑已開啟','Shortcut unlocked','近道が開いた'],
['快速前往第一戰','Skip to first encounter','最初の戦闘までスキップ'],
['第一波後繼續直走，可穿過外牆缺口撤離','After wave one, keep going straight through the breach','第1波の後に直進すると外壁の穴を通れる'],
['沿黃標繞外牆，或走綠框正門穿過缺口','Follow yellow around the wall or take the green gate','黄色の印に沿って外壁を回るか、緑の門を通る'],
['前往出口','Head to the exit','出口へ'],['重力槍投擲擊落','Gravity throw kills','重力銃の投擲撃破'],['擊落鋼盾','Destroy the shield drone','盾機を撃破'],['趁藍盾亮起時冰封','Freeze the blue shield when active','青い盾が光ったら凍結'],['招式條件未達成 · 可重試','Required move missed · Try again','指定技未達成・再挑戦可能'],['外牆缺口仍在，可穿越堡壘返回起點','The breach leads back to the entrance','外壁の穴を通って入口に戻れる'],['橋面斷裂！沿紫色坡道可返回維修棚','Bridge down! Purple ramp to the service bay','橋が崩落！紫の坂から整備場へ'],
['18 章戰役','18-chapter campaign','全18章'],['經典六區','Classic regions','旧版エリア'],
['潮間帶','Tidal flats','潮間帯'],['逆向車流','Oncoming traffic','逆走車線'],['別墅中庭','Villa atrium','別荘の中庭'],['地下水庫','Reservoir','地下貯水池'],['屋頂決戰','Rooftop duel','屋上決戦'],['貨運線','Freight line','貨物線'],['乾船塢','Dry dock','乾ドック'],['吊車決戰','Crane duel','クレーン決戦'],['海蝕洞','Sea caves','海食洞'],['燈塔塔心','Beacon spiral','灯台内部'],['反光鏡室','Mirror room','鏡の間'],['逆風追擊','Headwind chase','逆風の追跡'],['墜橋','Falling bridge','落橋'],['橋墩決戰','Pier duel','橋脚決戦'],['堡壘外牆','Ramparts','城壁'],['核心決戰','Core duel','中枢決戦'],['撤離','Evacuation','撤退'],
['收費站','Toll plaza','料金所'],['車陣','Convoy','車列'],['維修棚','Service bay','整備場'],['橋底','Underpass','橋の下'],['吊臂','Crane','クレーン'],
['前往黃標','Follow the yellow marker','黄色の目印へ'],['先向西到轉角，再沿坡向南','Head west, then south up the ramp','西の角から南の坂を上る'],['挑戰隱藏裂隙','Enter hidden rift','隠し裂け目に挑戦'],['隱藏裂隙','Hidden rift','隠し裂け目'],['前往吊臂出口','Take the crane exit','クレーンの出口へ'],
['敵機來襲，準備迎戰！','Incoming enemies! Prepare for battle!','敵機接近、迎撃準備！'],['這波清完了，喘口氣。','Wave cleared. Take a breather.','この波は終わり。一息つこう。'],['增援來了，注意四周。','Reinforcements incoming. Watch out.','増援接近。周囲に注意。'],['快找掩護，補充體力！','Take cover and recover!','隠れて体力を回復！'],['體力恢復，繼續戰鬥。','Health restored. Keep fighting.','体力回復、戦闘続行。'],['歡迎回來，重新上線。','Welcome back. You are online.','おかえり、戦線復帰。'],['蜂后正在呼叫增援！','Queen is calling reinforcements!','クイーンが増援を要請中！'],['護盾開啟，先別硬打。','Shield up. Hold your fire.','シールド展開中、攻撃を控えて。'],['日蝕會瞬移，小心背後！','Eclipse teleports. Watch your back!','エクリプスが瞬間移動、背後に注意！'],['首領變招了，小心！','Boss changed tactics. Watch out!','ボスの攻撃が変化、注意！'],['首領已擊落，幹得漂亮！','Boss down. Nice work!','ボス撃破、よくやった！'],['油桶要爆了，快退開！','Barrel about to explode. Get back!','ドラム缶が爆発する、離れて！'],
['瞄準預覽爆破範圍 · 留意近距自傷','Aim to preview blast · beware self-damage','照準で爆発範囲を確認 · 自爆に注意'],['按住連射 · 集中火力打碎構件','Hold to fire · break structures','長押しで連射 · 構造物を破壊'],['瞄準收束散射 · 快速破門','Aim to tighten spread · breach doors','照準で拡散を抑え · ドアを破壊'],['瞄準預測兩次反彈','Aim to predict two ricochets','照準で２回の跳弾を予測'],['長按蓄力 · 貫穿多層掩體','Hold to charge · pierce cover','長押しでチャージ · 遮蔽物を貫通'],['拋射後反彈 · 延時爆炸','Bounces after launch · delayed blast','発射後に跳ね返り · 時限爆発'],['瞄準標定 · 最多六枚 · F 依序引爆','Aim to mark · six max · F detonates','照準で設置 · 最大６個 · Fで起爆'],['冰封敵機 · 讓建材變脆','Freeze enemies and weaken structures','敵を凍結 · 建材を脆くする'],['瞄準碎塊抓取 · 再按一次投擲','Aim to grab debris · press again to throw','破片を狙って掴み · 再押しで投げる'],['吸引敵機與碎片 · 瞄準提前引爆','Pull enemies and debris · aim to detonate','敵と破片を吸引 · 照準で起爆'],
['單發紅光，橫移躲避','Single red shot; strafe to dodge','赤い単発弾、横移動で回避'],['快速繞側，連射兩發','Flanks quickly; fires two shots','素早く回り込み、２連射'],['扇形散射，拉開距離','Spread shot; keep your distance','扇状に散弾、距離を取れ'],['遠距狙擊，紫線亮起時快離開','Long-range sniper; avoid the purple line','遠距離狙撃、紫の線から離れろ'],['近身倒數自爆，提前擊落','Explodes up close; shoot it early','接近して自爆、先に撃墜'],['綠光修復附近友軍，優先擊落','Heals allies in green light; prioritize','緑の光で味方を修復、優先撃墜'],['沿預警線衝撞，側跳閃避','Charges along warning line; dodge sideways','予告線に沿って突進、横に回避'],['標記落點後轟炸，離開紅圈','Bombards marked area; leave red circle','着弾地点を爆撃、赤い円から離れろ'],['藍盾亮起時減傷，冰封可破盾','Blue shield reduces damage; freeze to break','青い盾で軽減、凍結で破壊'],['左右掃射五連發，利用掩體','Five-shot sweep; use cover','５連掃射、遮蔽物を利用'],['群體修復，定期增援疾蜂','Heals allies and summons Wasps','範囲修復、定期的に増援'],['瞬移到側面後狙擊','Teleports to flank and snipe','側面に瞬間移動して狙撃'],['雙重爆破，可摧毀掩體','Double blast destroys cover','二重爆破で遮蔽物を破壊'],['召集護衛與散射，半血後加速增援','Summons guards and fires spreads; faster below half health','護衛召喚と散弾、半分以下で増援加速'],['週期護盾與三連炮，半血後追加齊射','Periodic shield and triple cannon; adds volleys below half health','周期的な盾と３連砲、半分以下で一斉射撃'],['瞬移與環形封鎖，半血後追加衝鋒','Teleports and blocks area; charges below half health','瞬間移動と包囲、半分以下で突進'],
['延長完美閃避判定時間 +0.06 秒','Perfect dodge window +0.06 sec','ジャスト回避の受付時間 +0.06秒'],['武器傷害提升 25%','Weapon damage +25%','武器ダメージ +25%'],['受傷時減速 0.9 秒，冷卻 15 秒','Slow time for 0.9 sec on damage; 15 sec cooldown','被弾時に0.9秒スロー、再使用15秒'],['無線電連線中 · 選擇裝備以支援下一場戰鬥','Radio online · select gear for the next fight','無線接続中 · 次の戦闘に備え装備を選択'],['1 / 2 / 3 購買　｜　↑ ↓ 選擇　｜　Enter 確認　｜　Esc 關閉','1 / 2 / 3 Buy　｜　↑ ↓ Select　｜　Enter Confirm　｜　Esc Close','1 / 2 / 3 購入　｜　↑ ↓ 選択　｜　Enter 決定　｜　Esc 閉じる'],
['海岸公路','Coast Road','海岸道路'],['濱海別墅','Coastal Villa','海辺の別荘'],['海岸別墅','Coastal Villa','海辺の別荘'],['港口貨櫃場','Port Containers','港のコンテナ置場'],['懸崖燈塔','Cliff Lighthouse','崖の灯台'],['峭壁高架橋','Cliff Viaduct','断崖の高架橋'],['山頂堡壘','Summit Fortress','山頂の要塞'],['壁掛砲塔','Wall Turret','壁掛け砲塔'],['履帶重裝兵','Tracked Heavy','キャタピラ重装兵'],
['解除封鎖後可使用補給站','Supply station available after clearing lockdown','封鎖解除後に補給所を利用可能'],['青・承重柱　黃・臨界　白・模擬切點　橙・預估連鎖','Cyan: support · Yellow: critical · White: cut · Orange: predicted chain','青:支柱 · 黄:限界 · 白:切断点 · 橙:連鎖予測'],['點擊進入　·　左鍵發射','Click to enter · Left click to fire','クリックで開始 · 左クリックで発射'],['按 A 或 Menu 開始　·　RT 射擊','Press A or Menu · RT to fire','A または Menu で開始 · RT で発射'],['手把已斷線　·　重新連接或點擊繼續','Controller disconnected · reconnect or click to continue','コントローラー切断 · 再接続またはクリック'],['試煉逾時 · 回到裂隙可重試','Trial timed out · return to the rift to retry','試練時間切れ · 裂け目で再挑戦'],['打穿正門，進入客廳','Breach the front door and enter the living room','正面入口を破りリビングへ'],['自由拆除 · 無敵人、無自傷','Free demolition · no enemies or self-damage','自由解体 · 敵と自傷なし'],['防衛模式 · 無人機來襲','Defense mode · drones incoming','防衛モード · ドローン接近'],['先炸開牆面，再瞄準碎塊','Break the wall, then aim at debris','壁を壊してから破片を狙え'],['長按左鍵蓄力投擲碎塊','Hold left click to charge a debris throw','左クリック長押しで破片を投げる'],['坍塌砸暈 · 傷害 ×1.6','Collapse stun · damage ×1.6','崩壊で気絶 · ダメージ ×1.6'],['結構處決 · 回復 35 生命','Structural finisher · restore 35 health','構造フィニッシュ · 体力35回復'],['油桶已點燃 · 快離開！','Barrel lit · get away!','ドラム缶に点火 · 離れろ！'],['已重生 · 4 秒防護','Respawned · 4 sec protection','復活 · ４秒間保護'],['已恢復全部生命','Health fully restored','体力全回復'],
['閃避晶片','Dodge Chip','回避チップ'],['傷害改裝','Damage Mod','ダメージ改造'],['自動慢動作晶片','Auto Slow-Mo','自動スローチップ'],['殘骸補給站','Salvage Station','残骸補給所'],['海岸補給網','COAST SUPPLY','海岸補給網'],['關閉補給站','Close supply station','補給所を閉じる'],['可用殘骸點數','Available salvage','所持残骸ポイント'],['此裝備已安裝。','Already installed.','この装備は設置済み。'],['殘骸點數不足，繼續收集補給。','Not enough salvage. Keep collecting.','残骸ポイント不足。集め続けよう。'],['已安裝。',' installed.','を設置しました。'],['已裝備','Equipped','装備済'],
['火箭筒','Rocket','ロケット砲'],['步槍','Rifle','ライフル'],['霰彈槍','Shotgun','ショットガン'],['跳彈槍','Ricochet','跳弾銃'],['磁軌槍','Railgun','レールガン'],['榴彈炮','Grenade','グレネード砲'],['黏彈槍','Sticky Gun','粘着弾銃'],['冷凍槍','Freeze Gun','冷凍銃'],['重力槍','Gravity Gun','重力銃'],['奇點炮','Singularity','特異点砲'],
['哨兵','Sentry','セントリー'],['疾蜂','Wasp','ワスプ'],['散彈手','Scatter','散弾兵'],['長針','Needle','ニードル'],['火螢','Firefly','ホタル'],['補綴者','Mender','メンダー'],['飛刃','Blade','ブレード'],['迫擊手','Mortar','迫撃兵'],['鋼盾','Aegis','アイギス'],['雷翅','Thunderwing','サンダーウィング'],['織巢者','Weaver','ウィーバー'],['幻影','Phantom','ファントム'],['破城者','Breacher','ブリーチャー'],['蜂后','Queen','クイーン'],['鐵堡','Fortress','フォートレス'],['日蝕','Eclipse','エクリプス'],['小怪','Minions','ザコ'],['菁英','Elite','エリート'],['首領','Boss','ボス'],
['斷層裂隙','Fault Rift','断層の裂け目'],['庭院','Courtyard','庭'],['客廳','Living Room','リビング'],['屋頂','Rooftop','屋上'],['礫岩','Stone','石'],['青銅','Bronze','銅'],['精鋼','Steel','鋼'],['黃金','Gold','金'],['白金','Platinum','プラチナ'],['純白金','Pure Platinum','ピュアプラチナ'],['第一章完成','Chapter 1 Complete','第１章クリア'],['解除封鎖','Lockdown cleared','封鎖解除'],['章節完成','Chapter complete','章クリア'],['補給站可用','Supply station available','補給所利用可能'],['挑戰斷層裂隙','Challenge the Fault Rift','断層の裂け目に挑戦'],['前院黃標按','At the yellow marker press','前庭の黄色い印で'],['登頂','to reach roof','で屋上へ'],['返回屋頂','to return to roof','で屋上に戻る'],['限時清場','Clear the area'],['消滅敵機','Eliminate enemies','敵機を撃破'],['未完成','Incomplete','未完了'],['完成','Complete','完了'],['裂隙','Rift','裂け目'],['受傷','Damage','被ダメージ'],['連段','Combo','コンボ'],
['敵機圖鑑','Enemy Guide','敵機図鑑'],['放開 Tab 繼續','Release Tab to resume','Tabを離して再開'],['放開 View 繼續','Release View to resume','Viewを離して再開'],['第一人稱','First Person','一人称'],['第三人稱','Third Person','三人称'],['正在建造別墅…','Building villa…','別荘を建設中…'],['九波完成','All nine waves cleared','全９波クリア'],['下載戰報','Download report','戦闘記録を保存'],['戰報','Report','戦闘記録'],['放開','Release','離す'],['重玩','Replay','再挑戦'],['收起','Close','閉じる'],['重建','Rebuild','再建'],['圖鑑','Guide','図鑑'],['章節','Chapter','章'],['街機','Arcade','アーケード'],['靜音','Mute','消音'],['音效開啟','Sound on','サウンドオン'],['震動與後座力','Vibration and recoil','振動と反動'],['震動','Vibration','振動'],['標準','Normal','標準'],['輕微','Low','弱'],['關閉','Off','オフ'],['啟動失敗','Startup failed','起動失敗'],['戰區音效解碼失敗','Failed to decode battle audio','戦闘音声のデコード失敗'],['語音解碼失敗','Failed to decode voice','音声のデコード失敗'],['音效解碼失敗','Failed to decode audio','効果音のデコード失敗'],
['大規模坍塌','Mass collapse','大規模崩壊'],['最大連鎖坍塌','Max chain collapse','最大連鎖崩壊'],['結構處決','Finisher','構造フィニッシュ'],['交替攻擊','Weapon swap','武器切替攻撃'],['極限閃避','Perfect dodge','ジャスト回避'],['飛片','Debris','破片'],['油桶','Barrel','ドラム缶'],['擊落','Down','撃墜'],['命中','Hit','命中'],['連鎖','Chain','連鎖'],['暈眩','Stunned','気絶'],['護盾','Shield','シールド'],['第二階段','Phase 2','第２段階'],['第一階段','Phase 1','第１段階'],['進入第二階段','enters phase 2','第２段階へ'],['補給冷卻','Supply cooldown','補給再使用'],['補滿生命','Heal fully','体力全回復'],['倒數','Countdown','カウントダウン'],['點燃','Ignite','点火'],['引爆','Detonate','起爆'],['自由拆除','Free demolition','自由解体'],['無敵','Invincible','無敵'],['封鎖戰','Lockdown','封鎖戦'],['自由探索','Free roam','自由探索'],['下一波','Next wave','次の波'],['防衛模式','Defense','防衛モード'],['防衛','Defense','防衛'],['剩','Left ','残り'],['生命','HP','体力'],['處決','Finish','フィニッシュ'],['蓄力','Charge','チャージ'],['殘骸','Salvage','残骸'],['按下 LS','Press LS','LSを押す'],['補給','Supply','補給'],['進行中','In progress','進行中'],['建築拆除率','Building destroyed','建物破壊率'],['作戰時間','Battle time','戦闘時間'],['評級','Rank','ランク'],['尚未開火','No shots fired','未発砲'],['別墅種子','Villa seed','別荘シード'],['第一章','Chapter 1','第１章'],['斷層','FAULT','断層'],['射擊','Fire','射撃'],['左鍵','Left click','左クリック'],['右鍵','Right click','右クリック'],['瞄準','Aim','照準'],['快切','Quick swap','クイック切替'],['輪盤','Wheel','ホイール'],['掃描','Scan','スキャン'],['移動','Move','移動'],['視角','Look','視点'],['按下','Press','押す'],['閃避','Dodge','回避'],['跑','Run','走る'],['跳','Jump','ジャンプ'],['互動','Interact','操作'],['切視角','Change view','視点切替'],['切換模式','Change mode','モード切替'],['換武器','Swap weapon','武器切替'],['滾輪','Wheel','ホイール'],['模式','Mode','モード'],['暫停','Pause','一時停止'],['按住','Hold','長押し'],['第','Wave ','第'],['波','', '波'],['架','', '機'],['塊',' pieces','個'],['秒',' sec','秒'],['分',' min','分'],['點',' pts','点']
];
entries.push(['海岸戰區','Coastal Warzone','海岸戦区'],['戰術地圖','Tactical Map','戦術マップ'],['黑盒','Black Box','ブラックボックス'],['已收集','Collected','回収済み'],['未解鎖','Locked','未解放'],['前往下一區','Go to next area','次のエリアへ'],['進入黃標','Enter yellow marker','黄色い印に入る'],['切換語言','Change language','言語切替'],['前往','Go to','向かう'],['滑索','Zipline','ジップライン'],['挑戰','Challenge','挑戦'],['通關','Cleared','クリア']);
entries.find(row=>row[0]==='限時清場')[2]='制限時間内に一掃';
entries.push(['語言','Language','言語'],['返回','Back','戻る'],['打掉砲塔背後的牆面，讓它墜毀','Break the supporting wall to drop the turret','背後の壁を壊して砲塔を落とす'],['炸穿腳下樓板，利用落差造成傷害','Break its floor to deal fall damage','床を壊し落下ダメージを与える'])
let stored
try{stored=localStorage.getItem('htgame-language')}catch{}
entries.push(
 ['Y 切換模式　X 戰報 PNG　→ 語言','Y Mode   X Report PNG   → Language','Y モード　X 戦績 PNG　→ 言語'],
 ['← → 選擇　A 確認　B 取消','← → Select   A Confirm   B Cancel','← → 選択　A 決定　B 戻る'],
 ['要離開目前模式嗎？','Leave this mode?','現在のモードを終了しますか？'],
 ['切換後會重開關卡，當局破壞與戰績將清除。','Switching restarts the level and clears this run’s damage and score.','切り替えると現在の破壊状況とスコアがリセットされます。'],
 ['取消','Cancel','キャンセル'],['切換並重開','Switch and restart','切り替えて再開'],
 ['已送出戰報 PNG 下載請求','PNG report download requested','戦績 PNG のダウンロードを開始しました'],
 ['末戰練習','Boss practice','ボス練習'],['不計入戰役進度','Campaign progress is unaffected','戦役の進行には影響しません'],['下一場','Next fight','次の戦闘'],['返回戰役','Return to campaign','戦役に戻る'],['首領音訊載入失敗','Boss audio failed to load','ボス音声の読み込み失敗'],
 ['按住 Tab','Hold Tab','Tab 長押し']
)
export let lang=['zh','en','ja'].includes(stored)?stored:'zh'
const dictionary=new Map(entries.map(row=>[row[0],row]))
const pattern=new RegExp([...dictionary.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
export function tr(value){
 let text=String(value);
 if(lang==='zh')return text;
 return text.replace(pattern,match=>dictionary.get(match)[lang==='en'?1:2]??dictionary.get(match)[1]);
}
export function language(){
 const css=document.createElement('style')
 document.head.appendChild(css)
 const title=document.title
 // Retain the original text so repeated language changes never translate a translation.
 const originals=new WeakMap()
 function render(node,key,value,set){
  let fields=originals.get(node)
  if(!fields)originals.set(node,fields=new Map())
  const prev=fields.get(key)
  const source=prev?.output===value?prev.source:value
  const output=tr(source)
  fields.set(key,{source,output})
  if(value!==output)set(output)
 }
 function translate(node){
  if(node.nodeType===Node.TEXT_NODE){
   render(node,'text',node.nodeValue,v=>node.nodeValue=v)
   return
  }
  if(node.nodeType!==Node.ELEMENT_NODE||/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(node.tagName))return
  for(const attr of ['title','aria-label','placeholder'])if(node.hasAttribute(attr))
   render(node,attr,node.getAttribute(attr),v=>node.setAttribute(attr,v))
  for(const child of node.childNodes)translate(child)
 }
 const observer=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='childList'){for(const node of r.addedNodes)translate(node)}
   else translate(r.target)
  }
 })
 function refresh(){
  observer.disconnect()
  document.documentElement.lang=lang==='zh'?'zh-Hant':lang
  document.title=tr(title)
  css.textContent=lang==='zh'?'':`#radio:before{content:${JSON.stringify(lang==='en'?'RADIO':'通信')} !important}.fault #power:before{content:${JSON.stringify(lang==='en'?'FAULT TIME ':'断層時間 ')} !important} footer,#mix,#padKeys,#padMix{letter-spacing:0;font-size:clamp(9px,1vw,13px)} #medal:not([hidden]){white-space:normal;max-width:90vw} .supply-panel{max-height:90vh;overflow:auto}`;
  translate(document.body)
  if(lang!=='zh')observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']})
 }
 function cycle(){
  lang=({zh:'en',en:'ja',ja:'zh'})[lang]
  try{localStorage.setItem('htgame-language',lang)}catch{}
  refresh()
 }
 refresh()
 addEventListener('keydown',e=>{
  if(e.code!=='KeyL'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable)return
  cycle()
 })
 return cycle
}
