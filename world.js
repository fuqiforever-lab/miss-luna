const $=id=>document.getElementById(id);
// Lightweight renderer for story symbols. This function must exist before the first renderBeat().
function storyArt(symbol){return String(symbol||"✨");}
const VOICE_WORKER_URL="https://miss-luna-voice.fuqiforever.workers.dev/";
let soundOn=true,stars=0,beatIndex=0,voiceId=0,voiceAudio=null,storyStarted=false;
const voiceCache=new Map();
let musicCtx=null,musicMaster=null,musicTimer=null,musicStep=0;
function initSoundscape(){if(!soundOn)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!musicCtx){musicCtx=new AC();musicMaster=musicCtx.createGain();musicMaster.gain.value=.0001;musicMaster.connect(musicCtx.destination);[[130.81,-4,.10],[196,3,.055],[261.63,0,.035],[329.63,5,.018]].forEach(([f,d,v])=>{const o=musicCtx.createOscillator(),g=musicCtx.createGain();o.type='sine';o.frequency.value=f;o.detune.value=d;g.gain.value=v;o.connect(g);g.connect(musicMaster);o.start();});musicMaster.gain.setTargetAtTime(.16,musicCtx.currentTime,.9);const notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46];musicTimer=setInterval(()=>{if(!musicCtx||musicCtx.state!=='running'||!soundOn)return;const t=musicCtx.currentTime,o=musicCtx.createOscillator(),g=musicCtx.createGain();o.type='sine';o.frequency.value=notes[musicStep++%notes.length];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.026,t+.16);g.gain.exponentialRampToValueAtTime(.0001,t+2.1);o.connect(g);g.connect(musicMaster);o.start(t);o.stop(t+2.2);},2450);}if(musicCtx.state==='suspended')musicCtx.resume();musicMaster.gain.setTargetAtTime(.16,musicCtx.currentTime,.5);}
function stopSoundscape(){if(musicCtx&&musicMaster)musicMaster.gain.setTargetAtTime(.0001,musicCtx.currentTime,.18);}
function playSfx(kind){if(!soundOn)return;initSoundscape();if(!musicCtx)return;const ctx=musicCtx;if(ctx.state==='suspended')ctx.resume();const p={tap:[[660,.07,.045]],correct:[[523,.13,.08],[659,.13,.08],[784,.18,.08],[1047,.34,.07]],wrong:[[330,.16,.055],[277,.24,.05]],magic:[[784,.12,.05],[988,.14,.05],[1318,.28,.06]],rescue:[[523,.12,.07],[659,.12,.07],[784,.12,.07],[1047,.42,.08]],star:[[880,.13,.05],[1175,.16,.05],[1568,.38,.06]]};let at=ctx.currentTime+.015;(p[kind]||p.tap).forEach(([f,d,v])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=kind==='wrong'?'triangle':'sine';o.frequency.setValueAtTime(f,at);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+d+.03);at+=d*.82;});}
const story=[
 {scene:"forest",emoji:"🌲",name:"THE ENCHANTED FOREST",place:"魔法森林 · 黄昏",speaker:"Luna",en:"It was a quiet evening in the Magic Forest. The fireflies were dancing, the flowers were glowing, and the little animals were getting ready for bed.",zh:"这是魔法森林一个安静的夜晚。萤火虫正在跳舞，花朵闪着光，小动物们准备睡觉了。",direction:"Luna 发现森林上空少了一颗最亮的星星。她邀请你一起寻找。",kind:"story",action:"begin"},
 {scene:"forest",emoji:"🌲",name:"THE ENCHANTED FOREST",place:"森林小路 · 奇怪的声音",speaker:"Luna",en:"But wait… look up! The Great Star has disappeared. Oh dear! The forest is getting darker. Did you hear that tiny sound behind the flowers?",zh:"可是等等……抬头看！那颗最重要的星星不见了。森林渐渐暗了下来。你听见花丛后面有细细的声音了吗？",direction:"花丛里传来扑扑的声音。帮 Luna 找到发出声音的小家伙。",questionZh:"你能找到小蝴蝶吗？",questionEn:"Can you find the butterfly?",kind:"find",target:"🦋",options:[["🦋","Butterfly","蝴蝶"],["🐦","Bird","小鸟"],["🐸","Frog","青蛙"]],correct:0,successEn:"A little butterfly! Hello, butterfly! Are you looking for the Great Star too?",successZh:"是一只小蝴蝶！你好呀，小蝴蝶！你也在找那颗星星吗？",feedback:"小蝴蝶说，它看见一颗星星掉进了森林深处。"},
 {scene:"rain",emoji:"🌧️",name:"THE BRAMBLE PATCH",place:"荆棘花园 · 遇见小狐狸",speaker:"Pip the Fox",en:"Suddenly, a little voice cried, “Help! Help!” A baby fox was caught in the soft green vines. He was scared and couldn't move his tiny paws.",zh:"突然，一个小小的声音喊道：“救命呀！”一只小狐狸被柔软的藤蔓缠住了。他很害怕，小爪子动不了了。",direction:"小狐狸被藤蔓缠住了。先找到能帮忙的魔法叶子，再把它送到小狐狸身边。",questionZh:"你能找到可以解开藤蔓的魔法叶子吗？",questionEn:"Can you find the magic leaf to free Pip?",kind:"rescue",target:"🍃",options:[["🍃","Magic leaf","魔法叶子"],["🪨","Stone","石头"],["🍂","Dry leaf","枯叶"]],correct:0,successEn:"A magic leaf! Gently, gently… the vines are opening. You're free, little fox!",successZh:"找到魔法叶子啦！轻轻地、慢慢地……藤蔓打开了。小狐狸自由啦！",feedback:"小狐狸开心地跳起来。他叫 Pip，愿意带你们去找星星。"},
 {scene:"forest",emoji:"🦊",name:"PIP'S LITTLE SECRET",place:"老橡树下 · 一张星星地图",speaker:"Pip the Fox",en:"Thank you, my friend! I saw the star fall near the Whispering River. But the river is too wide. We need a bridge… and my tummy is rumbling!",zh:"谢谢你，我的朋友！我看见星星掉在回声小河附近了。可是河太宽了，我们需要一座桥……而且我的肚子咕咕叫了！",direction:"Pip 饿得走不动了。帮他找一份他最喜欢的食物，他才能带路。",questionZh:"Pip 最喜欢吃什么？帮他选一份食物吧！",questionEn:"What does Pip like to eat? Choose his food!",kind:"feed",target:"🥕",options:[["🍓","Strawberry","草莓"],["🥕","Carrot","胡萝卜"],["🍰","Cake","蛋糕"]],correct:1,successEn:"A crunchy carrot! Munch, munch, munch! Thank you! Now I have energy to lead the way!",successZh:"脆脆的胡萝卜！咔嚓咔嚓！谢谢你！我有力气带路啦！",feedback:"Pip 吃饱了，竖起耳朵，带你们跑向小河。"},
 {scene:"river",emoji:"🌊",name:"THE WHISPERING RIVER",place:"回声小河 · 找到过河的路",speaker:"Luna",en:"Here we are! The river is sparkling, but the stepping stones are asleep. We need to wake the blue stone first. Can you spot it?",zh:"我们到啦！小河闪闪发亮，可是踏脚石都睡着了。我们要先唤醒蓝色的石头。你能找到它吗？",direction:"找到蓝色的踏脚石，帮 Luna 和 Pip 安全过河。",questionZh:"哪一块是蓝色的踏脚石？",questionEn:"Which stepping stone is blue?",kind:"find",target:"🔵",options:[["🟡","Yellow","黄色"],["🔵","Blue","蓝色"],["🔴","Red","红色"]],correct:1,successEn:"Blue! Step, step, splash! We made it across the river!",successZh:"蓝色！一步、两步，啪嗒啪嗒！我们成功过河啦！",feedback:"蓝色石头亮起，其他石头也跟着苏醒，河面出现了一条发光的小路。"},
 {scene:"cave",emoji:"🪨",name:"THE MOONLIT CAVE",place:"月光洞穴 · 黑暗中的影子",speaker:"Luna",en:"On the other side, a tiny golden light led us to a cave. Something was moving inside. Pip hid behind Luna. “Is it a monster?” he whispered.",zh:"河的另一边，一点金色的光把我们带到一个洞穴。里面好像有什么东西在动。Pip 躲到 Luna 身后，小声问：“会不会是怪物？”",direction:"洞穴里传来轻轻的声音。看看影子，猜猜里面是谁。",questionZh:"影子里藏着谁？你能猜出来吗？",questionEn:"Who is hiding in the shadow? Can you guess?",kind:"mystery",target:"🐉",options:[["🐻","A bear","小熊"],["🐉","A baby dragon","小火龙"],["🦉","An owl","猫头鹰"]],correct:1,successEn:"A baby dragon! He isn't scary. He's just lost and very lonely.",successZh:"原来是一只小火龙！他一点也不可怕，只是迷路了，非常孤单。",feedback:"小火龙怀里抱着那颗失踪的星星碎片。"},
 {scene:"dragon",emoji:"🐉",name:"THE LITTLE DRAGON",place:"洞穴深处 · 一个温柔的秘密",speaker:"Baby Dragon",en:"I didn't mean to take the star. It fell into my cave. I was cold and lonely, so I held it close. I want to take it home, but I don't know the way.",zh:"“我不是故意拿走星星的。它掉进了我的洞穴。我又冷又孤单，所以把它抱在怀里。我想送它回家，可是不知道路。”",direction:"小火龙需要一个朋友。送给他一句温暖的问候，让他知道我们愿意帮助他。",questionZh:"我们应该怎样和新朋友打招呼？",questionEn:"How shall we say hello to our new friend?",kind:"greeting",target:"👋",options:[["👋","Hello, friend!","你好，朋友！"],["😠","Go away!","走开！"],["😴","Good night!","晚安！"]],correct:0,successEn:"Hello, little dragon! We can help you. Come with us!",successZh:"你好呀，小火龙！我们可以帮助你。跟我们一起走吧！",feedback:"小火龙终于笑了。他把星星交给你们，和大家一起回到森林。"},
 {scene:"sunrise",emoji:"🌟",name:"THE STAR GARDEN",place:"森林中央 · 把星星送回天空",speaker:"Luna",en:"We are home! The Great Star belongs in the sky. Let's lift it up together. Ready? One, two, three… up, up, up!",zh:"我们到家啦！那颗星星应该回到天空。让我们一起把它举起来。准备好了吗？一、二、三……升起来吧！",direction:"找到金黄色的星星，把它送回天空。",questionZh:"哪一颗是金色的星星？",questionEn:"Can you find the golden star?",kind:"final",target:"⭐",options:[["💙","Blue star","蓝色星星"],["⭐","Golden star","金色星星"],["💚","Green star","绿色星星"]],correct:1,successEn:"The star is home! The whole forest is shining again. Thank you, brave little explorer!",successZh:"星星回家啦！整座森林重新亮了起来。谢谢你，勇敢的小小探险家！",feedback:"小动物们围着你跳舞。小火龙也找到了新朋友。"},
 {scene:"sunrise",emoji:"🌟",name:"A NEW FRIEND",place:"魔法森林 · 美好的结尾",speaker:"Luna",en:"Pip has a new friend. The baby dragon has a home. And the forest has its light again. You listened, you helped, and you were kind. What a wonderful adventure!",zh:"Pip 有了新朋友，小火龙找到了家，森林也重新拥有了光芒。你认真倾听、帮助朋友、充满善意。这真是一场美妙的冒险！",direction:"和 Luna 一起庆祝吧！",kind:"ending",action:"finish"}
];
function setLuna(en,zh,pose=""){ $("lunaEnglish").textContent=en;$("lunaChinese").textContent=zh;$("lunaWrap").className="luna-wrap "+pose;}
function updateProgress(){const pct=Math.round(beatIndex/(story.length-1)*100);$("progressText").textContent=pct+"%";$("progressFill").style.width=pct+"%";$("chapterLabel").textContent=beatIndex<3?"森林里的秘密":beatIndex<6?"穿越小河与洞穴":"把星星送回家";}
function paintStorybookMoment(s,success=false){
 const stage=$("storyStage");let panel=$("storybookMoment");
 if(!panel){panel=document.createElement("div");panel.id="storybookMoment";panel.className="storybook-moment";stage.append(panel);}
 const labels={find:"花丛里传来扑扑的声音",rescue:"魔法叶子藏在藤蔓旁边",feed:"Pip 的小肚子咕咕叫",mystery:"黑暗里有一个神秘影子",greeting:"小火龙正在等一个朋友",final:"星星就要回到天空",story:"森林的故事开始了",ending:"森林重新亮起来了"};
 const art=success?(s.kind==="rescue"?"🍃":s.kind==="feed"?"🥕":s.kind==="mystery"?"🐉":s.kind==="final"?"🌟":s.kind==="find"?"🦋":"✨"):(s.target||({find:"🦋",rescue:"🍃",feed:"🥕",mystery:"🐉",final:"⭐",story:"✨",ending:"🌟"}[s.kind]||"✨"));
 panel.innerHTML='<span class="storybook-ribbon">'+(success?"魔法发生啦！":"故事画面")+'</span><span class="storybook-art">'+storyArt(art)+'</span><span class="storybook-caption">'+(success?(s.feedback||"太棒了！故事继续向前啦！"):(labels[s.kind]||s.place))+'</span><span class="storybook-glints">✦　✧　✦</span>';
 panel.classList.toggle("is-success",success);panel.classList.remove("moment-enter");void panel.offsetWidth;panel.classList.add("moment-enter");
}

