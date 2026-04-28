// Mobile nav toggle + close on link click + active link highlight on scroll
const navToggle = document.getElementById('nav-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const iconOpen = document.getElementById('icon-open');
const iconClose = document.getElementById('icon-close');
const navLinks = document.querySelectorAll('nav a.nav-link');
const mobileLinks = document.querySelectorAll('#mobile-menu a.nav-link');
const navUnderline = document.getElementById('nav-underline');
const navDesktop = document.querySelector('nav');

navToggle && navToggle.addEventListener('click', () => {
  const isHidden = mobileMenu.classList.toggle('hidden');
  navToggle.setAttribute('aria-expanded', String(!isHidden));
  iconOpen.classList.toggle('hidden');
  iconClose.classList.toggle('hidden');
});

const closeMobileMenu = () => {
  if (!mobileMenu.classList.contains('hidden')) {
    mobileMenu.classList.add('hidden');
    navToggle.setAttribute('aria-expanded', 'false');
    iconOpen.classList.remove('hidden');
    iconClose.classList.add('hidden');
  }
};

// Close mobile menu when any link is clicked
[...navLinks, ...mobileLinks].forEach(link => {
  link.addEventListener('click', e => {
    closeMobileMenu();
    // For home link, scroll to top smoothly
    if (link.getAttribute('href') === '#home') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
});

// Active link highlighting on scroll using IntersectionObserver
const sections = document.querySelectorAll('main section[id], section[id]');
const observerOptions = {
  root: null,
  rootMargin: '0px 0px -40% 0px',
  threshold: 0.2,
};

const updateUnderline = target => {
  if (!navUnderline || !navDesktop) return;
  // underline only active on desktop width
  if (window.innerWidth < 768) {
    navUnderline.style.width = '0';
    navUnderline.style.opacity = '0';
    return;
  }

  if (!target) {
    navUnderline.style.width = '0';
    navUnderline.style.opacity = '0';
    return;
  }

  // ensure visible
  navUnderline.classList.remove('hidden');
  navUnderline.style.opacity = '1';

  // Use offsetLeft / offsetWidth for accurate position relative to nav
  const left = target.offsetLeft;
  navUnderline.style.left = left + 'px';
  navUnderline.style.width = target.offsetWidth + 'px';
};

const setActiveLink = id => {
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
  });
  updateUnderline(document.querySelector('nav a.nav-link.active'));
};

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      setActiveLink(entry.target.id);
    }
  });
}, observerOptions);

sections.forEach(section => observer.observe(section));

// set initial active based on location hash or first section
if (location.hash) {
  setActiveLink(location.hash.replace('#', ''));
} else if (sections[0]) {
  setActiveLink(sections[0].id);
}

// Hover behavior: move underline to hovered link, then back to active
navLinks.forEach(link => {
  link.addEventListener('mouseenter', e => updateUnderline(e.currentTarget));
  link.addEventListener('mouseleave', () => updateUnderline(document.querySelector('nav a.nav-link.active')));
});

const updateActiveUnderline = () => {
  updateUnderline(document.querySelector('nav a.nav-link.active'));
};

// Recompute underline position on resize
window.addEventListener('resize', updateActiveUnderline);

// Toggle nav-wrap scrolled state (only change navigation appearance, not header/hero)
const navWrap = document.getElementById('nav-wrap');
const headerEl = document.querySelector('section#home');
const header = document.querySelector('header');
const toggleNavScrolled = () => {
  if (!navWrap || !headerEl) return;
  // threshold for when nav should become transparent (fraction of header height)
  const threshold = Math.max(40, headerEl.offsetHeight / 6);

  if (window.scrollY > threshold) {
    navWrap.classList.add('scrolled');
    navWrap.classList.add('nav-compact');
    header.classList.add('scrolled');
  } else {
    navWrap.classList.remove('scrolled');
    navWrap.classList.remove('nav-compact');
    header.classList.remove('scrolled');
  }
};

window.addEventListener('scroll', toggleNavScrolled);

// Initialize
toggleNavScrolled();
setTimeout(updateActiveUnderline, 100);

// Remove hash from URL after navigating to internal anchors
(function() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (!el) return; // allow default if target doesn't exist

      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth' });

      if (typeof closeMobileMenu === 'function') closeMobileMenu();

      // Remove hash without adding history entry
      history.replaceState(null, '', window.location.pathname + window.location.search);
    });
  });

  // If page loaded with a hash, scroll to it then remove hash
  if (location.hash) {
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }
})();

