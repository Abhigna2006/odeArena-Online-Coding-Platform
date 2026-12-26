const $=id=>document.getElementById(id),json=JSON.stringify,esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let data=JSON.parse(localStorage.arena1||'{"drafts":{},"stars":{},"done":{},"runs":[]}'),i=0,elapsed=0,ticking=false,stop=()=>{}
const persist=()=>localStorage.arena1=json(data),points=()=>Object.keys(data.done).reduce((s,k)=>s+({Easy:10,Medium:20,Hard:30})[tasks[k][1]],0)
function starter(){return 'function solve('+tasks[i][3]+') {\n  // Write your solution here\n  \n}'}
function answer(args){return tasks[i][7](...structuredClone(args))}
function update(){
 $('score').textContent=Object.keys(data.done).length+'/10 solved · '+points()+' XP'
 $('mark').textContent=data.stars[i]?'★ Saved':'☆ Save'
 $('lines').textContent=$('code').value.split('\n').map((_,n)=>n+1).join('\n')
}
function load(n){
 stop();$('modal').close();i=n;let [title,diff,topic,params,desc,hint,cases]=tasks[i]
 $('number').textContent='Problem '+(i+1)+' / 10 ▾'
 $('problem').innerHTML='<em>'+topic+'</em> &nbsp; <b class=ok>'+diff+'</b><h1>'+title+'</h1><p>'+desc+'</p><h3>Function signature</h3><div class=case>solve('+params+')</div>'+cases.slice(0,2).map((a,k)=>'<h3>Example '+(k+1)+'</h3><div class=case>Input    '+esc(a.map(x=>json(x)).join(', '))+'\nOutput   '+esc(json(answer(a)))+'</div>').join('')+'<details><summary>Show hint</summary><p>'+hint+'</p></details><p>Return your answer from solve. Run two examples or submit all seven tests.</p>'
 $('code').value=data.drafts[i]??starter();$('result').textContent=data.done[i]?'✓ Solved · Try a different approach.':'Ready to run · JavaScript practice in this browser.';update()
}
function move(d){load((i+d+10)%10)}
function bookmark(){data.stars[i]=!data.stars[i];persist();update()}
function reset(){if(confirm('Replace this draft with starter code?')){$('code').value=starter();saveDraft()}}
function saveDraft(){data.drafts[i]=$('code').value;persist();update()}
$('code').oninput=saveDraft
$('code').onscroll=()=>$('lines').scrollTop=$('code').scrollTop
$('code').onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();$('code').setRangeText('  ',$('code').selectionStart,$('code').selectionEnd,'end');saveDraft()}if(e.ctrlKey&&e.key==='Enter')run(0)}
function clock(){return String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0')}
function toggle(){ticking=!ticking;tick()}
function tick(){$('timer').textContent=(ticking?'Ⅱ ':'▷ ')+clock()}
setInterval(()=>{if(ticking){elapsed++;tick()}},1000)
function modal(title,body){$('modal').innerHTML='<div class=bar><strong>'+title+'</strong><button onclick="document.querySelector(\'dialog\').close()">Close</button></div>'+body;$('modal').showModal()}
function library(){modal('Challenge library','<input id=query placeholder="Search by topic or name" oninput="filter()"><select id=diff onchange="filter()"><option>All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select> <select id=status onchange="filter()"><option>All problems</option><option>Saved</option><option>Solved</option><option>Unsolved</option></select><div id=list></div>');filter()}
function filter(){$('list').innerHTML=tasks.map(([t,d,c],n)=>(t+' '+c).toLowerCase().includes($('query').value.toLowerCase())&&(!$('diff').selectedIndex||$('diff').value===d)&&[true,data.stars[n],data.done[n],!data.done[n]][$('status').selectedIndex]?`<div class=item>${data.done[n]?'✓ ':''}${t} <small>${c} · ${d}</small><button onclick="load(${n})">Open</button></div>`:'').join('')||'<p>No matches</p>'}
function historyList(){modal('Progress · '+points()+' XP','<p>Recent submissions on this browser</p>'+ (data.runs.map(r=>`<div class=item>${tasks[r.n][0]} · ${r.pass}/7 <small>${new Date(r.date).toLocaleString()}</small><button onclick="load(${r.n})">Review</button></div>`).join('')||'Submit your first solution to get started.'))}
function custom(){modal('Custom test','<p>Enter arguments as one JSON array. Use the same types as the example.</p><input id=args maxlength=2000><button class=primary onclick="tryCase()">Run test</button><p id=msg></p>');$('args').value=json(tasks[i][6][0])}
function tryCase(){try{
 let a=JSON.parse($('args').value),b=tasks[i][6][0]
 if(!Array.isArray(a)||a.length!==b.length||!a.every((x,j)=>Array.isArray(b[j])?Array.isArray(x)&&x.every(y=>Array.isArray(b[j][0])?Array.isArray(y)&&y.every(Number.isSafeInteger):Number.isSafeInteger(y)):typeof b[j]==='string'?typeof x==='string':Number.isSafeInteger(x)))throw Error()
 answer(a);$('modal').close();run(0,[a])
}catch{$('msg').textContent='Check the JSON, argument types and limits.'}}
function run(submit,customCases){
 stop()
 const cases=customCases||tasks[i][6].slice(0,submit?7:2),expected=cases.map(answer),frame=document.createElement('iframe')
 frame.hidden=true;frame.sandbox='allow-scripts'
 const script=$('code').value+'\n;self.onmessage=({data})=>{try{postMessage({values:data.map(args=>solve(...args))})}catch(e){postMessage({error:String(e)})}}'
 frame.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; connect-src 'none'"><script>
 onmessage=({data})=>{try{let w=new Worker(URL.createObjectURL(new Blob([data.script],{type:'text/javascript'})))
 w.onmessage=e=>{w.terminate();parent.postMessage(e.data,'*')}
 w.onerror=e=>parent.postMessage({error:e.message||'Syntax error'},'*')
 w.postMessage(data.cases)}catch(e){parent.postMessage({error:String(e)},'*')}}<\/script>`
 $('result').textContent='Running…'
 let limit=setTimeout(()=>finish({error:'Time limit exceeded (3 seconds). Check your loops.'}),3000)
 stop=()=>{clearTimeout(limit);window.removeEventListener('message',receive);frame.remove()}
 function receive(e){if(e.source===frame.contentWindow)finish(e.data)}
 function finish(out){
 stop()
 if(!Array.isArray(out?.values)){$('result').textContent=out?.error||'Invalid output';return}
 let passed=0
 try{
 let rows=cases.map((a,k)=>{
 let actual=json(out.values[k]),want=json(expected[k]),ok=actual===want
 if(ok)passed++
 return '<details '+(ok?'':'open')+'><summary class='+(ok?'ok':'bad')+'>'+(ok?'✓ Passed':'× Failed')+' · Case '+(k+1)+'</summary><div class=case>Arguments '+esc(json(a))+'\nExpected  '+esc(want)+'\nReturned  '+esc((actual??'undefined').slice(0,500))+'</div></details>'
 }).join('')
 if(submit){if(passed===7)data.done[i]=true;data.runs.unshift({n:i,date:Date.now(),pass:passed});data.runs.length=Math.min(30,data.runs.length);persist();update()}
 $('result').innerHTML='<b class='+(passed===cases.length?'ok':'bad')+'>'+passed+' / '+cases.length+' passed'+(submit&&passed===7?' · Accepted':'')+'</b>'+rows
 }catch{$('result').textContent='Return a JSON-compatible result.'}
 }
 window.addEventListener('message',receive)
 frame.onload=()=>frame.contentWindow?.postMessage({script,cases},'*')
 document.body.append(frame)
}
load(0)
