'use strict';
document.documentElement.classList.remove("static");
const $ = q => document.querySelector(q);
const books = [...document.querySelectorAll('.book')];
const db = new Map(books.map(el => [el.dataset.key, el]));
const dialog = $('dialog'), panel = $('#panel');
const storeKey = 'novel-shelf-v1-'+document.body.className;
let saved = new Set(), temp = false;
try {
  saved = new Set(JSON.parse(localStorage.getItem(storeKey)||'[]').filter(k=>db.has(k)));
} catch { temp = true; }
function update() {
  $('#count').textContent = saved.size;
  books.forEach(el => el.classList.toggle('saved',saved.has(el.dataset.key)));
}
function add(tag,text,cls='') {
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  panel.append(el);
  return el;
}
function begin(title) {
  panel.replaceChildren();
  add('h2',title).id='bookTitle';
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  $('.close').focus();
}
function shelf() {
  begin('我的书架');
  if (!saved.size) add('p','书架还是空的。点开任意一本小说，选择“加入书架”即可收藏。');
  saved.forEach(k=>{
    const el=db.get(k);
    const b=add('button',el.querySelector('strong').textContent+' · '+el.querySelector('small').textContent,'line');
    b.onclick=()=>show(k,true);
  });
  add('small',temp?'存储受限，收藏仅本次打开有效。':'保存在当前浏览器中');
}
function show(k,fromShelf=false) {
  const el=db.get(k);
  begin(el.querySelector('strong').textContent);
  const image=el.querySelector('img');
  if(image) panel.append(image.cloneNode());
  const stamp=el.querySelector('time');
  add('p',el.querySelector('small').textContent+' · '+el.dataset.cat+(stamp?' · '+stamp.textContent:''),'byline');
  add('p',el.querySelector('p').textContent);
  add('p',el.querySelector('.note').textContent);
  const toggle=add('button',saved.has(k)?'移出书架':'加入书架','primary');
  toggle.onclick=()=>{
    if(saved.has(k))saved.delete(k);else saved.add(k);
    try {localStorage.setItem(storeKey,JSON.stringify([...saved]));temp=false;}catch{temp=true;}
    update();
    toggle.textContent=saved.has(k)?'移出书架':'加入书架';
    status.textContent=(saved.has(k)?'已收藏':'已移除')+(temp?'，仅本次打开有效':'');
  };
  if(fromShelf) add('button','返回书架','back').onclick=shelf;
  const status=add('small','');
  status.setAttribute('role','status');
}
function filter(){
  const q=$('#query').value.trim().toLowerCase(), cat=$('#cat').value;
  let count=0;
  books.forEach(el=>{
    const match=el.querySelector('.meta').textContent.toLowerCase().includes(q);
    el.hidden=!match||!!cat&&el.dataset.cat!==cat;
    if(!el.hidden)count++;
  });
  document.querySelectorAll('.sections section').forEach(el=>el.querySelector('.empty').hidden=!!el.querySelector('.book:not([hidden])'));
  $('#total').textContent=q||cat?'找到 '+count+' 本':'';
}
$('#query').oninput=filter;
$('#cat').onchange=filter;
document.querySelectorAll('.reset').forEach(b=>b.onclick=()=>{$('#query').value='';$('#cat').value='';filter();});
document.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>show(b.dataset.show));
$('#shelf').onclick=shelf;
dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
window.addEventListener('storage',e=>{if(e.key===storeKey){try{saved=new Set(JSON.parse(e.newValue||'[]').filter(k=>db.has(k)));update();if(dialog.open)dialog.close();}catch{}}});
update(); filter();
