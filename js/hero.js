// Smith Visuals — Hero Controller
// 1) Showreel Autoplay & Audio-Toggle
// 2) Laufender Kamera-Timecode (REC 00:00:xx:xx)
// 3) Typewriter-Ticker ("ICH PRODUZIERE REELS / IMAGEFILME / INTERVIEWS...")

(function () {
  var hero = document.getElementById('hero');
  var video = document.getElementById('hero-video');
  var soundBtn = document.getElementById('hero-sound-toggle');
  var soundText = soundBtn ? soundBtn.querySelector('.hero__sound-text') : null;
  var timecodeEl = document.getElementById('hero-timecode');
  var tickerEl = document.getElementById('hero-ticker-word');

  if (!hero) return;

  // 1. Showreel Video & Audio
  if (video) {
    video.muted = true;
    var playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(function () {
        var resume = function () {
          video.play().catch(function () {});
          window.removeEventListener('click', resume);
          window.removeEventListener('touchstart', resume);
        };
        window.addEventListener('click', resume, { once: true });
        window.addEventListener('touchstart', resume, { once: true });
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (video.muted) {
          video.muted = false;
          soundBtn.classList.add('is-unmuted');
          if (soundText) soundText.textContent = 'Ton ausschalten';
          video.play().catch(function () {});
        } else {
          video.muted = true;
          soundBtn.classList.remove('is-unmuted');
          if (soundText) soundText.textContent = 'Showreel mit Ton ansehen';
        }
      });
    }

    // Video pausieren wenn aus dem Sichtfeld gescrollt
    if ('IntersectionObserver' in window) {
      var heroObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (video.paused) video.play().catch(function () {});
          } else {
            if (!video.paused) video.pause();
          }
        });
      }, { rootMargin: '100px 0px' });
      heroObserver.observe(hero);
    }
  }

  // 2. Kamera-Timecode Generator (SMPTE 25fps)
  if (timecodeEl) {
    var startTime = Date.now();
    var frameRate = 25;
    function updateTimecode() {
      var elapsed = Date.now() - startTime;
      var totalFrames = Math.floor((elapsed / 1000) * frameRate);
      var frames = totalFrames % frameRate;
      var totalSeconds = Math.floor(totalFrames / frameRate);
      var seconds = totalSeconds % 60;
      var minutes = Math.floor(totalSeconds / 60) % 60;
      var hours = Math.floor(totalSeconds / 3600);

      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      timecodeEl.textContent = pad(hours) + ':' + pad(minutes) + ':' + pad(seconds) + ':' + pad(frames);
      requestAnimationFrame(updateTimecode);
    }
    requestAnimationFrame(updateTimecode);
  }

  // 3. Typewriter Ticker
  if (tickerEl) {
    var words = ['REELS', 'IMAGEFILME', 'INTERVIEWS', 'AFTERMOVIES', 'FOTO-STRECKEN'];
    var wordIdx = 0;
    var charIdx = 0;
    var isDeleting = false;
    var TYPE_SPEED = 80;
    var DELETE_SPEED = 40;
    var PAUSE_HOLD = 1800;

    function tick() {
      var currentWord = words[wordIdx];
      if (isDeleting) {
        charIdx--;
        tickerEl.textContent = currentWord.substring(0, charIdx);
        if (charIdx === 0) {
          isDeleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          setTimeout(tick, 300);
          return;
        }
        setTimeout(tick, DELETE_SPEED);
      } else {
        charIdx++;
        tickerEl.textContent = currentWord.substring(0, charIdx);
        if (charIdx === currentWord.length) {
          isDeleting = true;
          setTimeout(tick, PAUSE_HOLD);
          return;
        }
        setTimeout(tick, TYPE_SPEED);
      }
    }
    setTimeout(tick, 1000);
  }
})();
