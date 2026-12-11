'use strict';
// Original animation files are preserved. Only playback controls and layout change.
const video = document.getElementById('motion');
const assetBase = video.dataset.assets || 'assets/';
const english = document.documentElement.lang.startsWith('en');
const graph = document.getElementById('motion-graph');
const mobile = window.matchMedia('(max-width: 700px)');
const choices = Array.from(document.querySelectorAll('[data-motion]'));
const toggle = document.getElementById('playback');
const label = document.getElementById('playback-label');
const icon = toggle.querySelector('.playback-icon');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let active = 0;
let playing = !reducedMotion.matches;
let nextTimer;
let playRequest = 0;

function updateControl() {
  label.textContent = playing ? (english ? 'Pause' : 'Pauza') : (english ? 'Play' : 'Pokreni');
  icon.textContent = playing ? 'Ⅱ' : '▷';
  toggle.setAttribute('aria-label', playing ? (english ? 'Pause animation' : 'Pauziraj animaciju') : (english ? 'Play animation' : 'Pokreni animaciju'));
}
function play() {
  const request = ++playRequest;
  const result = video.play();
  if (mobile.matches) {
    graph.currentTime = video.currentTime;
    const mirror = graph.play();
    if (mirror) mirror.catch(() => {});
  }
  if (result) result.catch(() => {
    if (request !== playRequest) return;
    playing = false;
    updateControl();
  });
}
function choose(index, start = true) {
  clearTimeout(nextTimer);
  ++playRequest;
  active = index;
  const selected = choices[index];
  choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  graph.pause();
  graph.poster = `${assetBase}${selected.dataset.motion}.jpg`;
  graph.src = `${assetBase}${selected.dataset.motion}.mp4`;
  video.poster = `${assetBase}${selected.dataset.motion}.jpg`;
  video.src = `${assetBase}${selected.dataset.motion}.mp4`;
  video.setAttribute('aria-label', `${selected.textContent}: ${english ? 'model and ground reaction force' : 'model i sila reakcije podloge'}`);
  playing = start;
  updateControl();
  if (start) play();
}
choices.forEach((button, index) => button.addEventListener('click', () => choose(index)));
toggle.addEventListener('click', () => {
  clearTimeout(nextTimer);
  playing = !playing;
  if (playing) {
    if (video.ended) video.currentTime = 0;
    play();
  } else {
    ++playRequest;
    video.pause();
    graph.pause();
  }
  updateControl();
});
video.addEventListener('ended', () => {
  if (!playing) return;
  if (reducedMotion.matches) {
    playing = false;
    updateControl();
    return;
  }
  nextTimer = setTimeout(() => choose((active + 1) % choices.length), 1200);
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    clearTimeout(nextTimer);
    ++playRequest;
    playing = false;
    video.pause();
    graph.pause();
    updateControl();
  }
});
document.addEventListener('visibilitychange', () => {
  clearTimeout(nextTimer);
  if (document.hidden) { ++playRequest; video.pause(); graph.pause(); }
  else if (playing) {
    if (video.ended) choose((active + 1) % choices.length);
    else play();
  }
});
function syncGraph() {
  if (!mobile.matches) { graph.pause(); return; }
  if (!graph.getAttribute('src')) graph.src = video.currentSrc || `${assetBase}sts.mp4`;
  if (graph.readyState >= 1 && Math.abs(graph.currentTime - video.currentTime) > 0.12) graph.currentTime = video.currentTime;
  if (!video.paused && graph.paused) { const p = graph.play(); if (p) p.catch(() => {}); }
  if (video.paused && !graph.paused) graph.pause();
}
video.addEventListener('timeupdate', syncGraph);
video.addEventListener('seeked', syncGraph);
graph.addEventListener('loadedmetadata', syncGraph);
mobile.addEventListener('change', syncGraph);
if (mobile.matches) graph.src = `${assetBase}sts.mp4`;
updateControl();
if (playing) play();
