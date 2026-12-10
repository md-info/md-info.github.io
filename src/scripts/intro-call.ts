import {translate,original,getLocale,setLocale,type Locale} from '../i18n/client';
import { navigate } from 'astro:transitions/client';
document.addEventListener('astro:page-load',()=>{
if(!document.querySelector('#incoming-call'))return;
const choices = document.querySelector<HTMLElement>('#dialogue-choices')!;
const speaker = document.querySelector<HTMLElement>('.dialogue-speaker')!;
const line = document.querySelector<HTMLElement>('#dialogue-line')!;
const subtitle = document.querySelector<HTMLElement>('#call-subtitle')!;
const announcement = document.querySelector<HTMLElement>('#call-announcement')!;
const incoming = document.querySelector<HTMLElement>('#incoming-call')!;
const active = document.querySelector<HTMLElement>('#active-call')!;
const home = document.querySelector<HTMLElement>('#content')!;
const endCallButton = document.querySelector<HTMLButtonElement>('#end-call')!;
const callLanguageGroup = active.querySelector<HTMLElement>('.call-languages')!;
const languageButtons=[...active.querySelectorAll<HTMLButtonElement>('[data-call-language]')];
function updateCallLanguage(){languageButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.callLanguage===getLocale())));}
languageButtons.forEach(button=>button.addEventListener('click',()=>setLocale(button.dataset.callLanguage as Locale)));
updateCallLanguage();window.addEventListener('portfolio-language',updateCallLanguage);
document.addEventListener('astro:before-swap',()=>window.removeEventListener('portfolio-language',updateCallLanguage),{once:true});
// Keep mobile HUD panels outside the animated page's containing block.
const callHome = incoming.parentElement!;
const mobileCall = window.matchMedia('(max-width:700px)');
function positionCallPanels(){
  const parent=mobileCall.matches?document.body:callHome;
  parent.append(incoming,active);
}
positionCallPanels();
mobileCall.addEventListener('change',positionCallPanels);
document.addEventListener('astro:before-swap',()=>{
  mobileCall.removeEventListener('change',positionCallPanels);
  if(incoming.parentElement===document.body){incoming.remove();active.remove();}
},{once:true});
const introduction = original(line.textContent!);
const progress = document.querySelector<HTMLAnchorElement>('#dialogue-progress')!;
const progressText = progress.querySelector<HTMLElement>('.progress-text')!;
const replyButtons = [...choices.querySelectorAll<HTMLButtonElement>('button[data-reply]')];
type Thread = { line:string; action:string; href:string; farewell:string; options:{key:string;text:string}[] };
const threads:Record<string,Thread> = {
  "root": {
    "line": "I'm Michel Deosaran, an entry-level personal lines insurance broker candidate. I bring more than three years of client services experience, an interest in property risk, and a completed RIBO Level 1 exam.",
    "action": "All right. Let me look around.",
    "href": "/profile/",
    "farewell": "Thanks for stopping by. You can explore my background, experience, and the kind of work I'm pursuing.",
    "options": [
      {
        "key": "banter",
        "text": "What interests you about personal lines?"
      },
      {
        "key": "work",
        "text": "Tell me about your client service experience."
      },
      {"key":"radio","text":"How does property research connect?"}
    ]
  },
  "radio": {
    "line":"Property questions often start with context: how a home is used, where it is, and what details still need to be checked.",
    "action":"Leave it playing. I'll look around.",
    "href":"/profile/",
    "farewell":"My property research has taught me to check sources, keep context clear, and ask better questions.",
    "options":[{"key":"city","text":"How does that research carry over?"},{"key":"root","text":"Good to know. What else is here?"}]
  },
  "banter": {
    "line": "I'm moving into personal lines because I enjoy helping people understand details and make informed decisions. The relationship and the quality of the conversation matter to me.",
    "action": "Fair enough. Show me around.",
    "href": "/profile/",
    "farewell": "Deal. Pick a thread and see where it goes. No guided tour required.",
    "options": [
      {
      "key": "city",
      "text": "How does your property interest fit?"
      },
      {
      "key": "resume",
      "text": "What's your preparation for brokerage work?"
      }
    ]
  },
  "city": {
    "line": "My real estate research has made me curious about how a property's location, use, and physical details shape the questions people need to ask. That's a natural connection to personal property coverage.",
    "action": "See my work experience.",
    "href": "/experience/work/",
    "farewell": "I approach property information with curiosity and attention to detail. Insurance training and experienced brokers are essential to applying that knowledge responsibly.",
    "options": [
      {
        "key": "taste",
        "text": "What does good client service look like?"
      },
      {
        "key": "root",
        "text": "Okay, what else is here?"
      }
    ]
  },
  "work": {
    "line": "I spent more than three years in client services at VIVA Retirement Communities. My project work has also included advising private tutors on digital course development and business development.",
    "action": "Read about my experience.",
    "href": "/experience/work/",
    "farewell": "Clear communication, patience, and reliable follow-through have been important across my client-facing work.",
    "options": [
      {
        "key": "taste",
        "text": "What have you learned from client service?"
      },
      {
        "key": "resume",
        "text": "Sounds like work. Give me the résumé version."
      }
    ]
  },
  "taste": {
    "line": "People need clear answers and space to ask questions. Good service means listening carefully, explaining options in plain language, and following through on what you promise.",
    "action": "See my background.",
    "href": "/profile/",
    "farewell": "That service mindset is what I hope to bring to a personal lines brokerage team.",
    "options": [
      {
        "key": "evidence",
        "text": "How do you handle details you need to verify?"
      },
      {
        "key": "root",
        "text": "Fair. Let's change the subject."
      }
    ]
  },
  "evidence": {
    "line": "My property research has trained me to check where information came from and distinguish what's confirmed from what still needs a closer look. In insurance, I know accuracy, product knowledge, and guidance from experienced brokers are essential.",
    "action": "See my work experience.",
    "href": "/experience/work/",
    "farewell": "I want clients and colleagues to know what I have confirmed, what I still need to check, and when I will follow up.",
    "options": [
      {
        "key": "resume",
        "text": "Okay, I like that. What's your background?"
      },
      {
        "key": "root",
        "text": "Enough serious talk. Back to the view."
      }
    ]
  },
  "resume": {
    "line": "I have completed the RIBO Level 1 exam and am pursuing an entry-level personal lines opportunity. I bring more than three years of client services at VIVA, project work in digital course development and business development, and a B.Sc. in progress at Athabasca University.",
    "action": "Read the experience record.",
    "href": "/experience/",
    "farewell": "My work history, education, and current career focus are all here. For professional opportunities, reach me through Connect.",
    "options": [
      {
        "key": "work",
        "text": "All right. Back to the 'quick fix.'"
      },
      {
        "key": "root",
        "text": "Thanks. Let's just look around for a minute."
      }
    ]
  }
};
function readSession(key:string) { try { return sessionStorage.getItem(key); } catch { return null; } }
function saveSession(key:string,value:string) { try { sessionStorage.setItem(key,value); } catch {} }
let generation=0;
let inCall=false;
let thread='root';
const timers = new Set<number>();
function delay(ms:number) { return new Promise<void>(resolve=>{const id=window.setTimeout(()=>{timers.delete(id);resolve();},ms);timers.add(id);}); }
function cancel() { generation++; timers.forEach(id=>clearTimeout(id)); timers.clear(); }
function restore(keepPortrait=false) {
 cancel(); window.dispatchEvent(new CustomEvent('portfolio-call',{detail:false})); inCall=false; incoming.hidden=true; active.hidden=!keepPortrait; choices.hidden=true;
 home.classList.toggle('call-ended',keepPortrait); active.classList.toggle('portrait-idle',keepPortrait);
 endCallButton.hidden=keepPortrait; callLanguageGroup.hidden=keepPortrait;
 subtitle.hidden=false; speaker.hidden=true; line.textContent=introduction;
}
async function say(name:string,text:string,token:number) {
 if(token!==generation) return false;
 const source=original(text);let speakingLocale=getLocale();
 text=translate(source); choices.hidden=true; subtitle.hidden=false; speaker.hidden=false; speaker.textContent=translate(name)+':'; line.textContent='';
 let japanese=getLocale()==='ja'; let words=japanese?Array.from(text):text.split(' ');
 const instant=document.documentElement.classList.contains('motion-paused') || matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(instant) line.textContent=text;
 else for(let i=0;i<words.length;i++) {
  if(token!==generation) return false;
  if(speakingLocale!==getLocale()){speakingLocale=getLocale();text=translate(source);japanese=speakingLocale==='ja';words=japanese?Array.from(text):text.split(' ');speaker.textContent=translate(name)+':';i=-1;continue;}
  line.textContent=words.slice(0,i+1).join(japanese?'':' '); await delay(japanese?25:55);
 }
 if(token!==generation) return false;
 announcement.textContent=name+': '+text;
 await delay(name==='You'?850:900);
 return token===generation;
}
function revealChoices() {
 if(!inCall) return;
 const current=threads[thread];
 progress.href=current.href;progressText.textContent=current.action;
 replyButtons.forEach((button,index)=>{
  const option=current.options[index];button.hidden=!option;if(!option)return;button.dataset.reply=option.key;
  button.querySelector('.reply-text')!.textContent=option.text;
  button.disabled=option.key!=='root' && readSession('md-intro-thread-'+option.key)==='yes';
 });
 choices.hidden=false; choices.classList.remove('dialogue-refresh'); void choices.offsetWidth; choices.classList.add('dialogue-refresh');
}
if(readSession('md-intro-complete')!=='yes' && readSession('md-call-dismissed')!=='yes') {
 subtitle.hidden=true;
 const arrivalToken=generation;
 void (async()=>{
  let visibleTime=0;
  while(visibleTime<5000) { await delay(250); if(arrivalToken!==generation) return; if(!document.hidden) visibleTime+=250; }
  if(!inCall) { incoming.hidden=false; announcement.textContent='Incoming call from Michel. Answer or decline.'; }
 })();
 document.querySelector('#answer-call')!.addEventListener('click',async()=>{
  if(inCall) return; cancel(); inCall=true; home.classList.remove('call-ended'); active.classList.remove('portrait-idle'); endCallButton.hidden=false; callLanguageGroup.hidden=false; window.dispatchEvent(new CustomEvent('portfolio-call',{detail:true})); incoming.hidden=true; active.hidden=false;
  const token=generation;
  const greeting=say('Michel',"Hey. You found the place. I was wondering who'd turn up.",token);
  if(mobileCall.matches)requestAnimationFrame(()=>{
    if(!inCall||token!==generation)return;
    subtitle.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  });
  if(!await greeting)return;
  if(await say('Michel',introduction,token)) { revealChoices(); progress.focus({preventScroll:true}); }
 });
 document.querySelector('#decline-call')!.addEventListener('click',()=>{saveSession('md-call-dismissed','yes');restore();home.focus({preventScroll:true});});
 endCallButton.addEventListener('click',()=>{saveSession('md-call-dismissed','yes');restore(true);home.focus({preventScroll:true});});
 replyButtons.forEach(button=>button.addEventListener('click',async()=>{
  if(!inCall || choices.hidden || button.disabled) return;
  const key=button.dataset.reply!; const userLine=button.querySelector('.reply-text')!.textContent!;
  if(key==='radio')window.dispatchEvent(new CustomEvent('portfolio-radio-prepare'));
  const token=++generation; button.disabled=true;
  if(key!=='root')saveSession('md-intro-thread-'+key,'yes');
  if(!await say('You',userLine,token))return;
  thread=key;
  if(!await say('Michel',threads[thread].line,token))return;
  if(key==='radio'){
    window.dispatchEvent(new CustomEvent('portfolio-radio-cue',{detail:'/audio/night-city.mp3'}));
    if(!await say('Michel',"There. Now it feels like we're going somewhere.",token))return;
  }
  revealChoices();progress.focus({preventScroll:true});
 }));
 progress.addEventListener('click',async(event)=>{
  event.preventDefault(); if(!inCall || choices.hidden)return;
  const current=threads[thread];const token=++generation;
  if(!await say('You',current.action,token))return;
  if(!await say('Michel',current.farewell,token))return;
  saveSession('md-intro-complete','yes');void navigate(current.href);
 });
}
document.addEventListener('astro:before-swap',()=>{cancel();window.dispatchEvent(new CustomEvent('portfolio-call',{detail:false}));},{once:true});
});