function playStoryConsequence(kind){
 playSfx(kind==='rescue'?'rescue':kind==='final'?'star':'magic');
 const stage=$("storyStage");if(!stage)return;
 stage.classList.remove("consequence-rescue","consequence-feed","consequence-star");void stage.offsetWidth;
 const effect=document.createElement("div");effect.className="story-consequence "+(kind==="rescue"?"rescue-release":kind==="feed"?"feed-delight":"star-reveal");
 if(kind==="rescue"){
  effect.innerHTML='<svg class="vine-break" viewBox="0 0 520 360" aria-hidden="true"><path d="M25 285Q110 210 145 260T255 210T360 235T500 155M40 95Q130 155 180 95T330 125T490 55M95 350Q170 270 245 310T390 265T510 290" fill="none" stroke="#78b85e" stroke-width="15" stroke-linecap="round"/><path d="M25 285Q110 210 145 260T255 210T360 235T500 155M40 95Q130 155 180 95T330 125T490 55M95 350Q170 270 245 310T390 265T510 290" fill="none" stroke="#c7e98a" stroke-width="5" stroke-linecap="round"/></svg><div class="rescue-sparkles">✦　✧　✦　✧</div><img class="fox-escape" src="assets/characters/pip-fox-leap-transparent.png" alt="Pip the fox jumping free"><div class="rescue-message">Pip is FREE! ✨</div>';
  stage.classList.add("consequence-rescue");
 }else if(kind==="feed"){
  effect.innerHTML='<div class="consequence-burst">💖 ✨ 💖</div><div class="consequence-message">Yum yum! 🦊</div>';
  stage.classList.add("consequence-feed");
 }else{
  effect.innerHTML='<div class="consequence-burst">🌟 ✨ 🌟</div><div class="consequence-message">Magic! ✨</div>';
  stage.classList.add("consequence-star");
 }
 stage.append(effect);
 setTimeout(()=>{effect.classList.add("fade-out");stage.classList.remove("consequence-rescue","consequence-feed","consequence-star");setTimeout(()=>effect.remove(),900);},3600);
}
function storybookMagic(kind){
 const stage=$("storyStage");stage.classList.remove("magic-success","magic-rescue","magic-reveal","magic-finale");void stage.offsetWidth;
 stage.classList.add(kind==="rescue"?"magic-rescue":kind==="mystery"?"magic-reveal":kind==="final"?"magic-finale":"magic-success");
 const light=$("storyLight");light.textContent=kind==="rescue"?"🍃":kind==="mystery"?"🐉":kind==="final"?"🌟":"✨";light.classList.remove("burst");void light.offsetWidth;light.classList.add("burst");
}
function setScene(s){$("storyStage").className="story-stage "+s.scene+" beat-"+beatIndex;$("sceneEmoji").textContent=s.emoji;$("sceneName").textContent=s.name;$("scenePlace").textContent=s.place;$("sceneNarration").textContent=s.place;const actorMap={forest:[["🦋","left",""],["🌼","right",""],["✨","top",""]],rain:[["🦊","right",""],["🍃","left",""],["🌿","top",""]],river:[["🦊","left",""],["🔵","center",""],["🌊","right",""]],cave:[["🐾","left",""],["✨","top",""],["🕳️","right",""]],dragon:[["🐉","right",""],["✨","top",""]],sunrise:[["🦊","left",""],["🐉","right",""],["⭐","center",""]]};$("storyActors").innerHTML=(actorMap[s.scene]||[]).map((a,i)=>'<div class="actor '+a[1]+'"><span class="actor-art">'+storyArt(a[0])+'</span></div>').join("");paintStorybookMoment(s,false)}
function speakBrowser(text,lang){return new Promise(resolve=>{if(!("speechSynthesis"in window)){resolve();return;}const chinese=lang==="zh-CN";const u=new SpeechSynthesisUtterance(text);u.lang=lang||"en-US";u.rate=chinese?1.02:.96;u.pitch=1.02;const voices=speechSynthesis.getVoices();const v=chinese?(voices.find(x=>/^zh-CN/i.test(x.lang)&&/xiaoxiao|xiaoyi|yunxi|huihui|tingting/i.test(x.name))||voices.find(x=>/^zh-CN/i.test(x.lang))||voices.find(x=>/^zh/i.test(x.lang))):(voices.find(x=>/^en-US/i.test(x.lang)&&/samantha|ava|zira|aria/i.test(x.name))||voices.find(x=>/^en-US/i.test(x.lang))||voices.find(x=>/^en/i.test(x.lang)));if(v)u.voice=v;u.onstart=()=>$("lunaWrap").classList.add("talking");u.onend=()=>resolve();u.onerror=()=>resolve();speechSynthesis.speak(u);});}
async function fetchVoice(text,lang){const key=lang+"|"+text;if(voiceCache.has(key))return voiceCache.get(key);const res=await fetch(VOICE_WORKER_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,language:lang,lang,voice:lang==="zh-CN"?"zh-CN":"en-US"})});if(!res.ok)throw new Error("voice worker "+res.status);const blob=await res.blob();if(!blob.size)throw new Error("empty audio");const url=URL.createObjectURL(blob);voiceCache.set(key,url);return url;}
async function playVoice(text,lang,url){const id=++voiceId;if(voiceAudio){voiceAudio.pause();voiceAudio=null;}if("speechSynthesis"in window)speechSynthesis.cancel();$("voiceStatus").textContent=lang==="zh-CN"?"🎙️ 中文配音":"🎙️ English voice";$("lunaWrap").classList.add("talking");if(url){try{await new Promise((resolve,reject)=>{const audio=new Audio(url);voiceAudio=audio;audio.onended=resolve;audio.onerror=reject;audio.play().catch(reject);});}catch(e){if(id!==voiceId)return;console.warn("Audio playback failed",e);await speakBrowser(text,lang);}}else await speakBrowser(text,lang);if(id===voiceId){$("lunaWrap").classList.remove("talking");$("voiceStatus").textContent="🔊 Luna's voice";}}
async function speak(text,lang){if(!soundOn)return;const language=lang||(/[\\u3400-\\u9fff]/.test(text)?"zh-CN":"en-US");let url=null;try{url=await fetchVoice(text,language);}catch(e){console.warn("Voice service unavailable for "+language,e);$("voiceStatus").textContent=language==="zh-CN"?"使用设备中文语音":"使用设备英语语音";}if(soundOn)await playVoice(text,language,url);}
async function speakPair(zh,en){if(!soundOn)return;let urls=[null,null];try{urls=await Promise.all([fetchVoice(zh,"zh-CN"),fetchVoice(en,"en-US")]);}catch(e){console.warn("One or more voice tracks use device fallback",e);}if(!soundOn)return;await playVoice(zh,"zh-CN",urls[0]);if(!soundOn)return;await playVoice(en,"en-US",urls[1]);}
async function speakBeat(s){await speakPair(s.zh,s.en);if(s.questionZh&&s.questionEn){$("storyDirection").textContent=s.questionZh+"  "+s.questionEn;await speakPair(s.questionZh,s.questionEn);}}
function renderBeat(){const s=story[beatIndex];setScene(s);setLunaPose(s.kind==="mystery"?"thinking":s.kind==="find"||s.kind==="final"?"pointing":s.kind==="ending"?"happy":"wave");updateProgress();$("storyBeat").textContent=s.place;$("storyMode").textContent=s.kind==="story"?"THE STORY":s.kind==="ending"?"HAPPY ENDING":"LET'S HELP";$("speakerAvatar").textContent=s.speaker==="Luna"?"💜":s.speaker==="Pip the Fox"?"🦊":s.speaker==="Baby Dragon"?"🐉":"🌟";$("storyEnglish").textContent=s.zh;$("storyChinese").textContent=s.en;$("storyDirection").textContent=s.questionZh?(s.questionZh+"  "+s.questionEn):s.direction;$("sceneNarration").textContent=s.place;setLuna(s.speaker==="Luna"?s.zh:s.speaker==="Pip the Fox"?"帮帮我，好吗？":s.speaker==="Baby Dragon"?"我迷路了……":"快看，我们发现了什么！",s.speaker==="Luna"?s.en:s.speaker==="Pip the Fox"?"Help me, please!":s.speaker==="Baby Dragon"?"I'm lost…":"Look what we found!",s.kind==="mystery"?"thinking":s.kind==="find"||s.kind==="final"?"pointing":"");setLunaPose(s.kind==="mystery"?"thinking":s.kind==="find"||s.kind==="final"?"pointing":s.kind==="rescue"?"rescue":s.kind==="ending"?"celebrate":s.kind==="feed"?"curious":"wave");$("replayButton").onclick=()=>s.kind==="ending"?speakPair(s.zh,s.en):speakBeat(s);const zone=$("interactionZone");zone.innerHTML="";if(s.kind==="story"){if(!storyStarted){const b=makeButton("和 Luna 一起出发","LET'S GO ✨");b.onclick=startAdventure;zone.append(b);}else{zone.innerHTML="<span class='auto-story'>Luna 正在带你继续冒险… ✨</span>";}return;}if(s.kind==="ending"){const b=makeButton("和大家一起庆祝","CELEBRATE 🌟");b.onclick=finish;zone.append(b);if(storyStarted)speakPair(s.zh,s.en);return;}s.options.forEach((o,i)=>{const b=document.createElement("button");b.className="action-card";b.setAttribute("aria-label",o[2]+" "+o[1]);b.innerHTML='<span class="action-emoji">'+storyArt(o[0])+'</span><b>'+o[1]+'</b><small>'+o[2]+'</small>';b.onclick=()=>choose(i);zone.append(b);});}
function makeButton(label,sub){const b=document.createElement("button");b.className="main-action";b.innerHTML=label+' <span>'+sub+'</span>';return b;}
function startAdventure(){
 if(storyStarted)return;
 initSoundscape();playSfx('magic');
 storyStarted=true;
 $("storyFeedback").textContent="冒险开始啦！我们出发去寻找星星！";
 // Advance the story synchronously inside the tap handler. Audio must never gate the UI.
 nextBeat();
 const current=story[beatIndex];
 
}
function nextBeat(){if(beatIndex<story.length-1){beatIndex++;renderBeat();const s=story[beatIndex];if(s.kind!=="ending"){speakBeat(s).then(()=>s.questionZh?speakPair(s.questionZh,s.questionEn):null);}}}
async function choose(n){playSfx('tap');const s=story[beatIndex],buttons=[...$("interactionZone").querySelectorAll(".action-card")];buttons.forEach((b,i)=>{b.disabled=true;if(i===s.correct)b.classList.add("correct");else if(i===n)b.classList.add("wrong");});if(n!==s.correct){playSfx("wrong");$("storyFeedback").textContent="没关系，我们再仔细看看。Luna 会陪着你。";setLuna("我们一起找找看！","Let's look together!","thinking");await speakPair("没关系，我们一起找找看。","Let's look together. Try again!");buttons.forEach(b=>{b.disabled=false;b.classList.remove("wrong","correct")});return;}stars++;playSfx(s.kind==="rescue"?"rescue":s.kind==="final"?"star":"correct");$("starCount").textContent=stars;const answer=s.options[s.correct];$("storyFeedback").textContent="✨ "+answer[2]+" · "+answer[1];paintStorybookMoment(s,true);storybookMagic(s.kind);playStoryConsequence(s.kind);setLuna(s.successZh,s.successEn,"happy");$("sceneNarration").textContent=s.feedback;const light=$("storyLight");light.classList.remove("burst");void light.offsetWidth;light.classList.add("burst");$("interactionZone").innerHTML="<span class='auto-story'>太棒了！Luna 正在带你进入下一段故事… ✨</span>";await speakPair("答对啦！答案是"+answer[2]+"。","That is correct! The answer is "+answer[1]+".");await speakPair(s.successZh,s.successEn);if(beatIndex<story.length-1){await new Promise(r=>setTimeout(r,900));nextBeat();}}
function finish(){$("finalStars").textContent=stars;$("endingOverlay").classList.add("show");setLuna("你太棒啦！谢谢你，小小朋友！","You were wonderful! Thank you, little friend!","happy");speakPair("你太棒啦！谢谢你，小小朋友！","You were wonderful! Thank you, little friend!");}
const LUNA_SPRITES={
  standing:"standing",wave:"greeting",listening:"thinking",curious:"looking_with_magnifier",
  thinking:"thinking",pointing:"pointing",happy:"celebrating",celebrate:"celebrating",
  rescue:"kneeling",running:"running",map:"reading_map",star:"showing_star",friend:"hugging_rabbit"
};
const LUNA_FALLBACK="assets/luna/luna_pointing.png";
let lunaSpriteReady=false;
function setLunaPose(pose){
  const wrap=$("lunaWrap"),img=$("lunaImage"),key=LUNA_SPRITES[pose]||"standing";
  wrap.classList.remove("wave","listening","curious","celebrate","thinking","pointing","happy","running","rescue");
  wrap.classList.add(pose||"standing");
  if(!img)return;
  const src="assets/luna/luna_"+key+".png";
  if(img.dataset.pose===key)return;
  img.dataset.pose=key;
  wrap.classList.add("pose-loading");
  img.onload=()=>{wrap.classList.remove("pose-loading");};
  img.onerror=()=>{img.onerror=null;img.onload=null;wrap.classList.remove("pose-loading");img.dataset.pose="fallback";img.src=LUNA_FALLBACK;};
  img.src=src;
}
function removeLunaBackdrop(){
 const img=$("lunaImage");if(!img||img.dataset.keyed==="1"||img.dataset.keying==="1")return;
 const run=()=>{
  try{
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;
   const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0);
   const frame=ctx.getImageData(0,0,w,h),d=frame.data;
   const total=w*h,seen=new Uint8Array(total),queue=new Int32Array(total);let head=0,tail=0;
   const isBackdrop=i=>{
    const k=i*4,r=d[k],g=d[k+1],b=d[k+2];
    const hi=Math.max(r,g,b),lo=Math.min(r,g,b),sat=hi?((hi-lo)/hi):0,lum=(r*.299+g*.587+b*.114)/255;
    // Remove edge-connected neutral checkerboard squares (white/light grey and near-black).
    return sat<.20&&(lum>.61||lum<.12);
   };
   const push=i=>{if(i>=0&&i<total&&!seen[i]&&isBackdrop(i)){seen[i]=1;queue[tail++]=i;}};
   for(let x=0;x<w;x++){push(x);push((h-1)*w+x);}
   for(let y=0;y<h;y++){push(y*w);push(y*w+w-1);}
   while(head<tail){
    const i=queue[head++];d[i*4+3]=0;
    const x=i%w,y=(i/w)|0;
    if(x)push(i-1);if(x<w-1)push(i+1);if(y)push(i-w);if(y<h-1)push(i+w);
   }
   // Soften only the remaining neutral fringe around the keyed silhouette.
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,k=i*4;if(d[k+3]===0)continue;
    const hi=Math.max(d[k],d[k+1],d[k+2]),lo=Math.min(d[k],d[k+1],d[k+2]);
    if(hi-lo<34&&((d[k]*.299+d[k+1]*.587+d[k+2]*.114)/255)>.72){
     let near=false;for(const n of [i-1,i+1,i-w,i+w])if(d[n*4+3]===0){near=true;break;}
     if(near)d[k+3]=Math.min(d[k+3],150);
    }
   }
   ctx.putImageData(frame,0,0);img.dataset.keyed="1";img.dataset.keying="";
   img.src=canvas.toDataURL("image/png");
  }catch(e){img.dataset.keying="";console.warn("Luna transparency processing skipped",e);}
 };
 img.dataset.keying="1";
 if(img.complete&&img.naturalWidth)run();else img.addEventListener("load",run,{once:true});
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800);}

$("soundToggle").onclick=()=>{soundOn=!soundOn;$("soundToggle").textContent=soundOn?"🔊":"🔇";if(!soundOn){stopSoundscape();if(voiceAudio)voiceAudio.pause();if("speechSynthesis"in window)speechSynthesis.cancel();$("lunaWrap").classList.remove("talking");$("voiceStatus").textContent="声音已关闭";}else{initSoundscape();playSfx("magic");toast("森林音乐和音效已打开");$("voiceStatus").textContent="Luna voice + forest music";}};
$("replayChapter").onclick=()=>{$("endingOverlay").classList.remove("show");stars=0;beatIndex=0;storyStarted=false;$("starCount").textContent="0";renderBeat();};
renderBeat();removeLunaBackdrop();
let idlePose=0;
setInterval(()=>{
  if(!storyStarted)return;
  const wrap=$("lunaWrap");
  if(wrap.classList.contains("talking")||wrap.classList.contains("happy")||wrap.classList.contains("thinking")||wrap.classList.contains("pointing"))return;
  const poses=["listening","curious","wave"];
  setLunaPose(poses[idlePose++%poses.length]);
},6500);