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
 ['사업계획서','project-plan'],['결과보고서','project-result'],['성과보고서','project-impact'],['홍보물','project-promo'],['프로그램 계획서','entry-progplan'],['프로그램 일지','entry-program'],['블로그·인스타·홈페이지 홍보글','channel'],['맞춤형 프롬프트 생성기','generator']
];
const tools=[['🔥','빡침 번역기','vent'],['💚','마음쉼터','rest'],['📸','나만의 사진관','photo'],['✨','제미나이 비서','gemini'],['🎵','AI 작곡실','music'],['🎨','프롬프트 디자인실','design'],['🪄','맞춤형 프롬프트 생성기','generator']];
const apps=[['gpt','ChatGPT','이미지·편집·메모→서식'],['gem','제미나이','검색·인포그래픽·영상'],['cla','Claude','문서·슬라이드·한글 서식'],['','Canva','AI 발표 자료·매직 레이어'],['','활용 꿀팁','한글 파일·빈 서식 활용'],['','데스크톱 앱','웹과 차이·설치·활용']];
const modes=[
 ['gpt','ChatGPT','https://chatgpt.com/'],['gem','Gemini','https://gemini.google.com/app'],['cla','Claude','https://claude.ai/new']
];
function make(tag,html='',cls=''){const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e;}
const icon=k=>logos[k]?'<img class="gh-logo" alt="" src="'+logos[k]+'">':'';
const refRoute={'project-plan':'projects-original.html#dw-plan','project-result':'projects-original.html#dw-result','project-impact':'projects-original.html#dw-perf','project-promo':'projects-original.html#dw-all','guide':'ai-apps-original.html#guide','app-0':'ai-apps-original.html#gpt','app-1':'ai-apps-original.html#gem','app-2':'ai-apps-original.html#cla','app-3':'ai-apps-original.html#canva','app-5':'ai-apps-original.html#desktop','vent':'mind-tools-original.html#vent','rest':'mind-tools-original.html#heart','photo':'mind-tools-original.html#studio','gemini':'mind-tools-original.html#gbiz','music':'mind-tools-original.html#song'};
const link=(key,label,cl='')=>'<a class="gh-btn '+cl+'" href="'+(refRoute[key]||'#gh-'+key)+'">'+label+'</a>';
const btn=(act,text,cls='')=>'<button class="gh-btn '+cls+'" type="button" data-gh="'+act+'">'+text+'</button>';
function tabbar(key){return make('nav','<b>업무별 프로젝트</b><div>'+tabs.map(([n,k])=>link(k,n,key===k?'gh-sel':'')).join('')+'</div>','gh-tabs');}
function home(){
 const h=$('.ghome',app), columns=h?.querySelector('.gcols');
 if(!h||!columns||$('.gh-tabs',h))return;
 columns.before(tabbar(''));
 const mid=columns.children[1],right=columns.children[2], rows=$('.gboard .bd',columns);
 const official=rows?.querySelector('li:first-child:has([data-form="gongmun"])');
 if(official){
  const row=make('li','<span class="no">1</span><a class="bd-t gh-gen-title" href="#gh-generator">맞춤형 프롬프트 생성기</a><span class="bd-act"><a class="bd-btn pri gh-gen-open" href="#gh-generator">열기</a></span>','gh-gen-row');
  official.replaceWith(row);
 }
 $('.qgrid',mid)?.after(make('div',tools.filter(([, ,k])=>k!=='generator').map(([ic,n,k])=>link(k,'<span class="gh-emoji" aria-hidden="true" data-icon="'+ic+'"></span>'+n,k==='generator'?'gh-accent':'')).join(''),'gh-tools'));
 if(right){
  for(const node of [...right.children])node.hidden=true;
  right.append(make('div','<h2>AI 앱 활용법</h2>'+link('guide','AI 맞춤 설정 가이드','gh-red')+apps.map(([k,n,d],i)=>link('app-'+i,icon(k)+'<b>'+n+'</b><small>'+d+'</small><span aria-hidden="true">›</span>')).join(''),'gh-apps'));
 }
}
function adapter(){
 if($('.gh-new',app))return;
 for(const a of app.querySelectorAll('a[href],button[data-ai],button[data-recai],button[data-myfai]')){
  const k=a.dataset.ai||a.dataset.recai||a.dataset.myfai||modes.find(([k,n,u])=>a.href?.startsWith(new URL(u).origin+'/'))?.[0];
  if(k&&logos[k]&&!a.querySelector('img,svg')){
   const label=a.querySelector('b');
   (label||a).insertAdjacentHTML('afterbegin',icon(k));
   a.classList.add('gh-branded-link');
  }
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
function actions(ai, read, native, files=true){
 const e=make('div',
   (ai?modes.map(([k,n,u])=>'<a class="gh-btn gh-ai" data-gh-open href="'+u+'" target="_blank" rel="noopener">'+icon(k)+n+'로 열기</a>').join(''):'')+
   btn('copy','복사')+
   (files?'<button type="button" class="gh-btn gh-file gh-word" data-gh="docx" aria-label="워드(DOCX) 다운로드"><span class="gh-file-mark" aria-hidden="true">W</span>워드</button>'+
   '<button type="button" class="gh-btn gh-file gh-han" data-gh="hwpx" aria-label="한글(HWPX) 다운로드"><span class="gh-file-mark" aria-hidden="true">ㅎ</span>한글</button>'+
   '<button type="button" class="gh-btn gh-file gh-pdf" data-gh="pdf" aria-label="PDF 다운로드"><span class="gh-file-mark" aria-hidden="true">PDF</span>PDF</button>':'')+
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
 if(onlyPromo)left.insertAdjacentHTML('beforeend','<details class="gh-tip"><summary>'+icon('gpt')+' 홍보물 프로젝트를 처음 만드는 분만 보기</summary>'+projectWalk('홍보물 제작','빈 행사 안내문 / 공개 가능한 시설 정보 / 게시 동의를 받은 사진',false).replace('이 페이지 오른쪽에서 ‘지침’ 탭과 ‘복사’를 차례로 누르세요.','오른쪽 프롬프트의 제작 순서와 검수 기준을 복사하세요.').replace('‘첨부 자료’를 보면서 필요한 파일을 준비하세요:','필요한 파일을 준비하세요:').replace('오른쪽 ‘첫 대화’를 복사한 다음,','이 페이지 오른쪽 프롬프트 전체를 복사한 다음,')+'</details>');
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
 right.append(actions(true,()=>out.textContent,null,false),out);
 setupInputs(box,labels,st,()=>labels.map(l=>exFor(l,examples[Math.max(0,businesses.indexOf(st.opts.biz))]+' (가상 예시)')),update);
 details((k,b)=>{if(k==='type'){const n=data.GEN.findIndex(v=>v.t===b.dataset.val);if(n!==st.type){st.type=n;st.vals={};for(const t of Object.keys(st.opts))if(t.startsWith('opt')||t==='style'||t==='size')delete st.opts[t];generator(key,onlyPromo);}return;}mark(left,k,st.opts[k]);update();},st,left);update();
}
const channels=['블로그','인스타그램','홈페이지'];
function channel(key){
 const st=state(key), labels=['활동명','언제·어디에서','실제로 한 활동','참여 모습','다음 소식·문의'];
 const [left,right]=split(key,'블로그·인스타·홈페이지 홍보글','활동 기록을 넣고 게시할 곳을 선택하면 채널별 초안을 볼 수 있어요.');
 left.innerHTML=q('어디에 올리나요?',chips('channel',channels,{opts:{channel:st.opts.channel||'블로그'}}))+q(Q.biz,chips('biz',businesses,st))+q(Q.tone,chips('tone',data.G_TONE,st));
 const box=formMap(labels,st),out=make('pre','','gh-output');left.append(box);right.firstElementChild.textContent='채널별 홍보글';
 right.append(actions(true,()=>out.textContent,null,false),out);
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
function projectWalk(title,sources,canSelect=true){
 const steps=[
 ['plus','왼쪽 프로젝트 옆 + 누르기','ChatGPT를 연 뒤 왼쪽에서 ‘프로젝트’를 찾으세요. 옆의 +를 눌러 ‘'+title+'’라는 이름을 쓰고 ‘프로젝트 만들기’를 선택하세요. 메뉴가 안 보이면 먼저 사이드바를 펼치세요.',''],
 ['gear','오른쪽 위 ··· → 프로젝트 설정','이 페이지 오른쪽에서 ‘지침’ 탭과 ‘복사’를 차례로 누르세요. ChatGPT의 프로젝트 설정에서 ‘지침’ 칸에 붙여 넣으세요. Windows는 Ctrl+V, Mac은 ⌘+V예요.','instr'],
 ['attach','프로젝트의 소스 추가','‘첨부 자료’를 보면서 필요한 파일을 준비하세요: '+sources.split(' / ').join(', ')+'. 이용자 이름이나 연락처가 들어 있는 원본은 첨부하지 마세요.','sources'],
 ['write','프로젝트 안의 새 채팅에 붙여 넣기','오른쪽 ‘첫 대화’를 복사한 다음, 방금 만든 프로젝트 안에서 새 채팅을 열고 메시지 칸에 붙여 넣으세요. 내용 확인 후 전송 화살표를 누르세요.','first']
 ];
 return '<div class="gh-project-walk"><div class="gh-project-guide-head"><a class="gh-btn gh-ai" href="https://chatgpt.com/" target="_blank" rel="noopener">'+icon('gpt')+'ChatGPT 열기 ↗</a><a class="gh-guide-source" href="https://help.openai.com/en/articles/10169521-projects-in-chatgpt" target="_blank" rel="noopener">공식 화면 예시 ↗</a></div><ol class="gh-guide-steps">'+steps.map(([k,s,t,target],i)=>'<li><span class="gh-stepnum">'+(i+1)+'</span><span class="gh-icon-tile" aria-hidden="true">'+gico(k)+'</span><div><b>'+esc(s)+'</b><p>'+esc(t)+'</p>'+(canSelect&&target?'<button type="button" class="gh-btn gh-guide-jump" data-gh-project="'+target+'">'+({instr:'지침',sources:'첨부 자료',first:'첫 대화'}[target])+' 보여주기 →</button>':'')+'</div></li>').join('')+'</ol></div>';
}
function project(key){
 const d=docs[key.slice(8)],st=state(key),labels=['사업명','사업 기간','대상·인원','작업에 필요한 내용'];
 const [left,right]=split(key,d[0]+' 프로젝트','프로젝트 한 곳에 지침과 빈 서식을 등록한 뒤 첫 대화를 시작하세요.');
 left.innerHTML=projectWalk(d[0],d[2]);
 const box=formMap(labels,st);left.append(box);
 right.firstElementChild.textContent='프로젝트에 넣을 자료';
 const bar=make('div',btn('instr','지침','gh-mint')+btn('first','첫 대화')+btn('sources','첨부 자료'),'gh-headrow');
 const out=make('pre','','gh-output');
 right.append(bar,actions(true,()=>out.textContent,null,false),make('p','위의 AI 버튼은 새 채팅을 열어요. 만든 프로젝트에 넣으려면 복사 버튼을 누른 다음, 해당 프로젝트를 직접 열어 붙여 넣으세요.','gh-guide-note'),out);
 let mode='instr';
 function update(){const list=readLines(labels,st);const scope= list.length?'\n\n[이번 사업 정보]\n'+list.join('\n'):'';
  out.textContent=mode==='sources'?'첨부할 자료 · '+d[0]+'\n\n'+d[2].split(' / ').map((x,i)=>(i+1)+'. '+x).join('\n')+'\n\n실명, 주민번호, 진단명, 상담일지 원본이나 동의 없는 사진은 첨부하지 않는다.':mode==='first'?'공동생활가정의 '+d[0]+'를 만들려고 해.\n저장된 프로젝트 지침과 첨부한 빈 서식을 먼저 읽어 줘.\n'+d[3]+'\n이미 전달한 것은 다시 묻지 말고 비어 있는 부분만 [확인 필요]로 표시해 줘.'+scope:
  '# 공동생활가정 '+d[0]+' 작성 지침\n\n## 서식과 역할\n너는 공동생활가정의 실무 문서를 작성하는 보조자다. 해당 문서만 작성하고, 첨부한 기관 빈 서식의 항목·순서·표를 그대로 따른다.\n\n## 작성 기준\n'+d[1]+'\n\n## 작업 순서\n1. 첨부 자료에서 확정 정보와 빠진 정보를 구분한다.\n2. 확인이 필요한 날짜·수치·근거만 묻는다.\n3. 본문 초안을 작성하고 근거 자료를 명시한다.\n4. 숫자·계산식·기관명·오탈자를 확인할 항목으로 나눈다.\n\n## 보호 원칙\n확인되지 않은 숫자나 활동을 꾸며내지 않는다. 실명, 연락처, 진단명, 건강정보를 사용하지 않는다.'+scope;
 }
 function setMode(target){mode=target;for(const p of bar.children){const active=p.dataset.gh===target;p.classList.toggle('gh-mint',active);p.setAttribute('aria-pressed',String(active));}update();}
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-gh]');if(b)setMode(b.dataset.gh);});
 left.addEventListener('click',e=>{const b=e.target.closest('[data-gh-project]');if(b){setMode(b.dataset.ghProject);bar.querySelector('[data-gh="'+b.dataset.ghProject+'"]')?.focus({preventScroll:true});if(innerWidth<=770)right.scrollIntoView({block:'start'});}});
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
 const d=quick[key],st=state(key), [left,right]=split(key,d[0],d[1]),box=formMap(d[2],st),out=make('pre','','gh-output');left.innerHTML=q('어떤 방식으로 할까요?',chips('kind',d[3],st));left.append(box);right.append(actions(key!=='rest',()=>out.textContent,null,false),out);
 function update(){const lines=readLines(d[2],st),k=st.opts.kind||d[3][0];if(key==='rest'){const acts={'숨 고르기':'편한 자세에서 들이쉬고, 내쉴 때 조금 더 길게. 부담 없이 세 번 반복해요.','어깨 힘 빼기':'어깨를 가볍게 올렸다가 내리고, 턱과 목에도 힘을 풀어 봐요.','손 쥐었다 펴기':'손을 가볍게 쥐었다가 천천히 펴 보세요. 불편하면 바로 멈춰요.'};out.textContent=k+'\n\n'+acts[k]+(lines.length?'\n\n'+lines.join('\n'):'');return;}
 if(!lines.length){out.textContent='';return;}
 if(key==='vent'&&k==='공감'){out.textContent='마음 정리\n\n그 상황에 답답함을 느낀 건 이상하지 않아요. 지금은 바로 답장하지 말고, 실제로 바라는 변화가 무엇인지 한 줄만 짚어 보세요.\n\n'+lines.join('\n');return;}
 out.textContent=d[0]+' · '+k+'\n\n'+lines.join('\n')+'\n\n'+({vent:'상황은 사실만 적고, 상대를 공격하지 않으면서 내가 원하는 조치를 담은 짧은 문자 2안으로 바꿔 줘.',photo:'주제와 분위기를 맞춰 이미지 구성을 두 가지로 제안해 줘. 동의 없는 인물 얼굴, 시설 이용자의 실명은 사용하지 마.',gemini:'확인한 공개 출처와 날짜를 표기하고, 확실하지 않은 정보는 확인 필요로 구분해 줘.',music:'30초 구성으로 악기·속도·분위기를 제안하고, 특정 가수의 목소리나 기존 곡은 모방하지 마.',design:'의도와 읽는 사람을 먼저 확인하고, 색·레이아웃이 다른 시안 2개를 제안해 줘. 글씨는 크고 또렷하게.'}[key]);
 }
 setupInputs(box,d[2],st,()=>d[4],update);details(k=>{mark(left,k,st.opts[k]);update();},st,left);update();
}
const guideIcons={
 gear:'<circle cx="12" cy="12" r="3"/><path d="M10 2h4l.7 3 1.8 1 2.9-.9 2 3.5-2.2 2v2l2.2 2-2 3.5-2.9-.9-1.8 1-.7 3h-4l-.7-3-1.8-1-2.9.9-2-3.5 2.2-2v-2l-2.2-2 2-3.5 2.9.9 1.8-1z"/>',
 person:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',
 write:'<path d="M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3"/>',
 attach:'<path d="M8 12l6-6a4 4 0 0 1 6 6l-8 8a5 5 0 0 1-7-7l8-8m4 4-8 8"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>'
};
const gico=k=>'<svg class="gh-stepicon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(guideIcons[k]||guideIcons.check)+'</svg>';
const guides=[
 ['ChatGPT','회의 메모 → 회의록 초안','https://chatgpt.com/','https://help.openai.com/en/articles/8096356-custom-instructions-for-chatgpt',[['plus','새 채팅','ChatGPT를 열고 사이드바에서 ‘새 채팅’을 누르세요. 화면이 좁으면 위쪽 메뉴를 먼저 여세요.'],['write','메시지 입력창','아래 연습 문장을 복사해 입력창에 붙여 넣고 전송 화살표를 누르세요. 처음에는 가상 메모로 연습하세요.'],['check','답변 확인','결정 사항·담당·기한이 구분됐는지 확인하세요. 메모에 없던 날짜나 담당자는 원본과 대조해서 고치세요.']], '다음은 가상 회의 메모야. 다음 달 동네 장보기 연습을 하기로 했어. 장보기 목록은 담당자 A가 준비해. 날짜는 아직 못 정했어. 안건·결정 사항·담당·기한으로 나눈 회의록 초안을 만들어 줘. 없는 정보는 [확인 필요]로 표시해 줘.'],
 ['제미나이','공개 공지 → 신청 조건 비교','https://gemini.google.com/app','https://support.google.com/gemini/answer/13594961?hl=ko',[['plus','새 채팅','제미나이를 열고 메뉴에서 ‘새 채팅’을 선택하세요.'],['write','입력창에 기준 넣기','공개 공지 링크나 복사한 공개 문구만 넣고, 어떤 조건을 비교할지 적으세요.'],['check','공식 원문 열기','답변에서 링크를 직접 열고 기관명·접수 마감·시간이 맞는지 확인하세요. 링크가 없거나 다르면 답변만 믿지 마세요.']], '이 공개 공지 두 건을 대상·날짜·신청 방법·문의처로 비교해 줘. 공지에 없는 내용은 [확인 필요]로 표시하고, 확인한 공식 링크를 항목별로 알려 줘. [공개 링크 두 개]'],
 ['Claude','기관 빈 서식 → 작성 초안','https://claude.ai/new','',[['plus','새 채팅','Claude를 열고 새 채팅을 시작하세요.'],['attach','파일 첨부','입력창 주변의 추가·첨부 메뉴에서 빈 서식만 고르세요. 한글 파일이 열리지 않으면 개인정보 없는 서식을 PDF로 저장하거나 항목명을 복사해 넣으세요.'],['check','빈칸과 순서 확인','답변을 받으면 기존 항목 순서와 표가 맞는지 확인해 기관 문서에 옮기세요. 이름이나 실적을 지어내지 않았는지 보세요.']], '첨부한 빈 결과보고서의 항목과 순서를 유지하고, 아래 가상 메모로 초안을 작성해 줘. 확인하지 못한 참여 인원·성과·예산은 [확인 필요]로 표시해 줘. [가상 메모]'],
 ['Canva','홍보 이미지 → 날짜가 읽히는 포스터','https://www.canva.com/','https://www.canva.com/help/add-and-edit-text/',[['plus','포스터 디자인 열기','홈에서 ‘포스터’를 검색하고 편집할 디자인을 선택하세요.'],['write','텍스트 고치기','이미 있는 글자 상자를 두 번 눌러 행사명·날짜·장소·신청 방법을 입력하세요. 상자가 없으면 왼쪽 ‘텍스트’에서 추가하세요.'],['download','공유 → 다운로드','위쪽 ‘공유’에서 ‘다운로드’를 고르세요. 화면에 올릴 이미지는 PNG, 인쇄용은 PDF를 검토하세요. 저장한 파일의 날짜와 연락처를 한 번 더 읽어 보세요.']], '예시 배치: ① 맨 위에 행사명 ② 가운데 날짜·시간·장소 ③ 아래에 신청 방법과 문의처. 연락처와 날짜는 이미지 안에서 또렷하게 읽히는지 확인하세요.'],
 ['활용 꿀팁','실제 업무를 연습하기 전 세 가지','', '',[['check','실명 빼기','이용자·보호자 정보는 빼고 ‘이용자 A’나 ‘담당자 B’로 바꾸세요. 사례 원본, 진단명, 연락처, 동의 없는 사진은 외부 AI에 올리지 마세요.'],['write','결과물 모양 먼저 지정하기','“누구에게 보낼지 / 무엇을 만들지 / 꼭 넣을 내용 / 빠진 정보의 표시”를 한 줄씩 적으세요.'],['check','배포 직전에 확인하기','제목, 날짜, 전화번호, 숫자를 원본과 대조하세요. 복사는 발송이나 공개가 아니니, 문서를 확인한 뒤 직접 보내세요.']], '예시: 보호자에게 보낼 문자 초안을 써 줘. 일정이 바뀐 이유는 시설 점검이야. 날짜와 장소는 아직 미정이니 [확인 필요]로 두고, 정중하게 5줄로 써 줘.'],
 ['데스크톱 앱','웹으로 먼저 연습하고 앱은 필요할 때','https://chatgpt.com/download/','https://chatgpt.com/download/',[['check','웹 먼저 열기','설치가 어려우면 브라우저에서 ChatGPT를 열어 새 채팅부터 연습하세요.'],['download','공식 다운로드','설치한다면 공식 페이지에서 Windows 또는 macOS에 해당하는 항목만 고르세요. 기관 PC에 설치할 권한이 없으면 담당자에게 확인하세요.'],['person','계정과 화면 확인','설치 뒤 기존 계정으로 로그인하세요. 웹에서 하던 작업을 이어갈 때 먼저 계정이 같은지 확인하세요.']], '설치 없이도 시작할 수 있어요. 브라우저에서 가상 회의 메모로 실습한 뒤, 자주 쓰게 되면 데스크톱 앱을 검토하세요.']
];
const settingsGuide=['AI 맞춤 설정 가이드','한 번 적어 두는 내 업무 방식','https://chatgpt.com/','https://help.openai.com/en/articles/8096356-custom-instructions-for-chatgpt',[['person','프로필 메뉴 열기','컴퓨터에서 ChatGPT를 열고 로그인한 다음 프로필 아이콘을 누르세요. 화면 왼쪽 메뉴가 닫혀 있다면 먼저 펼치세요.'],['gear','설정 → 개인 맞춤 설정','톱니바퀴 모양의 ‘설정’을 열고 ‘개인 맞춤 설정(Personalization)’을 고르세요. 계정이나 화면 언어에 따라 표시가 조금 다를 수 있어요.'],['write','맞춤 지침 입력하기','맞춤 설정을 켜고 ‘맞춤 지침(Custom Instructions)’에 오른쪽 연습 문장을 붙여 넣으세요. 화면에 저장 버튼이 보이면 누르세요.'],['check','새 채팅에서 작동 확인','“가상 프로그램 안내문을 5줄로 써 줘”라고 말해 보세요. 쉬운 말로 쓰고 모르는 정보는 비워 두는지 확인하세요.']], '나는 장애인공동생활가정에서 일해요. 공문·일지·홍보 문구는 쉬운 한국어로 써 주세요. 기관 빈 서식의 항목 순서는 유지하고, 없는 날짜·인원·연락처는 [확인 필요]로 표시해 주세요. 이용자와 가족의 개인정보는 입력하지 않아요.'];
function guide(key){
 const i=Number(key.slice(4)),g=key==='guide'?settingsGuide:guides[i];
 if(!g){goHome();return;}
 const [name,goal,url,source,steps,example]=g;
 const [l,r]=split(key,name,'왼쪽 순서대로 누르고, 오른쪽 예시로 먼저 연습해 보세요.');
 const visual=key==='guide'?'<div class="gh-visual-path" aria-label="ChatGPT에서 누르는 메뉴 순서"><span>'+icon('gpt')+'ChatGPT</span><i aria-hidden="true">›</i><span>'+gico('person')+'프로필</span><i aria-hidden="true">›</i><span class="gh-visual-active">'+gico('gear')+'설정</span><i aria-hidden="true">›</i><span>'+gico('person')+'개인 맞춤 설정</span><i aria-hidden="true">›</i><span>'+gico('write')+'맞춤 지침</span></div>':'';
 l.append(make('div','<h2>'+esc(goal)+'</h2>'+visual+'<ol class="gh-guide-steps">'+steps.map(([k,s,t],i)=>'<li><span class="gh-stepnum">'+(i+1)+'</span><span class="gh-icon-tile" aria-hidden="true">'+gico(k)+'</span><div><b>'+esc(s)+'</b><p>'+esc(t)+'</p></div></li>').join('')+'</ol>','gh-tip'));
 if(url)l.append(make('p','<a class="gh-btn gh-ai" href="'+url+'" target="_blank" rel="noopener">'+icon(key==='guide'?'gpt':(apps[i]||[])[0])+esc(name==='AI 맞춤 설정 가이드'?'ChatGPT':name)+' 열기 ↗</a>'));
 if(source)l.append(make('p','<a class="gh-guide-source" href="'+source+'" target="_blank" rel="noopener">공식 도움말 보기 ↗</a>'));
 const out=make('pre','','gh-output');out.textContent=example;r.firstElementChild.textContent='복사해서 써 보는 예시';r.append(actions(false,()=>out.textContent,null,false),out,make('p','실제 이용자·보호자 이름, 연락처, 진단명은 입력하지 마세요.','gh-guide-note'));
}
function goHome(){location.hash='';}
function routeNew(){
 const k=location.hash.slice(1);if(!k.startsWith('gh-'))return false;
 const key=k.slice(3);
 if(refRoute[key]){location.replace(refRoute[key]);return true;}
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
