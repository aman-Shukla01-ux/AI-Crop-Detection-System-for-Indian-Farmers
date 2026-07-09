// Contact page i18n
function contactLang() {
  return localStorage.getItem('uiLang') || 'en';
}

const CONTACT_TEXT = {
  en: {
    navHome: 'Home',
    navAbout: 'About',
    navContact: 'Contact',
    logout: 'Logout',
    login: 'Login',
    register: 'Register',
    contactHeroTitle: 'Contact our agri-tech team',
    contactHeroSubtitle: 'We are happy to help you use this platform in your farming practice.',
    contactSupportTitle: 'Support for farmers',
    contactSupportBody1:
      'If you face any difficulty in uploading images, understanding disease results, or using the voice assistant, you can reach out to our support team. We will try to explain the steps in simple language and help you use the platform confidently.',
    contactSupportBody2:
      'When you contact us, please share details like your crop, approximate location (village / taluka / district), and a short description of the problem. This helps us respond faster and with more relevant advice.',
    contactDetailsTitle: 'Contact details',
    contactEmailLabel: 'Email:',
    contactPhoneLabel: 'Phone:',
    contactHoursLabel: 'Support hours:',
    contactHoursValue: 'Monday to Saturday, 9:00 AM to 6:00 PM (IST)',
    contactFeedbackTitle: 'Feedback and suggestions',
    contactFeedbackBody1:
      'We welcome feedback from farmers, agri-input dealers and experts. Your suggestions help us decide which crops, languages and features to prioritize next. If this platform is useful to you, please share it with other farmers in your network.'
  },
  hi: {
    navHome: 'होम',
    navAbout: 'हमारे बारे में',
    navContact: 'संपर्क करें',
    logout: 'लॉगआउट',
    login: 'लॉगिन',
    register: 'रजिस्टर',
    contactHeroTitle: 'हमारी एग्री-टेक टीम से संपर्क करें',
    contactHeroSubtitle: 'हम इस प्लेटफ़ॉर्म को आपकी खेती में उपयोग करने में मदद करने के लिए तैयार हैं।',
    contactSupportTitle: 'किसानों के लिए सहायता',
    contactSupportBody1:
      'अगर आपको फोटो अपलोड करने, बीमारी के परिणाम समझने या वॉयस असिस्टेंट का उपयोग करने में कोई कठिनाई हो रही है, तो आप हमारी सपोर्ट टीम से संपर्क कर सकते हैं। हम सरल भाषा में स्टेप समझाने की कोशिश करेंगे ताकि आप प्लेटफ़ॉर्म को आत्मविश्वास के साथ उपयोग कर सकें।',
    contactSupportBody2:
      'संपर्क करते समय कृपया फसल का नाम, अनुमानित स्थान (गाँव / तहसील / ज़िला) और समस्या का छोटा विवरण ज़रूर लिखें। इससे हम जल्दी और बेहतर उत्तर दे पाएंगे।',
    contactDetailsTitle: 'संपर्क विवरण',
    contactEmailLabel: 'ईमेल:',
    contactPhoneLabel: 'फ़ोन:',
    contactHoursLabel: 'सपोर्ट समय:',
    contactHoursValue: 'सोमवार से शनिवार, सुबह 9:00 से शाम 6:00 (IST)',
    contactFeedbackTitle: 'फीडबैक और सुझाव',
    contactFeedbackBody1:
      'हम किसानों, एग्री-इनपुट डीलरों और विशेषज्ञों से फीडबैक का स्वागत करते हैं। आपके सुझावों से हमें यह तय करने में मदद मिलती है कि आगे कौन सी फसलें, भाषाएँ और फीचर्स प्राथमिकता में रखनी हैं। यदि यह प्लेटफ़ॉर्म आपके लिए उपयोगी है, तो कृपया इसे अपने आसपास के अन्य किसानों के साथ साझा करें।'
  },
  mr: {
    navHome: 'मुख्यपृष्ठ',
    navAbout: 'आमच्याबद्दल',
    navContact: 'संपर्क',
    logout: 'लॉगआउट',
    login: 'लॉगिन',
    register: 'नोंदणी',
    contactHeroTitle: 'आमच्या अॅग्री-टेक टीमशी संपर्क साधा',
    contactHeroSubtitle: 'ही सुविधा आपल्या शेतीमध्ये वापरण्यास आम्ही आनंदाने मदत करू.',
    contactSupportTitle: 'शेतकऱ्यांसाठी मदत',
    contactSupportBody1:
      'फोटो अपलोड करताना, रोगाचा निकाल समजून घेताना किंवा व्हॉइस असिस्टंट वापरताना अडचण येत असेल तर तुम्ही आमच्या सपोर्ट टीमशी संपर्क करू शकता. आम्ही सोप्या भाषेत पायरी-पायरीने समजावून सांगण्याचा प्रयत्न करू, जेणेकरून तुम्ही हा प्लॅटफॉर्म आत्मविश्वासाने वापरू शकाल.',
    contactSupportBody2:
      'संपर्क करताना कृपया पिकाचे नाव, अंदाजे ठिकाण (गाव / तालुका / जिल्हा) आणि समस्येचे थोडक्यात वर्णन नक्की लिहा. यामुळे आम्हाला वेगाने आणि अधिक नेमकेपणाने उत्तर देता येईल.',
    contactDetailsTitle: 'संपर्क तपशील',
    contactEmailLabel: 'ईमेल:',
    contactPhoneLabel: 'फोन:',
    contactHoursLabel: 'सपोर्ट वेळ:',
    contactHoursValue: 'सोमवार ते शनिवार, सकाळी 9:00 ते सायं. 6:00 (IST)',
    contactFeedbackTitle: 'प्रतिसाद आणि सूचना',
    contactFeedbackBody1:
      'आम्ही शेतकरी, एग्री-इनपुट विक्रेते आणि तज्ज्ञांकडून मिळणाऱ्या सूचनांचे स्वागत करतो. तुमच्या सूचनांमुळे पुढे कोणती पिके, भाषा आणि फीचर्स प्राधान्याने घ्यायचे हे ठरवण्यास मदत मिळते. जर हा प्लॅटफॉर्म तुमच्यासाठी उपयोगी असेल, तर कृपया तो आसपासच्या इतर शेतकऱ्यांपर्यंत पोहोचवा.'
  }
};

function applyContactLanguage() {
  var lang = contactLang();
  var t = CONTACT_TEXT[lang] || CONTACT_TEXT.en;
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var key = el.dataset.i18n;
    if (t[key]) {
      el.textContent = t[key];
    }
  });
}

document.addEventListener('DOMContentLoaded', applyContactLanguage);

