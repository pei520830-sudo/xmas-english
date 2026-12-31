import {mats} from './grade-mats.js';import {backend,errText} from './be.js';import {T,slug,esc,COLORS,bgOf} from './lib.js';
// 年級版學生端：先進入房間，再自己選單元。每個單元是資料庫裡獨立的一間：G5-房號-單元
const GR=document.body.dataset.g;
const $=i=>document.getElementById(i);let be,uid,code='',seat=0,meta=null,inbox={},wall={},likes={},edit='',seen='',off=[],main=[],ses=null,unit='';
const Q=p=>`kanban/G${GR}-${code}/${p}`,R=p=>`kanban/G${GR}-${code}-${unit}/${p}`,K=p=>`style="--c:${COLORS[p.color]||COLORS[0]}"`,byNew=o=>Object.entries(o||{}).filter(([,p])=>p?.b===meta?.b).sort((a,b)=>b[1].at-a[1].at);
$('gate').style.backgroundImage=bgOf(GR==='5'?'castle':'balloon');$('js').innerHTML='<option value="">請選擇</option>'+Array.from({length:GR==='5'?8:11},(_,i)=>`<option value="${i+1}">${i+1} 號</option>`).join('');$('js').required=true;
$('cc').innerHTML=COLORS.map((c,i)=>`<input type="radio" name="c" id="c${i}" value="${i}" style="--c:${c}" aria-label="顏色 ${i+1}" ${i?'':'checked'}>`).join('');
$('jc').value=(new URLSearchParams(location.search).get('r')||'').replace(/\D/g,'').slice(0,4);
const reset=()=>{edit='';$('sx').value='';$('se').textContent='';$('go').textContent='送出給老師'};
const back=m=>{off.forEach(f=>f());off=[];meta=null;unit='';inbox={};wall={};likes={};seen='';reset();$('work').hidden=true;$('choose').hidden=false;$('menu').hidden=true;$('cm').textContent=m||'點一張圖卡，開始寫句子。寫完可以再換別的單元。'};
const leave=m=>{back();main.forEach(f=>f());main=[];ses=null;$('app').hidden=true;$('gate').hidden=false;$('je').textContent=m||''};
const draw=()=>{if(!meta)return;const cols=(meta.cols||'').split('|').filter(Boolean);
 if(seen!==meta.b){seen=meta.b;reset();$('sh').textContent=meta.title;$('sd').textContent=meta.desc||'';
  $('st').innerHTML=(meta.starter||'').split(' / ').filter(Boolean).map(x=>`<button type="button">${esc(x)}</button>`).join('');
  const w=(meta.words||'').split('|').filter(Boolean);$('wb').hidden=!w.length;$('sw').innerHTML=w.map(x=>{const[e,z]=x.split('=');return`<button type="button" data-w="${esc(e)}">${esc(e)} ${esc(z)}</button>`}).join('');
  $('sc').dataset.k='-'}
 if($('sc').dataset.k!==cols.join('|')){const v=+$('sc').value||0;$('sc').dataset.k=cols.join('|');$('scl').hidden=!cols.length;$('sc').innerHTML=cols.map((c,i)=>`<option value="${i}">${esc(c)}</option>`).join('');if(cols.length)$('sc').value=Math.min(v,cols.length-1)}
 $('smb').hidden=!mats($('sm'),meta.mats);
 $('lock').hidden=!!meta.open;$('go').disabled=!meta.open;
 const n=id=>Object.keys(likes[id]||{}).length;
 $('mine').innerHTML=byNew(inbox).filter(([,p])=>p.seat===seat).map(([id,p])=>`<div class="card" ${K(p)}><p>${esc(p.text)}</p><small>${{wait:'等老師看',ok:`已貼上大螢幕，${n(id)} 個讚`,back:'老師請你再改一下'}[p.st]||''}</small>${p.st==='ok'?'':`<div class="row"><button class="q" data-e="${esc(id)}">修改</button><button class="q" data-d="${esc(id)}">收回</button></div>`}</div>`).join('')||'<p>還沒有卡片，寫下第一句吧。</p>';
 $('peer').innerHTML=byNew(wall).filter(([id])=>!inbox[id]).map(([id,p])=>`<div class="card" ${K(p)}><p>${esc(p.text)}</p><small>${+p.seat} 號</small><div class="row"><button class="q" data-l="${esc(id)}">${likes[id]?.[uid]?'已讚':'讚'} ${n(id)}</button></div></div>`).join('')||'<p>老師核准後，同學的卡片會出現在這裡。</p>'};
