(() => {
  const panel = document.querySelector('#music-panel');
  if (!panel) return;
  const toggle = document.querySelector('.music-toggle');
  const close = document.querySelector('.music-close');
  const video = document.querySelector('#local-video');
  const play = document.querySelector('#music-play');
  const seek = document.querySelector('#music-seek');
  const volume = document.querySelector('#music-volume');
  const mute = document.querySelector('#music-mute');
  const repeat = document.querySelector('#music-repeat');
  const status = document.querySelector('#music-status');
  const playlist = document.querySelector('#music-playlist');
  const tracks = {
    0:{ title:'Монтаж 02', src:'assets/spider.mp4' },
    1:{ title:'Монтаж 01', src:'assets/reels/reel-1.mp4' },
    3:{ title:'Монтаж 03', src:'assets/reels/reel-3.mp4' }
  };
  let currentTrack=0;
  let dragging = false, previousVolume = 0.75;
  const format = seconds => {
    const n = Math.max(0, Math.floor(Number(seconds) || 0));
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  };
  function updateTime() {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    seek.max = String(Math.max(1, duration));
    if (!dragging) {
      seek.value = String(video.currentTime || 0);
      document.querySelector('#music-current').textContent = format(video.currentTime);
    }
    document.querySelector('#music-duration').textContent = format(duration);
    seek.disabled = !duration;
  }
  function updatePlay() {
    const playing = !video.paused && !video.ended;
    play.textContent = playing ? 'Ⅱ' : '▶';
    play.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести');
    status.textContent = playing ? 'Воспроизводится' : video.ended ? 'Видео завершено' : 'Пауза';
  }
  function updateVolume() {
    volume.value = String(Math.round((video.muted ? 0 : video.volume) * 100));
    mute.setAttribute('aria-label', video.muted || !video.volume ? 'Включить звук' : 'Выключить звук');
    mute.setAttribute('aria-pressed', String(video.muted || !video.volume));
  }
  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) { video.pause(); toggle.focus(); }
  }
  function selectTrack(index, autoplay=false) {
    if (!tracks[index]) return;
    if (currentTrack !== index) {
      video.pause();
      currentTrack=index;
      video.src=tracks[index].src;
      video.setAttribute('aria-label', tracks[index].title);
      document.querySelector('#music-title').textContent=tracks[index].title;
      playlist.value=String(index);
      play.disabled=false;
      video.load();
      updateTime();
    }
    if (autoplay) {
      document.querySelectorAll('.editing-card video').forEach(item => item.pause());
      video.play().catch(() => { status.textContent='Не удалось воспроизвести видео.'; });
    }
  }
  playlist.addEventListener('change', () => selectTrack(Number(playlist.value), !video.paused));
  document.querySelectorAll('[data-player-track]').forEach(button => {
    button.addEventListener('click', () => {
      setOpen(true);
      selectTrack(Number(button.dataset.playerTrack), true);
    });
  });
  document.querySelectorAll('.editing-card video').forEach(item => {
    item.addEventListener('play', () => {
      video.pause();
      document.querySelectorAll('.editing-card video').forEach(other => { if(other!==item) other.pause(); });
    });
  });
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
  async function togglePlayback() {
    if (!video.paused) { video.pause(); return; }
    document.querySelectorAll('.editing-card video').forEach(item => item.pause());
    try { await video.play(); }
    catch (error) { status.textContent = 'Не удалось воспроизвести видео. Проверьте формат файла.'; }
  }
  play.addEventListener('click', togglePlayback);
  video.addEventListener('click', togglePlayback);
  ['play','pause','ended'].forEach(event => video.addEventListener(event, updatePlay));
  video.addEventListener('loadedmetadata', () => { updateTime(); status.textContent = 'Готово к воспроизведению'; });
  video.addEventListener('timeupdate', updateTime);
  video.addEventListener('error', () => { status.textContent = 'Не удалось загрузить видео.'; play.disabled = true; });
  seek.addEventListener('pointerdown', () => { dragging = true; });
  window.addEventListener('pointerup', () => { dragging = false; });
  seek.addEventListener('input', () => {
    if (!Number.isFinite(video.duration)) return;
    video.currentTime = Number(seek.value);
    document.querySelector('#music-current').textContent = format(seek.value);
  });
  seek.addEventListener('change', () => { dragging = false; });
  volume.addEventListener('input', () => {
    video.volume = Number(volume.value) / 100;
    video.muted = !video.volume;
    if (video.volume) previousVolume = video.volume;
    updateVolume();
  });
  mute.addEventListener('click', () => {
    if (video.muted || !video.volume) {
      if (!video.volume) video.volume = previousVolume;
      video.muted = false;
    } else { previousVolume = video.volume; video.muted = true; }
    updateVolume();
  });
  repeat.addEventListener('click', () => {
    video.loop = !video.loop;
    repeat.setAttribute('aria-pressed', String(video.loop));
  });
  video.volume = 0.75;
  updateVolume();
  updateTime();
})();
