// UI text for Home page (3 languages)
const UI_TEXT_HOME = {
  en: {
    homeTitle: '🌾 AI Crop Disease Detection',
    subtitle: 'Early Detection, Better Protection',
    voiceTitle: 'Voice Assistant & Language',
    voicePrompt: 'Select your language below. After selection, all text and voice will be in that language.',
    langLabel: 'Language / भाषा / भाषा',
    introAllBtn: '🔊 Intro: English + हिंदी + मराठी',
    voiceHint: 'Tip: First click the intro button to hear instructions, then choose your language.',
    login: 'Login',
    register: 'Register',
    navHome: 'Home',
    navAbout: 'About',
    navContact: 'Contact',
    aboutTitle: 'About Us',
    aboutBody: 'This platform helps farmers detect crop diseases early using AI, suggests the right fertilizers and pesticides, shows nearby agro shops, and gives simple weather guidance in your own language.',
    contactTitle: 'Contact Us',
    contactBody: 'For support or suggestions, you can contact our agri-tech team by email or phone. We are here to help you protect your crops.'
  },
  hi: {
    homeTitle: '🌾 एआई फसल रोग पहचान',
    subtitle: 'जल्दी पहचान, बेहतर सुरक्षा',
    voiceTitle: 'वॉयस असिस्टेंट और भाषा',
    voicePrompt: 'नीचे से भाषा चुनें। भाषा चुनने के बाद पूरा टेक्स्ट और आवाज उसी भाषा में होगा।',
    langLabel: 'भाषा / Language / भाषा',
    introAllBtn: '🔊 परिचय: English + हिंदी + मराठी',
    voiceHint: 'टिप: पहले परिचय बटन पर क्लिक करके निर्देश सुनें, फिर भाषा चुनें।',
    login: 'लॉगिन',
    register: 'रजिस्टर',
    navHome: 'होम',
    navAbout: 'हमारे बारे में',
    navContact: 'संपर्क करें',
    aboutTitle: 'हमारे बारे में',
    aboutBody: 'यह प्लेटफ़ॉर्म किसानों को एआई की मदद से फसल की बीमारियों को जल्दी पहचानने, सही उर्वरक और दवा सुझाने, नज़दीकी कृषि दुकानों की जानकारी दिखाने और आपकी अपनी भाषा में सरल मौसम सलाह देने के लिए बनाया गया है।',
    contactTitle: 'संपर्क करें',
    contactBody: 'सहायता या सुझाव के लिए आप हमारी एग्री-टेक टीम से ईमेल या फ़ोन के माध्यम से संपर्क कर सकते हैं। हम आपकी फसलों की सुरक्षा में मदद करने के लिए सदैव तैयार हैं।'
  },
  mr: {
    homeTitle: '🌾 एआय पिक रोग ओळख',
    subtitle: 'लवकर ओळख, चांगले संरक्षण',
    voiceTitle: 'व्हॉइस असिस्टंट आणि भाषा',
    voicePrompt: 'खालील यादीतून भाषा निवडा. भाषा निवडल्यानंतर सर्व मजकूर आणि आवाज त्या भाषेत असेल.',
    langLabel: 'भाषा / Language / भाषा',
    introAllBtn: '🔊 परिचय: English + हिंदी + मराठी',
    voiceHint: 'सूचना: आधी परिचय बटणावर क्लिक करून सूचना ऐका, नंतर भाषा निवडा.',
    login: 'लॉगिन',
    register: 'नोंदणी',
    navHome: 'मुख्यपृष्ठ',
    navAbout: 'आमच्याबद्दल',
    navContact: 'संपर्क',
    aboutTitle: 'आमच्याबद्दल',
    aboutBody: 'हे प्लॅटफॉर्म शेतकऱ्यांना एआयच्या मदतीने पिकांचे रोग लवकर ओळखण्यात, योग्य खते आणि औषधे सुचवण्यात, जवळच्या कृषी दुकानांची माहिती दाखवण्यात आणि तुमच्या स्वतःच्या भाषेत साधी हवामान माहिती देण्यात मदत करण्यासाठी तयार केले आहे.',
    contactTitle: 'संपर्क',
    contactBody: 'मदत किंवा सूचना यासाठी तुम्ही आमच्या अॅग्री-टेक टीमशी ईमेल किंवा फोनद्वारे संपर्क साधू शकता. तुमच्या पिकांचे संरक्षण करण्यासाठी आम्ही सदैव तयार आहोत.'
  }
};

