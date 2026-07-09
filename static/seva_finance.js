// Language selection
let selectedLanguage = localStorage.getItem('uiLang') || 'en';

// UI text translations
const UI_TEXT_SEVA = {
    en: {
        navHome: 'Home',
        navYojanas: 'Yojanas',
        navSevaFinance: 'Seva & Finance',
        navAbout: 'About',
        navContact: 'Contact',
        login: 'Login',
        register: 'Register',
        logout: 'Logout',
        sevaFinancePageTitle: '💰 Seva & Finance',
        sevaFinancePageSubtitle: 'Banks, Loans, NGOs, Trusts, and Financial Services',
        contactLabel: 'Contact',
        interestLabel: 'Interest Rate',
        benefitLabel: 'Benefit'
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
        sevaFinancePageTitle: '💰 सेवा और वित्त',
        sevaFinancePageSubtitle: 'बैंक, ऋण, एनजीओ, ट्रस्ट और वित्तीय सेवाएं',
        contactLabel: 'संपर्क',
        interestLabel: 'ब्याज दर',
        benefitLabel: 'लाभ'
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
        sevaFinancePageTitle: '💰 सेवा आणि वित्त',
        sevaFinancePageSubtitle: 'बँका, कर्ज, एनजीओ, ट्रस्ट आणि वित्तीय सेवा',
        contactLabel: 'संपर्क',
        interestLabel: 'व्याज दर',
        benefitLabel: 'फायदा'
    }
};

function applyLanguage() {
    const lang = selectedLanguage;
    const t = UI_TEXT_SEVA[lang] || UI_TEXT_SEVA.en;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
        const key = el.dataset.i18n;
        if (t[key]) {
            el.textContent = t[key];
        }
    });
}

// Fetch and display Seva & Finance
async function loadSevaFinance() {
    try {
        const res = await fetch('/api/seva-finance');
        const data = await res.json();
        const sevaFinanceContent = document.getElementById('sevaFinanceContent');
        if (sevaFinanceContent) {
            const t = UI_TEXT_SEVA[selectedLanguage] || UI_TEXT_SEVA.en;
            let html = '';
            
            // Banks section
            if (data.banks && data.banks.length > 0) {
                html += '<div class="seva-section"><h3>🏦 Banks & Loans</h3>';
                data.banks.forEach(item => {
                    html += `
                        <div class="seva-item">
                            <h4>${item.name}</h4>
                            <p>${item.description}</p>
                            <p><strong>${t.interestLabel}:</strong> ${item.interest}</p>
                            <p><strong>${t.contactLabel}:</strong> ${item.contact}</p>
                            <a href="${item.link}" target="_blank" rel="noopener" class="btn-secondary">Visit Website</a>
                        </div>
                    `;
                });
                html += '</div>';
            }
            
            // NGOs section
            if (data.ngos && data.ngos.length > 0) {
                html += '<div class="seva-section"><h3>🤝 NGOs</h3>';
                data.ngos.forEach(item => {
                    html += `
                        <div class="seva-item">
                            <h4>${item.name}</h4>
                            <p>${item.description}</p>
                            <p><strong>${t.benefitLabel}:</strong> ${item.benefit}</p>
                            <p><strong>${t.contactLabel}:</strong> ${item.contact}</p>
                            <a href="${item.link}" target="_blank" rel="noopener" class="btn-secondary">Visit Website</a>
                        </div>
                    `;
                });
                html += '</div>';
            }
            
            // Trusts section
            if (data.trusts && data.trusts.length > 0) {
                html += '<div class="seva-section"><h3>🏛️ Trusts</h3>';
                data.trusts.forEach(item => {
                    html += `
                        <div class="seva-item">
                            <h4>${item.name}</h4>
                            <p>${item.description}</p>
                            <p><strong>${t.benefitLabel}:</strong> ${item.benefit}</p>
                            <p><strong>${t.contactLabel}:</strong> ${item.contact}</p>
                            <a href="${item.link}" target="_blank" rel="noopener" class="btn-secondary">Visit Website</a>
                        </div>
                    `;
                });
                html += '</div>';
            }
            
            // Government Loans section
            if (data.government_loans && data.government_loans.length > 0) {
                html += '<div class="seva-section"><h3>🏛️ Government Loans</h3>';
                data.government_loans.forEach(item => {
                    html += `
                        <div class="seva-item">
                            <h4>${item.name}</h4>
                            <p>${item.description}</p>
                            <p><strong>${t.interestLabel}:</strong> ${item.interest}</p>
                            <p><strong>${t.contactLabel}:</strong> ${item.contact}</p>
                            <a href="${item.link}" target="_blank" rel="noopener" class="btn-secondary">Visit Website</a>
                        </div>
                    `;
                });
                html += '</div>';
            }
            
            sevaFinanceContent.innerHTML = html;
        }
    } catch (e) {
        console.error('Error loading seva-finance:', e);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    applyLanguage();
    loadSevaFinance();
    console.log('Seva & Finance page loaded');
});
