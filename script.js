const themeToggle = document.querySelector('#themeToggle');
const updateThemeIcon = () => {
  if (!themeToggle) return;
  const isLight = document.body.classList.contains('dark');
  themeToggle.textContent = isLight ? '☀' : '☾';
  themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  themeToggle.setAttribute('title', isLight ? 'Switch to dark theme' : 'Switch to light theme');
};
updateThemeIcon();
const setThemeRevealOrigin = () => {
  if (!themeToggle) return;
  const rect = themeToggle.getBoundingClientRect();
  document.documentElement.style.setProperty('--theme-x', `${rect.left + rect.width / 2}px`);
  document.documentElement.style.setProperty('--theme-y', `${rect.top + rect.height / 2}px`);
};
const applyTheme = () => {
  document.body.classList.toggle('dark');
  updateThemeIcon();
};
themeToggle?.addEventListener('click', () => {
  setThemeRevealOrigin();
  themeToggle.classList.remove('is-switching');
  void themeToggle.offsetWidth;
  themeToggle.classList.add('is-switching');

  if (document.startViewTransition) {
    document.startViewTransition(applyTheme);
  } else {
    const reveal = document.createElement('span');
    reveal.className = 'theme-reveal';
    document.body.appendChild(reveal);
    applyTheme();
    requestAnimationFrame(() => reveal.classList.add('is-visible'));
    window.setTimeout(() => reveal.remove(), 760);
  }

  window.setTimeout(() => themeToggle.classList.remove('is-switching'), 700);
});
const careerTrack = document.querySelector('.career-logo-track');
if (careerTrack && !careerTrack.querySelector('.career-logo-set')) {
  const logos = [...careerTrack.children];
  const midpoint = Math.ceil(logos.length / 2);
  const sets = [logos.slice(0, midpoint), logos.slice(midpoint)].map((items, index) => {
    const set = document.createElement('div');
    set.className = 'career-logo-set';
    if (index === 1) set.setAttribute('aria-hidden', 'true');
    items.forEach((logo) => set.appendChild(logo));
    return set;
  });
  careerTrack.replaceChildren(...sets);
}
document.querySelectorAll('a[href="#contact"]').forEach(link => link.setAttribute('href', 'contact.html'));
document.querySelector('#home > #contact')?.remove();
document.querySelector('.achievements-card')?.addEventListener('click', () => { window.location.href = 'achievements.html'; });
const carouselStyles = document.createElement('style');
carouselStyles.textContent = '.about-slide.slide-out-left{transform:translateX(-125%) rotate(-12deg)!important;opacity:0}.about-slide.slide-out-right{transform:translateX(125%) rotate(12deg)!important;opacity:0}.drag-hint{position:absolute;z-index:30;left:50%;top:50%;transform:translate(-50%,-50%);padding:6px 12px;border-radius:14px;background:#fff;color:#30343b;font:11px Inter;white-space:nowrap;box-shadow:0 5px 14px #0004;pointer-events:none;transition:opacity .35s ease,transform .35s ease}.drag-hint.is-hidden{opacity:0;transform:translate(-50%,-50%) scale(.92)}';
document.head.appendChild(carouselStyles);

const projectShots = document.querySelector('.projects-card .project-shots');
if (projectShots) {
  const projectNames = ['Marmonite', 'Arka Tajhiz Sadr', 'Cheetoz', 'Fox & Grapes Stop Motion'];
  const projectNamesFa = ['مارمونایت', 'آرکا تجهیز صدر', 'چی‌توز', 'استاپ موشن روباه و انگور'];
  const firstShot = projectShots.querySelector('.shot-one');
  if (firstShot) firstShot.innerHTML = '<img src="assets/projects/marmonite.png" alt="Marmonite engineered stone kitchen">';
  const arkaShot = projectShots.querySelector('.shot-two');
  if (arkaShot) arkaShot.innerHTML = '<img src="assets/projects/arka-tajhiz-sadr.png" alt="Arka Tajhiz Sadr heat exchangers">';
  const cheetozShot = projectShots.querySelector('.shot-three');
  if (cheetozShot) cheetozShot.innerHTML = '<img src="assets/projects/cheetoz.jpg" alt="Cheetoz advertising project">';
  projectShots.insertAdjacentHTML('beforeend', '<div class="shot shot-four"><img src="assets/projects/fox-grapes.jpg" alt="Stop motion fox and grapes project"></div>');
  const shots = [...projectShots.querySelectorAll('.shot')];
  shots.forEach((shot, index) => {
    shot.dataset.project = projectNames[index];
    const label = document.createElement('span');
    label.className = 'shot-label';
    label.dataset.en = projectNames[index];
    label.dataset.fa = projectNamesFa[index];
    label.textContent = label.dataset.en;
    shot.appendChild(label);
  });
  let activeShot = 0;
  const setActiveShot = index => {
    activeShot = (index + shots.length) % shots.length;
    shots.forEach((shot, shotIndex) => shot.classList.toggle('is-active', shotIndex === activeShot));
  };
  const syncProjectScroll = () => {
    const maxScroll = Math.max(1, projectShots.scrollHeight - projectShots.clientHeight);
    const progress = Math.max(0, Math.min(0.999, projectShots.scrollTop / maxScroll));
    setActiveShot(Math.min(shots.length - 1, Math.floor(progress * shots.length)));
  };
  projectShots.addEventListener('wheel', event => event.stopPropagation(), { passive: true });
  projectShots.addEventListener('scroll', syncProjectScroll, { passive: true });
  syncProjectScroll();
}

