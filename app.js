const lessons = [
  {title:"Hello, hello!", phrase:"Hello!", translation:"你好！", reply:"Hello, little sunshine! Can you say hello?"},
  {title:"How are you?", phrase:"I'm happy!", translation:"我很开心！", reply:"I'm happy too! Show me your happy face!"},
  {title:"Lovely animals", phrase:"I see a cat.", translation:"我看见一只猫。", reply:"Meow, meow! Can you say cat?"},
  {title:"Magic colors", phrase:"It's a star!", translation:"这是一颗星星！", reply:"Twinkle, twinkle! You are doing great!"}
];
let lessonIndex = 0;
let slowMode = false;
let gameRound = 0;
const $ = (id) => document.getElementById(id);
const teacher = $("teacher");
let rewardStars = 0;
const topbar = document.querySelector(".topbar");
topbar.insertAdjacentHTML("beforeend", '<span class="star-reward">⭐ <b id="starCount">0</b> stars</span>');
document.querySelector(".welcome").insertAdjacentHTML("afterend", '<section class="adventure-progress"><div><span>Today\'s adventure</span><strong id="progressText">0 of 5 stars</strong></div><div class="progress-track"><div class="progress-fill" id="progressFill"></div></div></section>');
document.querySelector(".lesson-controls").insertAdjacentHTML("afterend", '<button class="repeat-challenge" id="repeatChallenge" type="button">🎤 I said it! <small>Tap after you repeat the English words.</small></button>');
function earnStar() {
  rewardStars++;
  $("starCount").textContent = rewardStars;
  $("progressText").textContent = Math.min(rewardStars, 5) + " of 5 stars";
  $("progressFill").style.width = Math.min(rewardStars, 5) * 20 + "%";
}

const VOICE_WORKER_URL = "https://miss-luna-voice.fuqiforever.workers.dev/"; let voiceAudio = null; let voiceRequestId = 0; const voiceCache = new Map(); async function speak(text, rate = 0.88) { const requestId = ++voiceRequestId; if (voiceAudio) { voiceAudio.pause(); voiceAudio = null; } if ("speechSynthesis" in window) window.speechSynthesis.cancel(); teacher.classList.add("talking"); $("voiceNote").textContent = "Miss Luna is speaking…"; try { let url = voiceCache.get(text); if (!url) { const response = await fetch(VOICE_WORKER_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text }) }); if (!response.ok) { let detail = ""; try { detail = (await response.json()).error || ""; } catch (e) {} throw new Error(detail || ("Voice service returned " + response.status)); } const blob = await response.blob(); if (!blob.size) throw new Error("Empty audio"); url = URL.createObjectURL(blob); voiceCache.set(text, url); } if (requestId !== voiceRequestId) return; const audio = new Audio(url); voiceAudio = audio; audio.playbackRate = Math.max(0.5, Math.min(1.25, rate / 0.88)); document.body.dataset.voiceSource = "elevenlabs"; audio.onended = () => { if (requestId === voiceRequestId) { teacher.classList.remove("talking"); $("voiceNote").textContent = "Lovely listening! Your turn to say it."; } }; audio.onerror = () => { if (requestId === voiceRequestId) { document.body.dataset.voiceSource = "fallback"; speakWithBrowser(text, rate); $("voiceNote").textContent = "Using browser voice (voice service unavailable)."; } }; await audio.play(); } catch (error) { if (requestId !== voiceRequestId) return; document.body.dataset.voiceSource = "fallback"; console.warn("ElevenLabs voice unavailable, using browser voice.", error); speakWithBrowser(text, rate); $("voiceNote").textContent = "Using browser voice (" + error.message + ")."; } } function speakWithBrowser(text, rate = 0.88) {
  if (!("speechSynthesis" in window)) {
    $("voiceNote").textContent = "Audio voice is not supported in this browser. Try Chrome or Safari.";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.pitch = 1.18;
  const voices = window.speechSynthesis.getVoices();
  const englishVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("en") && /female|samantha|ava|zira|aria/i.test(v.name))
    || voices.find(v => v.lang && v.lang.toLowerCase().startsWith("en-US"))
    || voices.find(v => v.lang && v.lang.toLowerCase().startsWith("en"));
  if (englishVoice) utterance.voice = englishVoice;
  utterance.onstart = () => {
    teacher.classList.add("talking");
    $("voiceNote").textContent = "Miss Luna is speaking…";
  };
  utterance.onend = () => {
    teacher.classList.remove("talking");
    $("voiceNote").textContent = "Lovely listening! Your turn to say it.";
  };
  utterance.onerror = () => {
    teacher.classList.remove("talking");
    $("voiceNote").textContent = "Couldn't play audio just now. Tap Listen to try again.";
  };
  window.speechSynthesis.speak(utterance);
}
function renderLesson() {
  const lesson = lessons[lessonIndex];
  $("lessonTitle").textContent = lesson.title;
  $("phrase").textContent = lesson.phrase;
  $("translation").textContent = lesson.translation;
  $("speechBubble").textContent = lesson.reply;
}
$("listenButton").addEventListener("click", () => speak(lessons[lessonIndex].phrase, slowMode ? 0.65 : 0.88));
$("gameListenButton").addEventListener("click", () => speak(rounds[gameRound % rounds.length].prompt, slowMode ? 0.65 : 0.88));
$("slowerButton").addEventListener("click", () => {
  slowMode = !slowMode;
  $("slowerButton").textContent = slowMode ? "🐢 Slow mode: ON" : "🐢 Slowly";
  $("voiceNote").textContent = slowMode ? "Great! I'll speak more slowly." : "Normal speaking speed is back.";
});
$("repeatChallenge").addEventListener("click", () => {
  earnStar();
  $("speechBubble").textContent = "Wonderful speaking! I'm so proud of you!";
  $("voiceNote").textContent = "Super speaking! You earned a star! ⭐";
  speak("Wonderful! Great speaking!");
});
$("nextButton").addEventListener("click", () => {
  lessonIndex = (lessonIndex + 1) % lessons.length;
  renderLesson();
  speak(lessons[lessonIndex].reply);
});

const rounds = [
  {word:"cat", prompt:"Can you find the cat?", praise:"Meow! That's a cat! Great job!"},
  {word:"star", prompt:"Can you find the star?", praise:"Twinkle, twinkle! You found the star!"},
  {word:"dog", prompt:"Can you find the dog?", praise:"Woof, woof! That's a dog! Well done!"}
];
function renderGame() {
  const round = rounds[gameRound % rounds.length];
  $("gamePrompt").textContent = round.prompt;
  $("gameFeedback").textContent = "Tap the picture you hear!";
  document.querySelectorAll(".game-card").forEach(card => card.classList.remove("correct", "wrong"));
}
$("gameGrid").addEventListener("click", event => {
  const card = event.target.closest(".game-card");
  if (!card) return;
  const round = rounds[gameRound % rounds.length];
  document.querySelectorAll(".game-card").forEach(c => c.classList.remove("correct", "wrong"));
  if (card.dataset.answer === round.word) {
    card.classList.add("correct");
    earnStar();
    $("gameFeedback").textContent = "🌟 Yes! You got it! High five!";
    $("speechBubble").textContent = round.praise;
    speak(round.praise);
    gameRound++;
    window.setTimeout(renderGame, 2300);
  } else {
    card.classList.add("wrong");
    $("gameFeedback").textContent = "Almost! Try one more time. 💛";
    speak("Try again! You can do it!");
  }
});
renderLesson();
renderGame();
if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
