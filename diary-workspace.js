(()=>{'use strict';
const $=(s,b=document)=>b.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID(), key='gh-diary-schema-v1';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const sopt=(arr,v)=>'<option value="">선택 안 함</option>'+arr.map(s=>'<option'+(s===v?' selected':'')+'>'+esc(s)+'</option>').join('');
const B=[
['work','업무사항','work'],['med','입주자 약물복용','med'],['activity','입주자 개별 활동','activity'],['note','보고 및 전달사항','note'],['visitor','방문자','visitor']
].map(([id,label,source])=>({id,label,source}));
const categories=['행정·회계','시설관리','환경관리','식사 지원','건강관리','안전점검','개인별서비스','상담·정서지원','외부업무'];
const everyday=['출·퇴근','휴가','자기주도활동','요리담당','위생관리','가사활동','병원 방문'];
const acts=[...everyday,'버스훈련','장보기','산책','교육'];
const residentOptions=[
 ['커브스','세신샵','버스훈련','내부상담','교육'],
 ['커브스','요리수업','언어치료','내부상담','교육'],
 ['댄스학원','운동','세여자의 외출','내부상담','교육'],
 ['구몬학습','커브스','미술학원','요리수업','내부상담','외부상담','네일아트','교육','본가방문']
];
const medTimes=['아침','점심','저녁','취침 전'];
const medChoices=[['','□','선택 안 함'],['복용 확인','✓','복용 확인'],['미복용','×','미복용'],['해당 없음','–','해당 없음'],['미확인','?','미확인']];
const isSelected=(i,n)=>{const sel=data.activity[i]||[];return sel.includes(n)||(n==='요리담당'&&sel.includes('요리 담당'))||(n==='세여자의 외출'&&sel.includes('외출 활동'));};
const signOpts=()=>lib('diary').signs||{approval:true,sign:false};
const scene={
 '이동·외출':'버스 이용이 걱정된다고 이야기함|외출 장소를 바꾸고 싶다고 이야기함',
 '생활·가사':'가사활동 순서가 헷갈린다고 이야기함|함께 요리하고 싶다고 이야기함',
 '관계·정서':'다른 입주자와의 대화가 불편했다고 이야기함|혼자 쉴 시간이 필요하다고 이야기함',
 '건강·일과':'오늘 활동을 쉬고 싶다고 이야기함|일과 변경 이유를 물음'
};
const choices={
 '이동·외출':['정류장과 하차 위치를 함께 확인함|지도에서 이동 경로를 함께 확인함|두 가지 외출 장소를 함께 살펴봄','동행 연습을 원함|직접 이동해 보고 싶다고 함|아직 결정하기 어렵다고 말함','다음 외출 때 동행 연습하기로 함|출발 전에 이용 경로를 다시 확인하기로 함'],
 '생활·가사':['활동 순서를 한 단계씩 함께 확인함|두 가지 역할을 제시하고 선택을 기다림','먼저 한 단계만 해보겠다고 함|함께 진행하기를 원함|다음에 다시 시도하고 싶다고 함','다음 활동에 순서표를 활용하기로 함|희망 역할을 다음 담당자에게 전달하기로 함'],
 '관계·정서':['조용한 공간에서 이야기를 듣고 원하는 지원을 물음|쉴 공간을 안내하고 선택을 기다림','잠시 혼자 쉬기를 원함|직원과 더 이야기하고 싶다고 함','다음 근무 때 필요한 지원을 다시 확인하기로 함|요청한 내용을 다음 담당자와 공유하기로 함'],
 '건강·일과':['가능한 일과 선택지를 안내함|활동을 쉬고 원하는 일과를 물음','활동을 쉬기를 원함|대체 활동을 선택함','다음 일정 전에 참여 의사를 다시 확인하기로 함|일과 변경 내용을 다음 담당자에게 공유하기로 함']
};
const instruction='확인된 사실과 당사자의 표현을 구분하고, 확인되지 않은 반응과 조치는 쓰지 마세요. 이름·복약·상담 기록은 외부 AI에 보내지 마세요.';
let db=read(key,{}), active='diary', view=null, data={}, edits={}, importing=null, mapPdf=null, gen=0, mounted=false, status='';
const base=()=>({id:'base',name:'기본 업무일지',fields:structuredClone(B),rules:instruction,opt:[...acts],n:4});
const lib=(id=active)=>db[id]||(db[id]={templates:[],selected:'base',base:null});
const from=(id=active)=>{const p=lib(id);return p.selected==='base'?(p.base||(id==='diary'?base():null)):(p.templates.find(t=>t.id===p.selected)||null)};
const draftStates=new Map();
const vault=()=>new Promise((resolve,reject)=>{const x=indexedDB.open('gh-diary-blank-templates',1);x.onupgradeneeded=()=>x.result.createObjectStore('files');x.onsuccess=()=>resolve(x.result);x.onerror=()=>reject(x.error)});
async function vaultFile(id,file){const d=await vault();return new Promise((resolve,reject)=>{const t=d.transaction('files',file?'readwrite':'readonly');const a=file?t.objectStore('files').put(file,id):t.objectStore('files').get(id);t.oncomplete=()=>{d.close();resolve(a.result)};t.onerror=()=>{d.close();reject(t.error)};});}
const blank=()=>({date:'',staff:'',start:'',end:'',work:[],workNote:'',activity:{},med:{},resident:null,topic:'',a:'',b:'',c:'',d:'',memo:'',note:'',none:false,visitor:'',visitorDetail:'',extra:{}});
const sourceGroup=f=>f.id===f.source&&['work','med','activity'].includes(f.id);
const shownFields=()=>from()?.fields?.filter(f=>active!=='diary'||!f.retiredUnlistedDiaryField)||[];
const templateFields=()=>shownFields().filter(f=>active!=='diary'||!f.hidden||sourceGroup(f));
function hideUnlistedDiaryField(){
 const t=from();
 if(!t||t.unlistedDiaryFieldChecked)return;
 const unwanted=t.fields.filter(f=>!f.source&&!B.some(x=>x.id===f.id)&&String(f.label||'').trim()==='사무어부');
 if(!unwanted.length)return;
 unwanted.forEach(f=>{f.retiredUnlistedDiaryField=true;});
 t.unlistedDiaryFieldChecked=true;
 persist();
}
function retireScreenshotTestField(){
 const t=from();
 if(!t||t.retiredScreenshotTestField)return;
 const wanted='ㄶㅎㅇㅇ'.normalize('NFKC');
 const field=t.fields.find(f=>!f.source&&!B.some(x=>x.id===f.id)&&!f.retiredUnlistedDiaryField&&String(f.label||'').trim().normalize('NFKC')===wanted);
 if(!field)return;
 if(t.id==='base')lib('diary').base=t;
 field.retiredUnlistedDiaryField=true;
 t.retiredScreenshotTestField=true;
 persist();
}
const hiddenWork=()=>from()?.hiddenWork||[];
const displayedWork=()=>categories.filter(n=>!hiddenWork().includes(n));
const pickOptions={work:categories,med:medTimes,activity:[...new Set(residentOptions.flat())]};
const suppressed=group=>group==='work'?hiddenWork():(from()?.hiddenItems?.[group]||[]);
const shown=(group,n)=>!suppressed(group).includes(n);
const lastRemoved=group=>suppressed(group).filter(n=>pickOptions[group].includes(n)).at(-1);
const quickUndo=f=>{const n=lastRemoved(f.id);return n?'<button type="button" data-work-undo="'+f.id+'" title="'+esc(n+' 다시 넣기')+'" aria-label="'+esc('항목 되돌리기: '+n)+'">항목 되돌리기</button>':'';};
function setSuppressed(t,group,next){
 if(group==='work')t.hiddenWork=next;else{t.hiddenItems??={};t.hiddenItems[group]=next;}
 persist();
}
let workPickerOpen='',activityPersonPicker=false;
const openActivityRows=new Set(),openRoutineRows=new Set(),openMedRows=new Set();
const panelSets={routine:openRoutineRows,med:openMedRows,activity:openActivityRows};
const panelNouns={routine:'일과 항목',med:'약물 복용 항목',activity:'활동 항목'};
const arrowIcon='<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const workPicker=group=>'<div id="ghd-work-picker-'+group+'" class="ghd-work-picker" role="group" aria-label="뺄 항목 선택"'+(workPickerOpen===group?'':' hidden')+'><p>서식에서 뺄 항목을 고르세요.</p><div class="ghd-work-picks">'+pickOptions[group].map((n,i)=>{
 const hidden=!shown(group,n), count=pickOptions[group].filter(x=>shown(group,x)).length;
 const guard=!hidden&&count<=1;
 return '<button type="button" data-work-pick="'+group+':'+i+'"'+(guard?' disabled':'')+' aria-label="'+esc(n+(hidden?' 다시 넣기':' 빼기'))+'">'+esc(n)+(hidden?' <span>다시 넣기</span>':'')+'</button>';
 }).join('')+'</div></div>';
