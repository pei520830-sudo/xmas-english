import {backend,errText} from './be.js';import {T,esc,slug,COLORS,bgOf} from './lib.js';
const $=i=>document.getElementById(i);// 年級版老師端：一堂課有一個總房間 G5-房號，每個單元是 G5-房號-單元
const GR=document.body.dataset.g,GN=GR==='5'?'五年級':'六年級',ST=T.filter(t=>t.g===GN+'課本單元');
let be,code='',A={},cur='',D={},off={},open=false,sure='';
const base=c=>`kanban/G${GR}-${c}`,Q=p=>`${base(code)}/${p}`,RU=(u,p)=>`${base(code)}-${u}/${p}`,R=p=>RU(cur,p),list=()=>(A.ses?.meta?.list||'').split('|').filter(Boolean),K=p=>`style="--c:${COLORS[p.color]||COLORS[0]}"`,fail=x=>$('te').textContent=errText(x),run=f=>{$('te').textContent='';return f.catch(fail)};
$('gate').style.backgroundImage=bgOf(GR==='5'?'castle':'balloon');
const metaOf=(t,o)=>{return{b:slug(t),title:t.title,desc:t.desc,starter:t.starter,words:t.words||'',cols:(t.cols||[]).join('|'),layout:t.layout,theme:t.theme,open:o,at:be.now}};
const stop=()=>{Object.values(off).forEach(f=>f());off={}};
const lobby=async()=>{stop();code='';A={};D={};cur='';sure='';document.body.classList.remove('show');$('sm').textContent='投影模式';$('app').hidden=true;$('gate').hidden=false;$('login').hidden=true;$('lobby').hidden=false;$('ge').textContent='';
 try{const a=await be.get('kanban')||{},re=new RegExp(`^G${GR}-(\\d{4})$`);$('rooms').innerHTML=Object.entries(a).filter(([c,r])=>re.test(c)&&r?.meta).sort((x,y)=>y[1].meta.at-x[1].meta.at).map(([k,r])=>{const c=k.match(re)[1],n=Object.entries(a).filter(([x])=>x.startsWith(k+'-')).reduce((s,[,v])=>s+Object.keys(v.wall||{}).length,0);return`<p><span><b>${c}</b> ${new Date(r.meta.at).toLocaleDateString('zh-TW')}，${n} 張卡片</span><button class="q" data-g="${c}">繼續</button><button class="q" data-x="${c}">刪除</button></p>`}).join('')||'<p>還沒有上過課。</p>'}catch(x){$('ge').textContent=errText(x)}};
const enter=c=>{stop();code=c;A={};D={};cur='';open=false;$('gate').hidden=true;$('app').hidden=false;$('cn').textContent=c;$('te').textContent='';
 off.net=be.conn(c=>{clearTimeout(window.nt);if(c)$('net').hidden=true;else window.nt=setTimeout(()=>$('net').hidden=false,3000)});
 off.ses=be.on(base(c),v=>{if(!v?.meta)return lobby();A.ses=v;const l=list();if(!l.includes(cur))cur=l[0];for(const k in off)if(k.startsWith('u:')&&!l.includes(k.slice(2))){off[k]();delete off[k];delete A[k.slice(2)]}
  for(const u of l)if(!off['u:'+u])off['u:'+u]=be.on(`${base(c)}-${u}`,v=>{if(v?.meta)A[u]=v;else delete A[u];draw()},fail);draw()},fail)};