const intro = document.querySelector('.intro');
if (intro) {
  const banner = document.createElement('div');
  banner.className = 'hero-preview';
  banner.setAttribute('aria-hidden', 'true');
  const clips = [0, 1].map(() => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = 'assets/hero-preview.mp4#t=6';
    banner.append(video);
    return video;
  });
  intro.before(banner);
  let current = clips[0];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const play = () => {
    if (!reduced.matches && !document.hidden) current.play().catch(() => {});
    else current.pause();
  };
  for (const clip of clips) {
    const switchClip = () => {
      if (clip !== current) return;
      current = clips.find(other => other !== clip);
      clips[1].style.opacity = current === clips[1] ? '1' : '0';
      play();
    };
    clip.addEventListener('timeupdate', () => {
      if (!clip.paused && clip.currentTime >= clip.duration - 1) switchClip();
    });
    clip.addEventListener('ended', switchClip);
    clip.addEventListener('error', () => banner.remove());
  }
  clips[1].addEventListener('transitionend', () => {
    const previous = clips.find(clip => clip !== current);
    previous.pause();
    previous.currentTime = 6;
  });
  document.addEventListener('visibilitychange', play);
  reduced.addEventListener('change', play);
  play();
}
const introCopy = intro?.querySelector('div');
const introText = intro?.querySelector(':scope > p');
if (intro && introCopy && introText) {
  introCopy.appendChild(introText);
  intro.classList.add('intro-stacked');
}

const chips = document.querySelector('.chips');
const skillIcons = {
  Photoshop:'https://cdn.simpleicons.org/adobephotoshop/31A8FF',
  Premiere:'https://cdn.simpleicons.org/adobepremierepro/EA77FF',
  Blender:'https://cdn.simpleicons.org/blender/E87D0D',
  Python:'https://cdn.simpleicons.org/python/3776AB',
  AI:'https://cdn.simpleicons.org/openai/FFFFFF',
  WordPress:'https://cdn.simpleicons.org/wordpress/21759B',
  'HTML / CSS':'https://cdn.simpleicons.org/html5/E34F26',
  'After Effects':'https://cdn.simpleicons.org/adobeaftereffects/9999FF',
  Audition:'https://cdn.simpleicons.org/adobeaudition/9999FF'
};
if (chips) {
  chips.querySelectorAll('span').forEach(chip => {
    const label = chip.textContent.trim();
    const icon = skillIcons[label];
    const adobeBadge = { Photoshop:'Ps', Premiere:'Pr', 'After Effects':'Ae', Audition:'Au' }[label];
    const labelNode = document.createElement('span');
    labelNode.textContent = label;
    if (label === 'AI') {
      const robot = document.createElement('span');
      robot.className = 'skill-robot';
      robot.textContent = '🤖';
      chip.replaceChildren(robot, labelNode);
    } else if (adobeBadge) {
      const badge = document.createElement('b');
      badge.className = `skill-icon adobe-badge adobe-${adobeBadge.toLowerCase()}`;
      badge.textContent = adobeBadge;
      chip.replaceChildren(badge, labelNode);
    } else if (icon) {
      const logo = document.createElement('img');
      logo.className = 'skill-logo';
      logo.src = icon;
      logo.alt = '';
      logo.setAttribute('aria-hidden', 'true');
      logo.addEventListener('error', () => {
        const badge = document.createElement('b');
        badge.className = 'skill-icon';
        badge.textContent = label.slice(0, 2);
        logo.replaceWith(badge);
      }, { once: true });
      setTimeout(() => {
        if (!logo.complete || logo.naturalWidth === 0) logo.dispatchEvent(new Event('error'));
      }, 1200);
      chip.replaceChildren(logo, labelNode);
    } else {
      const badge = document.createElement('b');
      badge.className = 'skill-icon';
      badge.textContent = label.slice(0, 2);
      chip.replaceChildren(badge, labelNode);
    }
  });
  const chipSet = document.createElement('div');
  chipSet.className = 'chip-set';
  while (chips.firstChild) chipSet.appendChild(chips.firstChild);
  const chipSetClone = chipSet.cloneNode(true);
  chips.replaceChildren(chipSet, chipSetClone);
  const skillsStart = performance.now();
  const animateSkillsLoop = now => {
    const cycleWidth = chipSet.getBoundingClientRect().width;
    if (cycleWidth > 0) {
      const distance = ((now - skillsStart) * 0.0275) % cycleWidth;
      chips.style.transform = `translate3d(${-distance}px,0,0)`;
    }
    requestAnimationFrame(animateSkillsLoop);
  };
  requestAnimationFrame(animateSkillsLoop);
}

