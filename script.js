const audio = document.getElementById('audio');
const playBtn = document.getElementById('play');
const playIcon = document.getElementById('playIcon');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const artEl = document.getElementById('art');
const fileInput = document.getElementById('file');
const progress = document.getElementById('progress');
const bar = document.getElementById('bar');
const currentEl = document.getElementById('current');
const durationEl = document.getElementById('duration');
const demoBtn = document.getElementById('demo');
const resetBtn = document.getElementById('reset');
const forwardBtn = document.getElementById('forward');
const backBtn = document.getElementById('back');

let isSeeking = false;

function formatTime(seconds){
  if (!isFinite(seconds)) return '0:00';
  const s = Math.floor(seconds % 60);
  const m = Math.floor(seconds / 60);
  return m + ':' + (s < 10 ? '0' + s : s);
}

function updatePlayButton(){
  if (audio.paused) {
    playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
  } else {
    playIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
  }
}

function loadFile(file){
  titleEl.textContent = file.name;
  artistEl.textContent = file.type || 'Unknown';
  audio.src = URL.createObjectURL(file);
  audio.load();
}

fileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (file) {
    loadFile(file);
    audio.play();
  }
});

playBtn.addEventListener('click', () => {
  if (!audio.src) return;
  if (audio.paused) audio.play();
  else audio.pause();
  updatePlayButton();
});

// Skip controls
if (forwardBtn) {
  forwardBtn.addEventListener('click', () => {
    if (!audio.duration) return;
    audio.currentTime = Math.min(audio.currentTime + 10, audio.duration);
  });
}
if (backBtn) {
  backBtn.addEventListener('click', () => {
    if (!audio.duration) return;
    audio.currentTime = Math.max(audio.currentTime - 10, 0);
  });
}

progress.addEventListener('click', e => {
  if (!audio.duration) return;
  const rect = progress.getBoundingClientRect();
  const percent = (e.clientX - rect.left) / rect.width;
  audio.currentTime = percent * audio.duration;
});

function updateProgress(){
  if (!isSeeking && audio.duration) {
    const pct = (audio.currentTime / audio.duration) * 100;
    bar.style.width = pct + '%';
  }
  currentEl.textContent = formatTime(audio.currentTime);
  durationEl.textContent = formatTime(audio.duration);
  requestAnimationFrame(updateProgress);
}

audio.addEventListener('play', () => {
  updatePlayButton();
  requestAnimationFrame(updateProgress);
  // Animation state
  document.querySelector('.album').classList.remove('paused');
  document.querySelector('.album').classList.add('playing');
});
audio.addEventListener('pause', () => {
  updatePlayButton();
  const album = document.querySelector('.album');
  album.classList.remove('playing');
  album.classList.add('paused');
});
audio.addEventListener('loadedmetadata', () => {
  durationEl.textContent = formatTime(audio.duration);
});
audio.addEventListener('ended', () => {
  audio.currentTime = 0;
  audio.pause();
});

demoBtn.addEventListener('click', () => {
  audio.src = 'https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3';
  titleEl.textContent = 'Demo track';
  artistEl.textContent = 'Sample audio';
  audio.play();
});

resetBtn.addEventListener('click', () => {
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  titleEl.textContent = 'No track loaded';
  artistEl.textContent = '—';
  currentEl.textContent = '0:00';
  durationEl.textContent = '0:00';
  bar.style.width = '0%';
  fileInput.value = '';
  updatePlayButton();
  const album = document.querySelector('.album');
  album.classList.remove('playing');
  album.classList.add('paused');
});

updatePlayButton();
