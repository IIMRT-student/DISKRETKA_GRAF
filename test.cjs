const fs=require('fs'),assert=require('assert'),vm=require('vm')
if(fs.existsSync('dist/index.html'))process.chdir('dist')
const root='./',code=['bank.js','theory.js','app.js'].map(x=>fs.readFileSync(root+x,'utf8')).join('\n')
const test=`
assert.equal(bank.length,207)
assert.equal(bank.reduce((s,q)=>s+q.o.length,0),720)
assert.equal(new Set(bank.map(q=>q.n)).size,207)
for (const q of bank) {
 let v=q.o.length?q.a:q.a[0]
 assert(good(q,v)&&!good(q,undefined));assert(chapters[chapter(q.n)])
 if(q.g)assert(fs.existsSync('./fig/'+q.n+'.svg'))
 if(q.o.length)for(let k=1;k<=4;k++)assert(good(q,[k])===(q.a.length==1&&q.a[0]==k))
 state.n=q.n;renderTask();assert(!$('#task').innerHTML.includes('undefined'));assert($('#task').innerHTML.includes('Пошаговое решение'))
 record(q,v);renderTask();assert($('#task').innerHTML.includes('Правильный ответ'))
}
assert(!theory().includes('undefined'))
state.exam={ids:bank.map(q=>q.n),values:{},at:0};mode=1
for(let [i,q] of bank.entries()){
 state.exam.at=i;renderTask()
 assert(!$('#task').innerHTML.includes('Пошаговое решение'))
 state.exam.values[q.n]=q.o.length?q.a:q.a[0]
}
finish(true);assert.equal(state.exam.score,207)
review=true
for(let i=0;i<207;i++){state.exam.at=i;renderTask();assert($('#task').innerHTML.includes('Правильный ответ'))}
mode=0;query='90а';assert.equal(pool()[0].n,207)
console.log('PASS 207/207, 720 options, exam + review, 90а')
`
let cache={}
vm.runInNewContext(code+test,{assert,console,fs,scrollTo(){},localStorage:{getItem(){},setItem(){}},document:{body:{classList:{toggle(){}}},querySelector(s){return cache[s]??={close(){},innerHTML:''}}}})
