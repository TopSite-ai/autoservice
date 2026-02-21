// ===== Utilities
const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76;

let activeHeadingFlash = null;

// Подсвечиваем только блок [data-heading] внутри секции
function highlightHeading(section){
  if(!section) return;

  const heading = section.querySelector('[data-heading]');
  if(!heading) return;

  if(activeHeadingFlash && activeHeadingFlash !== heading){
    activeHeadingFlash.classList.remove('is-flashing');
  }

  heading.classList.add('is-flashing');
  activeHeadingFlash = heading;

  // 1.5 секунды
  setTimeout(()=> heading.classList.remove('is-flashing'), 1500);
}

function closeMobileMenu(){
  const panel = document.getElementById('mobilePanel');
  const burger = document.getElementById('burger');
  if(!panel || !burger) return;
  panel.classList.remove('is-open');
  burger.setAttribute('aria-expanded', 'false');
}

function scrollToId(id){
  const target = document.querySelector(id);
  if(!target) return;

  target.scrollIntoView({behavior:"smooth", block:"start"});
  setTimeout(()=> highlightHeading(target), 450);
}

// ===== Scroll buttons
document.querySelectorAll("[data-scroll]").forEach(btn=>{
  btn.addEventListener('click', () => {
    const id = btn.getAttribute("data-scroll");
    closeMobileMenu();
    scrollToId(id);
  });
});

// ===== Mobile menu
const burger = document.getElementById('burger');
const panel  = document.getElementById('mobilePanel');

if(burger && panel){
  burger.addEventListener('click', ()=>{
    const open = panel.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

// ===== Active nav (IntersectionObserver)
const navButtons = Array.from(document.querySelectorAll('nav .nav-btn'));
const sections = Array.from(document.querySelectorAll('section[id]'));

const mapBtnById = new Map(navButtons.map(b => [b.getAttribute('data-scroll'), b]));
function setActive(id){
  navButtons.forEach(b => b.classList.remove('is-active'));
  const btn = mapBtnById.get('#' + id);
  if(btn) btn.classList.add('is-active');
}

if(sections.length){
  const io = new IntersectionObserver((entries)=>{
    const visible = entries
      .filter(e=>e.isIntersecting)
      .sort((a,b)=>b.intersectionRatio - a.intersectionRatio)[0];
    if(visible) setActive(visible.target.id);
  }, {
    root:null,
    threshold:[0.25, 0.4, 0.6],
    rootMargin: `-${headerH}px 0px -40% 0px`
  });

  sections.forEach(s=>io.observe(s));
}

// ===== Form validation + fake submit
const form = document.getElementById('requestForm');
const submitBtn = document.getElementById('submitBtn');
const hint = document.getElementById('formHint');

function digitsCount(str){ return (str.match(/\d/g) || []).length; }
function setInvalid(fieldEl, invalid){
  if(!fieldEl) return;
  fieldEl.classList.toggle('invalid', !!invalid);
}

if(form){
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();

    const name = document.getElementById('name')?.value.trim() || "";
    const phone = document.getElementById('phone')?.value.trim() || "";
    const service = document.getElementById('service')?.value.trim() || "";
    const time = document.getElementById('time')?.value.trim() || "";
    const comment = document.getElementById('comment')?.value.trim() || "";

    const nameField = document.getElementById('name')?.closest('.field');
    const phoneField = document.getElementById('phone')?.closest('.field');
    const serviceField = document.getElementById('service')?.closest('.field');

    const nameBad = name.length < 2;
    const phoneBad = digitsCount(phone) < 7;
    const serviceBad = service === "";

    setInvalid(nameField, nameBad);
    setInvalid(phoneField, phoneBad);
    setInvalid(serviceField, serviceBad);

    if(nameBad || phoneBad || serviceBad){
      if(hint) hint.textContent = "Проверьте поля, отмеченные красным.";
      return;
    }

    if(submitBtn){
      submitBtn.disabled = true;
      submitBtn.textContent = "Отправляем...";
    }
    if(hint) hint.textContent = "Отправляем в Telegram…";

    try{
      const r = await fetch('/api/telegram', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({name, phone, service, time, comment})
      });

      const data = await r.json();

      if(!r.ok || !data.ok){
        throw new Error(data.error || data.description || 'Ошибка отправки');
      }

      if(hint) hint.textContent = "Готово! Заявка ушла в Telegram ✅";
      form.reset();

      const req = document.querySelector('#request');
      highlightHeading(req);
    }catch(err){
      if(hint) hint.textContent = "Ошибка: " + err.message;
    }finally{
      if(submitBtn){
        submitBtn.disabled = false;
        submitBtn.textContent = "Отправить";
      }
    }
  });
}

// ===== Footer year
const yearEl = document.getElementById('year');
if(yearEl) yearEl.textContent = new Date().getFullYear();
