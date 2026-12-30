
const $=id=>document.getElementById(id);const FIELDS=["role", "level", "skills", "companyType"];const SECTIONS=["10 likely questions", "Answer framework (STAR)", "Tough questions + approach", "Questions to ask them", "7-day practice plan"];const SAMPLES=[{"role": "Frontend Developer", "level": "2 years", "skills": "HTML CSS JavaScript React projects", "companyType": "Startup"}, {"role": "Sales Executive", "level": "Fresher", "skills": "Communication, retail experience", "companyType": "Corporate"}, {"role": "ডিজাইনার", "level": "৩ বছর", "skills": "Photoshop Illustrator branding", "companyType": "Agency"}];
const KEY='clt_ai-mock-interview-coach';let lastText='';
function settings(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function badge(){const s=settings(),on=!!s.apiKey,t=on?'🟢 Live AI Active ('+(s.provider==='openai'?'OpenAI':'Gemini')+')':'🟡 Free Demo Mode';['modeBadge','modeBadge2'].forEach(id=>{const e=$(id);e.textContent=t;e.className='badge '+(on?'badge-live':'badge-demo')})}
function vals(){const v={};FIELDS.forEach(f=>v[f]=$(f).value.trim());v.language=$('language').value;v.tone=$('tone').value;return v}
function demo(v){ return [`1. Tell me about yourself (${v.role})\n2. Why this role/company?\n3. Your strongest skill: ${String(v.skills).slice(0,60)}\n4. A difficult project\n5. A mistake and lesson\n6. Team conflict\n7. Deadline pressure\n8. Where in 3 years?\n9. Salary expectations\n10. Why should we hire you?`,
`STAR: Situation → Task → Action (your role) → Result (real number or [add result]). Keep answers 60-90 seconds, end with what you learned.`,
`Gap/weakness: name a real one + what you are doing about it. Unknown skill: be honest, show how you learn fast with an example. Never invent experience.`,
`What does success look like in 90 days? Team structure? Biggest current challenge? Growth path? Next steps and timeline?`,
`Day1 self-intro · Day2 STAR stories · Day3 role questions · Day4 tough questions · Day5 mock aloud/record · Day6 company research · Day7 light review + rest`]; }
function render(parts){lastText=parts.map((p,i)=>SECTIONS[i]+'\n'+p).join('\n\n');$('results').innerHTML=parts.map((p,i)=>`<article class="result-card"><h3>${SECTIONS[i]}</h3><pre>${p.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre><button class="btn btn-ghost copy-one" data-i="${i}" type="button">Copy</button></article>`).join('');$('resultsSection').classList.remove('hidden');document.querySelectorAll('.copy-one').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(parts[+b.dataset.i]))}
async function ai(v){const s=settings();const prompt=`You are $AI Mock Interview Coach. Language: ${v.language}. Tone: ${v.tone}. Inputs: ${JSON.stringify(v)}. Return exactly ${SECTIONS.length} sections separated by lines starting with ## and these titles: ${SECTIONS.join(' | ')}. Honest only: never invent experience, numbers, offers or guarantees.`;
 if(s.provider==='openai'){const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.apiKey},body:JSON.stringify({model:s.model||'gpt-4o-mini',messages:[{role:'user',content:prompt}]})});if(!r.ok)throw new Error('OpenAI key error ('+r.status+'). Check your key.');const j=await r.json();return j.choices[0].message.content}
 for(const m of [s.model||'gemini-2.5-flash','gemini-1.5-flash']){const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${s.apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});if(r.ok){const j=await r.json();return j.candidates[0].content.parts.map(p=>p.text).join('')}if(m==='gemini-1.5-flash')throw new Error('Gemini key error ('+r.status+'). Check your key in Settings.')}}
function parseAI(t){const parts=t.split(/^##\s*/m).filter(Boolean).map(x=>x.replace(/^[^\n]*\n/,'').trim());return parts.length>=2?parts.slice(0,SECTIONS.length):[t]}
async function generate(e){if(e)e.preventDefault();const v=vals();if(!v[FIELDS[0]]){$('status').textContent='Please fill the first field / example try করুন।';return}$('errorBanner').classList.add('hidden');$('status').textContent='Generating…';
 if(settings().apiKey){try{render(parseAI(await ai(v)));$('status').textContent='Done — Live AI result.';return}catch(err){$('errorBanner').textContent='⚠ '+err.message+' Showing demo result instead.';$('errorBanner').classList.remove('hidden')}}
 render(demo(v));$('status').textContent='Done — demo result. Add API key for Live AI in any language.'}
$('generatorForm').addEventListener('submit',generate);$('regenerate').onclick=()=>generate();
$('copyAll').onclick=()=>navigator.clipboard.writeText(lastText);
$('downloadTxt').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lastText],{type:'text/plain'}));a.download='ai-mock-interview-coach.txt';a.click()};
document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{const s=SAMPLES[+c.dataset.sample];FIELDS.forEach(f=>$(f).value=s[f]||'');generate()});
$('openSettings').onclick=()=>{const s=settings();$('provider').value=s.provider||'gemini';$('apiKey').value=s.apiKey||'';$('model').value=s.model||'';$('settingsModal').classList.remove('hidden')};
$('closeSettings').onclick=()=>$('settingsModal').classList.add('hidden');
$('toggleKey').onclick=()=>$('apiKey').type=$('apiKey').type==='password'?'text':'password';
$('saveSettings').onclick=()=>{localStorage.setItem(KEY,JSON.stringify({provider:$('provider').value,apiKey:$('apiKey').value.trim(),model:$('model').value.trim()}));badge();$('settingsStatus').textContent='Saved.'};
$('clearKey').onclick=()=>{localStorage.removeItem(KEY);$('apiKey').value='';badge()};
badge();
