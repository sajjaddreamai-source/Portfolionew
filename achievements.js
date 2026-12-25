const themeToggle = document.querySelector('#themeToggle');
themeToggle?.addEventListener('click', () => document.body.classList.toggle('dark'));

const translations = {
  en: { nav:['Home','About','Career','Projects','Achievements','Contact'], name:'Seyed Sajjad Tousi', request:'Request CV', rights:'© 2026. All rights reserved.' },
  fa: { nav:['خانه','درباره من','مسیر حرفه‌ای','پروژه‌ها','دستاوردها','تماس'], name:'سید سجاد طوسی', request:'دریافت رزومه', rights:'© ۲۰۲۶. تمامی حقوق محفوظ است.' }
};

const setLanguage = language => {
  const t = translations[language];
  document.documentElement.lang = language === 'fa' ? 'fa' : 'en';
  document.documentElement.dir = 'ltr';
  document.body.classList.toggle('persian', language === 'fa');
  document.querySelectorAll('.lang').forEach(button => button.classList.toggle('active', button.dataset.language === language));
  document.querySelectorAll('.sidebar nav a').forEach((item, index) => { item.lastChild.textContent = t.nav[index]; });
  document.querySelector('.profile h2').childNodes[0].textContent = `${t.name} `;
  document.querySelector('.cv').childNodes[1].textContent = t.request;
  document.querySelector('.sidebar-footer p').textContent = t.rights;
  document.querySelectorAll('[data-en][data-fa]').forEach(item => { item.textContent = item.dataset[language === 'fa' ? 'fa' : 'en']; });
};

document.querySelectorAll('.lang').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.language)));
setLanguage('en');
