/* Additive group-home tools. Existing pages, form logic and copy are untouched. */
(function(){
'use strict';
const B=window.GHBridge, data=window.GHData, H=window.GHHwpx, logos=window.GHLogos;
if(!B||!data||!H||!logos)return;
const app=document.getElementById('app'), store=new Map(), $=(s,p=document)=>p.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const multiline=s=>String(s??'').replace(/\r\n?/g,'\n');
const businesses=['일상생활 지원','지역사회 적응훈련','여가·문화 활동','의사소통·자기결정 지원','건강·안전 지원','가족·지역사회 연계','후원·자원봉사'];
const examples=['일주일 식단 함께 정하기','동네 장보기 연습','동네 공원 산책','내가 원하는 역할 고르기','안전한 이동 길 살펴보기','가족과 함께하는 활동 소식','후원 물품 감사 소식'];
const tabs=[
 ['사업계획서 프로젝트','project-plan'],['결과보고서 프로젝트','project-result'],['성과보고서 프로젝트','project-impact'],['홍보물 프로젝트','project-promo'],['프로그램 계획서','entry-progplan'],['프로그램 일지','entry-program'],['블로그·인스타·홈페이지 홍보글','channel']
];
const tools=[['🔥','빡침 번역기','vent'],['💚','마음쉼터','rest'],['📸','나만의 사진관','photo'],['✨','제미나이 비서','gemini'],['🎵','AI 작곡실','music'],['🎨','프롬프트 디자인실','design'],['🪄','맞춤형 프롬프트 생성기','generator']];
const apps=[['gpt','ChatGPT','이미지·편집·메모→서식'],['gem','제미나이','검색·인포그래픽·영상'],['cla','Claude','문서·슬라이드·한글 서식'],['','Canva','AI 발표 자료·매직 레이어'],['','활용 꿀팁','한글 파일·빈 서식 활용'],['','데스크톱 앱','웹과 차이·설치·활용']];
const modes=[
 ['gpt','ChatGPT','https://chatgpt.com/'],['gem','Gemini','https://gemini.google.com/app'],['cla','Claude','https://claude.ai/new']
];
function make(tag,html='',cls=''){const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e;}
const icon=k=>logos[k]?'<img class="gh-logo" alt="" src="'+logos[k]+'">':'';
const link=(key,label,cl='')=>'<a class="gh-btn '+cl+'" href="#gh-'+key+'">'+label+'</a>';
const btn=(act,text,cls='')=>'<button class="gh-btn '+cls+'" type="button" data-gh="'+act+'">'+text+'</button>';
function tabbar(key){return make('nav','<b>업무별 프로젝트</b><div>'+tabs.map(([n,k])=>link(k,n,key===k?'gh-sel':'')).join('')+'</div>','gh-tabs');}
function home(){
 const h=$('.ghome',app), columns=h?.querySelector('.gcols');
 if(!h||!columns||$('.gh-tabs',h))return;
 columns.before(tabbar(''));
 const mid=columns.children[1],right=columns.children[2];
 $('.qgrid',mid)?.after(make('div',tools.map(([ic,n,k])=>link(k,'<span class="gh-emoji" aria-hidden="true" data-icon="'+ic+'"></span>'+n,k==='generator'?'gh-accent':'')).join(''),'gh-tools'));
 if(right){
  for(const node of [...right.children])node.hidden=true;
  right.append(make('div','<h2>AI 앱 활용법</h2>'+link('guide','AI 맞춤 설정 가이드','gh-red')+apps.map(([k,n,d],i)=>link('app-'+i,icon(k)+'<b>'+n+'</b><small>'+d+'</small><span aria-hidden="true">›</span>')).join(''),'gh-apps'));
 }
}
function adapter(){
 if($('.gh-new',app))return;
 for(const a of app.querySelectorAll('a[href]')){
  const k=modes.find(([k,n,u])=>a.href.startsWith(new URL(u).origin+'/'))?.[0];
  if(k&&!a.querySelector('img,svg')&&(a.id||a.classList.contains('ai-link')))a.insertAdjacentHTML('afterbegin',icon(k));
 }
 const candidates=[
  ['#fpreview','서식'],['#myf-pv','내 서식'],['#ad-paper','보고서'],['#ad-prompt','AI 요청문'],
  ['#plan-pv','프로그램 계획서'],['#menu-pv','식단표'],['#up-pv','첨부 서식'],['#mk-pv','새 서식'],['#prompt','AI 요청문'],['#fresults','식단·요리 추천'],
  ['.outs .out-item','추천 문구'],['#outs .out-text','추천 문구']
 ];
 for(const [sel,label] of candidates)for(const node of app.querySelectorAll(sel)){
  if(sel==='#outs .out-text'&&node.closest('.out-item'))continue;
  // Position outside the result so rerenders cannot make the toolbar part of exported content.
  if(node.previousElementSibling?.classList.contains('gh-export'))continue;
  const bar=actions(false,()=>B.read(node,label),()=>B.word(node));
  node.before(bar);
 }
}
function actions(ai, read, native){
 const e=make('div',
   (ai?modes.map(([k,n,u])=>'<a class="gh-btn gh-ai" data-gh-open href="'+u+'" target="_blank" rel="noopener">'+icon(k)+n+'로 열기</a>').join(''):'')+
   btn('copy','복사')+btn('hwpx','한글(HWPX)')+btn('docx','워드(DOCX)')+btn('pdf','PDF')+
   '<span class="gh-status" role="status" aria-live="polite"></span>','gh-export');
 e.setAttribute('aria-label','결과 복사 및 다운로드');
 const status=$('.gh-status',e);
 e.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-gh],[data-gh-open]');if(!b)return;
   if(b.hasAttribute('data-gh-open')){const x=read();if(x?.trim())copy(x,status,true);return;}
   const kind=b.dataset.gh;
   if(kind==='docx'&&native?.())return;
   const content=read()?.trim();
   if(!content){status.textContent='먼저 입력하거나 결과를 만들어 주세요.';return;}
   const name=content.split('\n').find(x=>x.trim())?.replace(/[^가-힣A-Za-z0-9 _·()-]+/g,'').slice(0,36).trim()||'공동생활가정_결과';
   if(kind==='copy'){copy(content,status);return;}
   try{
    const blob=kind==='docx'?B.docx(content):kind==='hwpx'?hwpx(content):pdf(content);
    B.save(name+'.'+kind,blob,status);
   }catch(err){status.textContent='다운로드하지 못했어요. 복사해서 한글이나 워드에 붙여 넣을 수 있어요.';console.error(err);}
 });
 return e;
}
function copy(s,status,ai=false){B.copy(s,()=>{status.textContent=ai?'복사했어요. 열린 AI에 붙여 넣으세요.':'복사했어요.';},()=>{status.textContent='자동 복사가 막혔어요. 결과 글을 선택해 복사해 주세요.';});}
function hwpx(text){
 const pp=text.split('\n').map((l,i)=>'<hp:p id="'+(i+2)+'" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0"><hp:t>'+esc(l.replace(/[\u0000-\u0008\u000b-\u001f]/g,''))+'</hp:t></hp:run></hp:p>').join('');
 return B.zip(Object.entries(H).map(([file,x])=>[file,file==='Contents/section0.xml'?x.replace('</hs:sec>',pp+'</hs:sec>'):x]));
}
function pdf(text){
 const can=document.createElement('canvas');can.width=1240;can.height=1754;const ctx=can.getContext('2d'), lines=[];
 const font='28px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
 ctx.font=font;
 for(const l of text.split('\n')){
  let z='';for(const ch of Array.from(l)){if(z&&ctx.measureText(z+ch).width>1074){lines.push(z);z=ch;}else z+=ch;}lines.push(z);
 }
 const images=[];
 for(let off=0;off<lines.length;off+=39){
  ctx.fillStyle='#fff';ctx.fillRect(0,0,1240,1754);ctx.font=font;ctx.fillStyle='#162b25';ctx.textBaseline='top';
  lines.slice(off,off+39).forEach((l,i)=>ctx.fillText(l,84,86+i*40));
  images.push(Uint8Array.from(atob(can.toDataURL('image/jpeg',.91).split(',')[1]),c=>c.charCodeAt(0)));
 }
 const enc=new TextEncoder(), a=[], offsets=[0];let size=0;
 function add(x){const y=typeof x==='string'?enc.encode(x):x;a.push(y);size+=y.length;}
 function obj(n,x){offsets[n]=size;add(n+' 0 obj\n');for(const t of x)add(t);add('\nendobj\n');}
 add('%PDF-1.4\n');
 obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
 obj(2,['<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
 images.forEach((b,i)=>{
  const n=3+i*3, cmd='q 595 0 0 842 0 0 cm /P Do Q\n';
  obj(n,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /P '+(n+2)+' 0 R >> >> /Contents '+(n+1)+' 0 R >>']);
  obj(n+1,['<< /Length '+cmd.length+' >>\nstream\n',cmd,'endstream']);
  obj(n+2,['<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+b.length+' >>\nstream\n',b,'\nendstream']);
 });
 const ref=size;
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+ref+'\n%%EOF\n');
 return new Blob(a,{type:'application/pdf'});
}
function state(key){if(!store.has(key))store.set(key,{opts:{},vals:{},type:0,result:0});return store.get(key);}
const Q={purpose:'어떤 목적으로 만들까요?',reader:'누가 읽을 글인가요?',season:'언제 쓰나요?',tone:'어떤 말투로 쓸까요?',biz:'어떤 사업인가요?'};
const q=(label,html)=>'<fieldset class="gh-question"><legend>'+esc(label)+'</legend>'+html+'</fieldset>';
function chips(k,arr,s,multi=false){
 const value=s.opts[k]??(multi?[]:'');
 return '<div class="gh-choices">'+arr.map((o,i)=>'<button type="button" class="gh-btn" aria-pressed="'+(multi?value.includes(o):value===o)+'" data-select="'+k+'" data-idx="'+i+'" data-val="'+esc(o)+'" data-many="'+(multi?1:0)+'">'+esc(o)+'</button>').join('')+'</div>';
}
function formMap(labels,st,example){
 const hint='Enter를 누르면 다음 항목 줄로 내려갑니다.';
 return make('div','<div class="gh-headrow"><b>한 칸 입력</b><div>'+btn('example','가상 예시 넣기','gh-mint')+btn('reset','입력 초기화','gh-red')+'</div></div>'+
  '<p class="gh-help" id="gh-enter-help">'+hint+' 가상 예시는 연습용입니다. 외부 AI에는 실명·연락처·건강정보를 보내지 마세요.</p>'+
  '<div class="gh-one"><ol aria-label="입력 항목">'+labels.map((l,i)=>'<li title="'+esc(l)+'"><span>'+esc(l)+'</span></li>').join('')+'</ol><textarea wrap="off" spellcheck="false" aria-label="항목 순서대로 한 줄씩 입력" aria-describedby="gh-enter-help"></textarea></div>','gh-fields');
}
function setupInputs(box,labels,st,demo,update){
 const a=$('textarea',box);
 a.rows=labels.length;a.style.minHeight=labels.length*34+'px';a.value=labels.map((_,i)=>st.vals[i]||'').join('\n');
 function sync(){
  const v=multiline(a.value).split('\n');
  st.vals=Object.fromEntries(labels.map((_,i)=>[i,v[i]||'']));
  update();
 }
 a.addEventListener('keydown',e=>{
   if(e.key!=='Enter'||e.isComposing)return;
   e.preventDefault();
   const row=multiline(a.value.slice(0,a.selectionStart)).split('\n').length-1;
   if(row+1>=labels.length)return;
   const v=a.value.split('\n');while(v.length<labels.length)v.push('');
   a.value=v.slice(0,labels.length).join('\n');
   const i=v.slice(0,row+1).reduce((p,l)=>p+l.length+1,0);a.setSelectionRange(i,i);sync();
 });
 a.addEventListener('input',sync);
 a.addEventListener('paste',e=>{
  const v=multiline(e.clipboardData?.getData('text/plain')||'');if(!v.includes('\n'))return;
  e.preventDefault();
  const start=a.value.slice(0,a.selectionStart).split('\n').length-1, lines=a.value.split('\n'), add=v.split('\n');
  add.forEach((l,i)=>{if(start+i<labels.length)lines[start+i]=l;});
  a.value=lines.slice(0,labels.length).join('\n');sync();
 });
 box.addEventListener('click',e=>{
  if(e.target.closest('[data-gh="example"]')){
   const before=labels.map((_,i)=>st.vals[i]||'');const sample=demo();
   a.value=labels.map((l,i)=>before[i]||sample[i]||'').join('\n');sync();a.focus();
  }
  if(e.target.closest('[data-gh="reset"]')){a.value=labels.map(()=> '').join('\n');sync();a.focus();a.setSelectionRange(0,0);}
 });
}
function exFor(l,name,record=false){
 if(/프로그램명|행사명|제목|활동|주제/.test(l)&&!/내용/.test(l))return name;
 if(/일시|날짜|기간|시기|시간/.test(l))return '가상 날짜 오후 2시';
 if(l.includes('장소'))return '동네 시장 (가상)';
 if(/참여|대상|인원/.test(l)&&!l.includes('모습'))return '이용자 4명 (가상)';
 if(/예산/.test(l))return '40,000원 (가상)';
 if(/작성자|진행자|담당자/.test(l))return '담당자 A';
 if(l.includes('시설명'))return '새싹공동생활가정 (가상)';
 if(/전화번호|문의|신청|연락처/.test(l))return '';
 if(l.includes('준비'))return '그림 장보기 목록, 장바구니';
 if(/목표|목적/.test(l))return '원하는 물건을 고르고 결제 방법을 연습한다.';
 if(l.includes('참여 모습'))return '그림 목록으로 필요한 물건을 찾아 담음 (가상 관찰)';
 if(/진행|내용|역할/.test(l))return record?'목록을 함께 확인하고 원하는 물건을 골라 담음 (가상 기록)':'목록 확인 → 물건 고르기 → 계산하기';
 return '';
}
function details(opts,st,left){
 left.addEventListener('click',e=>{
  const b=e.target.closest('[data-select]');if(!b)return;
  const k=b.dataset.select,v=b.dataset.val;
  if(b.dataset.many==='1'){const a=st.opts[k]??[];st.opts[k]=a.includes(v)?a.filter(x=>x!==v):[...a,v];}else st.opts[k]=v;
  opts(k,b);
 });
}
function mark(left,k,val){
 for(const el of left.querySelectorAll('[data-select="'+CSS.escape(k)+'"]'))el.setAttribute('aria-pressed',String(Array.isArray(val)?val.includes(el.dataset.val):val===el.dataset.val));
}
function split(key,title,help){
 app.innerHTML='';
 const root=make('section','<div class="gh-nav">'+link('home','← 처음으로')+'</div><h1>'+esc(title)+'</h1><p class="gh-help">'+esc(help)+'</p>','gh-new');
 root.prepend(tabbar(key));
 const col=make('div','','gh-split');
 const left=make('section','','gh-side'),right=make('section','<h2>오른쪽 결과</h2>','gh-side gh-result');
 col.append(left,right);root.append(col);app.append(root);return [left,right];
}
function readLines(labels,st){
 return labels.map((l,i)=>[l,st.vals[i]?.trim()]).filter(([,v])=>v).map(([l,v])=>l+': '+v);
}
function generator(key,onlyPromo=false){
 const st=state(key);if(onlyPromo&&st.type<2)st.type=3;
 const g=data.GEN[st.type]||data.GEN[0], labels=g.f.map(f=>f[1]);
 const [left,right]=split(key,onlyPromo?'홍보물 프로젝트':'맞춤형 프롬프트 생성기','왼쪽 질문 바로 아래에서 고르세요. 오른쪽에서 자세한 프롬프트를 읽고 복사할 수 있어요.');
 const idxs=onlyPromo?[2,3,4,5,6,8,9,10,11]:data.GEN.map((_,i)=>i);
 left.innerHTML=q('무엇을 만들까요?',chips('type',idxs.map(i=>data.GEN[i].t),{opts:{type:g.t}}))+
   q(Q.biz,chips('biz',businesses,st))+q(Q.purpose,chips('purpose',data.G_PURP,st))+q(Q.reader,chips('reader',data.G_READ,st))+
   q(Q.season,chips('season',data.G_SEA,st))+q(Q.tone,chips('tone',data.G_TONE,st))+
   g.opt.map(([k,o],i)=>q(k,chips('opt'+i,o,st,(g.multi||[]).includes(i)))).join('')+
   (g.sty?q('그림 느낌',chips('style',data.G_STY,st)):'')+(g.size?q('크기',chips('size',data.G_SIZE,st)):'');
 if(onlyPromo)left.insertAdjacentHTML('beforeend','<details class="gh-tip"><summary>프로젝트 만들기·지침·소스 추가</summary><p>ChatGPT에서 새 프로젝트를 만드세요. 프로젝트 지침에는 아래 제작 순서와 검수 규칙을 붙여 넣고, 빈 행사 안내문과 게시 동의를 받은 자료만 소스로 추가하세요. 첫 대화에는 오른쪽 프롬프트를 붙여 넣으세요.</p></details>');
 const box=formMap(labels,st);
 const out=make('pre','','gh-output');out.setAttribute('aria-live','polite');
 function update(){
  const opt=st.opts, biz=opt.biz||'[사업 선택]', bo=readLines(labels,st);
  out.textContent=[
   '# '+g.t+' · 장애인공동생활가정',
   '## 역할\n너는 '+g.role.replace(/복지관/g,'공동생활가정')+'야.',
   '## 작업 조건\n사업: '+biz+'\n목적: '+(opt.purpose||'[확인 필요]')+' / 읽는 사람: '+(opt.reader||'[확인 필요]')+' / 시기: '+(opt.season||'[확인 필요]')+' / 말투: '+(opt.tone||'[확인 필요]'),
   g.opt.map(([k],i)=>k+': '+([opt['opt'+i]].flat().filter(Boolean).join('·')||'[확인 필요]')).concat(g.sty?['그림 느낌: '+(opt.style||'[확인 필요]')]:[],g.size?['크기: '+(opt.size||'[확인 필요]')]:[]).join('\n'),
   '## 내가 입력한 내용\n'+(bo.join('\n')||'[미입력: 필수 정보만 확인해 줘.]'),
   '## 먼저 확인할 질문\n이미 받은 것은 다시 묻지 말고, 빠진 것만 확인해 줘.\n'+g.q.map((x,i)=>(i+1)+'. '+x.replace(/복지관/g,'공동생활가정')).join('\n'),
   '## 결과물의 제작 순서\n'+g.steps.map((x,i)=>(i+1)+'. '+x.replace(/복지관/g,'공동생활가정')).join('\n'),
   '## 검수\n확인되지 않은 날짜·참여 인원·성과·연락처는 [확인 필요]로 표시해 줘. 사실과 예시를 구별해 줘. 쉬운 말·큰 글씨·충분한 대비를 써 줘. 이용자가 스스로 선택하고 참여하는 모습을 담고, 실명·건강정보·동의 없는 사진은 쓰지 마.'
  ].filter(Boolean).join('\n\n');
 }
 left.append(box);right.firstElementChild.textContent='상세 프롬프트';
 right.append(actions(true,()=>out.textContent),out);
 setupInputs(box,labels,st,()=>labels.map(l=>exFor(l,examples[Math.max(0,businesses.indexOf(st.opts.biz))]+' (가상 예시)')),update);
 details((k,b)=>{if(k==='type'){const n=data.GEN.findIndex(v=>v.t===b.dataset.val);if(n!==st.type){st.type=n;st.vals={};for(const t of Object.keys(st.opts))if(t.startsWith('opt')||t==='style'||t==='size')delete st.opts[t];generator(key,onlyPromo);}return;}mark(left,k,st.opts[k]);update();},st,left);update();
}
const channels=['블로그','인스타그램','홈페이지'];
function channel(key){
 const st=state(key), labels=['활동명','언제·어디에서','실제로 한 활동','참여 모습','다음 소식·문의'];
 const [left,right]=split(key,'블로그·인스타·홈페이지 홍보글','활동 기록을 넣고 게시할 곳을 선택하면 채널별 초안을 볼 수 있어요.');
 left.innerHTML=q('어디에 올리나요?',chips('channel',channels,{opts:{channel:st.opts.channel||'블로그'}}))+q(Q.biz,chips('biz',businesses,st))+q(Q.tone,chips('tone',data.G_TONE,st));
 const box=formMap(labels,st),out=make('pre','','gh-output');left.append(box);right.firstElementChild.textContent='채널별 홍보글';
 right.append(actions(true,()=>out.textContent),out);
 function update(){
  const v=labels.map((_,i)=>st.vals[i]?.trim()), [a,b,c,d,n]=v;
  if(!v.some(Boolean)){out.textContent='';return;}
  const name=a||'[활동명 확인 필요]', medium=st.opts.channel||'블로그', easy=st.opts.tone?.startsWith('쉽고');
  const headline=medium==='홈페이지'?name+' 활동 소식':medium==='인스타그램'?name+' ✨':name+' 이야기';
  out.textContent=[headline,medium==='블로그'&&!easy?'안녕하세요. 공동생활가정에서 함께한 활동을 전합니다.':'',b?b+(easy?'에 함께했어요.':'에 함께했습니다.'):'',c,d,n?('다음 소식·문의: '+n):'',medium==='인스타그램'?'#공동생활가정 #'+(st.opts.biz||'활동소식').replace(/[^가-힣A-Za-z0-9]/g,''):''].filter(Boolean).join('\n\n');
 }
 setupInputs(box,labels,st,()=>['동네 장보기 연습 (가상)','10월 오후 · 동네 시장','그림 목록을 보면서 필요한 물건을 골랐어요.','원하는 역할을 골라 계산을 연습했어요.',''],update);
 details((k)=>{mark(left,k,st.opts[k]);update();},st,left);update();
}
function entry(key,id){
 const st=state(key), f=B.form(id);if(!f){goHome();return;}
 const V=f.fields, labels=V.map(l=>l.label);
 const [left,right]=split(key,f.name+' · 한 칸 입력','기존 ‘서식 자료실’의 입력 화면은 그대로입니다. 아래는 같은 항목을 한 칸에 입력하는 새 화면입니다.');
 left.append(make('p',link('unused','기존 입력 화면으로 열기'),'gh-tip'));
 $('a',left).href='#form-'+id;
 const box=formMap(labels,st);left.append(box);
 const out=make('div','','paper gh-paper');let selected=id, blocks=[];
 const versions=make('div',[['progplan','프로그램 계획서'],['program','프로그램 일지']].map(([k,n])=>btn('view-'+k,n,k===id?'gh-mint':'')).join(''),'gh-headrow');
 right.firstElementChild.textContent='서식 미리보기';
 right.append(versions,actions(false,()=>B.text(blocks),()=>{if(!blocks.length)return false;B.save(B.form(selected).name+'.docx',B.wordBlocks(blocks));return true;}),out);
 function update(){
  const cur=B.form(selected), v=Object.fromEntries(cur.fields.map(l=>[l.k,'']));
  const allowed=new Set(['title','date','where','people','writer','org']);
  V.forEach((f,i)=>{if(f.k in v&&(id===selected||allowed.has(f.k)))v[f.k]=st.vals[i]?.trim()||'';});
  if(!Object.values(v).some(Boolean)){blocks=[];out.textContent='왼쪽에 먼저 입력해 주세요.';return;}
  blocks=B.blocks(cur,v);out.innerHTML=B.blockHTML(blocks);
 }
 versions.addEventListener('click',e=>{const n=e.target.closest('[data-gh^="view-"]');if(!n)return;selected=n.dataset.gh.slice(5);for(const p of versions.children)p.classList.toggle('gh-mint',p===n);update();});
 setupInputs(box,labels,st,()=>labels.map(l=>exFor(l,'동네 장보기 연습 (가상 예시)',id==='program')),update);update();
}
const docs={
 plan:['사업계획서','연간 사업 또는 신규 프로그램의 필요성, 목표, 세부 일정, 예산, 안전·접근성, 평가 방법을 기관 빈 서식 순서로 작성한다.','기관의 사업계획서 빈 양식 / 올해 운영 기준 / 전년도 비식별 집계 / 욕구조사 요약','올해의 대상·일정·예산이 확정됐는지 확인한 뒤, 확인할 값과 제안할 값을 나눠 사업계획서 초안을 만들어 줘.'],
 result:['결과보고서','계획 대비 실적, 추진 과정, 예산 집행, 참여 모습, 아쉬운 점과 다음 계획을 나눠 작성한다. 참여 인원과 연인원을 구분한다.','승인된 계획서 / 입력할 결과보고서 빈 서식 / 횟수·인원 집계 / 예산 정산표','계획과 실적을 표로 먼저 비교하고 목표·실적·달성률의 출처를 표시한 뒤 결과보고서 초안을 작성해 줘.'],
 impact:['성과보고서','산출(횟수·인원)과 결과(관찰된 변화)를 구분한다. 변화의 근거, 대상과 측정 시점, 분모와 계산식을 보여 준다.','성과보고서 빈 양식 / 사업목표 / 비식별 전후 집계 / 확인된 관찰 요약','집계와 관찰 근거를 먼저 나눠 표로 보여 주고, 확인 가능한 변화만 성과로 정리해 줘.']
};
function project(key){
 const d=docs[key.slice(8)],st=state(key),labels=['사업명','사업 기간','대상·인원','작업에 필요한 내용'];
 const [left,right]=split(key,d[0]+' 프로젝트','프로젝트 한 곳에 지침과 빈 서식을 등록한 뒤 첫 대화를 시작하세요.');
 left.innerHTML='<ol class="gh-steps"><li><b>새 프로젝트 만들기</b><p>ChatGPT의 프로젝트에서 기관·업무가 드러나는 이름을 붙이세요.</p></li><li><b>프로젝트 설정에 지침 붙여 넣기</b><p>오른쪽의 ‘지침’을 복사해 프로젝트 설정에 저장하세요.</p></li><li><b>소스 추가</b><p>'+esc(d[2])+'</p></li><li><b>프로젝트 안에서 새 대화</b><p>오른쪽의 ‘첫 대화’를 복사해서 입력하세요.</p></li></ol>';
 const box=formMap(labels,st);left.append(box);
 right.firstElementChild.textContent='프로젝트에 넣을 자료';
 const bar=make('div',btn('instr','지침','gh-mint')+btn('first','첫 대화')+btn('sources','첨부 자료'),'gh-headrow');
 const out=make('pre','','gh-output');
 right.append(bar,actions(true,()=>out.textContent),out);
 let mode='instr';
 function update(){const list=readLines(labels,st);const scope= list.length?'\n\n[이번 사업 정보]\n'+list.join('\n'):'';
  out.textContent=mode==='sources'?'첨부할 자료 · '+d[0]+'\n\n'+d[2].split(' / ').map((x,i)=>(i+1)+'. '+x).join('\n')+'\n\n실명, 주민번호, 진단명, 상담일지 원본이나 동의 없는 사진은 첨부하지 않는다.':mode==='first'?'공동생활가정의 '+d[0]+'를 만들려고 해.\n저장된 프로젝트 지침과 첨부한 빈 서식을 먼저 읽어 줘.\n'+d[3]+'\n이미 전달한 것은 다시 묻지 말고 비어 있는 부분만 [확인 필요]로 표시해 줘.'+scope:
  '# 공동생활가정 '+d[0]+' 작성 지침\n\n## 서식과 역할\n너는 공동생활가정의 실무 문서를 작성하는 보조자다. 해당 문서만 작성하고, 첨부한 기관 빈 서식의 항목·순서·표를 그대로 따른다.\n\n## 작성 기준\n'+d[1]+'\n\n## 작업 순서\n1. 첨부 자료에서 확정 정보와 빠진 정보를 구분한다.\n2. 확인이 필요한 날짜·수치·근거만 묻는다.\n3. 본문 초안을 작성하고 근거 자료를 명시한다.\n4. 숫자·계산식·기관명·오탈자를 확인할 항목으로 나눈다.\n\n## 보호 원칙\n확인되지 않은 숫자나 활동을 꾸며내지 않는다. 실명, 연락처, 진단명, 건강정보를 사용하지 않는다.'+scope;
 }
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-gh]');if(!b)return;mode=b.dataset.gh;for(const p of bar.children)p.classList.toggle('gh-mint',p===b);update();});
 setupInputs(box,labels,st,()=>['동네 장보기 연습 (가상 예시)','10월 중 1회 (가상)','이용자 4명 (가상)','이용자가 원하는 역할을 고르는 활동'],update);update();
}
const quick={
 vent:['빡침 번역기','지금 느끼는 감정을 먼저 적고, 실제로 전달할 말을 다듬어 보세요.',['어떤 일이 있었나요?','내가 원하는 변화'],['공감','순화한 문자'],['회의 일정이 설명 없이 여러 번 바뀌었어요.','변경 이유와 다음 확정 일정을 미리 알고 싶어요.']],
 rest:['마음쉼터','잠깐 멈추고 편한 동작 하나를 골라 보세요.',['지금 내 마음'],['숨 고르기','어깨 힘 빼기','손 쥐었다 펴기'],['바쁘고 정신이 없어요.']],
 photo:['나만의 사진관','실제 이용자 얼굴 없이 만들 이미지의 조건을 적으세요.',['무슨 이미지를 만들까요?','분위기','그대로 둘 부분'],['따뜻한 수채화','단정한 실사풍','업무 안내용 그림'],['장바구니와 그림 목록을 놓은 활동 사진 느낌','따뜻한 오후','글자는 넣지 않기']],
 gemini:['제미나이 비서','공개 자료 찾기나 비식별 자료 정리를 제미나이에 맡길 문장을 만드세요.',['무엇을 맡길까요?','참고할 공개 자료','원하는 결과'],['공개 자료 찾기','자료 요약','업무 점검표'],['지역사회 체험 장소의 공개 정보를 찾아 줘.','','장소·출처·접근성 비교표']],
 music:['AI 작곡실','활동에 어울리는 음악을 만들 때 쓸 요청문을 작성하세요.',['주제','넣고 싶은 말','사용할 곳'],['경쾌한','따뜻한','차분한'],['동네 장보기','서로 도우며 함께 고르기','활동 안내 영상 배경']],
 design:['프롬프트 디자인실','시설 안내 그림이나 활동 카드에 맞는 디자인 요청문을 작성하세요.',['무엇을 디자인할까요?','꼭 넣을 요소','피할 요소'],['안내 이미지','활동 카드','쉬운 글 포스터'],['장보기 활동 안내 그림','그림 목록·장바구니','인물 얼굴·작은 글자']]
};
function quickView(key){
 const d=quick[key],st=state(key), [left,right]=split(key,d[0],d[1]),box=formMap(d[2],st),out=make('pre','','gh-output');left.innerHTML=q('어떤 방식으로 할까요?',chips('kind',d[3],st));left.append(box);right.append(actions(key!=='rest',()=>out.textContent),out);
 function update(){const lines=readLines(d[2],st),k=st.opts.kind||d[3][0];if(key==='rest'){const acts={'숨 고르기':'편한 자세에서 들이쉬고, 내쉴 때 조금 더 길게. 부담 없이 세 번 반복해요.','어깨 힘 빼기':'어깨를 가볍게 올렸다가 내리고, 턱과 목에도 힘을 풀어 봐요.','손 쥐었다 펴기':'손을 가볍게 쥐었다가 천천히 펴 보세요. 불편하면 바로 멈춰요.'};out.textContent=k+'\n\n'+acts[k]+(lines.length?'\n\n'+lines.join('\n'):'');return;}
 if(!lines.length){out.textContent='';return;}
 if(key==='vent'&&k==='공감'){out.textContent='마음 정리\n\n그 상황에 답답함을 느낀 건 이상하지 않아요. 지금은 바로 답장하지 말고, 실제로 바라는 변화가 무엇인지 한 줄만 짚어 보세요.\n\n'+lines.join('\n');return;}
 out.textContent=d[0]+' · '+k+'\n\n'+lines.join('\n')+'\n\n'+({vent:'상황은 사실만 적고, 상대를 공격하지 않으면서 내가 원하는 조치를 담은 짧은 문자 2안으로 바꿔 줘.',photo:'주제와 분위기를 맞춰 이미지 구성을 두 가지로 제안해 줘. 동의 없는 인물 얼굴, 시설 이용자의 실명은 사용하지 마.',gemini:'확인한 공개 출처와 날짜를 표기하고, 확실하지 않은 정보는 확인 필요로 구분해 줘.',music:'30초 구성으로 악기·속도·분위기를 제안하고, 특정 가수의 목소리나 기존 곡은 모방하지 마.',design:'의도와 읽는 사람을 먼저 확인하고, 색·레이아웃이 다른 시안 2개를 제안해 줘. 글씨는 크고 또렷하게.'}[key]);
 }
 setupInputs(box,d[2],st,()=>d[4],update);details(k=>{mark(left,k,st.opts[k]);update();},st,left);update();
}
const guides=[
 ['ChatGPT','회의 메모를 문서로','이름을 뺀 메모를 붙이고, 안건·결정·담당·기한 순서로 정리해 달라고 말하세요. 날짜와 담당자는 원본과 대조하세요.','https://chatgpt.com/'],
 ['제미나이','공개 자료 찾아 비교','찾을 자료, 지역, 기준일을 알려주고 공식 출처 링크를 함께 달라고 요청하세요.','https://gemini.google.com/app'],
 ['Claude','문서 초안 비교','기관의 빈 서식과 비식별 메모만 올리고, 바뀐 문장을 먼저 비교표로 보여 달라고 요청하세요.','https://claude.ai/new'],
 ['Canva','홍보물 글자를 편집','디자인을 연 뒤 텍스트 상자를 추가해 날짜·장소·신청 방법을 직접 넣고 원문과 대조하세요.','https://www.canva.com/'],
 ['활용 꿀팁','기존 기관 서식 살리기','개인정보가 없는 빈 서식을 사용하세요. 기관 양식이 있으면 항목명·순서를 유지해 달라고 요청하고, 출력 전에 사람이 검수하세요.',''],
 ['데스크톱 앱','웹과 데스크톱 구분','다운로드는 각 서비스의 공식 사이트에서 하세요. 컴퓨터 권한은 실습에 필요한 경우에만 켜세요.','https://chatgpt.com/download/']
];
function guide(key){
 const g=key==='guide'?['AI 맞춤 설정 가이드','먼저 개인정보를 지켜요','ChatGPT 설정에서 개인 맞춤 설정·메모리와 데이터 제어 항목을 확인하세요. 민감한 실습은 가상 자료로 하고, 임시 채팅에서도 기관 자료는 허용된 범위 안에서만 사용하세요.','https://chatgpt.com/']:guides[Number(key.slice(4))];
 if(!g){goHome();return;}
 const [l,r]=split(key,g[0],'업무를 보면서 한 단계씩 따라 하세요.');
 const sc=make('div','<h2>'+g[1]+'</h2><p>'+esc(g[2])+'</p>','gh-tip');l.append(sc);
 const out=make('pre','','gh-output');out.textContent=g[2];r.firstElementChild.textContent='한눈에 보는 안내';r.append(actions(true,()=>out.textContent),out);
 if(g[3])l.append(make('p','<a class="gh-btn gh-ai" href="'+g[3]+'" target="_blank" rel="noopener">'+icon(key==='guide'?'gpt':(apps[Number(key.slice(4))]||[])[0])+esc(g[0])+' 열기</a>'));
}
function goHome(){location.hash='';}
function routeNew(){
 const k=location.hash.slice(1);if(!k.startsWith('gh-'))return false;
 const key=k.slice(3);
 if(key==='home'){goHome();return true;}
 if(!tabs.some(x=>x[1]===key)&&!tools.some(x=>x[2]===key)&&!/^app-[0-5]$/.test(key)&&key!=='guide')return false;
 document.body.classList.remove('home-mode');
 if(key==='generator'||key==='project-promo')generator(key,key==='project-promo');
 else if(key==='channel')channel(key);
 else if(key.startsWith('entry-'))entry(key,key.slice(6));
 else if(key.startsWith('project-'))project(key);
 else if(key==='guide'||key.startsWith('app-'))guide(key);
 else quickView(key);
 return true;
}
let currentHash;
function sync(){
 if(currentHash!==location.hash){currentHash=location.hash;if(routeNew())return;}
 if(location.hash.startsWith('#gh-')&&$('.gh-new',app))return;
 home();adapter();
}
window.addEventListener('hashchange',()=>{currentHash=null;sync();});
new MutationObserver(()=>{if(!$('#app'))return;sync();}).observe(app,{childList:true,subtree:true});
sync();
})();
