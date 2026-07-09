// File upload handling
const fileInput = document.getElementById('fileInput');
const uploadBox = document.getElementById('uploadBox');
const previewBox = document.getElementById('previewBox');
const previewImage = document.getElementById('previewImage');
const loading = document.getElementById('loading');
const resultsSection = document.getElementById('resultsSection');
const languageSelect = document.getElementById('languageSelect');
const voiceBtn = document.getElementById('voiceBtn');
const voiceStatus = document.getElementById('voiceStatus');
const voiceMessage = document.getElementById('voiceMessage');
const goDisease = document.getElementById('goDisease');
const goWeather = document.getElementById('goWeather');
const weatherLocation = document.getElementById('weatherLocation');
const weatherBtn = document.getElementById('weatherBtn');
const useLocationBtn = document.getElementById('useLocationBtn');

let selectedLanguage = localStorage.getItem('uiLang') || 'en';
let uploadedFile = null;

// Language selection
if (languageSelect) {
    languageSelect.value = selectedLanguage;
    languageSelect.addEventListener('change', (e) => {
        selectedLanguage = e.target.value || 'en';
        localStorage.setItem('uiLang', selectedLanguage);
        applyAppLanguage();
    });
}

// Voice button click
voiceBtn.addEventListener('click', () => {
    speakCurrentStep();
});