// Voice instructions (3 languages)
const VOICE_HOME = {
  en: {
    introAll: 'Welcome to the crop disease detection app. First, click on the language list and choose English, Hindi or Marathi. After choosing, all buttons and voice guidance will follow that language.',
    langChosen: 'You selected English. To register, click Register. To login, click Login. Use the menu to read About and Contact information.'
  },
  hi: {
    introAll: 'क्रॉप रोग पहचान ऐप में आपका स्वागत है। पहले ऊपर दी गई सूची से भाषा चुनें – इंग्लिश, हिंदी या मराठी। भाषा चुनने के बाद सारे बटन और आवाज उसी भाषा में होंगे।',
    langChosen: 'आपने हिंदी चुनी है। रजिस्टर करने के लिए रजिस्टर, लॉगिन करने के लिए लॉगिन दबाएँ। ऊपर मेनू से हमारे बारे में और संपर्क जानकारी देख सकते हैं।'
  },
  mr: {
    introAll: 'क्रॉप रोग ओळख ऐप मध्ये आपले स्वागत आहे. आधी वर दिलेल्या यादीनंतर भाषा निवडा – English, हिंदी किंवा मराठी. भाषा निवडल्यानंतर सर्व बटणे आणि आवाज त्या भाषेत असतील.',
    langChosen: 'तुम्ही मराठी निवडली आहे. नोंदणीसाठी रजिस्टर आणि लॉगिनसाठी लॉगिन बटण वापरा. मेनूतून आमच्याबद्दल आणि संपर्क माहिती पाहू शकता.'
  }
};

// Help text when going to Login / Register
const CLICK_HELP = {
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

function getLang() {
  return localStorage.getItem('uiLang') || 'en';
}

function setLang(lang) {
  localStorage.setItem('uiLang', lang);
  applyHomeLanguage();
}

function speak(text, langCode) {
  if (!('speechSynthesis' in window)) {
    alert('Voice not supported in this browser.');
    return;
  }
  window.speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(text);
  // Some systems don't have a dedicated Marathi voice; fall back to Hindi voice
  if (langCode === 'mr-IN') {
    u.lang = 'hi-IN';
  } else {
    u.lang = langCode;
  }
  u.rate = 0.9;
  u.volume = 1;
  window.speechSynthesis.speak(u);
}

function applyHomeLanguage() {
  var lang = getLang();
  var t = UI_TEXT_HOME[lang] || UI_TEXT_HOME.en;
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var key = el.dataset.i18n;
    if (t[key]) {
      el.textContent = t[key];
    }
  });
  var select = document.getElementById('uiLanguage');
  if (select) select.value = lang;
}

// Intro button – speak all 3 languages explaining language selection
var introBtn = document.getElementById('introAllBtn');
if (introBtn) {
  introBtn.addEventListener('click', function () {
    speak(VOICE_HOME.en.introAll, 'en-IN');
    speak(VOICE_HOME.hi.introAll, 'hi-IN');
    speak(VOICE_HOME.mr.introAll, 'mr-IN');
  });
}

// Language dropdown change
var uiSelect = document.getElementById('uiLanguage');
if (uiSelect) {
  uiSelect.addEventListener('change', function (e) {
    var lang = e.target.value || 'en';
    setLang(lang);
    var v = VOICE_HOME[lang] || VOICE_HOME.en;
    var code = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    speak(v.langChosen, code);
  });
}

// Speak required details when clicking Register/Login, then navigate
function speakThenGo(anchorId, kind) {
  var a = document.getElementById(anchorId);
  if (!a) return;
  a.addEventListener('click', function (e) {
    e.preventDefault();
    var lang = getLang();
    var map = CLICK_HELP[lang] || CLICK_HELP.en;
    var msg = map[kind] || CLICK_HELP.en[kind];
    var code = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    speak(msg, code);
    // Give the speech engine a moment to start, then navigate
    setTimeout(function () { window.location.href = a.href; }, 900);
  });
}

speakThenGo('goRegister', 'register');
speakThenGo('goLogin', 'login');
speakThenGo('navRegister', 'register');
speakThenGo('navLogin', 'login');

// Apply saved language on first load
document.addEventListener('DOMContentLoaded', function () {
  applyHomeLanguage();
});