function diaryTemplate(){const t=from();if(t.id==='base')lib().base=t;return t;}
const atSection=(kind,f,txt)=>'<button type="button" data-'+kind+'="'+esc(f.id)+'" aria-label="'+esc(f.label+' '+txt)+'">'+txt+'</button>';
const quickAdd=f=>'<form class="ghd-quick-add" data-add-after="'+esc(f.id)+'"><input name="label" aria-label="새 항목 이름" maxlength="60" placeholder="새 항목 이름" required><button type="submit">넣기</button><button type="button" data-quick-cancel>취소</button></form>';
const sourceList=[['','직접 입력'],['date','일자'],['staff','근무자'],['time','근무시간'],['work','업무사항'],['med','복약 확인'],['activity','개별 활동'],['notes','상담·정서지원'],['note','보고·전달사항'],['visitor','방문자']];
const detect=l=>{const x=l.replace(/\s+/g,'');return /약물|복약/.test(x)?'med':/개별활동|입주자일과/.test(x)?'activity':/상담|정서/.test(x)?'notes':/전달|인수인계|보고및/.test(x)?'note':/방문자/.test(x)?'visitor':/시간|출근|퇴근/.test(x)?'time':/업무사항|종사자일과/.test(x)?'work':/일자|작성일/.test(x)?'date':/근무자|작성자/.test(x)?'staff':''};
const persist=()=>save(key,db);
const tell=s=>{status=s;const x=$('#ghd-status');if(x){x.textContent=s;x.hidden=!s}};
const input=(name,label,type='text')=>'<label>'+label+'<input type="'+type+'" data-d="'+name+'" value="'+esc(data[name])+'"></label>';
const text=(n,l)=>'<label>'+l+'<textarea data-d="'+n+'" rows="2">'+esc(data[n])+'</textarea></label>';
const localDate=()=>new Date().toLocaleDateString('sv-SE');
const defaultResidents=()=>from()?.n||4;
const typedName=i=>String(data['residentName'+i]||'').trim();
const activityName=i=>typedName(i);
const activityIndices=()=>Array.from({length:Math.max(defaultResidents(),data.activitySize||0)},(_,i)=>i).filter(i=>!(data.hiddenActivityPeople||[]).includes(i));
const optionsForActivity=i=>residentOptions[i]||pickOptions.activity;
const homeField=(i,edge)=>i===3?'home'+edge:'home'+edge+i;
const ghdPersonLimit=30;
const personActions=()=>'<button type="button" data-do="add-activity-person"'+(activityIndices().length>=ghdPersonLimit?' disabled':'')+'>이름 추가</button><button type="button" data-do="pick-activity-person" aria-controls="ghd-activity-person-picker" aria-expanded="'+activityPersonPicker+'"'+(activityIndices().length<2&&!activityPersonPicker?' disabled':'')+'>이름 빼기</button>'+((data.hiddenActivityPeople||[]).length?'<button type="button" data-do="undo-activity-person">이름 되돌리기</button>':'');
const personPicker=()=>'<div id="ghd-activity-person-picker" class="ghd-work-picker"'+(activityPersonPicker?'':' hidden')+'><p>일과·약물 복용·개별 활동에서 함께 뺄 입주자를 고르세요.</p><div class="ghd-work-picks">'+activityIndices().map((i,k)=>'<button type="button" data-remove-activity-person="'+i+'"'+(activityIndices().length<=1?' disabled':'')+'>'+esc(typedName(i)||'빈 이름 칸 '+(k+1))+' 빼기</button>').join('')+'</div></div>';
const medAlerts=i=>medTimes.flatMap((n,j)=>{
 const st=data.med[i+'-'+j];
 return shown('med',n)&&['미복용','미확인'].includes(st)?[n+' '+st]:[];
});
const canMarkNoIssue=()=>!activityIndices().some(i=>medAlerts(i).length);
const noIssue=()=>data.none&&canMarkNoIssue();
function diaryHandoff(){
 const rows=[];
 const subject=i=>{const n=typedName(i);return n?(n.endsWith('님')?n:n+'님'):(i+1)+'번째 입주자(이름 미입력)';};
 const object=x=>{
  const code=x.charCodeAt(x.length-1)-0xAC00;
  return x+(code>=0&&code<11172&&code%28?'을':'를');
 };
 const detail=(label,value)=>{
  const v=String(value??'').trim();
  return v?label+': '+v+(/[.!?。！？]$/.test(v)?'':'.'):'';
 };
 const jobAction={
  '행정·회계':'행정·회계 업무를 처리함.',
  '시설관리':'시설관리 업무를 수행함.',
  '환경관리':'환경관리를 진행함.',
  '식사 지원':'식사를 지원함.',
  '건강관리':'건강관리 업무를 수행함.',
  '안전점검':'시설 안전 상태를 점검함.',
  '개인별서비스':'개인별 서비스를 제공함.',
  '상담·정서지원':'상담 및 정서지원을 진행함.',
  '외부업무':'외부업무를 수행함.'
 };
 const routineAction={
  '출·퇴근':'출·퇴근함.', '휴가':'휴가를 사용함.', '자기주도활동':'자기주도활동을 진행함.',
  '요리담당':'요리 업무를 담당함.', '위생관리':'위생관리를 진행함.', '가사활동':'가사활동을 지원함.',
  '병원 방문':'병원에 방문함.'
 };
 const jobs=displayedWork().filter(x=>data.work.includes(x));
 if(jobs.length)rows.push('종사자 업무: '+jobs.map(x=>jobAction[x]||object(x)+' 수행함.').join(' '));
 activityIndices().forEach(i=>{
  const n=subject(i);
  const routine=everyday.filter(x=>isSelected(i,x));
  const combined=routine.includes('위생관리')&&routine.includes('가사활동');
  const entries=routine.flatMap(x=>combined&&x==='가사활동'?[]:[combined&&x==='위생관리'?'위생관리와 가사활동을 지원함.':routineAction[x]||object(x)+' 진행함.']);
  if(entries.length)rows.push(n+': '+entries.join(' '));
  const alerts=medAlerts(i);
  if(alerts.length)rows.push(n+' 약물복용: '+alerts.map(x=>x.endsWith(' 미확인')?x.slice(0,-4)+' 복용 여부 미확인임.':x.slice(0,-4)+' 약을 복용하지 않음.').join(' '));
 });
 activityIndices().forEach(i=>{
  const n=subject(i);
  const activities=optionsForActivity(i).filter(x=>shown('activity',x)&&isSelected(i,x));
  const method=detail('진행 방법',data['activityMethod'+i]);
  if(!activities.length){if(typedName(i)&&method)rows.push(n+': '+method);return;}
  const activityAction={
   '본가방문':'본가를 방문함.', '언어치료':'언어치료에 참여함.', '세신샵':'세신샵을 이용함.',
   '커브스':'커브스 활동에 참여함.', '버스훈련':'버스 이용 훈련을 진행함.',
   '세여자의 외출':'‘세여자의 외출’ 활동에 참여함.', '운동':'운동을 진행함.',
   '댄스학원':'댄스 수업에 참여함.', '구몬학습':'구몬학습을 진행함.',
   '미술학원':'미술 수업에 참여함.', '요리수업':'요리수업에 참여함.',
   '네일아트':'네일아트 활동을 진행함.', '교육':'교육에 참여함.'
  };
  const summary=activities.map((x,k)=>{
   if(x==='내부상담'||x==='외부상담')return (k===0?n+'에게 ':'')+object(x)+' 진행함.';
   return (k===0?n+'이 ':'')+(activityAction[x]||x+'에 참여함.');
  }).join(' ');
  rows.push([summary,method].filter(Boolean).join(' '));
 });
 return [data.note.trim(),...rows].filter(Boolean).join('\n');
}
const fmt=s=>s?s.replace(/[.。]\s*$/,'')+'.':'';
const consult=()=>[
 data.a&&('상황: '+data.a), data.b&&('지원: '+data.b), data.c&&('반응: '+data.c), data.d&&('다음 조치: '+data.d)
].filter(Boolean).map(fmt).concat(data.memo.trim()?[data.memo.trim()]:[]).join(' ');
function values(){
 const resident=activityIndices(), time=[data.start&&('출근 '+data.start),data.end&&('퇴근 '+data.end)].filter(Boolean).join(' / ');
 const med=[];resident.forEach(i=>{const m=medTimes.map((t,j)=>data.med[i+'-'+j]&&t+' '+data.med[i+'-'+j]).filter(Boolean);if(m.length)med.push((typedName(i)||'이름 미입력')+': '+m.join(' / '))});
 const activity=resident.map(i=>data.activity[i]?.length?(typedName(i)||'이름 미입력')+': '+data.activity[i].join(', '):'').filter(Boolean);
 const notes=consult();if(notes)activity.push((resident.includes(data.resident)&&typedName(data.resident)?typedName(data.resident)+' · ':'')+'상담·정서지원: '+notes);
 return {date:data.date,staff:data.staff,time,work:[time,data.work.some(n=>displayedWork().includes(n))?'확인한 업무: '+data.work.filter(n=>displayedWork().includes(n)).join(', '):'',data.workNote.trim()].filter(Boolean).join('\n'),med:med.join('\n'),activity:activity.join('\n'),notes,note:diaryHandoff()||(noIssue()?'특이사항 없음':''),visitor:data.visitor?(data.visitor==='방문자 있음'?[data.visitor,data.visitorDetail.trim()].filter(Boolean).join(' · '):data.visitor):''};
}
const valFor=(f,v)=>Object.hasOwn(edits,f.id)?edits[f.id]:(data.extra[f.id]??v[f.source]??'');
function controls(){
 const rut=(i,n)=>'<label><input type="checkbox" data-record-kind="routine" data-record-person="'+i+'" value="'+esc(n)+'" '+(isSelected(i,n)?'checked':'')+'>'+esc(n)+'</label>';
 const activityPick=(i,n)=>'<label><input type="checkbox" data-record-kind="activity" data-record-person="'+i+'" value="'+esc(n)+'" '+(isSelected(i,n)?'checked':'')+'>'+esc(n)+'</label>';
 const rosterTitle=key=>'<p class="ghd-help ghd-roster-hint" data-roster-empty="'+key+'"'+(activityIndices().some(i=>typedName(i))?' hidden':'')+'>위 입주자 일과에 이름을 적으면 여기에 자동으로 표시됩니다.</p>';
 const people=(group,content)=>'<div class="ghd-source-people">'+activityIndices().map((i,k)=>{
  const name=typedName(i), isEntry=group==='routine', open=Boolean(name)&&panelSets[group].has(i), panel='ghd-person-'+group+'-'+i;
  const field='<input type="text" data-name-slot="'+i+'" data-d="residentName'+i+'" aria-label="'+(k+1)+'번째 입주자 이름" maxlength="40" placeholder="이름" autocomplete="off" value="'+esc(name)+'">';
  const heading=isEntry?field:'';
  const button='<button type="button" data-resident-panel="'+group+'" data-resident-index="'+i+'" aria-controls="'+panel+'" aria-expanded="'+open+'" aria-label="'+esc([name,panelNouns[group],open?'접기':'펼치기'].filter(Boolean).join(' '))+'"'+(name?'':' hidden')+'>'+(isEntry?'':'<span data-resident-label>'+esc(name)+'</span>')+arrowIcon+'</button>';
  return '<div class="ghd-activity-person"'+(!isEntry?' data-roster-mirror="'+i+'"'+(name?'':' hidden'):'')+'><div class="'+(isEntry?'ghd-activity-person-head':'ghd-roster-mirror-head')+'">'+heading+button+'</div><div class="ghd-person-activity-options" id="'+panel+'"'+(open?'':' hidden')+'>'+content(i)+'</div></div>';
 }).join('')+'</div>';
 const work=()=>'<h4>종사자 일과</h4><div class="ghd-grid">'+input('start','출근','time')+input('end','퇴근','time')+'</div><div class="ghd-check">'+displayedWork().map(n=>'<label><input type="checkbox" data-work value="'+esc(n)+'" '+(data.work.includes(n)?'checked':'')+'>'+esc(n==='외부업무'?'외부업무(교육,출장 등)':n)+'</label>').join('')+'</div><div class="ghd-left-field-head ghd-roster-head"><h4>입주자 일과</h4><div class="ghd-quick-row">'+personActions()+'</div></div>'+personPicker()+people('routine',i=>'<div class="ghd-check">'+everyday.map(n=>rut(i,n)).join('')+'</div>');
 const med=()=>rosterTitle('med')+people('med',i=>'<div class="ghd-grid">'+medTimes.map((n,j)=>!shown('med',n)?'':'<label>'+n+'<select data-med="'+i+'-'+j+'" data-med-time="'+n+'" aria-label="'+esc((typedName(i)?typedName(i)+' ':'')+n+' 복용 상태')+'">'+medChoices.map(([value,mark,label])=>'<option value="'+value+'" '+((data.med[i+'-'+j]||'')===value?'selected':'')+'>'+mark+' '+label+'</option>').join('')+'</select></label>').join('')+'</div>');
 const activity=()=>rosterTitle('activity')+people('activity',i=>{
  const choices=optionsForActivity(i).filter(n=>shown('activity',n)).map(n=>activityPick(i,n)).join('');
  const home=optionsForActivity(i).includes('본가방문')&&shown('activity','본가방문')&&(i===3||isSelected(i,'본가방문'))?'<div class="ghd-grid">'+input(homeField(i,'Start'),'본가방문 시작일','date')+input(homeField(i,'End'),'본가방문 종료일','date')+'</div>':'';
  const detail='<div class="ghd-activity-detail"><label>진행 방법·지원 내용 (선택)<textarea data-d="activityMethod'+i+'" rows="2" maxlength="300" placeholder="실제로 어떻게 진행했는지 적으세요.">'+esc(data['activityMethod'+i])+'</textarea></label></div>';
  return '<div class="ghd-check">'+choices+'</div>'+home+detail;
 });
 const note=()=>'<label class="ghd-inline"><input type="checkbox" data-d="none" '+(noIssue()?'checked':'')+(!canMarkNoIssue()?' disabled':'')+'> 특이사항 없음 (직접 확인한 경우)</label><p class="ghd-help">선택한 활동과 입력한 진행 방법이 오른쪽 개별 활동 표와 인계 문장에 들어갑니다. 추가 전달사항은 아래에 적으세요.</p>'+text('note','전달 문구');
 const visitor=()=>'<label>방문 상태<select data-d="visitor">'+sopt(['방문자 있음','방문자 없음'],data.visitor)+'</select></label>'+(data.visitor==='방문자 있음'?text('visitorDetail','방문 목적·시간 등 필요한 내용'):'');
 const contents={work,med,activity,note,visitor};
 return '<div class="ghd-grid">'+input('date','일자','date') +input('staff','근무자')+'</div>'+
 shownFields().map(f=>{
   if(f.hidden&&!sourceGroup(f))return '<div class="ghd-quick-hidden"><span>'+esc(f.label)+' (서식에서 뺌)</span>'+atSection('quick-show',f,'항목 되돌리기')+'</div>';
   const body=f.source===f.id&&contents[f.id]?contents[f.id]():!f.source?'<label>항목 내용'+(f.opts?.length?'<select data-extra="'+esc(f.id)+'">'+sopt(f.opts,data.extra[f.id])+'</select>':'<textarea aria-label="'+esc(f.label)+' 내용" data-extra="'+esc(f.id)+'" rows="2">'+esc(data.extra[f.id])+'</textarea>')+'</label>':'<p class="ghd-help">오른쪽 서식에서 해당 칸을 고칠 수 있어요.</p>';
   const people=f.id==='activity'&&f.source==='activity';
   const actions=people?'':atSection('quick-add',f,'항목 추가')+(sourceGroup(f)?'<button type="button" data-work-picker="'+f.id+'" aria-controls="ghd-work-picker-'+f.id+'" aria-expanded="'+(workPickerOpen===f.id)+'">항목 빼기</button>':atSection('quick-hide',f,'항목 빼기'))+(sourceGroup(f)?quickUndo(f):'');
   return '<section class="ghd-left-field"><div class="ghd-left-field-head"><h3>'+esc(f.label)+'</h3><div class="ghd-quick-row">'+actions+'</div></div>'+(!people&&sourceGroup(f)?workPicker(f.id):'')+body+'</section>';
 }).join('');
}
function renderSettings(t){
 const src=active==='diary'?sourceList:[['','직접 입력'],...(window.GHBridge.fieldOptions?.(active)||[])];
 const rows=t.fields.map((f,i)=>'<tr><td><input aria-label="항목 이름" data-label="'+i+'" value="'+esc(f.label)+'"></td><td>'+('<select aria-label="자동 채울 내용" data-link="'+i+'">'+src.map(([k,l])=>'<option value="'+esc(k)+'" '+(k===f.source?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select>')+'</td><td><div class="ghd-row"><button data-up="'+i+'" aria-label="위로 이동" '+(!i?'disabled':'')+'>↑</button><button data-down="'+i+'" aria-label="아래로 이동" '+(i===t.fields.length-1?'disabled':'')+'>↓</button><button class="ghd-remove" data-rm="'+i+'">항목 빼기</button></div></td></tr>').join('');
 return '<section class="ghd-settings"><h3>내 서식 편집</h3><p class="ghd-help">항목을 추가·삭제하거나 순서를 바꿀 수 있어요. 기본 원본은 유지됩니다.</p><div class="ghd-scroll"><table><thead><tr><th>출력 항목 이름</th><th>자동으로 넣을 내용</th><th>항목 편집</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="ghd-row"><input id="ghd-new" aria-label="추가할 항목 이름" placeholder="예: 야간 순회"><button class="ghd-primary" data-do="add">+ 항목 추가</button></div>'+
 (active==='diary'?'<label>기본 입주자 수 <input type="number" id="ghd-n" min="1" max="12" value="'+t.n+'"></label><label>개별 활동 선택지 (줄마다 하나)<textarea id="ghd-opts" rows="3">'+esc(t.opt.join('\n'))+'</textarea></label>':'')+
 '<label>서식 이름<input id="ghd-tname" value="'+esc(t.name)+'"></label><div class="ghd-row"><button class="ghd-primary" data-do="save">내 서식으로 저장</button><button data-do="cancel">닫기</button></div></section>';
}
function generalValues(){
 const raw=window.GHBridge?.snapshot?.()||{}; const result={};Object.entries(raw).forEach(([k,v])=>{if(k.startsWith('_')||!v)return; result[k]=String(v)});
 return result;
}
function update(){
 const root=$('#ghd');if(!root||!from())return;
 const v=active==='diary'?values():generalValues(),o=$('#ghd-out',root);if(!o)return;
 const pending=[...o.querySelectorAll('[data-result] textarea')].map(box=>[box.closest('[data-result]').dataset.result,box.value]);
 if(active==='diary'){
  const noIssueCheck=$('[data-d="none"]',root);
  if(!canMarkNoIssue())data.none=false;
  if(noIssueCheck){noIssueCheck.checked=noIssue();noIssueCheck.disabled=!canMarkNoIssue();noIssueCheck.title=canMarkNoIssue()?'':'미복용 또는 미확인으로 기록된 항목이 있습니다.';}
  const bs=outputBlocks(), plain=window.GHBridge.blockHTML;
  const direct=b=>'<span class="ghd-direct-cell" role="textbox" aria-multiline="true" tabindex="0" contenteditable="plaintext-only" data-direct="'+esc(b.direct)+'" aria-label="'+esc(b.hint||'내용 직접 수정')+'">'+esc(b.text||'').replace(/\n/g,'<br>')+'</span>';
  const tick=(label,on)=>'<span class="ghd-preview-mark">'+(on?'☑':'□')+(label?' '+esc(label):'')+'</span>';
  const view=b=>b.medPick?'<span class="ghd-preview-mark">'+esc(b.text)+'</span>':b.ticks?
   '<div class="ghd-activity-ticks">'+b.ticks.map(x=>x.on?'<strong class="ghd-activity-selected">'+tick(x.label,true)+'</strong>':tick(x.label,false)).join('')+'</div>'+
   (b.activityDetails?.length?'<div class="ghd-activity-preview-details">'+b.activityDetails.map(line=>'<div>'+esc(line)+'</div>').join('')+'</div>':''):
   b.tick?tick(b.tick.label,b.tick.on):direct(b);
  const parts=new Map(bs.filter(b=>b.field).map(b=>[b.field,b]));
  const head=bs.slice(0,2), tail=bs.filter(b=>b.t==='sign');
  o.innerHTML=plain(head,view)+from().fields.map(f=>{
   const id=esc(f.id),b=parts.get(f.id);
   if(!b)return '';
   const cap=plain([{t:'p',text:b.field==='note'?b.caption.split('    ')[0]:b.caption,bold:1}]);
   return '<section class="ghd-paper-section"><div class="ghd-paper-head">'+cap+(b.field==='note'?tick('특이사항 없음',noIssue()):'')+'</div><div data-result="'+id+'">'+plain(b.parts||[b],view)+'</div></section>';
  }).join('')+plain(tail,view);

 }else{
  o.innerHTML=templateFields().map(f=>'<section class="ghd-output"><header><strong>'+esc(f.label)+'</strong></header><div class="ghd-direct-cell" data-direct="'+esc(f.id)+'" data-result="'+esc(f.id)+'" tabindex="0" role="textbox" aria-label="'+esc(f.label)+'" contenteditable="plaintext-only">'+esc(valFor(f,v))+'</div></section>').join('')||'<p>항목을 먼저 추가해 주세요.</p>';
 }
 pending.forEach(([id,v])=>{edit(id,false);const x=[...o.querySelectorAll('[data-result]')].find(n=>n.dataset.result===id)?.querySelector('textarea');if(x)x.value=v;});
}
const cell=(text,label=false)=>({text:text??'',...label?{label:1}:{}});
const rowspec=(id,caption,w,rows)=>({t:'table',field:id,caption,w,rows});
function outputBlocks(){
 const t=from(),v=active==='diary'?values():generalValues();
 if(active!=='diary')return [{t:'title',text:t.name},{t:'table',w:[1,3],rows:t.fields.map(f=>[cell(f.label,true),cell(valFor(f,v))])}];
 const rs=activityIndices().filter(i=>i<defaultResidents()||typedName(i)), grouped=[], requested=signOpts();
 const direct=(b,key,hint)=>({...b,text:edits[key]??b.text,direct:key,hint});
 const baseKeys=new Set(B.map(f=>f.id)), stamp=data.date?data.date.replace(/-/g,'. ')+'. ('+new Intl.DateTimeFormat('ko',{weekday:'short'}).format(new Date(data.date+'T00:00:00'))+')':'20    .    .    . (    )';
 const tb=(w,rows)=>({t:'table',w,rows}), pp=(text,bold=false)=>({t:'p',text,bold});
 const mark=(on)=>on?'☑':'□';
 const checked=(rs,j,i)=>rs.includes(j)&&i;
 const medMark={'복용 확인':'✓','미복용':'×','해당 없음':'–','미확인':'?'};
 const textRow=(x,tall=false)=>[Object.assign(cell(x),tall?{tall:1}:{})];
 const pick=(id,caption,parts)=>grouped.push({field:id,caption,parts});
 templateFields().forEach((f,i)=>{
  const name=(i+1)+'. '+f.label, id=f.id, changed=Object.hasOwn(edits,id);
  if(!baseKeys.has(id)||f.source!==id){pick(id,name,[tb([1],[[direct(cell(valFor(f,v)),id,f.label+' 직접 수정')]])]);return;}
  if(id==='work'){
   const cs=categories.flatMap((x,i)=>{if(hiddenWork().includes(x))return [];const on=data.work.includes(x),label=x+(i===8?'(교육,출장 등)':'');return [{...cell(mark(on)+' '+label),tick:{id:'work:'+i,label,title:'오른쪽 표: '+x,on}}];});
   const workRows=[];for(let j=0;j<cs.length;j+=3){const row=cs.slice(j,j+3);while(row.length<3)row.push(cell(''));workRows.push(row);}
   const parts=[pp('종사자 일과 (출근 '+(data.start||'    :    ')+' / 퇴근 '+(data.end||'    :    ')+')',true),
      tb([1,1,1],workRows),
      pp('입주자 일과',true),tb([1.25,...rs.map(()=>1)],[
       [cell('구분',true),...rs.map(i=>cell(typedName(i),true))],
       ...everyday.map(x=>[cell(x,true),...rs.map(i=>{const n=typedName(i),on=isSelected(i,x);return {...cell(mark(on)),opt:1,tick:{id:'routine:'+i+':'+everyday.indexOf(x),label:'',title:'오른쪽 표: '+n+' '+x,on}};})])
      ])];
   pick(id,name,parts);
  }else if(id==='med'){
   const parts=[tb([1.25,...rs.map(()=>1)],[
    [cell('구분',true),...rs.map(i=>cell(typedName(i),true))],
    ...medTimes.flatMap((x,j)=>shown('med',x)?[[cell(x,true),...rs.map(i=>{const n=typedName(i),id=i+'-'+j,value=data.med[id]||'';return {...cell(medMark[value]||'□'),opt:1,medPick:{id,value,title:n+' '+x+' 복용 상태'}};})]]:[])
   ]),pp('※ 복용 확인: ✓ / 미복용: × / 해당 없음: – / 미확인: ? (특이사항은 아래 기록)')];
   if(changed&&edits[id])parts.push(pp(edits[id]));pick(id,name,parts);
  }else if(id==='activity'){
   const notes=changed?edits[id]:consult(), per=rs.map(j=>{
    const visitDate=v=>v?' '+Number(v.slice(5,7))+'월 '+Number(v.slice(8,10))+'일 ':'    월    일 ';
    const ticks=optionsForActivity(j).filter(n=>shown('activity',n)&&(j<defaultResidents()||isSelected(j,n))).map(x=>({id:'activity:'+j+':'+x,label:x==='본가방문'?x+' ('+visitDate(data[homeField(j,'Start')])+'~'+visitDate(data[homeField(j,'End')])+')':x,title:'오른쪽 표: '+(typedName(j)||'개별 활동')+' '+x,on:isSelected(j,x)}));
    const picks=ticks.map(x=>mark(x.on)+' '+x.label).join('   ');
    const selected=ticks.filter(x=>x.on).map(x=>x.label), method=String(data['activityMethod'+j]||'').trim();
    const activityDetails=[selected.length?'선택한 활동: '+selected.join(', '):'',method&&typedName(j)?'진행 방법: '+method:'',(data.resident===j&&notes)?'상담·정서지원: '+notes:''].filter(Boolean);
    return [cell(activityName(j),true),{...cell([picks,...activityDetails].filter(Boolean).join('\n')),ticks,activityDetails}];
   });
   if(notes&&!Number.isInteger(data.resident))per.push([cell('상담·정서지원',true),cell(notes)]);
   pick(id,name,[tb([1,4.8],[[cell('구분',true),cell('개별 활동 내용',true)],...per])]);
  }else if(id==='note'){
   const v=changed?edits[id]:diaryHandoff(); const lines=v.split(/\r?\n/);
   pick(id,name+'    '+mark(noIssue())+' 특이사항 없음',[tb([1],Array.from({length:Math.max(7,lines.length)},(_,n)=>[direct(cell(lines[n]||' '),'note:'+n,'보고 및 전달사항 '+(n+1)+'번째 줄')]))]);
  }else if(id==='visitor'){
   const detail=changed?edits[id]:(data.visitor==='방문자 있음'?data.visitorDetail.trim():'');
   pick(id,name,[...(!data.visitor?[pp('□ 방문자 있음 __________________     □ 방문자 없음')]:[pp(mark(data.visitor==='방문자 있음')+' 방문자 있음     '+mark(data.visitor==='방문자 없음')+' 방문자 없음')]),...(data.visitor==='방문자 있음'?[{...direct(pp(detail),id,'방문자 상세 내용'),omitEmpty:true}]:[])]);
  }
 });
 const head=requested.approval?
  tb([3,2.1,1,1],[[cell('일자: '+stamp),cell('근무자: '+data.staff),cell('담당'),cell('시설장')],[cell(' '),cell(' '),cell(' '),cell(' ')]])
  :tb([3,2.1],[[cell('일자: '+stamp),cell('근무자: '+data.staff)]]);
 return [{t:'title',text:'업 무 일 지'},head,...grouped,...(requested.sign?[{t:'sign',date:stamp,name:data.staff}]:[])];
}
function flattenedBlocks(){
 return outputBlocks().flatMap(b=>b.caption?[{t:'p',text:b.caption,bold:1,keep:1},...(b.parts||[b])]:[b]).filter(b=>!b.omitEmpty||b.text.trim()).map(b=>active==='diary'?{...b,compact:1}:b);
}
function appendPrint(html,which=''){
 const div=document.createElement('div');div.id='ghd-print';div.className=which;div.innerHTML=html;
 $('#ghd-print')?.remove();document.body.append(div);const old=document.title;document.title=from().name+(active==='diary'&&data.date?'_'+data.date:'');
 window.addEventListener('afterprint',()=>{div.remove();document.title=old},{once:true});window.print();
}
function print(){
 appendPrint(window.GHBridge.blockHTML(flattenedBlocks()),active==='diary'?'ghd-compact-print':'');
}
async function download(kind){
 const statusEl=$('#ghd-status');const bs=flattenedBlocks(),s=from().name.replace(/[\/:*?"<>|]/g,'_');
 const blob=kind==='docx'?window.GHBridge.wordBlocks(bs):window.GHBridge.hwpxBlocks(bs);
 await window.GHBridge.save(s+'.'+kind,blob,statusEl);
}
function promptText(t){
 return '[출력 서식: '+t.name+']\n'+t.fields.map(f=>'【'+f.label+'】').join('\n')+'\n\n'+instruction+(active!=='diary'&&window.GHBridge.prompt?.()?'\n[기존 문서 작성 요령]\n'+window.GHBridge.prompt():'')+(t.rules&&t.rules!==instruction?'\n[내 작성 지침]\n'+t.rules:'');
}
function rules(t){
 return '<section class="ghd-settings"><h3>지침·프롬프트 편집</h3><p class="ghd-help">서식 지침은 다음에도 사용할 수 있어요. 이번에 복사할 프롬프트는 아래에서 따로 고치세요. 실제 일지 내용은 자동으로 붙지 않습니다.</p><label>내 서식 작성 지침<textarea id="ghd-rule" rows="4">'+esc(t.rules||'')+'</textarea></label><div class="ghd-row"><button class="ghd-primary" data-do="rulesave">지침 저장</button><button data-do="remake">저장한 지침으로 다시 만들기</button></div><label>이번 프롬프트<textarea id="ghd-prompt" rows="8">'+esc(t.draftPrompt??promptText(t))+'</textarea></label><div class="ghd-row"><button class="ghd-primary" data-do="promptcopy">수정한 프롬프트 복사</button><button data-do="cancel">닫기</button></div></section>';
}
function render(section){
 const t=from();
 const profiles=[['base',active==='diary'?'기본 업무일지':'기본 문서 서식'],...lib().templates.map(t=>[t.id,t.name])];
 const el=$('#ghd');if(!el||!t)return;
 const scroll=window.scrollY;
 const sourceOpen=new Set([...el.querySelectorAll('details[data-source-person][open]')].map(x=>x.closest('.ghd-left-field')?.querySelector('[data-quick-add]')?.dataset.quickAdd+':'+x.dataset.sourcePerson));
 el.innerHTML='<header class="ghd-top"><div><h2>'+esc(active==='diary'?'업무일지':'내 서식 · 결과 편집')+'</h2>'+(active==='diary'?'':'<p>내 서식 · 항목 자동 채우기 · 결과 수정</p>')+'</div>'+(active==='diary'?'<div class="ghd-row"><a class="ghd-open" href="#">처음 화면</a><button data-do="reset">새 일지 시작</button></div>':'')+'</header>'+(active==='diary'?'':'<div class="ghd-row"><button data-do="base">기본 서식으로 시작</button><label class="ghd-file">우리 기관 서식 올리기<input type="file" id="ghd-file" accept=".docx,.hwpx,.hwp,.pdf,.txt"></label><label class="ghd-inline">사용할 서식 <select id="ghd-select">'+profiles.map(([id,n])=>'<option value="'+id+'" '+(lib().selected===id?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label></div>')+'<p id="ghd-status" role="status" class="ghd-status"'+(active==='diary'&&!status?' hidden':'')+'>'+esc(status||(active==='diary'?'':'빈 서식만 올리세요. 선택과 기록 내용은 외부 AI로 전송되지 않습니다.'))+'</p>'+
 (section==='settings'?renderSettings(view):section==='rules'&&active!=='diary'?rules(t):'')+
 '<div class="ghd-row ghd-actions">'+(active==='diary'?'':'<button class="ghd-primary" data-do="settings">+ 항목 추가 / 항목 빼기</button>')+(active==='diary'?'<label class="ghd-inline"><input type="checkbox" data-approve '+(signOpts().approval?'checked':'')+'>결재란 넣기</label><label class="ghd-inline"><input type="checkbox" data-sign '+(signOpts().sign?'checked':'')+'>서명란 넣기</label>':'<button data-do="rules">지침·프롬프트 편집</button><button data-do="print">PDF 저장 · 인쇄</button><button data-do="hwpout">한글 받기</button><button data-do="docout">워드 받기</button>')+''+(t.sourceType==='pdf'?'<button data-do="original">원본 PDF 위치 맞추기</button>':['docx','hwpx'].includes(t.sourceType)?'<button data-do="native">기관 원본으로 받기</button>':'')+'</div>'+
 '<div class="ghd-split"><div><h3>'+(active==='diary'?'① 업무 기록 입력':'① 추가 항목·직접 입력')+'</h3>'+
 (active==='diary'?controls():'<p class="ghd-help">기존 문서 입력을 자동으로 가져옵니다. 오른쪽 결과의 내용 칸을 눌러 바로 고칠 수 있습니다.</p>')+
 (active==='diary'?[]:templateFields().filter(f=>!f.source)).map(f=>'<label>'+esc(f.label)+(f.opts?.length?'<select data-extra="'+f.id+'">'+sopt(f.opts,data.extra[f.id])+'</select>':'<textarea data-extra="'+f.id+'" rows="2">'+esc(data.extra[f.id])+'</textarea>')+'</label>').join('')+
 '</div><div class="'+(active==='diary'?'ghd-preview-side':'')+'"><div class="ghd-preview-head"><h3>'+(active==='diary'?'업무일지 서식':'② 자동 채우기 결과')+'</h3>'+(active==='diary'?'<div class="ghd-paper-download" aria-label="서식 수정 및 다운로드"><button type="button" data-do="focus-output">수정</button><button type="button" data-do="restore-output"' +(Object.keys(edits).length?'':' hidden')+'>원래 결과로 되돌리기</button><button type="button" class="ghd-dlx w" data-do="docout" title="워드(.docx)로 받기"><i aria-hidden="true">W</i>워드</button><button type="button" class="ghd-dlx h" data-do="hwpout" title="한글(.hwpx)로 받기"><i aria-hidden="true">ㅎ</i>한글</button><button type="button" class="ghd-dlx p" data-do="print" title="PDF로 저장 또는 인쇄"><i aria-hidden="true">PDF</i>PDF</button></div>':'')+'</div><p class="ghd-help">'+(active==='diary'?'왼쪽에서 항목을 넣거나 빼면 바로 반영됩니다. 체크와 복용 상태는 왼쪽에서 고르세요.':'수정한 칸은 다시 입력해도 덮어쓰지 않아요.')+'</p>'+'<div id="ghd-out" class="'+(active==='diary'?'ghd-sheet':'')+'"></div>'+'</div></div>';
 if(active==='diary'){
  const left=el.querySelector('.ghd-split>div:first-child');
  left.classList.add('ghd-entry-side');
  const label=left.querySelector('h3');if(label)label.remove();
  left.prepend(el.querySelector('.ghd-top'),el.querySelector('.ghd-actions'),el.querySelector('#ghd-status'));
  left.querySelectorAll('details[data-source-person]').forEach(x=>{
   const k=x.closest('.ghd-left-field')?.querySelector('[data-quick-add]')?.dataset.quickAdd+':'+x.dataset.sourcePerson;
   if(sourceOpen.has(k))x.open=true;
  });
  const hp=el.querySelector('.ghd-preview-side>.ghd-help');if(hp)hp.classList.add('ghd-preview-guide');
 }
 update(); if(scroll)window.scrollTo(0,scroll);
}
function captureSettings(){
 if(!view||!$('#ghd-tname')) return;
 view.name=$('#ghd-tname').value.trim()||view.name;
 if(active==='diary'){view.n=Math.min(12,Math.max(1,Number($('#ghd-n').value)||4));view.opt=[...new Set($('#ghd-opts').value.split(/\n/).map(x=>x.trim()).filter(Boolean))].slice(0,60);}
}
function make(id,fields){
 if(mounted)draftStates.set(active,{data,edits});
 active=id;workPickerOpen='';activityPersonPicker=false;Object.values(panelSets).forEach(x=>x.clear());if(id==='diary'&&from()?.sourceType)lib().selected='base';if(id==='diary'){hideUnlistedDiaryField();retireScreenshotTestField();}if(!lib().base&&id!=='diary')lib().base={id:'base',name:document.querySelector('#app h2')?.textContent.trim().split('AI 작성')[0]||'기본 문서 서식',fields:fields.map((f,i)=>({id:'b'+i,label:f.label,source:f.k})),rules:instruction};
 const past=draftStates.get(id);data=past?.data||blank();edits=past?.edits||{};view=null;status='';importing=null;if(id==='diary'&&!past)data.date=localDate();mounted=true;
}
function edit(id,focus=true){
 const root=$('#ghd'), box=root.querySelector('[data-result="'+CSS.escape(id)+'"]');if(!box||box.querySelector('textarea'))return;
 const f=templateFields().find(x=>x.id===id);const editor='<div class="ghd-inline-editor"><textarea aria-label="'+esc(f.label)+' 문구 수정" rows="5">'+esc(active==='diary'&&!Object.hasOwn(edits,id)?({work:data.workNote,med:'',activity:consult(),note:data.note,visitor:data.visitorDetail}[id]??valFor(f,values())):valFor(f,active==='diary'?values():generalValues()))+'</textarea><div class="ghd-row"><button class="ghd-primary" data-keep="'+esc(id)+'">수정 적용</button><button data-auto="'+esc(id)+'">자동 문구로 되돌리기</button></div></div>';if(active==='diary')box.insertAdjacentHTML('beforeend',editor);else box.innerHTML=editor;if(focus)box.querySelector('textarea').focus();
}
async function parseFile(file){
 if(file.size>8*1024*1024)throw Error('빈 서식은 8MB 이하로 올려 주세요.');
 const suffix=file.name.toLowerCase().split('.').pop();
 if(suffix==='hwp')throw Error('기존 .hwp는 한글의 다른 이름으로 저장에서 .hwpx로 저장하거나 텍스트 PDF로 바꾼 뒤 올려 주세요.');
 if(suffix==='txt')return (await file.text()).split(/\r?\n/).filter(Boolean).map(label=>({label}));
 if(!['docx','hwpx','pdf'].includes(suffix))throw Error('HWPX·DOCX·PDF·TXT 빈 서식을 선택해 주세요.');
 const a=await window.GHBridge.parse(file);if(!a.fields.length) throw Error('자동으로 읽은 항목이 없습니다. 스캔본이면 텍스트 PDF나 HWPX로 올리거나 + 항목 추가에서 직접 등록하세요.');
 return a.fields.map(f=>({label:f.label,opts:f.opts,originalIndex:a.fields.indexOf(f)}));
}
const pdfCache=new Map();
async function original(){
 const t=from();
 try {
  const f=(mapPdf?.id===t.id?mapPdf.file:null)||await vaultFile(t.id).catch(()=>null);
  if(!f){tell('저장된 원본 PDF가 없어요. 빈 PDF를 다시 올려 등록해 주세요.');return;}
  tell('원본 PDF 미리보기를 만드는 중…');
  let pages=pdfCache.get(t.id);
  if(!pages){
   const doc=await window.GHBridge.openPDF(f);pages=[];
   if(doc.numPages>8){await doc.destroy();throw Error('원본 위치 지정은 8쪽 이하 PDF만 지원합니다.');}
   for(let i=1;i<=doc.numPages;i++){
    const page=await doc.getPage(i),vp=page.getViewport({scale:1.5}),c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
    await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;pages.push(c.toDataURL('image/png'));
   }await doc.destroy();pdfCache.set(t.id,pages);
  }
  if(from()?.id!==t.id||!$('#ghd'))return;
  const p=document.createElement('section');p.id='ghd-pdf-map';p.className='ghd-settings';
  const pos=structuredClone(t.pdfMap||{});
  p.innerHTML='<h3>원본 PDF에 넣을 위치 확인</h3><p>아래에서 항목을 고른 다음, 원본에서 글이 시작할 위치를 클릭하세요. 긴 내용은 별지에 붙습니다.</p><label>배치할 항목<select id="ghd-pdf-field">'+t.fields.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.label)+'</option>').join('')+'</select></label><div class="ghd-row"><button data-map-save>배치 저장</button><button data-map-print class="ghd-primary">원본 PDF · 인쇄</button><button data-map-close>닫기</button></div><div id="ghd-pdf-pages"></div>';
  $('#ghd-pdf-map')?.remove();$('#ghd-status').after(p);
  const v=active==='diary'?values():generalValues();
  const fit=(f,q)=>{const short=String(valFor(f,v)).replace(/\s+/g,' ').trim();return short.length>Math.floor(q.w*.62)?short.slice(0,Math.max(4,Math.floor(q.w*.62)-1))+'…':short;};
  const h=(printing=false)=>pages.map((src,i)=>'<section class="'+(printing?'ghd-printed-page':'ghd-pdf-page')+'" data-pg="'+i+'"><img src="'+src+'" alt="빈 서식 '+(i+1)+'쪽">'+t.fields.filter(f=>pos[f.id]?.p===i).map(f=>{const q=pos[f.id];return '<span class="ghd-pdf-value" style="left:'+q.x+'%;top:'+q.y+'%;width:'+q.w+'%">'+esc(printing?fit(f,q):(fit(f,q)||f.label))+'</span>';}).join('')+'</section>').join('');
  const show=()=>{$('#ghd-pdf-pages',p).innerHTML=h();};show();
  p.addEventListener('click',e=>{const tar=e.target;const page=tar.closest('[data-pg]');
   if(page){const box=page.getBoundingClientRect(),x=Math.max(0,Math.min(91,(e.clientX-box.left)*100/box.width)),y=Math.max(0,Math.min(96,(e.clientY-box.top)*100/box.height));pos[$('#ghd-pdf-field',p).value]={p:+page.dataset.pg,x,y,w:Math.min(65,97-x)};show();return;}
   if(tar.closest('[data-map-close]')){p.remove();return;}
   if(tar.closest('[data-map-save]')){t.pdfMap=pos;persist();tell('선택한 위치를 저장했어요.');return;}
   if(tar.closest('[data-map-print]')){const annex=t.fields.filter(f=>valFor(f,v)&&(!pos[f.id]||fit(f,pos[f.id])!==valFor(f,v))).map(f=>'<section><h2>'+esc(f.label)+'</h2><div>'+esc(valFor(f,v))+'</div></section>').join('');appendPrint(h(true)+(annex?'<h1>원본에 다 들어가지 않은 내용</h1>'+annex:''),'ghd-print-original');}
  });tell('원본 위치를 한 번 지정하고 저장해 두면 다시 쓸 수 있어요.');
 }catch(err){tell(err.message||'원본 PDF를 열지 못했어요.');}
}
function syncResident(el,i){
 const name=typedName(i);
 el.querySelectorAll('[data-roster-mirror="'+i+'"]').forEach(row=>{row.hidden=!name;const span=$('[data-resident-label]',row);if(span)span.textContent=name;});
 for(const group of Object.keys(panelSets)){
  const b=$('[data-resident-panel="'+group+'"][data-resident-index="'+i+'"]',el),p=$('#ghd-person-'+group+'-'+i,el);
  if(!b||!p)continue;
  if(!name)panelSets[group].delete(i);
  const open=Boolean(name)&&panelSets[group].has(i);
  p.hidden=!open;b.hidden=!name;b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',[name,panelNouns[group],open?'접기':'펼치기'].filter(Boolean).join(' '));
 }
 el.querySelectorAll('[data-med^="'+i+'-"]').forEach(x=>x.setAttribute('aria-label',[name,x.dataset.medTime,'복용 상태'].filter(Boolean).join(' ')));
 const any=activityIndices().some(j=>typedName(j));el.querySelectorAll('[data-roster-empty]').forEach(x=>x.hidden=any);
}
function setResidentOpen(el,group,i,open){
 if(open&&typedName(i))panelSets[group].add(i);else panelSets[group].delete(i);
 syncResident(el,i);
}
function listen(el){
 el.addEventListener('keydown',e=>{const slot=e.target.dataset.nameSlot;if(e.key==='Enter'&&slot!==undefined&&!e.isComposing&&typedName(+slot)){e.preventDefault();setResidentOpen(el,'routine',+slot,true);el.querySelector('#ghd-person-routine-'+slot+' input')?.focus();}});
 el.addEventListener('submit',e=>{
  const f=e.target;if(!f.matches('.ghd-quick-add'))return;e.preventDefault();
  const input=f.elements.namedItem('label'),label=input.value.trim();if(!label){input.focus();return;}
  const t=diaryTemplate(),index=t.fields.findIndex(x=>x.id===f.dataset.addAfter),field={id:uid(),source:'',label};
  t.fields.splice(index+1,0,field);persist();render();
  el.querySelector('[data-extra="'+CSS.escape(field.id)+'"]')?.focus();
 });
 el.addEventListener('input',e=>{const x=e.target,d=x.dataset;
  if(d.direct!==undefined){edits[d.direct]=x.innerText.replace(/\u00a0/g,' ');const reset=$('[data-do=restore-output]',el);if(reset)reset.hidden=false;return;}
  if(d.label!==undefined&&view){view.fields[d.label].label=x.value;return;}
  if(d.extra!==undefined){data.extra[d.extra]=x.value;update();return;}
  if(d.d&&x.type!=='checkbox'&&x.tagName!=='SELECT'){const n=d.d;data[n]=x.value;if(d.nameSlot!==undefined)syncResident(el,+d.nameSlot);update();}
  if(x.id==='ghd-prompt')from().draftPrompt=x.value;
 });
 el.addEventListener('change',async e=>{const x=e.target,d=x.dataset;
  if(d.tick!==undefined){
   const [kind,key,item]=d.tick.split(':');const on=x.checked;let left;
   const select=(values,value)=>on?[...new Set([...values,value])]:values.filter(v=>v!==value);
   if(kind==='work'&&categories[+key]){const v=categories[+key];data.work=select(data.work,v);left=[...el.querySelectorAll('[data-work]')].find(p=>p.value===v);}
   if(kind==='routine'&&everyday[+item]){const v=everyday[+item];data.activity[+key]=select(data.activity[+key]||[],v);left=[...el.querySelectorAll('[data-act]')].find(p=>p.dataset.act===key&&p.value===v);}
   if(kind==='activity'&&item){const v=d.tick.split(':').slice(2).join(':');data.activity[+key]=select(data.activity[+key]||[],v);left=[...el.querySelectorAll('[data-act]')].find(p=>p.dataset.act===key&&p.value===v);}
   if(kind==='none'){data.none=on;left=el.querySelector('[data-d="none"]');}
   if(left)left.checked=on;
   update();el.querySelector('[data-tick="'+CSS.escape(d.tick)+'"]')?.focus({preventScroll:true});return;
  }

  if(d.approve!==undefined||d.sign!==undefined){lib('diary').signs={...signOpts(),[d.approve!==undefined?'approval':'sign']:x.checked};persist();update();return;}
  if(d.link!==undefined&&view){view.fields[d.link].source=x.value;return;}
  if(d.work!==undefined){data.work=[...data.work.filter(n=>hiddenWork().includes(n)),...[...el.querySelectorAll('[data-work]:checked')].map(x=>x.value)];update();return;}
  if(d.recordKind!==undefined){
   const i=+d.recordPerson,n=x.value,legacy=n==='요리담당'?'요리 담당':n==='세여자의 외출'?'외출 활동':null;
   const keep=(data.activity[i]||[]).filter(v=>v!==n&&v!==legacy);
   data.activity[i]=x.checked?[...keep,n]:keep;if(d.recordKind==='activity'&&n==='본가방문'&&i!==3){render();el.querySelector('[data-record-kind="activity"][data-record-person="'+i+'"][value="본가방문"]')?.focus({preventScroll:true});}else update();return;
  }
  if(d.act!==undefined){data.activity[d.act]=[...el.querySelectorAll('[data-act="'+d.act+'"]:checked')].map(x=>x.value);update();return;}
  if(d.med!==undefined){data.med[d.med]=x.value;update();el.querySelector('[data-med="'+CSS.escape(d.med)+'"]')?.focus({preventScroll:true});return;}
  if(d.d&&(x.type==='checkbox'||x.tagName==='SELECT')){const n=d.d;data[n]=n==='resident'?(x.value===''?null:+x.value):x.type==='checkbox'?x.checked:x.value;
    if(n==='topic'){for(const k of ['a','b','c','d'])data[k]='';render();}else if(n==='visitor')render();else update();return;}
  if(x.id==='ghd-select'){lib().selected=x.value;edits={};persist();render();return;}
  if(x.id==='ghd-file'&&x.files[0]){const f=x.files[0], token=++gen;const now=active;tell('빈 서식의 항목을 읽고 있어요…');try{
    const a=await parseFile(f);if(token!==gen||active!==now||!el.isConnected)return;
    view={...structuredClone(from()),id:uid(),name:f.name.replace(/\.[^.]+$/,''),sourceType:f.name.split('.').pop().toLowerCase(),fields:a.slice(0,100).map(x=>({id:uid(),label:String(x.label).slice(0,100),opts:x.opts,originalIndex:x.originalIndex,source:active==='diary'?detect(x.label):(window.GHBridge.match?.(active,x.label)||'')}))};
    importing={file:f,id:view.id};tell('자동으로 찾은 '+view.fields.length+'개 항목입니다. 원본과 비교하고 연결을 확인한 뒤 저장하세요.');render('settings');
    }catch(err){tell(err.message||'서식을 읽지 못했어요.');x.value='';} }
 });
 el.addEventListener('click',async e=>{
  const x=e.target.closest('button');if(!x)return;const d=x.dataset,k=d.do;
  if(d.quickCancel!==undefined){const f=x.closest('form'),s=f?.closest('section');f?.remove();s?.querySelector('[data-quick-add]')?.focus();return;}
  if(d.quickAdd!==undefined){const s=x.closest('section');let f=s.querySelector('.ghd-quick-add');if(!f){s.querySelector('.ghd-left-field-head').insertAdjacentHTML('afterend',quickAdd({id:d.quickAdd}));f=s.querySelector('.ghd-quick-add');}f.elements.namedItem('label').focus();return;}
  if(k==='add-activity-person'){
   if(activityIndices().length>=ghdPersonLimit)return;
   const i=Math.max(defaultResidents(),data.activitySize||0);
   data.activitySize=i+1;activityPersonPicker=false;render();
   $('[data-name-slot="'+i+'"]',el)?.focus();return;
  }
  if(k==='pick-activity-person'){activityPersonPicker=!activityPersonPicker;render();$('[data-do=pick-activity-person]',el)?.focus({preventScroll:true});return;}
  if(d.removeActivityPerson!==undefined){
   const i=+d.removeActivityPerson;if(activityIndices().length<=1||!activityIndices().includes(i))return;
   (data.hiddenActivityPeople??=[]).push(i);Object.values(panelSets).forEach(x=>x.delete(i));activityPersonPicker=false;render();
   $('[data-do=undo-activity-person]',el)?.focus({preventScroll:true});return;
  }
  if(k==='undo-activity-person'){
   if(!(data.hiddenActivityPeople||[]).length)return;
   if(activityIndices().length>=ghdPersonLimit){tell('입주자 이름 칸은 최대 '+ghdPersonLimit+'개까지 넣을 수 있어요.');return;}
   const i=data.hiddenActivityPeople.pop();activityPersonPicker=false;render();
   $('[data-name-slot="'+i+'"]',el)?.focus({preventScroll:true});return;
  }
  if(d.residentPanel!==undefined){const i=+d.residentIndex,group=d.residentPanel;if(panelSets[group])setResidentOpen(el,group,i,!panelSets[group].has(i));return;}
  if(d.workPicker!==undefined){
   const group=d.workPicker;workPickerOpen=workPickerOpen===group?'':group;
   el.querySelectorAll('[data-work-picker]').forEach(b=>{const open=b.dataset.workPicker===workPickerOpen;b.setAttribute('aria-expanded',String(open));$('#'+b.getAttribute('aria-controls'),el).hidden=!open;});
   return;
  }
  if(d.workUndo!==undefined){
   const group=d.workUndo,n=lastRemoved(group);if(!n)return;
   setSuppressed(diaryTemplate(),group,suppressed(group).filter(v=>v!==n));render();
   (el.querySelector('[data-work-undo="'+group+'"]')||el.querySelector('[data-work-picker="'+group+'"]'))?.focus({preventScroll:true});
   return;
  }
  if(d.workPick!==undefined){
   const [group,i]=d.workPick.split(':'), options=pickOptions[group], n=options?.[+i];if(!n)return;
   const t=diaryTemplate(),old=suppressed(group),restore=old.includes(n);
   if(!restore&&options.filter(x=>shown(group,x)).length<=1)return;
   const next=restore?old.filter(v=>v!==n):[...old,n];
   setSuppressed(t,group,next);render();
   el.querySelector('[data-work-pick="'+d.workPick+'"]')?.focus({preventScroll:true});return;
  }
  if(d.quickHide!==undefined||d.quickShow!==undefined){
   const id=d.quickHide??d.quickShow,t=diaryTemplate(),f=t.fields.find(x=>x.id===id);if(!f)return;
   if(d.quickHide!==undefined&&templateFields().length<=1){tell('서식에 항목을 하나 이상 남겨 주세요.');return;}
   f.hidden=d.quickHide!==undefined;persist();render();
   el.querySelector('[data-quick-'+(f.hidden?'show':'hide')+'="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});return;
  }
  if(d.edit!==undefined){edit(d.edit);return;}
  if(d.keep!==undefined){const b=x.closest('[data-result]');edits[d.keep]=b.querySelector('textarea').value;b.replaceChildren();update();tell('수정한 문구를 반영했어요.');return;}
  if(d.auto!==undefined){delete edits[d.auto];x.closest('[data-result]').replaceChildren();update();return;}
  if(d.rm!==undefined||d.up!==undefined||d.down!==undefined){captureSettings();const n=+(d.rm??d.up??d.down);if(d.rm!==undefined)view.fields.splice(n,1);else{const g=n+(d.up!==undefined?-1:1);[view.fields[n],view.fields[g]]=[view.fields[g],view.fields[n]];}render('settings');return;}
  if(k==='base'){lib().selected='base';edits={};persist();render();return;}
  if(k==='reset'){if((Object.keys(edits).length||data.work.length||activityIndices().some(i=>typedName(i))||Object.values(values()).some(x=>x&&x!==data.date)||Object.keys(data.extra).length)&&!confirm('지금 작성 중인 일지를 비울까요? PDF로 저장하지 않은 내용은 사라집니다.'))return;data=blank();data.date=localDate();edits={};activityPersonPicker=false;Object.values(panelSets).forEach(x=>x.clear());render();return;}
  if(k==='restore-output'){edits={};x.hidden=true;update();$('[data-do=focus-output]',el)?.focus({preventScroll:true});return;}
  if(k==='focus-output'){(el.querySelector('[data-direct]')||el.querySelector('[data-tick]'))?.focus();return;}
  if(k==='settings'){view=structuredClone(from());render('settings');return;}
  if(k==='cancel'){view=null;importing=null;render();return;}
  if(k==='add'){captureSettings();const n=$('#ghd-new').value.trim();if(!n){$('#ghd-new').focus();return;}view.fields.push({id:uid(),label:n,source:''});render('settings');$('#ghd-new').focus();return;}
  if(k==='save'){captureSettings();view.fields=view.fields.filter(f=>f.label.trim());if(!view.fields.length){tell('한 항목 이상 남겨 주세요.');return;}
   const p=lib(), i=p.templates.findIndex(t=>t.id===view.id);
   if(i<0){if(view.id==='base')view.id=uid();if(view.name==='기본 업무일지')view.name='우리 기관 업무일지';p.templates.push(view);}else p.templates[i]=view;
   p.selected=view.id;if(importing){mapPdf=importing;const x=importing;vaultFile(x.id,x.file).catch(()=>{});importing=null;}const ok=persist();view=null;tell(ok?'내 서식을 저장했어요. 같은 브라우저에서 다시 사용할 수 있습니다.':'이 브라우저에 저장하지 못했어요. 이번 화면에서는 계속 사용할 수 있습니다.');render();return;}
  if(k==='rules'){render('rules');return;}
  if(k==='sheet'){render();return;}
  if(k==='rulesave'||k==='remake'){const t=from();t.rules=$('#ghd-rule').value;if(k==='remake'){t.draftPrompt=promptText(t);$('#ghd-prompt').value=t.draftPrompt;}
   const p=lib();if(t.id==='base')p.base=t;tell(persist()?'내 작성 지침을 저장했어요.':'지침을 브라우저에 저장하지 못했어요.');return;}
  if(k==='promptcopy'){try{await navigator.clipboard.writeText($('#ghd-prompt').value);tell('수정한 프롬프트를 복사했어요.');}catch{$('#ghd-prompt').select();tell('선택된 문구를 Ctrl+C로 복사하세요.');}return;}
  if(k==='print'||k==='docout'||k==='hwpout'){
   if(el.querySelector('[data-result] textarea')){tell('결과에서 ‘수정 적용’을 먼저 눌러 주세요.');return;}
   if(k==='print')print();else try{await download(k==='docout'?'docx':'hwpx');}catch{tell('파일을 만들지 못했어요. PDF 저장 · 인쇄를 이용해 주세요.');}
   return;}
  if(k==='native'){const t=from();
   if(el.querySelector('[data-result] textarea')){tell('결과에서 수정 적용을 먼저 눌러 주세요.');return;}
   try{const f=(mapPdf?.id===t.id?mapPdf.file:null)||await vaultFile(t.id);if(!f)throw Error('빈 원본 파일을 다시 등록해 주세요.');
   const vals={}, v=active==='diary'?values():generalValues();t.fields.forEach(row=>{if(Number.isInteger(row.originalIndex))vals[row.originalIndex]=valFor(row,v);});
   if(t.fields.some(row=>!Number.isInteger(row.originalIndex)&&valFor(row,v))){tell('원본에 없는 추가 항목의 값은 기본 한글·워드 또는 PDF로 함께 받을 수 있어요.');return;}
   const blob=await window.GHBridge.nativeTemplate(f,vals);await window.GHBridge.save(t.name+'_작성.'+t.sourceType,blob,$('#ghd-status'));
   }catch(err){tell(err.message||'기관 원본을 내보내지 못했어요.');}return;}
  if(k==='original'){original();return;}
 });
}
function mount(id='diary',fields=[]){
 const app=$('#app');if(!app)return;
 if(id==='diary')app.replaceChildren();
 make(id,fields);
 const node=document.createElement('section');node.id='ghd';node.dataset.mode=id==='diary'?'diary':'document';node.className='ghd';
 if(id==='diary'){app.append(node);document.querySelector('[data-gn="diary"]')?.setAttribute('aria-current','page');}
 else{
   app.querySelector('#ghd')?.remove();let b=app.querySelector('.fbar,.page-head')||app.firstElementChild;
   const slot=document.createElement('div');slot.className='ghd-slot';slot.innerHTML='<button type="button" class="ghd-open">내 서식 · 지침 · 결과 수정</button>';b?.after(slot);slot.append(node);node.hidden=true;
   slot.querySelector('button').addEventListener('click',()=>{node.hidden=!node.hidden;if(!node.hidden){update();node.scrollIntoView({block:'nearest'});}});
 }
 listen(node);render();
}
window.GHDiary={mount};
document.addEventListener('input',e=>{if(active==='diary'||e.target.closest('#ghd'))return;const node=$('#ghd');if(node&&!node.hidden)queueMicrotask(()=>{if(!node.querySelector('[data-result] textarea'))update()});});
window.addEventListener('hashchange',()=>{if(location.hash!=='#diary')$('[data-gn="diary"]')?.removeAttribute('aria-current');});
})();
