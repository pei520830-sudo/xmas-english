// 老師的教材：圖片（縮小後的 data URL）和講義連結，存在單元的 meta/mats
import {esc} from './lib.js';
const ok=x=>x&&(x.k==='img'?/^data:image\/jpeg;base64,/.test(x.src):/^https:\/\//.test(x.src));
let seen=new WeakMap;
export const mats=(box,o,edit)=>{const a=Object.entries(o||{}).filter(([,x])=>ok(x)).sort((p,q)=>p[1].at-q[1].at),k=a.map(([i])=>i).join();if(seen.get(box)===k)return a.length;seen.set(box,k);
 box.innerHTML=a.map(([i,x])=>`<figure>${x.k==='img'?`<button type="button" class="im" aria-label="放大 ${esc(x.name)}"><img alt="${esc(x.name)}" src="${esc(x.src)}"></button>`:`<a href="${esc(x.src)}" target="_blank" rel="noopener">打開講義</a>`}<div>${esc(x.name)}</div>${edit?`<button type="button" class="q ctl" data-mx="${esc(i)}">拿掉</button>`:''}</figure>`).join('');return a.length};
const $=i=>document.getElementById(i);
document.addEventListener('click',e=>{const i=e.target.closest('.im')?.querySelector('img');if(i){$('bi').src=i.src;$('bi').alt=$('bn').textContent=i.alt;$('big').showModal()}});$('bx').onclick=()=>$('big').close();
export const small=async f=>{const i=await createImageBitmap(f),k=Math.min(1,1000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,i.width*k);c.height=Math.max(1,i.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75)};
