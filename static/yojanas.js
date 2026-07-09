// Language selection
let selectedLanguage = localStorage.getItem('uiLang') || 'en';
const languageSelect = document.getElementById('languageSelect');

// UI text translations
const UI_TEXT_YOJANAS = {
    en: {
        navHome: 'Home',
        navYojanas: 'Yojanas',
        navSevaFinance: 'Seva & Finance',
        navAbout: 'About',
        navContact: 'Contact',
        login: 'Login',
        register: 'Register',
        logout: 'Logout',
        yojanaPageTitle: '🏛️ Government Yojanas (Schemes)',
        yojanaPageSubtitle: 'Government schemes and benefits for farmers',
        eligibilityLabel: 'Eligibility',
        benefitLabel: 'Benefit',
        categoryLabel: 'Category'
    },
    hi: {
        navHome: 'होम',
        navYojanas: 'योजनाएं',
        navSevaFinance: 'सेवा और वित्त',
        navAbout: 'के बारे में',
        navContact: 'संपर्क',
        login: 'लॉगिन',
        register: 'रजिस्टर',
        logout: 'लॉगआउट',
        yojanaPageTitle: '🏛️ सरकारी योजनाएं',
        yojanaPageSubtitle: 'किसानों के लिए सरकारी योजनाएं और लाभ',
        eligibilityLabel: 'पात्रता',
        benefitLabel: 'लाभ',
        categoryLabel: 'श्रेणी'
    },
    mr: {
        navHome: 'होम',
        navYojanas: 'योजना',
        navSevaFinance: 'सेवा आणि वित्त',
        navAbout: 'बद्दल',
        navContact: 'संपर्क',
        login: 'लॉगिन',
        register: 'नोंदणी',
        logout: 'लॉगआउट',
        yojanaPageTitle: '🏛️ सरकारी योजना',
        yojanaPageSubtitle: 'शेतकऱ्यांसाठी सरकारी योजना आणि फायदे',
        eligibilityLabel: 'पात्रता',
        benefitLabel: 'फायदा',
        categoryLabel: 'श्रेणी'
    }
};

function applyLanguage() {
    const lang = selectedLanguage;
    const t = UI_TEXT_YOJANAS[lang] || UI_TEXT_YOJANAS.en;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
        const key = el.dataset.i18n;
        if (t[key]) {
            el.textContent = t[key];
        }
    });
}

// Fetch and display Government Yojanas
async function loadYojanas() {
    try {
        const res = await fetch('/api/yojanas');
        const yojanas = await res.json();
        const yojanaList = document.getElementById('yojanaList');
        if (yojanaList && Array.isArray(yojanas)) {
            yojanaList.innerHTML = '';
            const t = UI_TEXT_YOJANAS[selectedLanguage] || UI_TEXT_YOJANAS.en;
            yojanas.forEach(yojana => {
                const yojanaItem = document.createElement('div');
                yojanaItem.className = 'yojana-item';
                yojanaItem.innerHTML = `
                    <h4>${yojana.name}</h4>
                    <p><strong>${t.categoryLabel}:</strong> ${yojana.category}</p>
                    <p>${yojana.description}</p>
                    <p><strong>${t.eligibilityLabel}:</strong> ${yojana.eligibility}</p>
                    <p><strong>${t.benefitLabel}:</strong> ${yojana.benefit}</p>
                    <a href="${yojana.link}" target="_blank" rel="noopener" class="btn-secondary">Learn More / Apply</a>
                `;
                yojanaList.appendChild(yojanaItem);
            });
        }
    } catch (e) {
        console.error('Error loading yojanas:', e);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    applyLanguage();
    loadYojanas();
    console.log('Yojanas page loaded');
});
