const $=s=>document.querySelector(s),by=n=>bank.find(q=>q.n==n),id=n=>n==207?'90а':n,topic=n=>n==207?4:n<56?0:n<95?1:n<134?2:n<177?3:4
const paths={train:'M3 9 12 4 21 9 12 14Z M6 11V16Q12 21 18 16V11 M21 9V16',exam:'M9 5H5V21H19V5H15 M9 3H15V7H9Z M9 14L11 16L15 11',book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',chart:'M5 20V12M12 20V4M19 20V9',moon:'M20 14A9 9 0 0 1 10 3A9 9 0 1 0 20 14Z',sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',mark:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',left:'M15 6L9 12L15 18',right:'M9 6L15 12L9 18',check:'M4 12L10 18L20 6',close:'M6 6L18 18M6 18L18 6',grid:'M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z'}
function ico(k,size=19,fill=false){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=s=>esc(s).replace(/-1/g,'−1').replace(/подграфv/g,'подграф v').replace(/(v\d+)(?=x\d)/g,'$1 ').replace(/(x\d+)(?=v\d)/g,'$1 ').replace(/_{3,}/g,' <span class="blank"></span> ').replace(/\^\{([^}]+)\}/g,'<sup>$1</sup>').replace(/_\{([^}]+)\}/g,'<sub>$1</sub>').replace(/([vx])(\d+|[ijk])/g,'<span class="math">$1<sub>$2</sub></span>').replace(/(max|min)(<sub>.*?<\/sub>)/g,'<span class="math">$1$2</span>').replace(/([vx]\d)/g,'$1').replace(/([)])([=])/g,'$1 $2 ').replace(/−/g,'−')
const norm=s=>String(s||'').trim().toLowerCase().replace(/ё/g,'е').replace(/[.,!?]+$/,'').replace(/[\s-]+/g,' ')
const key='graph-trainer-v1',blank=()=>({n:1,h:{},marks:{},draft:{},log:[],dark:false,exam:null})
let state=blank(),page=0,mode=0,filter='',query='',group='',review=false,backMode=0,lastScroll=0,idx=0,result=false
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#warn').innerHTML='<p class="notice">Браузер запретил сохранение. Данные доступны до закрытия страницы.</p>'}}
const h=n=>state.h[n],good=(q,v)=>q.o.length?JSON.stringify(v)===JSON.stringify(q.a):q.a.some(x=>norm(x)===norm(v)),filled=v=>Array.isArray(v)?v.length>0:!!norm(v)
function record(q,v){let a=h(q.n)||{tries:0,wins:0};a.ok=good(q,v);a.tries++;a.wins+=Number(a.ok);a.value=v;state.h[q.n]=a;delete state.draft[q.n]}
const names=['Тренировка','Экзамен','Справочник','Статистика']
const active=()=>mode===1&&state.exam&&!state.exam.end
const pool=()=>mode===1&&state.exam?state.exam.ids.map(by):bank.filter(q=>(group===''||topic(q.n)==group)&&(!filter||({new:!h(q.n),err:h(q.n)&&!h(q.n).ok,done:h(q.n)?.ok,star:state.marks[q.n],note:q.note,text:!q.o.length,fig:q.g})[filter])&&(!norm(query)||(/^№?\s*\d+[аa]?$/.test(norm(query))?String(id(q.n))===norm(query).replace(/[№ ]/g,'').replace('a','а'):norm([q.t,...q.o,topics[topic(q.n)]].join(' ')).includes(norm(query)))))
function go(m){if(m===2&&mode!==2){backMode=mode===1&&review?0:mode;lastScroll=0}mode=m;review=false;result=false;page=0;if(m===1&&state.exam)page=Math.floor(state.exam.at/20);if(!m){group=filter=query='';page=Math.floor(bank.indexOf(by(state.n))/20)}draw();scrollTo(0,0)}
function draw(){
 document.body.classList.toggle('dark',state.dark)
 $('#theme').innerHTML=ico(state.dark?'sun':'moon',21)
 $('nav').innerHTML=names.map((s,i)=>'<button class="'+(mode==i?'active':'')+'" onclick="go('+i+')">'+ico(['train','exam','book','chart'][i])+s+'</button>').join('')
 $('h1').textContent=['Теория графов','Экзамен','Справочник','Статистика'][mode]
 $('#app').innerHTML=mode==2?theory():mode==3?stats():mode==1&&!state.exam?setup():mode==1&&state.exam.end&&!review?summary():'<div class="columns"><section id="task" class="card task"></section><aside class="card side" id="side"></aside></div>'
 if($('#task')){renderTask();sidebar()}
}
function sel(options,chosen,attr){return '<select '+attr+'>'+Object.entries(options).sort((a,b)=>a[0]===''?-1:b[0]===''?1:0).map(([v,s])=>'<option value="'+v+'" '+(String(chosen)===v?'selected':'')+'>'+s+'</option>').join('')+'</select>'}
const groups={'':'Все темы',...topics}
function searchbox(v,act,ph){return '<div class="search">'+ico('search')+'<input type="search" class="field" placeholder="'+ph+'" aria-label="'+ph+'" value="'+esc(v)+'" oninput="'+act+'"></div>'}
function sidebar(){
 let e=mode===1?state.exam:null,solved=e?e.ids.filter(n=>filled(e.values[n])).length:Object.keys(state.h).length,total=e?e.ids.length:bank.length
 $('#side').innerHTML='<div class="row"><h2>'+(e?'Ответы':'Навигатор')+'</h2><span class="small">'+solved+' из '+total+'</span></div><div class="progress"><div style="width:'+solved/total*100+'%"></div></div>'+(e?'':'<div class="filters">'+searchbox(query,'query=this.value;applyFilter()','Поиск по номеру или тексту')+sel(groups,group,'aria-label="Тема" onchange="group=this.value;applyFilter()"')+sel({'':'Все задания',new:'Без ответа',err:'Работа над ошибками',done:'Решённые верно',star:'В закладках',note:'С примечаниями',text:'Ввод ответа',fig:'С рисунками'},filter,'aria-label="Тип и статус" onchange="filter=this.value;applyFilter()"')+'</div>')+'<div id="nums"></div>'+(e?'<button class="outline wide" onclick="'+(review?'review=false;draw()':'finish(false)')+'">'+(review?'К результатам':'Завершить экзамен')+'</button>':'<div class="legend"><i class="dot"></i><span>Верно</span><i class="dot"></i><span>Ошибка</span></div>')
 numbers()
}
function applyFilter(){result=false;page=0;let a=pool();if(a.length){state.n=a[0].n;if(filter==='err')state.draft[state.n]=a[0].o.length?[]:'';save()}renderTask();numbers()}
function numbers(){
 let a=pool(),e=mode===1?state.exam:null;page=Math.max(0,Math.min(page,Math.ceil(a.length/20)-1))
 $('#nums').innerHTML=!a.length?'<p style="margin:18px 0">Ничего не найдено</p>':'<div class="grid">'+a.slice(page*20,page*20+20).map(q=>{
 let n=q.n,s=e?(review?good(q,e.values[n])?'good':'bad':filled(e.values[n])?'active':''):h(n)?h(n).ok?'good':'bad':''
 return '<button aria-label="Задание '+id(n)+'" class="'+((e?e.ids[e.at]:state.n)==n?'current':s)+'" onclick="jump('+n+')">'+id(n)+'</button>'}).join('')+'</div><div class="row small"><button aria-label="Предыдущие задания" class="icon" onclick="page--;numbers()" '+(!page?'disabled':'')+'>'+ico('left')+'</button>'+(page*20+1)+'–'+Math.min(page*20+20,a.length)+' из '+a.length+'<button aria-label="Следующие задания" class="icon" onclick="page++;numbers()" '+(page*20+20>=a.length?'disabled':'')+'>'+ico('right')+'</button></div>'
}
function jump(n){
 result=false;if(mode===0&&filter==='err'&&h(n)&&!h(n).ok)state.draft[n]=by(n).o.length?[]:'';
 if(mode==1)state.exam.at=state.exam.ids.indexOf(n);else state.n=n
 page=Math.max(0,Math.floor(pool().findIndex(q=>q.n==n)/20));save();draw();if(innerWidth<781||scrollY>190)$('#task').scrollIntoView()
}
function step(k=1){let a=pool(),i=a.findIndex(q=>q.n==(mode==1?state.exam.ids[state.exam.at]:state.n));if(!a.length)return go(0);if(a.length===1&&query&&mode===0){query=group=filter='';return step(k)}if(i<0){let after=a.findIndex(q=>bank.indexOf(q)>bank.indexOf(by(state.n)));i=after<0?-1:after-1}jump(a[(i+k+a.length)%a.length].n)}
function modal(title,body){let el=$('#modal');el.innerHTML='<div class="row"><h2>'+title+'</h2><button class="icon" aria-label="Закрыть" onclick="this.closest(\'dialog\').close()">'+ico('close')+'</button></div>'+body;el.showModal()}
function zoom(n){modal('Рисунок к заданию '+id(n),'<img src="fig/'+n+'.svg" alt="Увеличенный граф">')}
function figure(q){
 let g=q.g;if(!g)return ''
 let desc=Object.entries(g.e).map(([k,[u,v]])=>(g.labels?'x'+k+' · ':'')+'v'+u+(g.d?' → ':' — ')+(q.n===37&&k==4?'?':'v'+v)+(g.w?' ('+g.w[k-1]+')':'')).join(', ')
 return '<div class="figure"><img tabindex="0" role="button" onkeydown="if(event.key===\'Enter\')zoom('+q.n+')" onclick="zoom('+q.n+')" src="fig/'+q.n+'.svg" alt="Увеличить граф задания '+id(q.n)+'"><details><summary>Вершины и '+(g.d?'дуги':'рёбра')+(g.w?' с весами':'')+'</summary><p>V = {'+fmt(Array.from({length:g.N},(_,i)=>q.n===37&&i==2?'?':'v'+(i+1)).join(', '))+'}</p><p>'+fmt(desc)+'</p></details></div>'
}
function ref(i,label='Теория'){return '<a href="#ch'+i+'" onclick="openChapter('+i+');return false">'+ico('book')+label+'</a>'}
function renderTask(){
 let exam=mode===1?state.exam:null,n=exam?exam.ids[exam.at]:state.n,q=by(n),a=pool(),panel=$('#task')
 if(!exam&&!a.length&&!result){panel.innerHTML='<h2>Нет заданий по этим условиям</h2><p class="muted" style="margin:16px 0">Измените запрос или выберите другой фильтр.</p><button class="outline" onclick="go(0)">Сбросить фильтры</button>';return}
 let checked=exam?review:!!h(n)&&!(n in state.draft),v=exam?exam.values[n]:checked?h(n).value:state.draft[n],multi=q.o.length&&q.a.length>1,ok=good(q,v)
 let prompt=q.t.replace(/\s*\(ВПИШИТЕ НУЖНОЕ\)\.?/,'')
 let input=q.o.length?q.o.map((t,i)=>'<label class="opt '+(checked?q.a.includes(i+1)?'good':v?.includes(i+1)?'bad':'':'')+'"><input type="'+(multi?'checkbox':'radio')+'" name="choice" value="'+(i+1)+'" onchange="answer()" '+(v?.includes(i+1)?'checked':'')+' '+(checked?'disabled':'')+'><span><small class="optionNo">'+(i+1)+'.</small> '+fmt(t)+'</span>'+(checked&&q.a.includes(i+1)?ico('check'):'')+'</label>').join(''):'<input class="field" id="typed" placeholder="Введите ответ" autocomplete="off" aria-label="Ваш ответ" oninput="answer()" onkeydown="if(event.key===\'Enter\'&&!this.disabled)document.querySelector(\'#verify\')?.click()" value="'+esc(v)+'" '+(checked?'disabled':'')+'>'
 panel.innerHTML='<div class="row"><div class="meta"><strong>Задание '+id(n)+'</strong><span class="tag">'+topics[topic(n)]+'</span></div>'+(exam?'<span class="small">'+(exam.at+1)+' из '+exam.ids.length+'</span>':'<button class="icon '+(state.marks[n]?'checked':'')+'" title="Закладка" aria-label="Изменить закладку" onclick="bookmark()">'+ico('mark',22,state.marks[n])+'</button>')+'</div><h2 class="question '+(prompt.length>105?'long':'')+'">'+fmt(prompt)+'</h2>'+figure(q)+(q.hint?'<p class="notice small">'+fmt(q.hint)+'</p>':'')+'<div class="small">'+(q.o.length?multi?'Выберите все верные ответы':'Выберите один ответ':'Заполните пропуск')+'</div><div class="answers">'+input+'</div><div class="actions">'+
 (exam?'<button class="outline" onclick="step(-1)" '+(!exam.at?'disabled':'')+'>Назад</button>'+(exam.at===exam.ids.length-1?'<button class="primary" onclick="'+(review?'review=false;draw()':'finish(false)')+'">'+(review?'К результатам':'Завершить')+'</button>':'<button class="primary" onclick="step()">Далее</button>'):checked?'<button class="primary" onclick="nextTask()">Следующее</button><button onclick="retry()">Повторить</button>':'<button class="primary" id="verify" onclick="verify()" '+(filled(v)?'':'disabled')+'>'+ico('check')+'Проверить</button><button onclick="step()">Пропустить</button>')+(!exam||review?ref(chapter(n)):'')+'</div>'+
 (checked?solution(q,ok,v):exam?'':'<details class="solution"><summary>Показать решение</summary>'+explanation(q)+'</details>')+'<button class="mobile hide outline wide" style="margin-top:16px" onclick="document.querySelector(\'#side\').scrollIntoView()">Навигатор заданий</button>'
}
function bookmark(){let n=state.n;state.marks[n]=!state.marks[n];save();if(filter==='star')applyFilter();else renderTask()}
function answer(){
 let v=$('#typed')?$('#typed').value:Array.from(document.querySelectorAll('.answers input:checked'),el=>+el.value)
 if(mode===1){let e=state.exam;e.values[e.ids[e.at]]=v;sidebar()}else{state.draft[state.n]=v;$('#verify').disabled=!filled(v)}save()
}
function verify(){let q=by(state.n),v=state.draft[state.n];if(!filled(v))return;record(q,v);result=true;save();draw();$('#feedback').scrollIntoView({block:'nearest'})}
function nextTask(){result=false;if(filter==='err'&&!pool().length){go(3);return}if(pool().length===1&&query){query='';filter='';group=''}step()}
function retry(){state.draft[state.n]=by(state.n).o.length?[]:'';save();renderTask()}
function solution(q,ok,v){return '<div class="solution" id="feedback"><h2 class="'+(ok?'oktext':'badtext')+'">'+(ok?'Верно':filled(v)?'Ответ неверный':'Без ответа')+'</h2><p>Правильный ответ — <b>'+fmt(q.o.length?q.a.map(k=>'№ '+k+' · '+q.o[k-1]).join(', '):q.a[0])+'</b></p>'+explanation(q)+'</div>'}
function explanation(q){
 let i=chapter(q.n)
 return (q.note?'<div class="notice"><b>Примечание к условию</b><p>'+fmt(q.note)+'</p></div>':'')+'<h3>Пошаговое решение</h3><ol>'+q.s.map(s=>'<li>'+fmt(s)+'</li>').join('')+'</ol>'+(q.o.length?'<h3>Разбор вариантов</h3>'+q.o.map((t,j)=>'<div class="explain '+(q.a.includes(j+1)?'good':'bad')+'"><b>'+(j+1)+'. '+fmt(t)+'</b><br>'+fmt(q.r[j])+'</div>').join(''):'<p class="small">Принимаются также формы с «е» вместо «ё». '+(q.a.length>1?'Варианты записи — '+q.a.slice(1).map(esc).join(', ')+'.':'')+'</p>')+'<h3>В справочнике</h3><div class="index">'+[...new Set([i,...(i===3?[2]:i===11?[10]:i===12?[7]:i===6?[5]:i===4?[2]:i===1?[0]:i===7?[12]:i===8?[7]:i===9?[4]:i===5?[0]:[]),...(q.g?[0]:[])])].map(k=>ref(k,' '+chapters[k][0])).join('')+'</div>'
}
function setup(){return '<div class="card stack" style="max-width:680px"><h2>Настройки экзамена</h2><p>Задания выбираются случайно без повторений. Можно пропускать вопросы и менять ответы до завершения. Пропуски не дают баллов. Ограничения времени нет.</p><label>Тема'+sel(groups,'','id="eg" onchange="limit()"')+'</label><label>Количество заданий<input id="count" type="number" class="field" min="1" max="207" value="20"></label><p class="small" id="avail">Доступно 207 заданий</p><button class="primary" onclick="begin()">Начать экзамен</button></div>'}
function candidates(){return bank.filter(q=>!$('#eg').value||topic(q.n)==$('#eg').value)}
function limit(){let n=candidates().length;$('#count').max=n;$('#count').value=Math.min(n,+$('#count').value);$('#avail').textContent='Доступно заданий — '+n}
function begin(){let list=candidates();if(!$('#count').reportValidity()||!+$('#count').value)return;for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}state.exam={ids:list.slice(0,+$('#count').value).map(q=>q.n),values:{},at:0};save();go(1)}
function finish(yes){let e=state.exam;if(!e||e.end)return
 if(!yes)return modal('Завершить экзамен?','<p style="margin:18px 0">Осталось без ответа — '+e.ids.filter(n=>!filled(e.values[n])).length+'. После завершения изменить ответы нельзя.</p><div class="wraprow"><button class="primary" onclick="finish(true)">Завершить</button><button onclick="this.closest(\'dialog\').close()">Продолжить</button></div>')
 $('#modal').close();e.end=Date.now();e.score=0;for(let n of e.ids){record(by(n),e.values[n]);if(h(n).ok)e.score++}
 state.log.push({time:e.end,score:e.score,total:e.ids.length});save();draw();scrollTo(0,0)
}
function summary(){let e=state.exam;return '<div class="card stack"><h2>Результат экзамена</h2><div class="stat">'+e.score+' из '+e.ids.length+' · '+Math.round(e.score/e.ids.length*100)+'%</div><div class="wraprow">'+e.ids.map(n=>'<button class="'+(good(by(n),e.values[n])?'good':'bad')+'" onclick="review=true;jump('+n+')">'+id(n)+'</button>').join('')+'</div><div class="wraprow"><button class="primary" onclick="review=true;jump(state.exam.ids[0])">Разобрать ответы</button><button class="outline" onclick="state.exam=null;save();go(1)">Новый экзамен</button></div></div>'}
function stats(){let all=Object.values(state.h),count=all.reduce((a,x)=>a+x.tries,0),wins=all.reduce((a,x)=>a+x.wins,0),err=all.filter(x=>!x.ok).length
 return '<div class="columns"><div class="stack"><div class="card"><h2>Прогресс по темам</h2><p class="small">Верно с последней попытки · всего в теме</p>'+topics.map((t,j)=>{let a=bank.filter(q=>topic(q.n)==j),x=a.filter(q=>h(q.n)?.ok).length;return '<div class="row"><b>'+t+'</b><span>'+x+' / '+a.length+'</span></div><div class="progress"><div style="width:'+x/a.length*100+'%"></div></div>'}).join('')+'<button class="primary" onclick="errors()" '+(!err?'disabled':'')+'>Работа над ошибками ('+err+')</button></div><div class="card"><h2>История экзаменов</h2>'+(state.log.length?state.log.slice().reverse().map(x=>'<p>'+new Date(x.time).toLocaleString('ru-RU')+' · '+x.score+' из '+x.total+'</p>').join(''):'<p>Пока нет завершённых экзаменов.</p>')+'</div></div><div class="card"><h2>Все попытки</h2><div class="stat">'+(count?Math.round(wins/count*100):0)+'%</div><p>Верных ответов — '+wins+' из '+count+'</p><p>Пройдено заданий — '+all.length+' из 207</p><p class="small">Прогресс и закладки сохраняются только в этом браузере на этом устройстве.</p><button class="outline" onclick="resetAsk()">Очистить прогресс</button></div></div>'
}
function errors(){go(0);filter='err';state.n=pool()[0].n;retry();draw()}
function resetAsk(){modal('Очистить все данные?','<p style="margin:15px 0">История, закладки и текущий экзамен будут удалены из этого браузера.</p><button class="bad" onclick="state=blank();save();this.closest(\'dialog\').close();go(3)">Удалить данные</button>')}
function openChapter(i){backMode=mode;lastScroll=scrollY;mode=2;draw();$('#ch'+i).scrollIntoView()}
function theory(){return '<div class="columns"><div class="stack"><div class="wraprow"><button class="outline" onclick="mode=backMode===2?0:backMode;draw();scrollTo(0,lastScroll)">Вернуться к заданиям</button></div>'+searchbox('','findTheory(this.value)','Найти определение или формулу')+chapters.map(([t,p,ks],i)=>'<article class="card" id="ch'+i+'"><button class="link" style="float:right;padding:4px 8px" onclick="mode=backMode===2?0:backMode;draw();scrollTo(0,lastScroll)">К заданию</button><h2>'+t+'</h2>'+p.split('\n').map(l=>'<p>'+fmt(l)+'</p>').join('')+(ks?ks.split('|').map(k=>'<p><b>'+k[0].toUpperCase()+k.slice(1)+'</b> · '+fmt(terms[k])+'</p>').join(''):'')+'</article>').join('')+'<p class="hide" id="notfound">Совпадений нет.</p></div><div class="card side"><h2>Содержание</h2><div class="index">'+chapters.map(([t],i)=>'<a href="#ch'+i+'" onclick="findTheory(\'\');document.querySelector(\'.search input\').value=\'\'">'+t+'</a>').join('')+'</div><p class="small">По материалам «Теория графов. Задания в тестовой форме». Вопрос с повторным номером 183 после № 90 обозначен 90а. Соглашения теста и спорные места пояснены в решениях.</p></div></div>'}
function findTheory(s){let k=0;document.querySelectorAll('article').forEach(el=>{let ok=norm(el.textContent).includes(norm(s));el.classList.toggle('hide',!ok);if(ok)k++});$('#notfound').classList.toggle('hide',!!k)}
go(0)
