// 英語教學看板：Firebase 連線。只使用資料庫的 kanban 區，不會碰到其他遊戲的資料。
import {firebaseConfig,TEACHER_EMAIL} from '../config.js';
export async function backend(){
 if(window.__BE)return window.__BE;
 const b='https://www.gstatic.com/firebasejs/10.12.2/';
 const [a,A,D]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-database.js'].map(x=>import(b+x)));
 const app=a.initializeApp(firebaseConfig),auth=A.getAuth(app),db=D.getDatabase(app),r=p=>D.ref(db,p);
 await auth.authStateReady();
 return{
  isTeacher:()=>auth.currentUser?.email===TEACHER_EMAIL,
  teacher:async()=>{const u=(await A.signInWithPopup(auth,new A.GoogleAuthProvider())).user;if(u.email!==TEACHER_EMAIL){await A.signOut(auth);throw new Error('not-teacher')}},
  student:async()=>{if(!auth.currentUser)await A.signInAnonymously(auth);return auth.currentUser.uid},
  get:async p=>(await D.get(r(p))).val(),set:(p,v)=>D.set(r(p),v),update:o=>D.update(D.ref(db),o),
  on:(p,f,e)=>D.onValue(r(p),s=>f(s.val()),e),conn:f=>D.onValue(r('.info/connected'),s=>f(!!s.val())),now:D.serverTimestamp()};
}
export const errText=e=>{const c=String(e?.code||e?.message||e);
 return /popup-blocked/.test(c)?'瀏覽器擋住了登入視窗，請允許彈出式視窗後再按一次。':/popup-closed|cancelled/.test(c)?'登入視窗已關閉，請再按一次。':/not-teacher/.test(c)?'這不是老師的 Google 帳號，請換一個帳號登入。':/permission/i.test(c)?'沒有權限，可能是老師已暫停貼文，或房間已經關閉。':'連線失敗，請檢查網路後再試。'};