// AI chatbot widget with local fallback
(function() {
  const toggle = document.getElementById('chatbot-toggle');
  const panel = document.getElementById('chatbot-panel');
  const close = document.getElementById('chatbot-close');
  const messages = document.getElementById('chatbot-messages');
  const form = document.getElementById('chatbot-form');
  const input = document.getElementById('chatbot-input');
  const quickReplies = document.getElementById('chatbot-quick-replies');

  if (!toggle || !panel || !messages || !form || !input) return;

  const whatsappUrl = 'https://wa.me/6288225335455';
  const responses = {
    harga: 'Harga pembuatan website mulai dari Landing Page Rp 750.000, Website Profil Bisnis Rp 1.500.000, dan Web Aplikasi Rp 3.500.000. Harga final menyesuaikan fitur, jumlah halaman, domain, dan hosting.',
    layanan: 'Layanan Bimatech meliputi service komputer, service laptop, pembuatan website, dan web aplikasi seperti dashboard, sistem kasir, pendataan, booking, atau admin panel.',
    kontak: `Anda bisa menghubungi kami lewat WhatsApp: <a href="${whatsappUrl}" target="_blank" rel="noopener">Chat Bimatech</a>, email bimatech85@gmail.com, atau datang ke Perum Malangjiwan Indah 1 no 43, Colomadu - Karanganyar, Surakarta.`,
    website: 'Untuk website, kami bisa membuat landing page, company profile, katalog usaha, website UMKM, portofolio, sampai web aplikasi custom.',
    laptop: 'Untuk laptop, kami bantu pengecekan laptop lemot, error sistem, instal ulang, upgrade storage, dan pemeriksaan kerusakan hardware.',
    komputer: 'Untuk komputer, kami menangani instalasi software, optimasi performa, perbaikan hardware, dan kendala komputer kerja.',
    default: `Saya bisa bantu informasi layanan, harga, dan kontak. Untuk konsultasi detail, silakan lanjut lewat <a href="${whatsappUrl}" target="_blank" rel="noopener">WhatsApp Bimatech</a>.`,
  };

  const escapeHtml = text => text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  const addMessage = (content, type = 'bot') => {
    const bubble = document.createElement('div');
    bubble.className = `chat-message ${type}`;
    bubble.innerHTML = content;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  };

  const getResponse = text => {
    const normalized = text.toLowerCase();

    if (normalized.includes('harga') || normalized.includes('biaya') || normalized.includes('paket')) return responses.harga;
    if (normalized.includes('layanan') || normalized.includes('jasa')) return responses.layanan;
    if (normalized.includes('kontak') || normalized.includes('alamat') || normalized.includes('whatsapp') || normalized.includes('wa')) return responses.kontak;
    if (normalized.includes('website') || normalized.includes('landing') || normalized.includes('aplikasi') || normalized.includes('web')) return responses.website;
    if (normalized.includes('laptop')) return responses.laptop;
    if (normalized.includes('komputer') || normalized.includes('pc')) return responses.komputer;

    return responses.default;
  };

  const askAi = async message => {
    const response = await fetch('api/chat.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.reply) {
      throw new Error(data.error || 'AI reply failed');
    }

    return data.reply;
  };

  const replyToUser = async message => {
    const typing = addMessage('Bimatech Assistant sedang mengetik...', 'bot typing');

    try {
      const reply = await askAi(message);
      typing.remove();
      addMessage(escapeHtml(reply).replace(/\n/g, '<br>'));
    } catch (error) {
      typing.remove();
      addMessage(getResponse(message));
    }
  };

  const openChat = () => {
    panel.classList.remove('hidden');
    toggle.setAttribute('aria-expanded', 'true');
    setTimeout(() => input.focus(), 50);

    if (!messages.dataset.greeted) {
      addMessage('Halo, saya Bimatech Assistant. Mau tanya harga website, layanan service, atau kontak?');
      messages.dataset.greeted = 'true';
    }
  };

  const closeChat = () => {
    panel.classList.add('hidden');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    if (panel.classList.contains('hidden')) {
      openChat();
    } else {
      closeChat();
    }
  });

  close && close.addEventListener('click', closeChat);

  quickReplies && quickReplies.addEventListener('click', event => {
    const button = event.target.closest('[data-chat-option]');
    if (!button) return;

    const option = button.dataset.chatOption;
    const quickText = button.textContent;
    addMessage(quickText, 'user');
    replyToUser(quickText || option);
  });

  form.addEventListener('submit', event => {
    event.preventDefault();

    const value = input.value.trim();
    if (!value) return;

    addMessage(value, 'user');
    input.value = '';
    replyToUser(value);
  });
})();
