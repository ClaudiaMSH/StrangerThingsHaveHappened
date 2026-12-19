(() => {
  const stage = document.getElementById('stage');
  const noButton = document.getElementById('noButton');
  const yesButton = document.getElementById('yesButton');
  const whisper = document.getElementById('whisper');
  const lightning = document.querySelector('.lightning');
  const soundNote = document.getElementById('soundNote');
  const reveal = document.getElementById('reveal');
  let noAttempts = 0;
  let audioContext = null;
  let soundReady = false;

  // Original synthesized clock-like horror sting; no show audio is used.
  function initAudio() {
    if (soundReady) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioContext = new AC();
    audioContext.resume?.();
    soundReady = true;
    soundNote.textContent = '';
  }
  function clockSting() {
    if (!audioContext) return;
    const now = audioContext.currentTime;
    [0, .19, .42, .67].forEach((offset, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const filter = audioContext.createBiquadFilter();
      osc.type = i % 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime([118, 82, 104, 61][i], now + offset);
      osc.frequency.exponentialRampToValueAtTime(34, now + offset + .42);
      filter.type = 'lowpass'; filter.frequency.value = 480;
      gain.gain.setValueAtTime(.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(.22, now + offset + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, now + offset + .48);
      osc.connect(filter); filter.connect(gain); gain.connect(audioContext.destination);
      osc.start(now + offset); osc.stop(now + offset + .5);
    });
  }
  // Attempt to arm audio immediately. Browsers that block autoplay will
  // resume it on the first user gesture, without showing an audio warning.
  initAudio();
  document.addEventListener('pointerdown', initAudio, { once: true });
  document.addEventListener('keydown', initAudio, { once: true });

  function moveNoButton() {
    const rect = noButton.getBoundingClientRect();
    const margin = 18;
    const maxX = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxY = Math.max(margin, window.innerHeight - rect.height - margin);
    const x = margin + Math.random() * (maxX - margin);
    const y = margin + Math.random() * (maxY - margin);
    noButton.style.position = 'fixed';
    noButton.style.left = `${x}px`;
    noButton.style.top = `${y}px`;
    noButton.style.zIndex = '20';
  }
  noButton.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && noAttempts < 2) moveNoButton();
  });
  noButton.addEventListener('click', () => {
    initAudio();
    noAttempts += 1;
    if (noAttempts === 1) {
      whisper.textContent = 'NICE TRY. THE GATE HAS OTHER PLANS.';
      noButton.classList.remove('no-shake');
      void noButton.offsetWidth;
      noButton.classList.add('no-shake');
    }
    else if (noAttempts === 2) {
      whisper.textContent = 'TRY AGAIN.';
      noButton.classList.remove('no-shake');
      moveNoButton();
      
    } 
     else if (noAttempts === 3) {
      whisper.textContent = 'COME ON...';
      noButton.classList.remove('no-shake');
      moveNoButton();
      
    }
       else if (noAttempts === 4) {
      whisper.textContent = 'TIHS IS YOUR LAST CHANCE.';
      noButton.classList.remove('no-shake');
      moveNoButton();
      
    }
     else if (noAttempts === 5) {
      whisper.textContent = 'YOU HAVE BEEN WARNED.';
      noButton.classList.remove('no-shake');
      moveNoButton();
      
    
    } else {
      whisper.textContent = 'THE CHOICE HAS BEEN MADE!';
      clockSting();
      noButton.classList.add('no-break');
      setTimeout(() => {
        noButton.classList.remove('no-break');
        noButton.classList.add('broken');
        noButton.disabled = true;
        noButton.innerHTML = 'NO <span aria-hidden="true">×</span>';
        noButton.style.position = 'relative';
        noButton.style.left = ''; noButton.style.top = '';
      }, 900);
    }
  });

  yesButton.addEventListener('click', () => {
    if (stage.classList.contains('flipped')) return;
    initAudio();
    clockSting();
    stage.classList.add('flipped');
    reveal.setAttribute('aria-hidden', 'false');
    document.getElementById('invitation').setAttribute('aria-hidden', 'true');
    soundNote.textContent = '';
  });

  // Atmospheric drifting spores and ash.
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let width = 0, height = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(125, Math.floor(width * height / 9500));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: .4 + Math.random() * 1.8, vx: (Math.random() - .5) * .22,
      vy: -.12 - Math.random() * .45, alpha: .12 + Math.random() * .48,
      phase: Math.random() * Math.PI * 2
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    const t = performance.now() / 1000;
    for (const p of particles) {
      p.x += p.vx + Math.sin(t + p.phase) * .12;
      p.y += p.vy;
      if (p.y < -8) { p.y = height + 8; p.x = Math.random() * width; }
      if (p.x < -8) p.x = width + 8;
      if (p.x > width + 8) p.x = -8;
      ctx.beginPath(); ctx.fillStyle = `rgba(210,205,205,${p.alpha})`;
      ctx.shadowBlur = p.r > 1.5 ? 9 : 2; ctx.shadowColor = 'rgba(220,220,220,.45)';
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  resize(); draw();
  window.addEventListener('resize', resize);

  function randomFlash() {
    if (document.hidden) return;
    lightning.classList.remove('flash');
    void lightning.offsetWidth;
    lightning.classList.add('flash');
    setTimeout(() => lightning.classList.remove('flash'), 600);
    setTimeout(randomFlash, 4200 + Math.random() * 7600);
  }
  setTimeout(randomFlash, 2500 + Math.random() * 3500);
})();
