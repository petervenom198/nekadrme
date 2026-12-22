(() => {
  const icons = {
    play:'<path d="M8 5v14l11-7z"/>',
    pause:'<path d="M8 5v14M16 5v14"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
    full:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
    exit:'<path d="M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  const time = value => {
    const seconds=Math.max(0,Math.floor(Number(value)||0));
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  };
  document.querySelectorAll('.editing-card video').forEach(video => {
    const frame=document.createElement('div');
    frame.className='edit-player';
    video.before(frame);
    frame.append(video);
    video.controls=false;

    const center=document.createElement('button');
    center.type='button';
    center.className='edit-center';
    center.setAttribute('aria-label','Воспроизвести видео');
    center.innerHTML=icon('play');
    const controls=document.createElement('div');
    controls.className='edit-controls';
    controls.innerHTML=`
      <input class="edit-seek" type="range" min="0" max="100" step="0.1" value="0" aria-label="Позиция видео" disabled>
      <div class="edit-control-row">
        <button type="button" class="edit-play" aria-label="Воспроизвести"></button>
        <span class="edit-time">0:00 / 0:00</span>
        <span class="edit-spacer"></span>
        <button type="button" class="edit-mute" aria-label="Выключить звук"></button>
        <button type="button" class="edit-full" aria-label="На весь экран"></button>
      </div>`;
    frame.append(center,controls);
    const play=controls.querySelector('.edit-play');
    const mute=controls.querySelector('.edit-mute');
    const full=controls.querySelector('.edit-full');
    const seek=controls.querySelector('.edit-seek');
    const clock=controls.querySelector('.edit-time');
    function sync(){
      const playing=!video.paused && !video.ended;
      play.innerHTML=icon(playing?'pause':'play');
      play.setAttribute('aria-label',playing?'Пауза':'Воспроизвести');
      center.hidden=playing;
      frame.classList.toggle('is-playing',playing);
      const duration=Number.isFinite(video.duration)?video.duration:0;
      seek.disabled=!duration;
      seek.max=String(duration||100);
      seek.value=String(video.currentTime||0);
      seek.style.setProperty('--progress', (duration ? video.currentTime/duration*100 : 0)+'%');
      clock.textContent=time(video.currentTime)+' / '+time(duration);
      const silent=video.muted || video.volume===0;
      mute.innerHTML=icon(silent?'mute':'sound');
      mute.setAttribute('aria-label',silent?'Включить звук':'Выключить звук');
      const fullscreen=document.fullscreenElement===frame;
      full.innerHTML=icon(fullscreen?'exit':'full');
      full.setAttribute('aria-label',fullscreen?'Выйти из полноэкранного режима':'На весь экран');
    }
    function toggle(){
      if(video.paused || video.ended){
        video.play().catch(()=>{center.setAttribute('aria-label','Не удалось воспроизвести видео')});
      } else video.pause();
    }
    center.addEventListener('click',toggle);
    play.addEventListener('click',toggle);
    video.addEventListener('click',toggle);
    mute.addEventListener('click',()=>{video.muted=!video.muted;sync()});
    seek.addEventListener('input',()=>{
      if(Number.isFinite(video.duration)){video.currentTime=Number(seek.value);sync()}
    });
    full.addEventListener('click',async()=>{
      try {
        if(document.fullscreenElement) await document.exitFullscreen();
        else if(frame.requestFullscreen) await frame.requestFullscreen();
        else if(video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      } catch (_) { /* Fullscreen can be unavailable in embedded browsers. */ }
    });
    ['play','pause','ended','loadedmetadata','timeupdate','volumechange'].forEach(event=>video.addEventListener(event,sync));
    document.addEventListener('fullscreenchange',sync);
    sync();
  });
})();
