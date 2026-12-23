const $=id=>document.getElementById(id);
let token=sessionStorage.getItem('t'),history=[],pdf=null;
const show=()=>{$('login').hidden=!!token;$('app').hidden=!token;dispatchEvent(new Event('auth'))};
async function api(path,body){
  const r=await fetch('/api/'+path,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({error:'Server error or timeout. Try again.'}));
  if(r.status===401&&path!=='login'){logout()}
  if(!r.ok)throw new Error(d.error);
  return d;
}
function add(text,cls=''){const d=document.createElement('div');d.className='msg '+cls;d.textContent=text;$('log').append(d);d.scrollIntoView();return d}
function logout(){token=null;sessionStorage.clear();reset();show()}
function reset(){history=[];pdf=null;$('file').value='';$('log').innerHTML='';speechSynthesis.cancel()}
$('enter').onclick=async()=>{if(!$('adult').checked){$('err').textContent='This site is only for people aged 18 or older.';return}try{token=(await api('login',{name:$('name').value,code:$('code').value})).token;sessionStorage.setItem('t',token);$('err').textContent='';show()}catch(e){$('err').textContent=e.message}};
$('out').onclick=logout;$('new').onclick=reset;$('stop').onclick=()=>speechSynthesis.cancel();
$('file').onchange=e=>{
  const f=e.target.files[0];pdf=null;if(!f)return;
  if(f.size>3e6){e.target.value='';return add('That PDF is over 3 MB. Upload one chapter at a time.')}
  const r=new FileReader();r.onload=()=>{pdf=r.result.split(',')[1];add(f.name+' is ready. Ask me to teach it.')};r.readAsDataURL(f);
};
function play(slides,box){
  let i=0;box.textContent='';
  const h=document.createElement('h3'),p=document.createElement('p'),b=document.createElement('button');
  b.textContent='Play lesson';box.append(h,p,b);
  const draw=()=>{h.textContent=slides[i].title;p.textContent=slides[i].points.map(x=>'• '+x).join('\n')};
  const speak=()=>{draw();const u=new SpeechSynthesisUtterance(slides[i].narration);u.onend=()=>{if(++i<slides.length)speak();else i=0};speechSynthesis.speak(u)};
  b.onclick=()=>{speechSynthesis.cancel();i=0;speak()};draw();
}
document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=async()=>{
  const text=$('q').value.trim(),mode=btn.dataset.mode;if(!text)return;
  const buttons=document.querySelectorAll('[data-mode]');buttons.forEach(b=>b.disabled=true);
  add(text,'me');$('q').value='';const box=add('Working…');
  try{
    if(mode==='image'){
      const img=new Image();img.alt=text;img.src=(await api('image',{topic:text})).image;box.textContent='Check labels against your textbook.';box.append(img);
    }else{
      const messages=[...history,{role:'user',content:text}];
      const {reply}=await api('chat',{messages:messages.slice(-19),pdf,mode});
      if(mode==='video'){
        const s=JSON.parse(reply.slice(reply.indexOf('['),reply.lastIndexOf(']')+1));
        if(!s.length)box.textContent='Video lessons are only for study topics.';else play(s,box);
      }else{box.textContent=reply;history=[...messages,{role:'assistant',content:reply}]}
    }
  }catch(e){box.textContent=e.message;$('q').value=text}
  buttons.forEach(b=>b.disabled=false);
});
show();
