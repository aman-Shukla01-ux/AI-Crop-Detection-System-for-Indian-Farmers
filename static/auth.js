// Voice help on Login/Register pages (uses language selected on Home via localStorage)
const AUTH_HELP = {
  en: {
    register: 'To register, please fill your full name, email, password and confirm password.',
    login: 'To login, please enter your email and password.'
  },
  hi: {
    register: 'रजिस्टर करने के लिए अपना पूरा नाम, ईमेल, पासवर्ड और कन्फर्म पासवर्ड भरें।',
    login: 'लॉगिन करने के लिए अपना ईमेल और पासवर्ड डालें।'
  },
  mr: {
    register: 'नोंदणीसाठी पूर्ण नाव, ईमेल, पासवर्ड आणि कन्फर्म पासवर्ड भरा.',
    login: 'लॉगिनसाठी ईमेल आणि पासवर्ड टाका.'
  }
};

function authLang() {
  return localStorage.getItem('uiLang') || 'en';
}

function authSpeak(text, lang) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  // Fall back to Hindi voice for Marathi if needed
  if (lang === 'mr') {
    u.lang = 'hi-IN';
  } else if (lang === 'hi') {
    u.lang = 'hi-IN';
  } else {
    u.lang = 'en-IN';
  }
  u.rate = 0.9;
  u.volume = 1;
  window.speechSynthesis.speak(u);
}

document.addEventListener('DOMContentLoaded', function () {
  const btn = document.getElementById('authVoiceHelp');
  if (!btn) return;

  const page = document.body && document.body.dataset ? document.body.dataset.authPage : '';
  btn.addEventListener('click', function () {
    const lang = authLang();
    const map = AUTH_HELP[lang] || AUTH_HELP.en;
    const msg = map[page] || AUTH_HELP.en.register;
    authSpeak(msg, lang);
  });
});