const skillsCard = document.querySelector('.skills-card');
if (skillsCard && chips) {
  const serviceTicker = document.createElement('div');
  serviceTicker.className = 'service-ticker';
  serviceTicker.innerHTML = `<div class="service-track"><span data-en="Industrial Ads" data-fa="تیزر صنعتی">Industrial Ads</span><span data-en="Photography" data-fa="عکاسی">Photography</span><span data-en="Editing" data-fa="تدوین">Editing</span><span data-en="Animation" data-fa="انیمیشن">Animation</span><span data-en="Websites" data-fa="ساخت سایت">Websites</span><span data-en="Workflow" data-fa="ورک‌فلو">Workflow</span></div>`;
  skillsCard.insertBefore(serviceTicker, chips);
  const track = serviceTicker.querySelector('.service-track');
  const serviceSet = document.createElement('div');
  serviceSet.className = 'service-set';
  while (track.firstChild) serviceSet.appendChild(track.firstChild);
  const serviceSetClone = serviceSet.cloneNode(true);
  track.replaceChildren(serviceSet, serviceSetClone);
}

const aboutPhoto = document.querySelector('.about-photo');
if (aboutPhoto) {
  const aboutImages = ['about-1.png', 'about-2.jpg', 'about-3.png', 'about-4.jpg'];
  aboutPhoto.innerHTML = `<div class="about-carousel" aria-label="About photos">${aboutImages.map((image, index) => `<img class="about-slide" src="assets/about/${image}" alt="Seyed Sajjad Tousi photo ${index + 1}">`).join('')}</div>`;
  const carousel = aboutPhoto.querySelector('.about-carousel');
  const dragHint = document.createElement('span');
  dragHint.className = 'drag-hint';
  dragHint.dataset.en = 'Click or drag';
  dragHint.dataset.fa = 'کلیک یا بکشید';
  dragHint.textContent = 'Click or drag';
  carousel.appendChild(dragHint);
  let hintDismissed = false;
  let hintTimer;
  dragHint.classList.add('is-hidden');
  carousel.addEventListener('mouseenter', () => {
    if (hintDismissed) return;
    clearTimeout(hintTimer);
    dragHint.classList.remove('is-hidden');
    hintTimer = window.setTimeout(() => dragHint.classList.add('is-hidden'), 1800);
  });
  const updateSlides = () => {
    carousel.querySelectorAll('.about-slide').forEach((slide, index) => {
      slide.style.setProperty('--slide-index', index);
      slide.style.zIndex = 10 - index;
    });
  };
  const moveSlide = direction => {
    if (carousel.classList.contains('is-animating')) return;
    const activeSlide = carousel.firstElementChild;
    carousel.classList.add('is-animating');
    activeSlide.classList.add(direction < 0 ? 'slide-out-left' : 'slide-out-right');
    window.setTimeout(() => {
      if (direction < 0) carousel.appendChild(activeSlide);
      else carousel.insertBefore(carousel.lastElementChild, activeSlide);
      activeSlide.classList.remove('slide-out-left', 'slide-out-right');
      carousel.classList.remove('is-animating');
      updateSlides();
    }, 320);
  };
  carousel.querySelectorAll('.about-slide').forEach(slide => { slide.draggable = false; });
  let pointerStart = 0;
  let pointerDelta = 0;
  let wasDragged = false;
  const endDrag = event => {
    if (!carousel.classList.contains('is-dragging')) return;
    pointerDelta = event.clientX - pointerStart;
    carousel.classList.remove('is-dragging');
    carousel.releasePointerCapture?.(event.pointerId);
    if (Math.abs(pointerDelta) > 24) {
      wasDragged = true;
      moveSlide(pointerDelta < 0 ? -1 : 1);
    }
  };
  carousel.addEventListener('pointerdown', event => {
    event.preventDefault();
    hintDismissed = true;
    dragHint.classList.add('is-hidden');
    pointerStart = event.clientX;
    pointerDelta = 0;
    wasDragged = false;
    carousel.setPointerCapture(event.pointerId);
    carousel.classList.add('is-dragging');
  });
  carousel.addEventListener('pointermove', event => {
    if (!carousel.classList.contains('is-dragging')) return;
    pointerDelta = event.clientX - pointerStart;
    carousel.style.setProperty('--drag-x', `${pointerDelta}px`);
  });
  carousel.addEventListener('pointerup', endDrag);
  carousel.addEventListener('pointercancel', endDrag);
  carousel.addEventListener('click', () => { if (!wasDragged) moveSlide(-1); wasDragged = false; });
  updateSlides();
}

