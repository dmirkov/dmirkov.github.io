'use strict';
// The original videos, chapter names, timestamps and subtitles are unchanged.
document.querySelectorAll('a[data-t]').forEach(link => {
  link.addEventListener('click', event => {
    const video = document.getElementById(link.dataset.v);
    const time = Number(link.dataset.t);
    if (!video || !Number.isFinite(time) || time < 0) return;
    event.preventDefault();
    const seekAndPlay = () => {
      video.currentTime = time;
      const started = video.play();
      if (started) started.catch(() => {});
    };
    if (video.readyState >= 1) seekAndPlay();
    else video.addEventListener('loadedmetadata', seekAndPlay, {once: true});
    if (video.readyState === 0) video.load();
    document.querySelectorAll(`a[data-v="${link.dataset.v}"]`).forEach(item => item.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'true');
    video.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'});
  });
});
