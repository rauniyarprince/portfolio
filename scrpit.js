// Mobile menu toggle
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
if (menuBtn) {
  menuBtn.addEventListener('click', ()=> {
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!open));
    mobileMenu.style.display = open ? 'none' : 'block';
    mobileMenu.setAttribute('aria-hidden', String(open));
  });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e)=> {
    const href = a.getAttribute('href');
    if (href.length > 1) {
      e.preventDefault();
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({behavior:'smooth',block:'start'});
      }
      // close mobile menu
      if (window.innerWidth <= 820 && mobileMenu) {
        mobileMenu.style.display = 'none';
        menuBtn.setAttribute('aria-expanded','false');
        mobileMenu.setAttribute('aria-hidden','true');
      }
    }
  });
});

// Contact form submission (POST to backend)
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !message) {
      formStatus.textContent = 'कृपया सभी फ़ील्ड भरें।';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Sending…';
    formStatus.textContent = '';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name, email, message })
      });

      if (res.ok) {
        formStatus.textContent = 'Message sent — धन्यवाद! मैं जल्द संपर्क करूँगा।';
        contactForm.reset();
      } else {
        const data = await res.json();
        formStatus.textContent = data.error || 'कुछ गलत हुआ। बाद में फिर से कोशिश करें।';
      }
    } catch (err) {
      console.error(err);
      formStatus.textContent = 'Server से कनेक्ट नहीं हो पाया।';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send';
      setTimeout(()=> { formStatus.textContent = ''; }, 5000);
    }
  });
}

// Fill footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