const contactSection = document.querySelector('#contact');
if (false && contactSection) {
  const showcase = document.createElement('section');
  showcase.className = 'projects-showcase';
  showcase.id = 'project-showcase';
  showcase.innerHTML = `
    <div class="showcase-heading"><div><span class="kicker">04 / WORK</span><h2 data-en="Featured Projects" data-fa="پروژه‌های منتخب">Featured Projects</h2></div><p class="showcase-subtitle" data-en="A few websites and social projects I worked on." data-fa="چند نمونه از سایت‌ها و پروژه‌های شبکه‌های اجتماعی که روی آن‌ها کار کرده‌ام.">A few websites and social projects I worked on.</p></div>
    <div class="showcase-grid">
      <a class="showcase-card" href="https://front.marmonite.com/" target="_blank" rel="noreferrer"><div class="showcase-visual marmonite"><div class="laptop"><div class="screen"><small>MARMONITE</small><strong>Natural<br>surfaces.</strong><i></i></div><div class="base"></div></div></div><div class="showcase-info"><small data-en="WEBSITE" data-fa="وب‌سایت">WEBSITE</small><h3>Marmonite</h3><p data-en="A modern website for a natural stone and surfaces brand." data-fa="وب‌سایتی مدرن برای برند سنگ و سطوح ساختمانی.">A modern website for a natural stone and surfaces brand.</p><b>Visit website ↗</b></div></a>
      <a class="showcase-card" href="https://www.arkasadr.com/" target="_blank" rel="noreferrer"><div class="showcase-visual arka"><div class="laptop"><div class="screen"><small>ARKA TAJHIZ SADR</small><strong>Heat<br>transfer.</strong><i></i></div><div class="base"></div></div></div><div class="showcase-info"><small data-en="WEBSITE" data-fa="وب‌سایت">WEBSITE</small><h3>Arka Tajhiz Sadr</h3><p data-en="An industrial website for heat exchangers, engineering and technical services." data-fa="وب‌سایت صنعتی برای مبدل‌های حرارتی، مهندسی و خدمات فنی.">An industrial website for heat exchangers, engineering and technical services.</p><b>Visit website ↗</b></div></a>
      <a class="showcase-card" href="https://www.instagram.com/mplcompact/" target="_blank" rel="noreferrer"><div class="showcase-visual instagram mpl"><div class="phone-mock"><div class="phone-screen"><span>mplcompact</span><div class="social-post post-one"></div><div class="social-post post-two"></div></div></div></div><div class="showcase-info"><small data-en="INSTAGRAM PAGE" data-fa="پیج اینستاگرام">INSTAGRAM PAGE</small><h3>MPL Compact</h3><p data-en="A visual social media presence for compact and modern spaces." data-fa="حضور بصری در شبکه‌های اجتماعی برای فضاهای مدرن و کم‌جا.">A visual social media presence for compact and modern spaces.</p><b>Open Instagram ↗</b></div></a>
      <a class="showcase-card" href="https://www.instagram.com/arka_tajhiz_sadr/" target="_blank" rel="noreferrer"><div class="showcase-visual instagram arka-social"><div class="phone-mock"><div class="phone-screen"><span>arka_tajhiz_sadr</span><div class="social-post post-one"></div><div class="social-post post-two"></div></div></div></div><div class="showcase-info"><small data-en="INSTAGRAM PAGE" data-fa="پیج اینستاگرام">INSTAGRAM PAGE</small><h3>Arka Tajhiz Sadr</h3><p data-en="Industrial content and product communication for an engineering brand." data-fa="محتوای صنعتی و معرفی محصولات برای یک برند مهندسی.">Industrial content and product communication for an engineering brand.</p><b>Open Instagram ↗</b></div></a>
    </div>`;
  const bento = document.querySelector('.bento');
  if (bento) bento.before(showcase);
  else contactSection.before(showcase);
  document.querySelector('.sidebar nav a[href="#projects"]')?.setAttribute('href', '#project-showcase');
  document.querySelector('#projects')?.addEventListener('click', () => showcase.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

const translations = {
  en: {nav:['Home','About','Career','Projects','Achievements','Contact'],name:'Seyed Sajjad Tousi',handle:'@sajjadtousi',request:'Request CV',rights:'© 2026. All rights reserved.',greeting:"Hi, I'm Seyed Sajjad Tousi",role:'Graphic Designer, Photographer & Creative Developer',place:'Based in Iran',intro:'I create promotional videos, edit videos, build websites, and produce AI-powered content for businesses that want to look more professional.',explore:'Take a look at my projects, experience, and skills.',projectTitle:'Projects<br>Showcase',projectText:'A selection of real visual and digital projects built to solve real problems.',aboutTitle:'About Me',aboutText:'Who I am and what I do.',skillsTitle:'Skills & Tools',skillsText:'Covering visual, creative,<br>and digital technologies.',achievementsTitle:'Achievements',achievementsText:'Milestones from study, projects, and creative work.',careerTitle:'Career',careerText:'My professional journey and creative experience.',testimonialsTitle:'Testimonials',testimonialsText:'What clients, mentors and collaborators say about working with me.',contactTitle:"Let's create something meaningful."},
  fa: {nav:['خانه','درباره من','مسیر حرفه‌ای','پروژه‌ها','دستاوردها','تماس'],name:'سید سجاد طوسی',handle:'@sajjadtousi',request:'دریافت رزومه',rights:'© ۲۰۲۶. تمامی حقوق محفوظ است.',greeting:'سلام، من سید سجاد طوسی هستم',role:'طراح گرافیک، عکاس و خالق دیجیتال',place:'ایران',intro:'برای کسب‌وکارها تیزر تبلیغاتی می‌سازم، ویدئو تدوین می‌کنم، سایت طراحی می‌کنم و با هوش مصنوعی محتوای جذاب تولید می‌کنم تا حرفه‌ای‌تر دیده شوند.',explore:'اینجا می‌توانید پروژه‌ها، تجربه‌ها و مهارت‌های من را ببینید.',projectTitle:'نمایش<br>پروژه‌ها',projectText:'منتخبی از پروژه‌های واقعی تصویری و دیجیتال برای حل مسائل واقعی.',aboutTitle:'درباره من',aboutText:'من چه کسی هستم و چه کاری انجام می‌دهم.',skillsTitle:'مهارت‌ها و ابزارها',skillsText:'پوشش‌دهنده فناوری‌های تصویری، خلاقانه<br>و دیجیتال.',achievementsTitle:'دستاوردها',achievementsText:'مراحلی از تحصیل، پروژه‌ها و فعالیت‌های خلاقانه.',careerTitle:'مسیر حرفه‌ای',careerText:'مسیر کاری و تجربه‌های خلاقانه من.',testimonialsTitle:'توصیه‌نامه‌ها',testimonialsText:'مشتری‌ها، مربی‌ها و همکاران درباره همکاری با من چه می‌گویند.',contactTitle:'بیایید چیزی معنادار خلق کنیم.'}
};
translations.en.contactTitle = 'Have a project in mind? Let’s work together.';
translations.fa.contactTitle = 'پروژه‌ای داری؟ با هم اجراش کنیم.';

let activeLanguage = 'en';
const setText = (selector, value, html = false) => {
  const node = document.querySelector(selector);
  if (!node) return;
  node[html ? 'innerHTML' : 'textContent'] = value;
};
const setLanguage = language => {
  activeLanguage = language;
  const t = translations[language];
  document.documentElement.lang = language === 'fa' ? 'fa' : 'en';
  // Keep the dashboard geometry LTR in both languages; only Persian copy is right-aligned.
  document.documentElement.dir = 'ltr';
  document.body.classList.toggle('persian', language === 'fa');
  document.querySelectorAll('.lang').forEach(button => button.classList.toggle('active', button.textContent.trim().toLowerCase() === language));
  const nav = document.querySelectorAll('.sidebar nav a');
  nav.forEach((item, index) => { if (item.lastChild && t.nav[index]) item.lastChild.textContent = t.nav[index]; });
  const profileName = document.querySelector('.profile h2');
  if (profileName?.childNodes[0]) profileName.childNodes[0].textContent = `${t.name} `;
  const cv = document.querySelector('.cv');
  if (cv?.childNodes[1]) cv.childNodes[1].textContent = t.request;
  setText('.sidebar-footer p', t.rights);
  setText('.intro h1', t.greeting);
  setText('.role', `<span>▸</span> ${t.role} <i>⌖</i> ${t.place}`, true);
  setText('.intro p', t.intro);
  setText('.explore', t.explore);
  document.querySelectorAll('.service-ticker [data-en]').forEach(item => { item.textContent = item.dataset[language === 'fa' ? 'fa' : 'en']; });
  document.querySelectorAll('.drag-hint[data-en]').forEach(item => { item.textContent = item.dataset[language === 'fa' ? 'fa' : 'en']; });
  setText('.projects-card h3', t.projectTitle, true);
  setText('.projects-card .card-copy p', t.projectText);
  setText('.about-card h3', t.aboutTitle);
  setText('.about-card p', t.aboutText);
  setText('.skills-card h3', t.skillsTitle);
  setText('.skills-card p', t.skillsText, true);
  setText('.achievements-card h3', t.achievementsTitle);
  setText('.achievements-card p', t.achievementsText);
  setText('.career-card h3', t.careerTitle);
  setText('.career-card p', t.careerText);
  setText('.testimonials-card h3', t.testimonialsTitle);
  setText('.testimonials-card>p', t.testimonialsText);
  setText('.contact h2', t.contactTitle);
  document.querySelectorAll('[data-en][data-fa]').forEach(item => {
    item.textContent = item.dataset[language === 'fa' ? 'fa' : 'en'];
  });
};
const languageButtons = document.querySelectorAll('.lang');
if (languageButtons[1]) languageButtons[1].textContent = 'FA';
languageButtons.forEach(button => button.addEventListener('click', () => setLanguage(button.textContent.trim().toLowerCase() === 'fa' ? 'fa' : 'en')));
const testimonialModal = document.createElement('div');
testimonialModal.className = 'testimonial-modal';
testimonialModal.hidden = true;
testimonialModal.innerHTML = `<div class="testimonial-backdrop" data-close></div><section class="testimonial-dialog" role="dialog" aria-modal="true" aria-labelledby="testimonial-modal-title"><button class="testimonial-dialog-close" type="button" aria-label="Close" data-close>×</button><div class="testimonial-dialog-head"><span class="avatar" id="testimonial-modal-avatar">S</span><div><h3 id="testimonial-modal-title"></h3><p id="testimonial-modal-role"></p></div></div><div class="testimonial-dialog-body"><p id="testimonial-modal-p1"></p><p id="testimonial-modal-p2"></p><p id="testimonial-modal-p3"></p></div><div class="testimonial-dialog-footer"><span id="testimonial-modal-meta"></span><button type="button" data-close></button></div></section>`;
document.body.appendChild(testimonialModal);
const testimonialData = [
  { avatar:'S', title:['Creative Client','مشتری خلاق'], role:['Client · Creative project','مشتری · پروژه خلاقانه'], paragraphs:[['Sajjad brought a thoughtful visual eye and real ownership to every project.','سجاد در هر پروژه نگاه تصویری دقیق و مسئولیت‌پذیری واقعی خودش را نشان داد.'],['He understood the brief quickly, turned ideas into clear visuals, and kept the process focused from start to finish.','او خیلی سریع نیاز پروژه را فهمید، ایده‌ها را به تصویرهای واضح تبدیل کرد و روند کار را منظم نگه داشت.'],['The result felt polished, useful, and true to the character of the brand.','نتیجه نهایی حرفه‌ای، کاربردی و هماهنگ با شخصیت برند بود.']] },
  { avatar:'A', title:['Arka Tajhiz Sadr','آرکا تجهیز صدر'], role:['Client · Website project','مشتری · پروژه سایت'], paragraphs:[['He turned a technical business into a clear, modern website that feels easy to trust.','او یک کسب‌وکار فنی را به سایتی مدرن و قابل‌اعتماد تبدیل کرد که استفاده از آن راحت است.'],['The visual direction and structure made our services much easier to understand.','هدایت بصری و ساختار سایت باعث شد خدمات ما خیلی واضح‌تر دیده شوند.'],['The result gave our brand a stronger and more professional online presence.','نتیجه نهایی حضور آنلاین برند ما را حرفه‌ای‌تر و قدرتمندتر کرد.']] },
  { avatar:'M', title:['Marmonite Team','تیم مارمونایت'], role:['Client · Brand project','مشتری · پروژه برند'], paragraphs:[['Sajjad captured the character of our brand through strong visuals and a refined sense of detail.','سجاد شخصیت برند ما را با تصاویر قوی و توجهی دقیق به جزئیات به‌خوبی نشان داد.'],['He was organized, responsive, and genuinely invested in making the work better.','او منظم، پاسخ‌گو و واقعاً در بهتر شدن نتیجه کار همراه ما بود.'],['The final visuals made our products feel more memorable and premium.','تصاویر نهایی باعث شد محصولات ما ماندگارتر و حرفه‌ای‌تر دیده شوند.']] },
  { avatar:'T', title:['Tesco Game','تسکو گیم'], role:['Client · Commercial video','مشتری · ویدیوی تبلیغاتی'], paragraphs:[['He translated our idea into a lively visual concept with a clear message.','او ایده ما را به یک کانسپت تصویری پرانرژی با پیامی واضح تبدیل کرد.'],['The editing, pacing, and creative details kept the audience engaged.','تدوین، ریتم و جزئیات خلاقانه باعث شد مخاطب تا پایان درگیر بماند.'],['The final piece felt fresh, playful, and ready to share.','خروجی نهایی تازه، سرگرم‌کننده و آماده انتشار بود.']] },
  { avatar:'P', title:['Project Collaborator','همکار پروژه'], role:['Collaborator · Media project','همکار · پروژه رسانه‌ای'], paragraphs:[['Working with Sajjad was easy because he listened carefully and communicated clearly throughout the project.','همکاری با سجاد راحت بود چون با دقت گوش می‌داد و در تمام مسیر شفاف ارتباط برقرار می‌کرد.'],['He handled the visual direction, editing, and delivery with strong attention to detail.','او هدایت تصویری، تدوین و تحویل کار را با دقت زیادی انجام داد.'],['He is a dependable creative partner and a valuable part of any production team.','سجاد یک همکار خلاق قابل‌اعتماد و عضو ارزشمند هر تیم تولیدی است.']] },
  { avatar:'R', title:['Photography Mentor','استاد عکاسی'], role:['Mentor · Photography course','استاد · دوره عکاسی'], paragraphs:[['Sajjad approaches photography with curiosity, patience, and a strong eye for composition.','سجاد با کنجکاوی، صبر و نگاه دقیق به ترکیب‌بندی سراغ عکاسی می‌رود.'],['He keeps learning and brings the same care into every visual project he creates.','او همیشه در حال یادگیری است و همین دقت را در هر پروژه تصویری به کار می‌گیرد.'],['His growth as a visual storyteller is clear in both his process and his results.','رشد او به‌عنوان یک روایتگر تصویری هم در روند کار و هم در نتیجه نهایی کاملاً دیده می‌شود.']] }
];
const quoteText = (values) => values[activeLanguage === 'fa' ? 1 : 0];
const quoteMarkup = (item, index, isLoopCopy = false) => `<div class="quote" data-testimonial-index="${index}"${isLoopCopy ? ' data-loop-copy="true"' : ''}><b><span class="avatar${index % 2 ? ' alt' : ''}">${item.avatar}</span><span class="quote-name" data-en="${item.title[0]}" data-fa="${item.title[1]}">${quoteText(item.title)}</span></b><p data-en="${item.paragraphs[0][0]}" data-fa="${item.paragraphs[0][1]}">${quoteText(item.paragraphs[0])}</p><small data-en="${item.role[0]}" data-fa="${item.role[1]}">${quoteText(item.role)}</small></div>`;
const renderTestimonials = () => {
  const quotes = document.querySelector('.testimonials-card .quotes');
  if (!quotes) return;
  const firstSet = testimonialData.map((item, index) => quoteMarkup(item, index)).join('');
  const loopSet = testimonialData.map((item, index) => quoteMarkup(item, index, true)).join('');
  quotes.innerHTML = `<div class="quotes-track">${firstSet}${loopSet}</div>`;
};
renderTestimonials();
const testimonialField = (id, values) => {
  const node = testimonialModal.querySelector(`#${id}`);
  node.dataset.en = values[0];
  node.dataset.fa = values[1];
  node.textContent = values[activeLanguage === 'fa' ? 1 : 0];
};
const openTestimonial = index => {
  const item = testimonialData[index];
  testimonialModal.querySelector('#testimonial-modal-avatar').textContent = item.avatar;
  testimonialField('testimonial-modal-title', item.title);
  testimonialField('testimonial-modal-role', item.role);
  testimonialField('testimonial-modal-p1', item.paragraphs[0]);
  testimonialField('testimonial-modal-p2', item.paragraphs[1]);
  testimonialField('testimonial-modal-p3', item.paragraphs[2]);
  testimonialField('testimonial-modal-meta', ['Client experience','بازخورد مشتری']);
  const closeLabel = testimonialModal.querySelector('[data-close]:last-child');
  closeLabel.dataset.en = 'Close';
  closeLabel.dataset.fa = 'بستن';
  closeLabel.textContent = activeLanguage === 'fa' ? 'بستن' : 'Close';
  testimonialModal.hidden = false;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => testimonialModal.classList.add('is-open'));
};
const closeTestimonial = () => {
  testimonialModal.classList.remove('is-open');
  document.body.classList.remove('modal-open');
  setTimeout(() => { if (!testimonialModal.classList.contains('is-open')) testimonialModal.hidden = true; }, 420);
};
testimonialModal.querySelectorAll('[data-close]').forEach(control => control.addEventListener('click', closeTestimonial));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !testimonialModal.hidden) closeTestimonial(); });
document.querySelectorAll('.testimonials-card .quote').forEach((quote, index) => {
  const testimonialIndex = Number(quote.dataset.testimonialIndex || index) % testimonialData.length;
  quote.setAttribute('role', 'button');
  if (!quote.dataset.loopCopy) quote.setAttribute('tabindex', '0');
  quote.setAttribute('aria-label', 'Open testimonial details');
  quote.addEventListener('click', () => openTestimonial(testimonialIndex));
  if (!quote.dataset.loopCopy) quote.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openTestimonial(testimonialIndex); } });
});
setLanguage('en');

