document.addEventListener('DOMContentLoaded', () => {
  
  const typedEl = document.querySelector('.typing-text .typed');
  const words = ['Web Developer', 'Developer', 'Web Designer', 'Programmer', 'Artist'];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const typeSettings = { typeSpeed: 80, deleteSpeed: 50, pauseAfter: 1400 };

  if (typedEl) {
    if (prefersReduced) {
      typedEl.textContent = words[0];
    } else {
      startTypewriter(typedEl, words, typeSettings);
    }
  }

  function startTypewriter(target, wordsList, opts) {
    let wordIndex = 0, charIndex = 0, isDeleting = false;
    function tick() {
      const currentWord = wordsList[wordIndex % wordsList.length];
      if (!isDeleting) {
        charIndex++;
        target.textContent = currentWord.slice(0, charIndex);
      } else {
        charIndex--;
        target.textContent = currentWord.slice(0, charIndex);
      }

      let delay = isDeleting ? opts.deleteSpeed : opts.typeSpeed;
      if (!isDeleting && charIndex === currentWord.length) {
        delay = opts.pauseAfter; isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false; wordIndex++; delay = 250;
      }
      setTimeout(tick, delay);
    }
    tick();
  }

  
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-navigation');

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('active');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    nav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A' && nav.classList.contains('active')) {
        nav.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('click', (e) => {
      const target = e.target;
      if (window.innerWidth <= 995 && nav.classList.contains('active')) {
        if (!nav.contains(target) && !navToggle.contains(target)) {
          nav.classList.remove('active');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  
  const homeImgWrap = document.querySelector('.Home-img');
  const nextBtn = document.querySelector('.next-btn');
  const prevBtn = document.querySelector('.prev-btn');

  if (!homeImgWrap) return;

  let imgEl = homeImgWrap.querySelector('img');
  if (!imgEl) return;

  
  const data = homeImgWrap.dataset.images || imgEl.getAttribute('data-images') || '';
  const images = data ? data.split(',').map(s => s.trim()).filter(Boolean) : [imgEl.getAttribute('src')];
  let idx = images.indexOf(imgEl.getAttribute('src'));
  if (idx === -1) idx = 0;

  let isAnimating = false;
  const ANIM_DURATION = 600; 

  
  function makeClone(src) {
    const clone = document.createElement('img');
    clone.src = src;
    clone.alt = imgEl.alt || '';
    clone.style.position = 'absolute';
    clone.style.left = '0';
    clone.style.top = '0';
    clone.style.width = '100%';
    clone.style.height = '100%';
    clone.style.objectFit = 'cover';
    clone.style.borderRadius = getComputedStyle(homeImgWrap).borderRadius || '50%';
    clone.style.willChange = 'transform, opacity';
    clone.className = 'shuffle-img';
    return clone;
  }

  
  function shuffleTo(newIndex, direction = 1) {
    if (isAnimating || newIndex === idx) return;
    isAnimating = true;

    const outgoing = imgEl;
    const incoming = makeClone(images[newIndex]);

    
    homeImgWrap.style.position = homeImgWrap.style.position || 'relative';
    homeImgWrap.appendChild(incoming);

    
    const startAnimation = () => {
      
      const offsetX = 120 * direction;
      incoming.style.transform = `translateX(${offsetX}px) rotate(${direction * 10}deg) rotateY(${direction * 90}deg) scale(0.94)`;
      incoming.style.opacity = '0';

      
      void incoming.offsetWidth;

      
      outgoing.style.transition = `transform ${ANIM_DURATION}ms cubic-bezier(.2,.8,.2,1), opacity ${ANIM_DURATION}ms ease`;
      incoming.style.transition = `transform ${ANIM_DURATION}ms cubic-bezier(.2,.8,.2,1), opacity ${ANIM_DURATION}ms ease`;

      
      outgoing.style.transform = `translateX(${ -offsetX }px) rotate(${ -direction * 10 }deg) rotateY(${ -direction * 90 }deg) scale(0.9)`;
      outgoing.style.opacity = '0';

      
      incoming.style.transform = 'translateX(0) rotate(0deg) rotateY(0deg) scale(1)';
      incoming.style.opacity = '1';

      
      const cleanup = () => {
        
        if (outgoing.parentElement === homeImgWrap) {
          homeImgWrap.removeChild(outgoing);
        }
        
        incoming.style.position = '';
        incoming.style.left = '';
        incoming.style.top = '';
        incoming.style.width = '';
        incoming.style.height = '';
        incoming.style.objectFit = '';
        incoming.style.borderRadius = '';
        incoming.style.willChange = '';
        incoming.style.transition = '';
        incoming.className = ''; 
        imgEl = incoming;
        idx = newIndex;
        isAnimating = false;
      };

      let ranCleanup = false;
      incoming.addEventListener('transitionend', (ev) => {
        if (ev.propertyName === 'transform' && !ranCleanup) {
          ranCleanup = true;
          cleanup();
        }
      }, { once: true });

      setTimeout(() => {
        if (!ranCleanup) {
          ranCleanup = true;
          cleanup();
        }
      }, ANIM_DURATION + 80);
    };

    
    if (incoming.complete && incoming.naturalWidth !== 0) {
      startAnimation();
    } else {
      incoming.addEventListener('load', startAnimation, { once: true });
      
      incoming.addEventListener('error', startAnimation, { once: true });
    }
  }

  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const newIndex = (idx + 1) % images.length;
      shuffleTo(newIndex, 1);
    });
    nextBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextBtn.click(); } });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const newIndex = (idx - 1 + images.length) % images.length;
      shuffleTo(newIndex, -1);
    });
    prevBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); prevBtn.click(); } });
  }

  
  if (images.length <= 1) {
    if (nextBtn) nextBtn.style.display = 'none';
    if (prevBtn) prevBtn.style.display = 'none';
  }

});

