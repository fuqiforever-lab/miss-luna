const lessons = [
 {title:"Say hello!",phrase:"Hello!",translation:"你好！",emoji:"👋",tip:"跟 Luna 一起挥挥手吧！Wave your hand!"},
 {title:"Meet the moon!",phrase:"Hello, moon!",translation:"你好，月亮！",emoji:"🌙",tip:"抬头找找月亮在哪里！Look up!"},
 {title:"Ready for take-off!",phrase:"Let's go!",translation:"我们出发吧！",emoji:"🚀",tip:"准备好了吗？3、2、1，出发！"},
 {title:"A friendly dinosaur",phrase:"Big dinosaur!",translation:"大恐龙！",emoji:"🦕",tip:"张开双手，表示 BIG！"}
];
const exploreWords = {
 moon:{en:"Moon",zh:"月亮",line:"The moon is bright!",hint:"月亮亮晶晶！"},
 rocket:{en:"Rocket",zh:"火箭",line:"A fast rocket!",hint:"火箭飞得好快！"},
 earth:{en:"Earth",zh:"地球",line:"Hello, Earth!",hint:"我们的家园——地球！"},
 dinosaur:{en:"Dinosaur",zh:"恐龙",line:"A big dinosaur!",hint:"哇，是一只大恐龙！"}
};
const rounds = [
 {word:"cat",prompt:"Can you find the cat?",zh:"你能找到小猫吗？",praise:"Yes! A cat! 小猫！Meow, meow!"},
 {word:"star",prompt:"Can you find the star?",zh:"你能找到星星吗？",praise:"You found a star! 找到星星啦！Twinkle, twinkle!"},
 {word:"dog",prompt:"Can you find the dog?",zh:"你能找到小狗吗？",praise:"A dog! 是小狗！Woof, woof!"},
 {word:"cat",prompt:"Where is the cat?",zh:"小猫在哪里？",praise:"There it is! 就在那里！Great job!"}
];
let lessonIndex=0, gameRound=0, rewardStars=0, slowMode=false, voiceAudio=null, voiceRequestId=0;
const $=id=>document.getElementById(id);
const teacher=$("teacher");
const VOICE_WORKER_URL="https://miss-luna-voice.fuqiforever.workers.dev/";
const voiceCache=new Map();
function earnStar(){rewardStars++;$("starCount").textContent=rewardStars;$("progressText").textContent=Math.min(rewardStars,5)+" / 5 stars";$("progressFill").style.width=Math.min(rewardStars,5)*20+"%";}
function speakWithBrowser(text,rate=0.88){
 if(!("speechSynthesis"in window)){$("voiceNote").textContent="这个浏览器暂不支持语音，可以试试 Chrome。";return;}
 window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=rate;u.pitch=1.15;
 const vs=window.speechSynthesis.getVoices();const v=vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith("en")&&/female|samantha|ava|zira|aria/i.test(x.name))||vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith("en-US"))||vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith("en"));if(v)u.voice=v;
 u.onstart=()=>{teacher.classList.add("talking");$("voiceNote").textContent="Luna 正在说英语… Listen carefully!";};
 u.onend=()=>{teacher.classList.remove("talking");$("voiceNote").textContent="轮到你啦！Your turn!";};
 u.onerror=()=>{teacher.classList.remove("talking");$("voiceNote").textContent="语音暂时无法播放，再点一次试试。";};
 window.speechSynthesis.speak(u);
}
async function speak(text,rate=0.88){
 const id=++voiceRequestId;if(voiceAudio){voiceAudio.pause();voiceAudio=null;}if("speechSynthesis"in window)window.speechSynthesis.cancel();
 teacher.classList.add("talking");$("voiceNote").textContent="Luna 正在准备声音…";
 try{
  let url=voiceCache.get(text);
  if(!url){const res=await fetch(VOICE_WORKER_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});if(!res.ok)throw new Error("voice service "+res.status);const blob=await res.blob();if(!blob.size)throw new Error("empty audio");url=URL.createObjectURL(blob);voiceCache.set(text,url);}
  if(id!==voiceRequestId)return;const audio=new Audio(url);voiceAudio=audio;audio.playbackRate=Math.max(.5,Math.min(1.25,rate/.88));
  audio.onended=()=>{if(id===voiceRequestId){teacher.classList.remove("talking");$("voiceNote").textContent="轮到你啦！Your turn!";}};
  audio.onerror=()=>{if(id===voiceRequestId){teacher.classList.remove("talking");speakWithBrowser(text,rate);}};
  await audio.play();
 }catch(e){if(id!==voiceRequestId)return;console.warn("Voice service unavailable; using browser voice.",e);teacher.classList.remove("talking");speakWithBrowser(text,rate);}
}
function renderLesson(){const x=lessons[lessonIndex];$("lessonTitle").textContent=x.title;$("phrase").textContent=x.phrase;$("translation").textContent=x.translation;$("wordEmoji").textContent=x.emoji;$("wordTip").textContent=x.tip;$("lessonCount").textContent="MISSION "+(lessonIndex+1)+" / "+lessons.length;$("speechBubble").innerHTML=x.phrase+"<br><span>"+x.translation+"</span>";}
$("listenButton").addEventListener("click",()=>speak(lessons[lessonIndex].phrase,slowMode?.62:.88));
$("slowerButton").addEventListener("click",()=>{slowMode=!slowMode;$("slowerButton").textContent=slowMode?"🐢 慢速：已开启":"🐢 慢一点";$("voiceNote").textContent=slowMode?"Luna 会说慢一点。":"恢复正常语速啦！";});
$("nextButton").addEventListener("click",()=>{lessonIndex=(lessonIndex+1)%lessons.length;renderLesson();speak(lessons[lessonIndex].phrase,slowMode?.62:.88);});
$("repeatChallenge").addEventListener("click",()=>{earnStar();$("speechBubble").innerHTML="Wonderful speaking!<br><span>你说得真棒！</span>";$("voiceNote").textContent="🌟 太棒啦！你获得一颗星星！";speak("Wonderful! Great speaking!");});
document.querySelectorAll(".explore-card").forEach(card=>card.addEventListener("click",()=>{const x=exploreWords[card.dataset.word];document.querySelectorAll(".explore-card").forEach(c=>c.classList.remove("selected"));card.classList.add("selected");$("exploreFeedback").textContent="✨ "+x.en+" = "+x.zh+" · "+x.hint;$("speechBubble").innerHTML=x.line+"<br><span>"+x.zh+"！</span>";speak(x.line,slowMode?.62:.88);earnStar();}));
function renderGame(){const x=rounds[gameRound%rounds.length];$("gamePrompt").textContent=x.prompt;$("gameTranslation").textContent=x.zh;$("gameFeedback").textContent="听一听，再选图片！ Listen and choose!";document.querySelectorAll(".game-card").forEach(c=>c.classList.remove("correct","wrong"));}
$("gameListenButton").addEventListener("click",()=>speak(rounds[gameRound%rounds.length].prompt,slowMode?.62:.88));
$("gameGrid").addEventListener("click",e=>{const card=e.target.closest(".game-card");if(!card)return;const x=rounds[gameRound%rounds.length];document.querySelectorAll(".game-card").forEach(c=>c.classList.remove("correct","wrong"));if(card.dataset.answer===x.word){card.classList.add("correct");earnStar();$("gameFeedback").textContent="🌟 "+x.praise;$("speechBubble").innerHTML=x.praise+"<br><span>太厉害啦！</span>";speak(x.praise);gameRound++;window.setTimeout(renderGame,2200);}else{card.classList.add("wrong");$("gameFeedback").textContent="差一点点！再试一次！ Try again!";speak("Try again! You can do it!");}});
renderLesson();renderGame();if("speechSynthesis"in window)window.speechSynthesis.getVoices();
