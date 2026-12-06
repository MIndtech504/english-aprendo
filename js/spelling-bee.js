const STORAGE_KEY = 'englishAprendo_activityCount';
let wordBank = [];
let currentIndex = 0;

const elements = {
  levelSelect: document.getElementById('levelSelect'),
  listenBtn: document.getElementById('listenBtn'),
  hintText: document.getElementById('hintText'),
  spellingForm: document.getElementById('spellingForm'),
  wordInput: document.getElementById('wordInput'),
  feedback: document.getElementById('feedback'),
  nextBtn: document.getElementById('nextBtn'),
  progressText: document.getElementById('progressText')
};

async function initSpellingBee() {
  try {
    const response = await fetch('./data/words.json');
    const data = await response.json();
    loadLevel(data.levels, elements.levelSelect?.value || 'beginner');

    elements.levelSelect?.addEventListener('change', (e) => {
      loadLevel(data.levels, e.target.value);
    });
  } catch (error) {
    if (elements.feedback) {
      elements.feedback.textContent = 'No se pudo cargar el banco de palabras.';
    }
  }
}

function loadLevel(levels, levelKey) {
  wordBank = levels[levelKey] || [];
  currentIndex = 0;
  renderCurrentWord();
}

function renderCurrentWord() {
  const current = wordBank[currentIndex];
  if (!current) return;

  elements.wordInput.value = '';
  elements.wordInput.disabled = false;
  elements.feedback.textContent = '';
  elements.nextBtn.hidden = true;
  elements.hintText.textContent = `Pista: ${current.meaning} — "${current.example}"`;
  elements.progressText.textContent = `Palabra ${currentIndex + 1} de ${wordBank.length}`;
}

function speakWord(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

function incrementGlobalCounter() {
  const current = Number(localStorage.getItem(STORAGE_KEY) || 0);
  localStorage.setItem(STORAGE_KEY, String(current + 1));
}

elements.listenBtn?.addEventListener('click', () => {
  const current = wordBank[currentIndex];
  if (current) speakWord(current.word);
});

elements.spellingForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const current = wordBank[currentIndex];
  if (!current) return;

  const userAnswer = elements.wordInput.value.trim().toLowerCase();
  const target = current.word.toLowerCase();

  if (userAnswer === target) {
    elements.feedback.textContent = `¡Correcto! ${current.word} (${current.ipa})`;
    elements.wordInput.disabled = true;
    elements.nextBtn.hidden = false;
    incrementGlobalCounter();
  } else {
    elements.feedback.textContent = 'Inténtalo de nuevo. Escucha con atención cada sílaba.';
  }
});

elements.nextBtn?.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % wordBank.length;
  renderCurrentWord();
});

initSpellingBee();