const scrollbar = document.createElement('div');
scrollbar.className = 'custom-scrollbar';
const scrollbarThumb = document.createElement('span');
scrollbarThumb.className = 'custom-scrollbar-thumb';
scrollbar.appendChild(scrollbarThumb);
document.body.appendChild(scrollbar);

const updateScrollbar = () => {
  const viewport = window.innerHeight;
  const pageHeight = document.documentElement.scrollHeight;
  const trackHeight = scrollbar.clientHeight;
  const thumbHeight = Math.max(44, trackHeight * viewport / pageHeight);
  const maxScroll = Math.max(1, pageHeight - viewport);
  const maxThumbTop = Math.max(0, trackHeight - thumbHeight);
  scrollbarThumb.style.height = `${thumbHeight}px`;
  scrollbarThumb.style.transform = `translateY(${maxThumbTop * window.scrollY / maxScroll}px)`;
};
let scrollTimer;
const showScrollbarGlow = () => {
  scrollbar.classList.add('is-scrolling');
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => scrollbar.classList.remove('is-scrolling'), 520);
  updateScrollbar();
};
window.addEventListener('scroll', showScrollbarGlow, { passive: true });
window.addEventListener('resize', updateScrollbar);
requestAnimationFrame(updateScrollbar);

const revealItems = document.querySelectorAll('.card, .intro > div, .intro > p, .contact');
revealItems.forEach((item, index) => {
  item.classList.add('reveal-item');
  item.style.transitionDelay = `${Math.min(index * 55, 330)}ms`;
});
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealItems.forEach(item => revealObserver.observe(item));