const waits=(d,b)=>Object.values(d?.inbox||{}).flatMap(o=>Object.values(o||{})).filter(p=>p.st==='wait').length;
const pend=()=>Object.entries(D.inbox||{}).flatMap(([u,o])=>Object.entries(o||{}).map(([id,p])=>({...p,u,id}))).filter(p=>p.st==='wait'&&p.b===D.meta.b).sort((a,b)=>a.at-b.at);
const draw=()=>{if(!A.ses)return;$('units').innerHTML=T.filter(t=>list().includes(slug(t))).map(t=>{const u=slug(t),n=waits(A[u]);return`<button class="q" data-u="${u}" aria-pressed="${u===cur}">${esc(t.u?t.u.slice(4):t.title)}${n?`（${n} 張待核准）`:''}</button>`}).join('');D=A[cur]||{};const m=D.meta;if(!m)return;$('tt').textContent=m.title;$('td').textContent=[m.desc,m.starter].filter(Boolean).join('｜');$('pa').textContent=A.ses.meta.open?'暫停貼文':'開放貼文';
 const bg=bgOf(m.theme);if($('wall').dataset.k!==m.theme){$('wall').dataset.k=m.theme;$('wall').style.backgroundImage=bg}
 const me=Object.entries(A.ses.members||{}).filter(([u])=>!A.ses.kicked?.[u]).sort((a,b)=>a[1].seat-b[1].seat),cnt={};me.forEach(([,x])=>cnt[x.seat]=(cnt[x.seat]||0)+1);
 $('seats').innerHTML=`<span>已進入 ${me.length} 人</span>`+me.map(([u,x])=>`<button class="q" data-k="${esc(u)}">${sure===u?`確定請 ${+x.seat} 號離開？`:`${+x.seat} 號${cnt[x.seat]>1?'（重複）':''}`}</button>`).join('')+(Object.keys(A.ses.kicked||{}).length?'<button class="q" id="uk">讓離開的人可以再進來</button>':'');
 const w=pend();$('pend').innerHTML=`<b>等待核准 ${w.length} 張</b> `+(w.length?`<button class="q" id="po">${open?'收起':'查看'}</button> <button class="q" id="pall">${sure==='all'?'確定全部核准？':'全部核准'}</button>`:'')+(open?w.map(p=>`<div class="card" ${K(p)}><div><p>${esc(p.text)}</p><small>${+p.seat} 號</small></div><button data-o="${esc(p.id)}">核准</button><button class="q" data-b="${esc(p.id)}">請學生再改</button></div>`).join(''):'');
 const ws=Object.entries(D.wall||{}).filter(([,p])=>p.b===m.b).sort((a,b)=>m.layout==='line'?a[1].at-b[1].at:b[1].at-a[1].at),h=a=>a.map(([id,p])=>`<div class="card" ${K(p)}><p>${esc(p.text)}</p><small>${+p.seat} 號，${Object.keys(D.likes?.[id]||{}).length} 個讚</small><div class="row ctl"><button class="q" data-h="${esc(id)}">取下</button></div></div>`).join(''),cs=(m.cols||'').split('|').filter(Boolean);
 $('wall').innerHTML=cs.length?'<div class="g">'+cs.map((c,i)=>`<div><h3>${esc(c)}</h3>${h(ws.filter(([,p])=>p.col===i))}</div>`).join('')+'</div>':`<div class="w">${h(ws)}</div>`};
const approve=ps=>{const o={};for(const p of ps){o[R(`inbox/${p.u}/${p.id}/st`)]='ok';o[R('wall/'+p.id)]={seat:p.seat,text:p.text,col:p.col,color:p.color,b:p.b,at:p.at,by:p.u}}return run(be.update(o))};
$('in').onclick=async()=>{$('ge').textContent='';try{await be.teacher();await lobby()}catch(x){$('ge').textContent=errText(x)}};
const every=f=>{const o={};f(o,Q);for(const u in A)if(u!=='ses')f(o,p=>RU(u,p));return run(be.update(o))};
$('new').onclick=async()=>{$('new').disabled=true;try{let c;do c=String(1000+Math.floor(Math.random()*9000));while(await be.get(base(c)+'/meta/list'));const o={[base(c)+'/meta']:{title:GN,list:ST.map(slug).join('|'),open:true,at:be.now}};for(const t of ST)o[`${base(c)}-${slug(t)}/meta`]=metaOf(t,true);await be.update(o);enter(c);qr()}catch(x){$('ge').textContent=errText(x)}finally{$('new').disabled=false}};
$('rooms').onclick=async e=>{const d=e.target.dataset;try{if(d.g){const l=(await be.get(base(d.g)+'/meta/list')||'').split('|').filter(Boolean),o={[base(d.g)+'/meta/at']:be.now};for(const u of l)o[`${base(d.g)}-${u}/meta/at`]=be.now;await be.update(o);enter(d.g)}
 if(d.x){if(sure!==d.x){sure=d.x;e.target.textContent='確定刪除？無法復原';return}sure='';const a=await be.get('kanban')||{},k=`G${GR}-${d.x}`,o={};for(const c in a)if(c===k||c.startsWith(k+'-'))o['kanban/'+c]=null;await be.update(o);lobby()}}catch(x){$('ge').textContent=errText(x)}};