$('jf').onsubmit=async e=>{e.preventDefault();$('jb').disabled=true;$('je').textContent='連線中…';
 try{be??=await backend();uid=await be.student();code=$('jc').value.trim();seat=+$('js').value;
  if(!/^\d{4}$/.test(code)||!await be.get(Q('meta/list'))){$('je').textContent='找不到這個房號，再看一次老師的螢幕。';return}
  const out='老師請你先離開，請舉手告訴老師。';if(await be.get(Q('kicked/'+uid))){$('je').textContent=out;return}
  await be.set(Q('members/'+uid),{seat,at:be.now});
  $('je').textContent='';$('gate').hidden=true;$('app').hidden=false;$('who').textContent=`${seat} 號同學`;back();
  const bad=()=>leave('連線中斷了，請重新進入。');
  main=[be.on(Q('meta'),v=>{if(!v)return leave('老師已經結束這堂課。');ses=v;tiles();if(unit&&!list().includes(unit))back('老師收起了剛才的單元，請選別的。')},bad),be.on(Q('kicked/'+uid),v=>{if(v)leave(out)},bad),be.conn(c=>{clearTimeout(window.nt);if(c)$('net').hidden=true;else window.nt=setTimeout(()=>$('net').hidden=false,3000)})];
 }catch(x){$('je').textContent=/permission/i.test(String(x?.code||x?.message))?'這個房間已經過期，請老師重新開啟。':errText(x)}finally{$('jb').disabled=false}};
const list=()=>(ses?.list||'').split('|');
const tiles=()=>{$('tiles').innerHTML=T.filter(t=>list().includes(slug(t))).map(t=>`<button class="tile" data-u="${slug(t)}"><i data-th="${t.theme}"></i><span>${esc(t.u?t.u.slice(4):'主題活動')}</span><b>${esc(t.title)}</b><span>${esc(t.desc)}</span></button>`).join('');$('tiles').querySelectorAll('i').forEach(e=>e.style.backgroundImage=bgOf(e.dataset.th))};
$('tiles').onclick=async e=>{const b=e.target.closest('[data-u]');if(!b||unit)return;unit=b.dataset.u;const me=unit;$('cm').textContent='開啟中…';
 try{await be.set(R('members/'+uid),{seat,at:be.now});if(unit!==me)return;$('choose').hidden=true;$('work').hidden=false;$('menu').hidden=false;scrollTo(0,0);
  const bad=()=>back('這個單元打不開，請再選一次。');
  off=[be.on(R('meta'),v=>{if(!v)return back('這個單元已經關閉，請選別的。');meta=v;draw()},bad),be.on(R('inbox/'+uid),v=>{inbox=v||{};draw()},bad),be.on(R('wall'),v=>{wall=v||{};draw()},bad),be.on(R('likes'),v=>{likes=v||{};draw()},bad)];
 }catch(x){back(errText(x))}};
$('menu').onclick=()=>{if($('sx').value.trim()&&!$('menu').dataset.y){$('menu').dataset.y=1;$('menu').textContent='句子還沒送出，確定換？';setTimeout(()=>{delete $('menu').dataset.y;$('menu').textContent='換單元'},4000);return}delete $('menu').dataset.y;$('menu').textContent='換單元';back()};
$('out').onclick=()=>{const p=Q('members/'+uid);leave();be.set(p,null).catch(()=>{})};
$('st').onclick=e=>{const b=e.target.closest('button');if(b){$('sx').value=b.textContent;$('sx').focus()}};
$('sw').onclick=e=>{const w=e.target.closest('button')?.dataset.w;if(!w)return;const v=$('sx').value;$('sx').value=(v.includes('___')?v.replace('___',()=>w):(v?v.trimEnd()+' ':'')+w).slice(0,160)};
$('sf').onsubmit=async e=>{e.preventDefault();const v=$('sx').value.trim();if(!v||v.includes('___')){$('se').textContent=v?'還有空格沒有填完。':'先寫一個句子。';return}
 $('se').textContent='';$('go').disabled=true;const id=edit||'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 try{await be.set(R(`inbox/${uid}/${id}`),{seat,text:v,col:+$('sc').value||0,color:+document.querySelector('[name=c]:checked').value,b:meta.b,st:'wait',at:be.now});reset()}catch(x){$('se').textContent=errText(x)}finally{$('go').disabled=!meta?.open}};
$('mine').onclick=async e=>{const d=e.target.dataset;if(d.e){const p=inbox[d.e];if(!p)return;edit=d.e;$('sx').value=p.text;if($('sc').options.length)$('sc').value=Math.min(p.col,$('sc').options.length-1);$('c'+(COLORS[p.color]?p.color:0)).checked=true;$('go').textContent='改好了，再送出';$('sx').focus()}if(d.d){if(edit===d.d)reset();try{await be.set(R(`inbox/${uid}/${d.d}`),null)}catch(x){$('se').textContent=errText(x)}}};
$('peer').onclick=e=>{const id=e.target.dataset.l;if(id)be.set(R(`likes/${id}/${uid}`),likes[id]?.[uid]?null:true).catch(x=>$('se').textContent=errText(x))};