// What to do buttons
if (goDisease) {
    goDisease.addEventListener('click', () => {
        const msgs = VOICE_MSGS[selectedLanguage] || VOICE_MSGS.en;
        speakText(msgs.upload, selectedLanguage);
        const section = document.querySelector('.upload-section');
        if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
}

if (goWeather) {
    goWeather.addEventListener('click', () => {
        let msg;
        if (selectedLanguage === 'hi') {
            msg = 'कृपया नीचे अपना स्थान लिखें और मौसम की जानकारी के लिए बटन दबाएँ।';
        } else if (selectedLanguage === 'mr') {
            msg = 'कृपया खाली आपला ठिकाण टाका आणि हवामान माहिती साठी बटण दाबा.';
        } else {
            msg = 'Please enter your location below and click the button to get weather and shop info.';
        }
        speakText(msg, selectedLanguage);
        if (weatherLocation) {
            weatherLocation.focus();
            const weatherCard = document.querySelector('.weather-card');
            if (weatherCard) weatherCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
}

// Weather button: fetch weather for entered location and speak it
if (weatherBtn && weatherLocation) {
    weatherBtn.addEventListener('click', async () => {
        const loc = weatherLocation.value.trim() || 'your area';
        try {
            const res = await fetch('/weather?location=' + encodeURIComponent(loc));
            const data = await res.json();
            renderWeather(data, loc);
            // Also fetch shops for this location
            fetchShopsForLocation(loc);
        } catch (e) {
            console.error('Weather error', e);
        }
    });
}

// Use live location button: get GPS and fetch weather
if (useLocationBtn) {
    useLocationBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported on this device/browser.');
            return;
        }
        navigator.geolocation.getCurrentPosition(async (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            try {
                const res = await fetch(`/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);
                const data = await res.json();
                let locLabel;
                if (selectedLanguage === 'hi') {
                    locLabel = 'आपके स्थान';
                } else if (selectedLanguage === 'mr') {
                    locLabel = 'आपल्या ठिकाणी';
                } else {
                    locLabel = 'your location';
                }
                renderWeather(data, locLabel);
                // Also fetch shops using GPS coordinates
                fetchShopsForLocation(null, lat, lon);
            } catch (e) {
                console.error('Weather error (geolocation)', e);
                alert('Could not fetch weather for your location.');
            }
        }, (err) => {
            console.error('Geolocation error', err);
            alert('Could not get your live location. Please allow location access.');
        });
    });
}

function renderWeather(data, locLabel) {
    // Update weather UI (similar to displayResults weather block)
    const weatherInfo = document.getElementById('weatherInfo');
    if (weatherInfo) {
        const t = UI_TEXT_APP[selectedLanguage] || UI_TEXT_APP.en;
        weatherInfo.innerHTML = `
            <div class="weather-item">
                <h4>${t.temperatureLabel || 'Temperature'}</h4>
                <p>${data.temperature}°C</p>
            </div>
            <div class="weather-item">
                <h4>${t.humidityLabel || 'Humidity'}</h4>
                <p>${data.humidity}%</p>
            </div>
            <div class="weather-item">
                <h4>${t.conditionLabel || 'Condition'}</h4>
                <p>${data.condition}</p>
            </div>
            <div class="weather-item">
                <h4>${t.advisoryLabel || 'Advisory'}</h4>
                <p style="font-size: 1rem;">${data.advisory}</p>
            </div>
        `;
    }
    // Speak summary in selected language
    const loc = locLabel || 'your area';
    let msg;
    if (selectedLanguage === 'hi') {
        msg = `स्थान ${loc} के लिए तापमान ${data.temperature} डिग्री, नमी ${data.humidity} प्रतिशत और मौसम: ${data.condition} है।`;
    } else if (selectedLanguage === 'mr') {
        msg = `ठिकाण ${loc} साठी तापमान ${data.temperature} अंश, आर्द्रता ${data.humidity} टक्के आणि हवामान: ${data.condition} आहे.`;
    } else {
        msg = `For ${loc}, temperature is ${data.temperature} degrees, humidity ${data.humidity} percent and condition is ${data.condition}.`;
    }
    speakText(msg, selectedLanguage);
    displayVoiceMessage(msg);
}

// Fetch shops based on location or coordinates
async function fetchShopsForLocation(location, lat, lon) {
    try {
        let url = '/shops?';
        if (lat !== null && lat !== undefined && lon !== null && lon !== undefined) {
            url += `lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;
        } else if (location) {
            url += `location=${encodeURIComponent(location)}`;
        } else {
            return; // No location provided
        }
        
        const res = await fetch(url);
        const shops = await res.json();
        
        // Update shops list in the UI
        const shopsList = document.getElementById('shopsList');
        if (shopsList && Array.isArray(shops) && shops.length > 0) {
            shopsList.innerHTML = '';
            const shopLabels = SHOP_I18N[selectedLanguage] || SHOP_I18N.en;
            shops.forEach(shop => {
                const shopItem = document.createElement('div');
                shopItem.className = 'shop-item';
                const prodText = translateProducts(shop.products, selectedLanguage);
                shopItem.innerHTML = `
                    <h4>${shop.name}</h4>
                    <p>📍 ${shop.address}</p>
                    <p>📞 ${shop.phone}</p>
                    <p>📏 ${shopLabels.distanceLabel}: ${shop.distance}</p>
                    <p>🛒 ${shopLabels.productsLabel}: ${prodText}</p>
                `;
                shopsList.appendChild(shopItem);
            });
            // Ensure shops card is visible
            const shopsCard = document.querySelector('.shops-card');
            if (shopsCard) {
                shopsCard.style.display = 'block';
            }
        } else if (shopsList && (!shops || shops.length === 0)) {
            const t = UI_TEXT_APP[selectedLanguage] || UI_TEXT_APP.en;
            shopsList.innerHTML = `<p>${t.shopsEmpty || 'No shops found in this area. Try a different location.'}</p>`;
        }
    } catch (e) {
        console.error('Error fetching shops:', e);
    }
}

// Drag and drop functionality
uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('dragover');
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.classList.remove('dragover');
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
});

uploadBox.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
    }

    uploadedFile = file;
    const reader = new FileReader();
    
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        uploadBox.style.display = 'none';
        previewBox.style.display = 'block';
    var msgs = VOICE_MSGS[selectedLanguage] || VOICE_MSGS.en;
        displayVoiceMessage(msgs.upload);
        speakText(msgs.upload, selectedLanguage);
        setTimeout(function () { uploadAndAnalyze(file); }, 1000);
    };
    
    reader.readAsDataURL(file);
}

function resetUpload() {
    uploadBox.style.display = 'block';
    previewBox.style.display = 'none';
    resultsSection.style.display = 'none';
    fileInput.value = '';
    uploadedFile = null;
}

async function uploadAndAnalyze(file) {
    const formData = new FormData();
    formData.append('file', file);

    loading.style.display = 'block';
    resultsSection.style.display = 'none';
    var msgs = VOICE_MSGS[selectedLanguage] || VOICE_MSGS.en;
    displayVoiceMessage(msgs.detecting);
    speakText(msgs.detecting, selectedLanguage);

    try {
        // Increased timeout for enhanced accuracy processing (up to 2 minutes)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 minutes
        
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData,
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);

        const result = await response.json();

        if (response.ok) {
            displayResults(result);
            // Tell about disease result, pesticides and shops in selected language
            let msg;
            if (selectedLanguage === 'hi') {
                msg = 'बीमारी का परिणाम तैयार है। नीचे उर्वरक और दवा सुझाव देखें, और पास की दुकानों से दवा ले सकते हैं।';
            } else if (selectedLanguage === 'mr') {
                msg = 'रोगाचा परिणाम तयार आहे. खाली खत आणि औषध सूचना पहा, आणि जवळच्या दुकानातून औषध खरेदी करा.';
            } else {
                msg = 'Disease result is ready. See fertilizer and pesticide suggestions below and buy from nearby shops.';
            }
            displayVoiceMessage(msg);
            speakText(msg, selectedLanguage);
        } else {
            alert('Error: ' + result.error);
            loading.style.display = 'none';
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while analyzing the image');
        loading.style.display = 'none';
    }
}

function displayResults(result) {
    loading.style.display = 'none';
    resultsSection.style.display = 'grid';

    // Get translations based on selected language
    const lang = selectedLanguage;
    const diseaseKey = result.disease_key || 'healthy';
    const translations = DISEASE_TRANSLATIONS[diseaseKey];
    
    // Translate disease information
    let diseaseName = result.disease;
    let diseaseDescription = result.description;
    let diseaseCause = result.cause;
    let diseaseSymptoms = result.symptoms;
    let diseasePrevention = result.prevention;
    let diseaseManagement = result.management;
    let diseaseHomeRemedy = result.home_remedy;
    let fertilizerInfo = result.fertilizer;
    let medicineInfo = result.medicine;
    
    // Apply translations if available and language is not English
    if (translations && lang !== 'en' && translations[lang]) {
        const t = translations[lang];
        diseaseName = t.name || diseaseName;
        diseaseDescription = t.description || diseaseDescription;
        diseaseCause = t.cause || diseaseCause;
        diseaseSymptoms = t.symptoms || diseaseSymptoms;
        diseasePrevention = t.prevention || diseasePrevention;
        diseaseManagement = t.management || diseaseManagement;
        diseaseHomeRemedy = t.home_remedy || diseaseHomeRemedy;
        fertilizerInfo = t.fertilizer || fertilizerInfo;
        medicineInfo = t.medicine || medicineInfo;
    }

    // Disease information
    document.getElementById('diseaseName').textContent = diseaseName;
    document.getElementById('diseaseDescription').textContent = diseaseDescription;

    // Detailed disease information
    const causeEl = document.getElementById('diseaseCause');
    const symptomsEl = document.getElementById('diseaseSymptoms');
    const preventionEl = document.getElementById('diseasePrevention');
    const managementEl = document.getElementById('diseaseManagement');
    const homeRemedyEl = document.getElementById('diseaseHomeRemedy');
    const youtubeContainer = document.getElementById('youtubeContainer');
    const t = UI_TEXT_APP[lang] || UI_TEXT_APP.en;

    if (causeEl) {
        causeEl.textContent = diseaseCause || (lang === 'hi' ? 'जानकारी उपलब्ध नहीं है।' : lang === 'mr' ? 'माहिती उपलब्ध नाही.' : 'Information not available.');
    }
    if (symptomsEl) {
        symptomsEl.textContent = diseaseSymptoms || (lang === 'hi' ? 'जानकारी उपलब्ध नहीं है।' : lang === 'mr' ? 'माहिती उपलब्ध नाही.' : 'Information not available.');
    }
    if (preventionEl) {
        preventionEl.textContent = diseasePrevention || (lang === 'hi' ? 'जानकारी उपलब्ध नहीं है।' : lang === 'mr' ? 'माहिती उपलब्ध नाही.' : 'Information not available.');
    }
    if (managementEl) {
        managementEl.textContent = diseaseManagement || (lang === 'hi' ? 'जानकारी उपलब्ध नहीं है।' : lang === 'mr' ? 'माहिती उपलब्ध नाही.' : 'Information not available.');
    }
    if (homeRemedyEl) {
        homeRemedyEl.textContent = diseaseHomeRemedy || (lang === 'hi' ? 'जानकारी उपलब्ध नहीं है।' : lang === 'mr' ? 'माहिती उपलब्ध नाही.' : 'Information not available.');
    }
    if (youtubeContainer) {
        const t = UI_TEXT_APP[selectedLanguage] || UI_TEXT_APP.en;
        const searchQuery = encodeURIComponent((result.disease || '') + ' crop disease treatment for farmers');
        const linkText = t.youtubeLinkText || 'Open related videos on YouTube';
        const helper = t.youtubeHelper || 'Tap the button below to open related videos on YouTube in a new tab.';
        youtubeContainer.innerHTML = `
            <p>${helper}</p>
            <a href="https://www.youtube.com/results?search_query=${searchQuery}" target="_blank" rel="noopener" class="btn-secondary youtube-link">
                ${linkText}
            </a>
        `;
    }

    // Treatment suggestions
    document.getElementById('fertilizerInfo').textContent = fertilizerInfo;
    document.getElementById('medicineInfo').textContent = medicineInfo;

    // Nearby shops - only update if shops are provided, otherwise keep existing or show message
    const shopsList = document.getElementById('shopsList');
    if (shopsList) {
        const t = UI_TEXT_APP[selectedLanguage] || UI_TEXT_APP.en;
        if (result.shops && result.shops.length > 0) {
            shopsList.innerHTML = '';
            const shopLabels = SHOP_I18N[selectedLanguage] || SHOP_I18N.en;
            result.shops.forEach(shop => {
                const shopItem = document.createElement('div');
                shopItem.className = 'shop-item';
                const prodText = translateProducts(shop.products, selectedLanguage);
                shopItem.innerHTML = `
                    <h4>${shop.name}</h4>
                    <p>📍 ${shop.address}</p>
                    <p>📞 ${shop.phone}</p>
                    <p>📏 ${shopLabels.distanceLabel}: ${shop.distance}</p>
                    <p>🛒 ${shopLabels.productsLabel}: ${prodText}</p>
                `;
                shopsList.appendChild(shopItem);
            });
        } else if (shopsList.innerHTML === '') {
            // Show message to fetch weather for shops
            shopsList.innerHTML = `<p>${t.shopsHint || 'Get weather for your location to see nearby shops.'}</p>`;
        }
    }

    // Weather information
    const weatherInfo = document.getElementById('weatherInfo');
    weatherInfo.innerHTML = `
        <div class="weather-item">
            <h4>Temperature</h4>
            <p>${result.weather.temperature}°C</p>
        </div>
        <div class="weather-item">
            <h4>Humidity</h4>
            <p>${result.weather.humidity}%</p>
        </div>
        <div class="weather-item">
            <h4>Condition</h4>
            <p>${result.weather.condition}</p>
        </div>
        <div class="weather-item">
            <h4>Advisory</h4>
            <p style="font-size: 1rem;">${result.weather.advisory}</p>
        </div>
    `;

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Disease translations (Hindi and Marathi)
const DISEASE_TRANSLATIONS = {
    'healthy': {
        hi: {
            name: 'स्वस्थ पौधा',
            description: 'आपकी फसल स्वस्थ दिख रही है। नियमित देखभाल जारी रखें।',
            cause: 'पत्ती पर कोई बड़ी बीमारी या पोषक तत्वों की कमी दिखाई नहीं दे रही है।',
            symptoms: 'पत्तियां हरी, एक समान हैं और बिना बड़े धब्बे, पैच या कर्लिंग के हैं।',
            prevention: 'अच्छी फील्ड सफाई बनाए रखें, संतुलित उर्वरक और समय पर सिंचाई करें।',
            management: 'अपनी फसल के लिए अनुशंसित पैकेज ऑफ प्रैक्टिस का पालन करें और नियमित रूप से निगरानी करें।',
            home_remedy: 'आप निवारक उपाय के रूप में कभी-कभी नीम आधारित हल्के घोल का छिड़काव कर सकते हैं।',
            fertilizer: 'नियमित NPK उर्वरक (10-10-10) बनाए रखें',
            medicine: 'किसी उपचार की आवश्यकता नहीं'
        },
        mr: {
            name: 'निरोगी पिक',
            description: 'तुमचे पीक निरोगी दिसत आहे. नियमित काळजी सुरू ठेवा.',
            cause: 'पानावर कोणतीही मोठी रोग किंवा पोषक तुटी दिसत नाही.',
            symptoms: 'पाने हिरवी, एकसमान आहेत आणि मोठ्या ठिपके, पॅच किंवा कर्लिंगशिवाय आहेत.',
            prevention: 'चांगली शेत सफाई राखा, संतुलित खते आणि वेळेवर पाणी द्या.',
            management: 'तुमच्या पिकासाठी शिफारस केलेल्या पॅकेज ऑफ प्रॅक्टिसचे अनुसरण करा आणि नियमितपणे निरीक्षण करा.',
            home_remedy: 'तुम्ही निवारक उपाय म्हणून कधीकधी नीम आधारित सौम्य द्रावणाची फवारणी करू शकता.',
            fertilizer: 'नियमित NPK खत (10-10-10) राखा',
            medicine: 'कोणत्याही उपचाराची आवश्यकता नाही'
        }
    },
    'bacterial_spot': {
        hi: {
            name: 'बैक्टीरियल स्पॉट',
            description: 'बैक्टीरियल संक्रमण जो पत्तियों और फलों पर छोटे काले धब्बे पैदा करता है।',
            cause: 'जैंथोमोनस बैक्टीरिया के कारण होता है, बारिश के पानी, सिंचाई के पानी और संक्रमित बीज से फैलता है।',
            symptoms: 'छोटे पानी से भरे धब्बे जो गहरे भूरे या काले हो जाते हैं, अक्सर पीले हेलो के साथ; फलों पर उभरे हुए धब्बे हो सकते हैं।',
            prevention: 'रोग-मुक्त बीज का उपयोग करें, ओवरहेड सिंचाई से बचें, फसल चक्र का पालन करें और संक्रमित पौधे के मलबे को हटाएं।',
            management: 'स्थानीय सिफारिश के अनुसार तांबा आधारित जीवाणुनाशक का छिड़काव करें और जब पत्ते गीले हों तो खेत में काम करने से बचें।',
            home_remedy: 'नीम के पत्तों के अर्क या लहसुन-अदरक-मिर्च के अर्क का घरेलू छिड़काव शुरुआती चरणों में बैक्टीरिया के भार को कम करने में मदद कर सकता है।',
            fertilizer: 'नाइट्रोजन कम करें, पोटैशियम बढ़ाएं (0-20-20)',
            medicine: 'तांबा आधारित फफूंदनाशक (कॉपर ऑक्सीक्लोराइड)'
        },
        mr: {
            name: 'बॅक्टेरियल स्पॉट',
            description: 'बॅक्टेरियल संसर्ग जो पाने आणि फळांवर लहान काळे ठिपके निर्माण करतो.',
            cause: 'झांथोमोनास बॅक्टेरियाच्या कारणाने होते, पाऊस, पाणी आणि संसर्गित बियाण्यांद्वारे पसरते.',
            symptoms: 'लहान पाण्याने भरलेले ठिपके जे गडद तपकिरी किंवा काळे होतात, अनेकदा पिवळ्या हेलोसह; फळांवर उभे ठिपके येऊ शकतात.',
            prevention: 'रोग-मुक्त बियाणे वापरा, ओव्हरहेड पाणी टाळा, पिक चक्राचे अनुसरण करा आणि संसर्गित वनस्पती कचरा काढा.',
            management: 'स्थानिक शिफारसीनुसार तांबे आधारित जीवाणुनाशक फवारा आणि पाने ओले असताना शेतात काम करणे टाळा.',
            home_remedy: 'नीम पानांचा अर्क किंवा लसूण-आले-मिरची अर्काचा घरगुती फवारणी सुरुवातीच्या टप्प्यात बॅक्टेरियाचा भार कमी करण्यात मदत करू शकते.',
            fertilizer: 'नायट्रोजन कमी करा, पोटॅशियम वाढवा (0-20-20)',
            medicine: 'तांबे आधारित फंगीसाइड (कॉपर ऑक्सीक्लोराइड)'
        }
    },
    'early_blight': {
        hi: {
            name: 'अर्ली ब्लाइट',
            description: 'फंगल रोग जो पत्तियों और तनों को प्रभावित करता है, लक्ष्य जैसे भूरे धब्बे पैदा करता है।',
            cause: 'अल्टरनेरिया सोलानी फंगस के कारण होता है, गर्म और आर्द्र मौसम और तनावग्रस्त पौधों में पनपता है।',
            symptoms: 'पुरानी पत्तियों पर भूरे संकेंद्रित रिंग धब्बे, घावों के आसपास पीला होना और समय से पहले पत्ती गिरना।',
            prevention: 'ओवरहेड सिंचाई से बचें, हवा के आंदोलन के लिए उचित दूरी रखें और गैर-सोलानेसियस फसलों के साथ फसल चक्र का पालन करें।',
            management: 'गंभीर रूप से प्रभावित पत्तियों को हटाएं और नियमित अंतराल पर अनुशंसित सुरक्षात्मक फफूंदनाशक (मैंकोज़ेब/क्लोरोथालोनिल) का छिड़काव करें।',
            home_remedy: 'एक स्टिकर के रूप में हल्के साबुन की थोड़ी मात्रा के साथ प्रति लीटर पानी में 5-10 मिली नीम तेल के घोल का छिड़काव करें।',
            fertilizer: 'सूक्ष्म पोषक तत्वों के साथ संतुलित NPK (12-12-17)',
            medicine: 'क्लोरोथालोनिल या मैंकोज़ेब फफूंदनाशक'
        },
        mr: {
            name: 'अर्ली ब्लाइट',
            description: 'फंगल रोग जो पाने आणि देठांना प्रभावित करतो, लक्ष्यासारखे तपकिरी ठिपके निर्माण करतो.',
            cause: 'अल्टरनेरिया सोलानी फंगसच्या कारणाने होते, उबदार आणि आर्द्र हवामान आणि तणावग्रस्त वनस्पतींमध्ये वाढते.',
            symptoms: 'जुन्या पानांवर तपकिरी संकेंद्रित रिंग ठिपके, जखमांभोवती पिवळे होणे आणि अकाली पान गळणे.',
            prevention: 'ओव्हरहेड पाणी टाळा, हवेच्या हालचालीसाठी योग्य अंतर ठेवा आणि नॉन-सोलानेसियस पिकांसह पिक चक्राचे अनुसरण करा.',
            management: 'गंभीरपणे प्रभावित पाने काढा आणि नियमित अंतराने शिफारस केलेले संरक्षक फंगीसाइड (मॅन्कोझेब/क्लोरोथालोनिल) फवारा.',
            home_remedy: 'स्टिकर म्हणून सौम्य साबणाच्या लहान प्रमाणात प्रति लिटर पाण्यात 5-10 मिली नीम तेल द्रावणाची फवारणी करा.',
            fertilizer: 'सूक्ष्म पोषक तत्वांसह संतुलित NPK (12-12-17)',
            medicine: 'क्लोरोथालोनिल किंवा मॅन्कोझेब फंगीसाइड'
        }
    },
    'late_blight': {
        hi: {
            name: 'लेट ब्लाइट',
            description: 'गंभीर फंगल रोग जो पत्तियों और तनों का तेजी से ब्लाइटिंग करता है।',
            cause: 'फाइटोफ्थोरा इन्फेस्टैंस के कारण होता है, ठंडे और आर्द्र परिस्थितियों और खराब जल निकासी में पनपता है।',
            symptoms: 'पत्तियों पर अनियमित पानी से भरे घाव जो भूरे हो जाते हैं, पत्ती के निचले हिस्से पर सफेद फंगल वृद्धि और तनों का काला पड़ना।',
            prevention: 'प्रतिरोधी किस्मों का उपयोग करें, जलभराव से बचें और स्वैच्छिक पौधों और संक्रमित कंदों को नष्ट करें।',
            management: 'जब मौसम अनुकूल हो तो निवारक फफूंदनाशक छिड़काव शुरू करें और बुरी तरह से संक्रमित पौधों को हटाकर नष्ट करें।',
            home_remedy: 'बहुत शुरुआती चरणों में, मट्ठा/छाछ या बेकिंग सोडा (प्रति लीटर 1 चम्मच) के छिड़काव नीम तेल के साथ फैलाव को धीमा कर सकते हैं, लेकिन आमतौर पर रासायनिक नियंत्रण की आवश्यकता होती है।',
            fertilizer: 'उच्च पोटैशियम उर्वरक (0-0-50)',
            medicine: 'मेटालैक्सिल या प्रोपामोकार्ब फफूंदनाशक'
        },
        mr: {
            name: 'लेट ब्लाइट',
            description: 'गंभीर फंगल रोग जो पाने आणि देठांची झटपट ब्लाइटिंग करतो.',
            cause: 'फाइटोफ्थोरा इन्फेस्टान्सच्या कारणाने होते, थंड आणि आर्द्र परिस्थिती आणि खराब पाण्याच्या निचरामध्ये वाढते.',
            symptoms: 'पानांवर अनियमित पाण्याने भरलेले जखमा जे तपकिरी होतात, पानाच्या खालच्या बाजूला पांढरी फंगल वाढ आणि देठांचे काळे होणे.',
            prevention: 'प्रतिरोधक जाती वापरा, पाण्याचा जमाव टाळा आणि स्वयंसेवक वनस्पती आणि संसर्गित कंद नष्ट करा.',
            management: 'हवामान अनुकूल असताना निवारक फंगीसाइड फवारणी सुरू करा आणि वाईटरित्या संसर्गित वनस्पती काढून नष्ट करा.',
            home_remedy: 'अतिशय सुरुवातीच्या टप्प्यात, मट्ठा/छाछ किंवा बेकिंग सोडा (प्रति लिटर 1 चम्मच) फवारणी नीम तेलासह प्रसार मंद करू शकते, परंतु सामान्यत: रासायनिक नियंत्रण आवश्यक असते.',
            fertilizer: 'उच्च पोटॅशियम खत (0-0-50)',
            medicine: 'मेटालॅक्सिल किंवा प्रोपामोकार्ब फंगीसाइड'
        }
    },
    'leaf_mold': {
        hi: {
            name: 'लीफ मोल्ड',
            description: 'फंगल रोग जो पत्तियों के निचले हिस्से पर पीले पैच और मखमली मोल्ड पैदा करता है।',
            cause: 'पासालोरा फुल्वा फंगस के कारण होता है, उच्च आर्द्रता, खराब वेंटिलेशन और गीली पत्तियों में पनपता है।',
            symptoms: 'ऊपरी पत्ती की सतह पर पीले धब्बे और निचली सतह पर जैतून-हरे से भूरे मखमली विकास।',
            prevention: 'अच्छा वायु परिसंचरण प्रदान करें, भीड़ से बचें और जितना संभव हो पत्तियों को सूखा रखें।',
            management: 'गंभीर रूप से संक्रमित पत्तियों को हटाएं और क्लोरोथालोनिल या एज़ोक्सीस्ट्रोबिन जैसे अनुशंसित फफूंदनाशक लगाएं।',
            home_remedy: 'शुरुआती संक्रमण में पत्तियों के दोनों तरफ नीम तेल और बेकिंग सोडा घोल की थोड़ी मात्रा का मिश्रण छिड़कें।',
            fertilizer: 'कैल्शियम युक्त उर्वरक (15-0-15)',
            medicine: 'क्लोरोथालोनिल या एज़ोक्सीस्ट्रोबिन'
        },
        mr: {
            name: 'लीफ मोल्ड',
            description: 'फंगल रोग जो पानांच्या खालच्या बाजूला पिवळे पॅच आणि मखमली मोल्ड निर्माण करतो.',
            cause: 'पासालोरा फुल्वा फंगसच्या कारणाने होते, उच्च आर्द्रता, खराब वायुवीजन आणि ओले पाने यामध्ये वाढते.',
            symptoms: 'वरच्या पानाच्या पृष्ठभागावर पिवळे ठिपके आणि खालच्या पृष्ठभागावर ऑलिव्ह-हिरवे ते तपकिरी मखमली वाढ.',
            prevention: 'चांगले वायु परिसंचरण प्रदान करा, गर्दी टाळा आणि शक्य तितके पाने कोरडी ठेवा.',
            management: 'गंभीरपणे संसर्गित पाने काढा आणि क्लोरोथालोनिल किंवा अझोक्सिस्ट्रोबिन सारख्या शिफारस केलेले फंगीसाइड लावा.',
            home_remedy: 'सुरुवातीच्या संसर्गात पानांच्या दोन्ही बाजूंवर नीम तेल आणि बेकिंग सोडा द्रावणाच्या लहान प्रमाणात मिश्रण फवारा.',
            fertilizer: 'कॅल्शियम युक्त खत (15-0-15)',
            medicine: 'क्लोरोथालोनिल किंवा अझोक्सिस्ट्रोबिन'
        }
    },
    'septoria_leaf_spot': {
        hi: {
            name: 'सेप्टोरिया लीफ स्पॉट',
            description: 'फंगल पत्ती धब्बा रोग जो निचली पत्तियों से शुरू होकर ऊपर की ओर बढ़ता है।',
            cause: 'सेप्टोरिया लाइकोपर्सिसी फंगस के कारण होता है, छींटे पानी और संक्रमित अवशेषों के माध्यम से फैलता है।',
            symptoms: 'गहरे किनारों और भूरे केंद्रों के साथ छोटे, गोलाकार धब्बे; गंभीर मामलों में भारी पत्ती गिरना होता है।',
            prevention: 'फसल चक्र अपनाएं, पौधों को सहारा दें ताकि पत्तियां मिट्टी से दूर रहें, और निचली बीमार पत्तियों को तुरंत हटाएं।',
            management: 'धब्बों की पहली उपस्थिति पर मैंकोज़ेब या तांबा छिड़काव जैसे सुरक्षात्मक फफूंदनाशक लगाएं।',
            home_remedy: 'लहसुन का अर्क (पानी में कुचले हुए लहसुन को छानकर नीम तेल के साथ मिलाया गया) शुरुआती चरण के छिड़काव के रूप में इस्तेमाल किया जा सकता है।',
            fertilizer: 'जिंक के साथ संतुलित उर्वरक (14-14-14)',
            medicine: 'मैंकोज़ेब या तांबा आधारित फफूंदनाशक'
        },
        mr: {
            name: 'सेप्टोरिया लीफ स्पॉट',
            description: 'फंगल पान ठिपका रोग जो खालच्या पानांपासून सुरू होऊन वरच्या दिशेने वाढतो.',
            cause: 'सेप्टोरिया लाइकोपर्सिसी फंगसच्या कारणाने होते, छिटकवा पाणी आणि संसर्गित अवशेषांद्वारे पसरते.',
            symptoms: 'गडद किनारी आणि राखाडी केंद्रांसह लहान, गोलाकार ठिपके; गंभीर प्रकरणांमध्ये जड पान गळणे होते.',
            prevention: 'पिक चक्र अपनावा, वनस्पतींना आधार द्या जेणेकरून पाने मातीपासून दूर राहतील आणि खालची आजारी पाने लगेच काढा.',
            management: 'ठिपक्यांच्या पहिल्या उपस्थितीवर मॅन्कोझेब किंवा तांबे फवारणी सारख्या संरक्षक फंगीसाइड लावा.',
            home_remedy: 'लसूण अर्क (पाण्यात कुचललेले लसूण गाळून नीम तेलासह मिसळलेले) सुरुवातीच्या टप्प्याच्या फवारणी म्हणून वापरले जाऊ शकते.',
            fertilizer: 'झिंकसह संतुलित खत (14-14-14)',
            medicine: 'मॅन्कोझेब किंवा तांबे आधारित फंगीसाइड'
        }
    },
    'spider_mites': {
        hi: {
            name: 'स्पाइडर माइट्स',
            description: 'छोटे चूसने वाले कीट जो पत्तियों पर स्टिपलिंग और वेबिंग पैदा करते हैं।',
            cause: 'टेट्रानाइकस माइट्स का संक्रमण, गर्म, शुष्क मौसम और धूल भरी परिस्थितियों में पनपता है।',
            symptoms: 'पत्तियों पर छोटे पीले या सफेद धब्बे, महीन जाली और गंभीर हमले में कांस्य या सूखी पत्तियां।',
            prevention: 'फील्ड स्वच्छता बनाए रखें, अत्यधिक नाइट्रोजन से बचें और लेडीबर्ड बीटल जैसे प्राकृतिक शिकारियों को प्रोत्साहित करें।',
            management: 'पत्तियों के निचले हिस्से पर पूरी तरह से अनुशंसित एकारिसाइड या नीम आधारित उत्पादों का छिड़काव करें।',
            home_remedy: 'पत्तियों से माइट्स को धोने के लिए पानी की मजबूत धारा प्लस दोहराए गए नीम तेल + हल्के साबुन के छिड़काव से जनसंख्या कम हो सकती है।',
            fertilizer: 'नियमित NPK (10-10-10)',
            medicine: 'नीम तेल या अबामेक्टिन एकारिसाइड'
        },
        mr: {
            name: 'स्पाइडर माइट्स',
            description: 'लहान चोरणारे कीटक जे पानांवर स्टिपलिंग आणि वेबिंग निर्माण करतात.',
            cause: 'टेट्रानाइकस माइट्सचे संसर्ग, उबदार, कोरडे हवामान आणि धुळीच्या परिस्थितीत वाढते.',
            symptoms: 'पानांवर लहान पिवळे किंवा पांढरे ठिपके, बारीक जाळी आणि गंभीर हल्ल्यात कांस्य किंवा कोरडी पाने.',
            prevention: 'शेत स्वच्छता राखा, अत्यधिक नायट्रोजन टाळा आणि लेडीबर्ड बीटल सारख्या नैसर्गिक शिकारी प्रोत्साहित करा.',
            management: 'पानांच्या खालच्या बाजूंवर पूर्णपणे शिफारस केलेले अॅकारिसाइड किंवा नीम आधारित उत्पादने फवारा.',
            home_remedy: 'पानांवरून माइट्स धुण्यासाठी पाण्याचा मजबूत जेट प्लस पुनरावृत्ती नीम तेल + सौम्य साबण फवारणी लोकसंख्या कमी करू शकते.',
            fertilizer: 'नियमित NPK (10-10-10)',
            medicine: 'नीम तेल किंवा अबामेक्टिन अॅकारिसाइड'
        }
    },
    'target_spot': {
        hi: {
            name: 'टार्गेट स्पॉट',
            description: 'फंगल रोग जो पत्तियों और फलों पर लक्ष्य जैसे गोलाकार धब्बे पैदा करता है।',
            cause: 'कोरिनेस्पोरा कैसीकोला या संबंधित फंगी के कारण होता है, गर्म और आर्द्र परिस्थितियों में पनपता है।',
            symptoms: 'संकेंद्रित रिंगों के साथ भूरे गोलाकार घाव जो लक्ष्य जैसी उपस्थिति देते हैं; घाव मिल सकते हैं और पत्तियां सूख सकती हैं।',
            prevention: 'ओवरहेड सिंचाई से बचें, दूरी बनाए रखें और खेत से पौधे के मलबे को हटाएं।',
            management: 'सलाह के अनुसार प्रणालीगत और संपर्क फफूंदनाशक लगाएं (उदाहरण के लिए, एज़ोक्सीस्ट्रोबिन + डाइफेनोकोनाज़ोल संयोजन)।',
            home_remedy: 'हल्के संक्रमण में, अच्छी स्वच्छता के साथ नीम तेल के छिड़काव से रोग का प्रसार धीमा हो सकता है।',
            fertilizer: 'उच्च पोटैशियम (0-20-20)',
            medicine: 'एज़ोक्सीस्ट्रोबिन या डाइफेनोकोनाज़ोल'
        },
        mr: {
            name: 'टार्गेट स्पॉट',
            description: 'फंगल रोग जो पाने आणि फळांवर लक्ष्यासारखे गोलाकार ठिपके निर्माण करतो.',
            cause: 'कोरिनेस्पोरा कॅसीकोला किंवा संबंधित फंगीच्या कारणाने होते, उबदार आणि आर्द्र परिस्थितीत वाढते.',
            symptoms: 'संकेंद्रित रिंग्ससह तपकिरी गोलाकार जखमा जे लक्ष्यासारखे देखावा देतात; जखमा विलीन होऊ शकतात आणि पाने कोरडी होऊ शकतात.',
            prevention: 'ओव्हरहेड पाणी टाळा, अंतर राखा आणि शेतातून वनस्पती कचरा काढा.',
            management: 'सल्लागारानुसार प्रणालीगत आणि संपर्क फंगीसाइड लावा (उदा., अझोक्सिस्ट्रोबिन + डिफेनोकोनाझोल संयोजन).',
            home_remedy: 'हलके संसर्गात, चांगल्या स्वच्छतेसह नीम तेल फवारणी रोगाचा प्रसार मंद करू शकते.',
            fertilizer: 'उच्च पोटॅशियम (0-20-20)',
            medicine: 'अझोक्सिस्ट्रोबिन किंवा डिफेनोकोनाझोल'
        }
    },
    'yellow_leaf_curl': {
        hi: {
            name: 'येलो लीफ कर्ल वायरस',
            description: 'वायरल रोग जो व्हाइटफ्लाई द्वारा प्रसारित होता है, पत्तियों के कर्लिंग और पीला होना पैदा करता है।',
            cause: 'टमाटर येलो लीफ कर्ल वायरस (TYLCV) का संक्रमण मुख्य रूप से व्हाइटफ्लाई वैक्टर द्वारा फैलता है।',
            symptoms: 'युवा पत्तियों का ऊपर की ओर कर्लिंग, मोटा होना और पीला होना; अवरुद्ध पौधे और कम फल सेट।',
            prevention: 'वायरस-मुक्त पौध का उपयोग करें, पीले चिपचिपे जाल स्थापित करें और व्हाइटफ्लाई आबादी का प्रारंभिक प्रबंधन करें।',
            management: 'गंभीर रूप से संक्रमित पौधों को रोगी करें और व्हाइटफ्लाई को नियंत्रित करने के लिए अनुशंसित प्रणालीगत कीटनाशक लगाएं।',
            home_remedy: 'छोटे खेतों में नीम तेल और किण्वित छाछ घोल के छिड़काव से व्हाइटफ्लाई की संख्या कम करने में मदद मिल सकती है।',
            fertilizer: 'सूक्ष्म पोषक तत्वों के साथ संतुलित NPK',
            medicine: 'व्हाइटफ्लाई नियंत्रण के लिए प्रणालीगत कीटनाशक'
        },
        mr: {
            name: 'येलो लीफ कर्ल व्हायरस',
            description: 'व्हायरल रोग जो व्हाइटफ्लायद्वारे प्रसारित होते, पानांचे कर्लिंग आणि पिवळे होणे निर्माण करते.',
            cause: 'टोमॅटो येलो लीफ कर्ल व्हायरस (TYLCV) चे संसर्ग मुख्यत्वे व्हाइटफ्लाय वेक्टरद्वारे पसरते.',
            symptoms: 'तरुण पानांचे वरच्या दिशेने कर्लिंग, जाड होणे आणि पिवळे होणे; अवरुद्ध वनस्पती आणि कमी फळ सेट.',
            prevention: 'व्हायरस-मुक्त रोपे वापरा, पिवळे चिकट जाळी स्थापित करा आणि व्हाइटफ्लाय लोकसंख्येचे लवकर व्यवस्थापन करा.',
            management: 'गंभीरपणे संसर्गित वनस्पती रोगी करा आणि व्हाइटफ्लाय नियंत्रित करण्यासाठी शिफारस केलेले प्रणालीगत कीटकनाशक लावा.',
            home_remedy: 'लहान शेतांमध्ये नीम तेल आणि किण्वित छाछ द्रावणाची फवारणी व्हाइटफ्लाय संख्या कमी करण्यात मदत करू शकते.',
            fertilizer: 'सूक्ष्म पोषक तत्वांसह संतुलित NPK',
            medicine: 'व्हाइटफ्लाय नियंत्रणासाठी प्रणालीगत कीटकनाशक'
        }
    },
    'mosaic_virus': {
        hi: {
            name: 'मोज़ेक वायरस',
            description: 'वायरल रोग जो पत्तियों पर मोज़ेक हल्के और गहरे हरे पैटर्न पैदा करता है।',
            cause: 'TMV/CMV जैसे वायरस के कारण होता है, रस, एफिड्स, या दूषित उपकरणों और हाथों से फैलता है।',
            symptoms: 'पत्तियों पर चित्तीदार मोज़ेक पैटर्न, विकृति, अवरुद्ध विकास और कम उपज।',
            prevention: 'प्रतिरोधी किस्मों का उपयोग करें, उपकरणों को कीटाणुरहित करें, खेतों में धूम्रपान से बचें और एफिड वैक्टर को नियंत्रित करें।',
            management: 'संक्रमित पौधों को उखाड़कर नष्ट करें और अनुशंसित कीटनाशक या जाल के साथ कीट वैक्टर का प्रबंधन करें।',
            home_remedy: 'एफिड्स को दबाने और सख्त फील्ड स्वच्छता बनाए रखने के लिए नियमित रूप से नीम आधारित उत्पादों का छिड़काव करें।',
            fertilizer: 'संतुलित पोषण (12-12-12)',
            medicine: 'कोई सीधा इलाज नहीं - संक्रमित पौधों को हटाएं, एफिड्स को नियंत्रित करें'
        },
        mr: {
            name: 'मोझेक व्हायरस',
            description: 'व्हायरल रोग जो पानांवर मोझेक हलके आणि गडद हिरवे नमुने निर्माण करते.',
            cause: 'TMV/CMV सारख्या व्हायरसच्या कारणाने होते, रस, एफिड्स किंवा दूषित साधने आणि हातांद्वारे पसरते.',
            symptoms: 'पानांवर चित्तीदार मोझेक नमुना, विकृती, अवरुद्ध वाढ आणि कमी उत्पादन.',
            prevention: 'प्रतिरोधक जाती वापरा, साधने निर्जंतुक करा, शेतात धूम्रपान टाळा आणि एफिड वेक्टर नियंत्रित करा.',
            management: 'संसर्गित वनस्पती उपटून नष्ट करा आणि शिफारस केलेले कीटकनाशक किंवा जाळ्यांसह कीट वेक्टर व्यवस्थापित करा.',
            home_remedy: 'एफिड्स दाबण्यासाठी आणि कठोर शेत स्वच्छता राखण्यासाठी नियमितपणे नीम आधारित उत्पादने फवारा.',
            fertilizer: 'संतुलित पोषण (12-12-12)',
            medicine: 'कोणतेही थेट उपचार नाही - संसर्गित वनस्पती काढा, एफिड्स नियंत्रित करा'
        }
    }
};

// UI text for App page
const UI_TEXT_APP = {
    en: {
        appTitle: '🌾 AI Crop Disease Detection',
        appSubtitle: 'Early Detection, Better Protection',
        appLangLabel: 'Language / भाषा / भाषा',
        voiceGuideBtn: '🎤 Voice Guide',
        uploadTitle: 'Upload Crop Image',
        uploadHint: 'Click or drag image here',
        chooseFile: 'Choose File',
        analyzing: 'Analyzing image with AI models for accurate detection...',
        diseaseCardTitle: '🔍 Disease Detection Result',
        treatmentCardTitle: '💊 Treatment Suggestions',
        fertilizerTitle: 'Fertilizer Recommendation',
        medicineTitle: 'Medicine/Pesticide',
        shopsCardTitle: '🏪 Nearby Agricultural Shops',
        weatherCardTitle: '🌤️ Weather Advisory',
        whatToDo: 'What would you like to do?',
        doDisease: 'Check crop disease',
        doWeather: 'Check weather & shops',
        weatherLocationLabel: 'Enter your location:',
        getWeatherBtn: 'Get Weather',
        useLocationBtn: 'Use my live location',
        temperatureLabel: 'Temperature',
        humidityLabel: 'Humidity',
        conditionLabel: 'Condition',
        advisoryLabel: 'Advisory',
        detailsCardTitle: '🧾 Detailed Disease Information',
        causeLabel: 'Why this disease occurs',
        symptomsLabel: 'Main symptoms',
        preventionLabel: 'Prevention tips',
        managementLabel: 'Field management / proper solution',
        homeRemedyLabel: 'Home-made / low-cost solution',
        videoLabel: 'Video guide (YouTube)',
        youtubeLinkText: 'Open related videos on YouTube',
        youtubeHelper: 'Tap the button below to open related videos on YouTube in a new tab.',
        navHome: 'Home',
        navAbout: 'About',
        navContact: 'Contact',
        login: 'Login',
        register: 'Register',
        logout: 'Logout',
        navYojanas: 'Yojanas',
        navSevaFinance: 'Seva & Finance',
        shopsHint: 'Get weather for your location to see nearby shops.',
        shopsEmpty: 'No shops found in this area. Try a different location.'
    },
    hi: {
        appTitle: '🌾 एआई फसल रोग पहचान',
        appSubtitle: 'जल्दी पहचान, बेहतर सुरक्षा',
        appLangLabel: 'भाषा / Language / भाषा',
        voiceGuideBtn: '🎤 वॉयस गाइड',
        uploadTitle: 'फसल की तस्वीर अपलोड करें',
        uploadHint: 'यहाँ क्लिक करें या फोटो खींच कर लाएँ',
        chooseFile: 'फाइल चुनें',
        analyzing: 'सटीक पहचान के लिए AI मॉडल के साथ तस्वीर की जाँच की जा रही है...',
        diseaseCardTitle: '🔍 बीमारी का परिणाम',
        treatmentCardTitle: '💊 उपचार सुझाव',
        fertilizerTitle: 'उर्वरक सुझाव',
        medicineTitle: 'दवा / कीटनाशक',
        shopsCardTitle: '🏪 नज़दीकी कृषि दुकानें',
        weatherCardTitle: '🌤️ मौसम सलाह',
        whatToDo: 'आप क्या करना चाहेंगे?',
        doDisease: 'फसल की बीमारी जाँचें',
        doWeather: 'मौसम और दुकानें देखें',
        weatherLocationLabel: 'अपना स्थान लिखें:',
        getWeatherBtn: 'मौसम देखें',
        useLocationBtn: 'मेरा लाइव स्थान उपयोग करें',
        temperatureLabel: 'तापमान',
        humidityLabel: 'नमी',
        conditionLabel: 'मौसम',
        advisoryLabel: 'सलाह',
        detailsCardTitle: '🧾 बीमारी की विस्तृत जानकारी',
        causeLabel: 'यह बीमारी क्यों होती है',
        symptomsLabel: 'मुख्य लक्षण',
        preventionLabel: 'बचाव के उपाय',
        managementLabel: 'फसल प्रबंधन / सही समाधान',
        homeRemedyLabel: 'घर पर बनाए जाने वाले / कम लागत वाले उपाय',
        videoLabel: 'वीडियो मार्गदर्शन (YouTube)',
        youtubeLinkText: 'YouTube पर संबंधित वीडियो खोलें',
        youtubeHelper: 'नीचे दिए गए बटन पर क्लिक करके YouTube पर संबंधित वीडियो नए टैब में खोलें।',
        navHome: 'होम',
        navAbout: 'हमारे बारे में',
        navContact: 'संपर्क',
        login: 'लॉगिन',
        register: 'रजिस्टर',
        logout: 'लॉगआउट',
        navYojanas: 'योजनाएं',
        navSevaFinance: 'सेवा और वित्त',
        shopsHint: 'नज़दीकी दुकानें देखने के लिए पहले अपना स्थान लिखकर मौसम देखें।',
        shopsEmpty: 'इस क्षेत्र में कोई कृषि दुकान नहीं मिली। कृपया दूसरा स्थान आज़माएँ।'
    },
    mr: {
        appTitle: '🌾 एआय पिक रोग ओळख',
        appSubtitle: 'लवकर ओळख, चांगले संरक्षण',
        appLangLabel: 'भाषा / Language / भाषा',
        voiceGuideBtn: '🎤 व्हॉइस गाईड',
        uploadTitle: 'पिकाची प्रतिमा अपलोड करा',
        uploadHint: 'इथे क्लिक करा किंवा प्रतिमा ड्रॅग करा',
        chooseFile: 'फाईल निवडा',
        analyzing: 'अचूक ओळखीसाठी AI मॉडेल्ससह प्रतिमेची तपासणी सुरू आहे...',
        diseaseCardTitle: '🔍 रोग ओळख परिणाम',
        treatmentCardTitle: '💊 उपचार सूचना',
        fertilizerTitle: 'खत सूचना',
        medicineTitle: 'औषध / कीटकनाशक',
        shopsCardTitle: '🏪 जवळच्या कृषी दुकाने',
        weatherCardTitle: '🌤️ हवामान सल्ला',
        whatToDo: 'तुम्हाला काय करायचे आहे?',
        doDisease: 'पिकाचा रोग तपासा',
        doWeather: 'हवामान आणि दुकाने पाहा',
        weatherLocationLabel: 'आपले ठिकाण लिहा:',
        getWeatherBtn: 'हवामान पहा',
        useLocationBtn: 'माझे लाइव्ह लोकेशन वापरा',
        temperatureLabel: 'तापमान',
        humidityLabel: 'आर्द्रता',
        conditionLabel: 'हवामान',
        advisoryLabel: 'सल्ला',
        detailsCardTitle: '🧾 रोगाची सविस्तर माहिती',
        causeLabel: 'हा रोग का होतो',
        symptomsLabel: 'मुख्य लक्षणे',
        preventionLabel: 'प्रतिबंधात्मक उपाय',
        managementLabel: 'शेती व्यवस्थापन / योग्य उपाय',
        homeRemedyLabel: 'घरच्या घरी / कमी खर्चाचे उपाय',
        videoLabel: 'व्हिडिओ मार्गदर्शन (YouTube)',
        youtubeLinkText: 'YouTube वर संबंधित व्हिडिओ उघडा',
        youtubeHelper: 'खालील बटणावर क्लिक करून YouTube वर संबंधित व्हिडिओ नवीन टॅबमध्ये उघडा.',
        navHome: 'मुख्यपृष्ठ',
        navAbout: 'आमच्याबद्दल',
        navContact: 'संपर्क',
        login: 'लॉगिन',
        register: 'नोंदणी',
        logout: 'लॉगआउट',
        navYojanas: 'योजना',
        navSevaFinance: 'सेवा आणि वित्त',
        shopsHint: 'जवळच्या दुकाने पाहण्यासाठी प्रथम आपले ठिकाण टाकून हवामान बटण दाबा.',
        shopsEmpty: 'या भागात कोणतीही कृषी दुकाने आढळली नाहीत. कृपया दुसरे ठिकाण वापरून पाहा.'
    }
};

// Predefined voice messages (speak on click = user gesture, so voice works)
const VOICE_MSGS = {
    en: {
        upload: 'Please upload your crop image.',
        detecting: 'Detecting disease from the image.',
        result: 'Disease detected. Please see the treatment suggestions below.'
    },
    hi: {
        upload: 'कृपया अपनी फसल की तस्वीर अपलोड करें।',
        detecting: 'बीमारी का पता लगाया जा रहा है।',
        result: 'बीमारी का पता चल गया है। कृपया उपचार सुझाव देखें।'
    },
    mr: {
        upload: 'कृपया आपल्या पिकाची प्रतिमा अपलोड करा.',
        detecting: 'रोग शोधला जात आहे.',
        result: 'रोग सापडला आहे. कृपया उपचार सूचना पहा.'
    }
};

// Shop labels and product translations
const SHOP_I18N = {
    en: {
        distanceLabel: 'Distance',
        productsLabel: 'Products'
    },
    hi: {
        distanceLabel: 'दूरी',
        productsLabel: 'उत्पाद'
    },
    mr: {
        distanceLabel: 'अंतर',
        productsLabel: 'उत्पादने'
    }
};

function translateProducts(text, lang) {
    if (!text) return '';
    if (lang === 'hi') {
        if (text === 'Fertilizers, Pesticides, Seeds') {
            return 'उर्वरक, कीटनाशक, बीज';
        }
        if (text === 'Organic Fertilizers, Fungicides') {
            return 'जैविक उर्वरक, फफूंदनाशी दवाएँ';
        }
        if (text === 'All Agricultural Supplies') {
            return 'सभी कृषि सामग्री';
        }
    } else if (lang === 'mr') {
        if (text === 'Fertilizers, Pesticides, Seeds') {
            return 'खते, कीटकनाशके, बियाणे';
        }
        if (text === 'Organic Fertilizers, Fungicides') {
            return 'सेंद्रिय खते, बुरशीनाशके';
        }
        if (text === 'All Agricultural Supplies') {
            return 'सर्व कृषी साहित्य';
        }
    }
    return text;
}

function displayVoiceMessage(message) {
    if (!voiceStatus || !voiceMessage) return;
    voiceStatus.style.display = 'block';
    voiceMessage.textContent = message;
    setTimeout(function () { voiceStatus.style.display = 'none'; }, 6000);
}

function speakText(text, language) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    // Many systems don't ship a separate Marathi voice; use Hindi voice for Marathi text
    if (language === 'mr') {
        u.lang = 'hi-IN';
    } else if (language === 'hi') {
        u.lang = 'hi-IN';
    } else {
        u.lang = 'en-IN';
    }
    u.rate = 0.9;
    u.volume = 1;
    window.speechSynthesis.speak(u);
}

// Call this on button click so voice runs with user gesture
function speakCurrentStep() {
    if (uploadedFile && resultsSection.style.display !== 'none') {
        var disease = document.getElementById('diseaseName').textContent;
        var fertilizer = document.getElementById('fertilizerInfo').textContent;
        var medicine = document.getElementById('medicineInfo').textContent;
        var msg;
        if (selectedLanguage === 'hi') {
            msg = 'पता चला रोग: ' + disease + '. ' + fertilizer + '. ' + medicine;
        } else if (selectedLanguage === 'mr') {
            msg = 'सापडलेला रोग: ' + disease + '. ' + fertilizer + '. ' + medicine;
        } else {
            msg = 'Detected disease: ' + disease + '. ' + fertilizer + '. ' + medicine;
        }
        speakText(msg, selectedLanguage);
        displayVoiceMessage(msg);
    } else {
        var msgs = VOICE_MSGS[selectedLanguage] || VOICE_MSGS.en;
        var text = msgs.upload;
        speakText(text, selectedLanguage);
        displayVoiceMessage(text);
    }
}

// Optional: fetch and show message (voice still triggered by user click in speakCurrentStep)
async function triggerVoiceInstruction(step) {
    try {
        var res = await fetch('/voice-assistant', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ language: selectedLanguage, step: step })
        });
        var data = await res.json();
        displayVoiceMessage(data.message);
        speakText(data.text_to_speech || data.message, selectedLanguage);
    } catch (e) {
        var mset = VOICE_MSGS[selectedLanguage] || VOICE_MSGS.en;
        var fallback = mset[step] || VOICE_MSGS.en.upload;
        speakText(fallback, selectedLanguage);
        displayVoiceMessage(fallback);
    }
}

function applyAppLanguage() {
    var lang = selectedLanguage;
    var t = UI_TEXT_APP[lang] || UI_TEXT_APP.en;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var key = el.dataset.i18n;
        if (t[key]) {
            el.textContent = t[key];
        }
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    applyAppLanguage();
    console.log('Crop Disease Detection System Loaded');
});