$('units').onclick=e=>{const u=e.target.dataset.u;if(u){cur=u;open=false;sure='';draw()}};
$('pk').onclick=()=>{const l=list(),h=(n,a)=>`<h3>${n}</h3>`+a.map(t=>`<label class="ck"><input type="checkbox" value="${slug(t)}" ${l.includes(slug(t))?'checked':''}>${esc((t.u?t.u.slice(4)+'：':'')+t.title)}</label>`).join('');$('pl').innerHTML=h(GN+'課本單元',ST)+h('主題看板',T.filter(t=>t.g==='主題看板'));$('pe').textContent='';$('pick').showModal()};
$('px').onclick=()=>$('pick').close();
$('pf').onsubmit=async e=>{e.preventDefault();const on=[...$('pl').querySelectorAll(':checked')].map(x=>x.value),was=list(),op=A.ses.meta.open;if(!on.length){$('pe').textContent='至少要開放一個。';return}
 const o={[Q('meta/list')]:on.join('|')};for(const u of on)if(!was.includes(u))o[RU(u,'meta')]=metaOf(T.find(t=>slug(t)===u),op);for(const u of was)if(!on.includes(u))o[RU(u,'meta/open')]=false;for(const k of Object.keys(A.ses.kicked||{}))for(const u of on)o[RU(u,'kicked/'+k)]=true;
 try{await be.update(o);$('pick').close()}catch(x){$('pe').textContent=errText(x)}};
$('seats').onclick=e=>{const k=e.target.dataset.k;if(e.target.id==='uk')return every((o,p)=>o[p('kicked')]=null);if(!k)return;if(sure!==k){sure=k;draw();return}sure='';every((o,p)=>{o[p('kicked/'+k)]=true;o[p('members/'+k)]=null})};
$('pend').onclick=e=>{const d=e.target.dataset,i=e.target.id,p=pend().find(p=>p.id===(d.o||d.b));if(i==='po'){open=!open;draw()}if(i==='pall'){if(sure!=='all'){sure='all';draw()}else{sure='';approve(pend())}}if(p&&d.o)approve([p]);if(p&&d.b)run(be.set(R(`inbox/${p.u}/${p.id}/st`),'back'))};
$('wall').onclick=e=>{const id=e.target.dataset.h,p=D.wall?.[id];if(p){const o={[R('wall/'+id)]:null,[R('likes/'+id)]:null};if(D.inbox?.[p.by]?.[id])o[R(`inbox/${p.by}/${id}/st`)]='back';run(be.update(o))}};
$('pa').onclick=()=>{const v=!A.ses.meta.open;every((o,p)=>o[p('meta/open')]=v)};
$('sm').onclick=()=>{const s=document.body.classList.toggle('show');$('sm').textContent=s?'結束投影':'投影模式'};$('ex').onclick=lobby;
const qr=()=>{const u=new URL(`./grade${GR}.html?r=${code}`,location.href).href,q=qrcode(0,'M');q.addData(u);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:8,margin:16,scalable:true});$('qn').textContent=code;$('qu').textContent=u;$('qd').showModal()};
$('code').onclick=qr;$('qx').onclick=()=>$('qd').close();
$('in').disabled=true;try{be=await backend();$('in').disabled=false;if(be.isTeacher())await lobby()}catch(x){$('ge').textContent=errText(x)}
