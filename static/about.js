// About page i18n
function aboutLang() {
  return localStorage.getItem('uiLang') || 'en';
}

const ABOUT_TEXT = {
  en: {
    navHome: 'Home',
    navAbout: 'About',
    navContact: 'Contact',
    logout: 'Logout',
    login: 'Login',
    register: 'Register',
    aboutHeroTitle: 'About our AI Crop Care platform',
    aboutHeroSubtitle: 'Built to help farmers make faster, safer crop decisions.',
    aboutMissionTitle: 'Our mission',
    aboutMissionBody1:
      'We want every farmer to have access to simple, practical and affordable crop advice. Many farmers lose yield because diseases are detected late, or because the wrong pesticides and fertilizers are used. Our platform combines image analysis, local weather and agronomy knowledge to give clear, step-by-step guidance.',
    aboutMissionBody2:
      'The goal is not to replace the local agronomist, but to give farmers a trusted digital assistant that saves time, reduces guesswork and improves income, especially for small and marginal farmers.',
    aboutHowTitle: 'How the system helps you',
    aboutHowPoint1:
      'Upload a clear photo of an affected leaf or plant part to get a probable disease name and description.',
    aboutHowPoint2:
      'See recommended fertilizers and pesticides for that disease, with simple text you can read or listen to in your own language.',
    aboutHowPoint3:
      'View nearby agro shops so you know where to buy the suggested inputs.',
    aboutHowPoint4:
      'Check weather conditions and advisories before spraying, so you choose the right time and avoid losses.',
    aboutHowPoint5:
      'Use the Hindi / Marathi / English voice assistant to guide farmers who are not comfortable reading long text on mobile screens.',
    aboutTechTitle: 'Technology behind the platform',
    aboutTechBody1:
      'The backend of the platform is built in Python using the Flask framework. A convolutional neural network model (TensorFlow / Keras) is used to analyze crop images and map them to known disease patterns. Weather information is fetched from a public API and combined with simple rules to generate easy-to-understand advisories.',
    aboutTechBody2:
      'On the frontend, we use responsive HTML, CSS and JavaScript so that the application works smoothly on mobiles, tablets and desktops. The browser\'s Web Speech API is used to read important instructions in English, Hindi and Marathi, so the experience is accessible for farmers who prefer audio guidance.',
    aboutFutureTitle: 'Our roadmap',
    aboutFutureBody1:
      'In the future we plan to support more crops, more regional languages, offline usage in low-network areas, and deeper integration with agri-input suppliers and government schemes. We also aim to continuously improve the disease detection model as more real-world images from farmers are collected (with their consent).'
  },
  hi: {
    navHome: 'होम',
    navAbout: 'हमारे बारे में',
    navContact: 'संपर्क करें',
    logout: 'लॉगआउट',
    login: 'लॉगिन',
    register: 'रजिस्टर',
    aboutHeroTitle: 'हमारा एआई फसल देखभाल प्लेटफ़ॉर्म',
    aboutHeroSubtitle: 'किसानों को तेज़ और सुरक्षित निर्णय लेने में मदद करने के लिए बनाया गया।',
    aboutMissionTitle: 'हमारा उद्देश्य',
    aboutMissionBody1:
      'हम चाहते हैं कि हर किसान को सरल, व्यावहारिक और सस्ती फसल सलाह मिले। बहुत से किसान इसलिए नुकसान उठाते हैं क्योंकि रोग देर से पकड़ में आते हैं, या गलत दवा और उर्वरक इस्तेमाल किए जाते हैं। हमारा प्लेटफ़ॉर्म इमेज विश्लेषण, लोकल मौसम और एग्रोनॉमी ज्ञान को जोड़ कर स्टेप-बाय-स्टेप मार्गदर्शन देता है।',
    aboutMissionBody2:
      'उद्देश्य स्थानीय कृषि विशेषज्ञ की जगह लेना नहीं है, बल्कि किसानों को एक भरोसेमंद डिजिटल सहायक देना है जो समय बचाए, अनुमान कम करे और खासकर छोटे और सीमांत किसानों की आमदनी बढ़ाने में मदद करे।',
    aboutHowTitle: 'यह सिस्टम आपकी कैसे मदद करता है',
    aboutHowPoint1:
      'प्रभावित पत्ते या पौधे के हिस्से की साफ़ तस्वीर अपलोड करें और संभावित रोग का नाम और विवरण देखें।',
    aboutHowPoint2:
      'उसी रोग के लिए सुझाए गए उर्वरक और कीटनाशक देखें, जिन्हें आप अपनी भाषा में पढ़ या सुन सकते हैं।',
    aboutHowPoint3:
      'पास की कृषि दुकानों की सूची देखें ताकि आप सुझाए गए इनपुट आसानी से खरीद सकें।',
    aboutHowPoint4:
      'स्प्रे करने से पहले मौसम की स्थिति और सलाह देखें, ताकि आप सही समय चुन कर नुकसान से बच सकें।',
    aboutHowPoint5:
      'हिंदी / मराठी / अंग्रेज़ी वॉयस असिस्टेंट का उपयोग करें, ताकि जो किसान लंबा टेक्स्ट पढ़ने में सहज नहीं हैं, उन्हें भी स्पष्ट मार्गदर्शन मिल सके।',
    aboutTechTitle: 'प्लेटफ़ॉर्म के पीछे की तकनीक',
    aboutTechBody1:
      'प्लेटफ़ॉर्म का बैकएंड Python और Flask फ्रेमवर्क से बना है। एक कॉन्वोल्यूशनल न्यूरल नेटवर्क (TensorFlow / Keras) फसल की तस्वीरों का विश्लेषण करता है और उन्हें ज्ञात रोग पैटर्न से जोड़ता है। मौसम की जानकारी सार्वजनिक API से ली जाती है और सरल नियमों के साथ मिलाकर आसान सलाह तैयार की जाती है।',
    aboutTechBody2:
      'फ्रंटएंड पर, हम रेस्पॉन्सिव HTML, CSS और JavaScript का उपयोग करते हैं ताकि यह ऐप मोबाइल, टैबलेट और डेस्कटॉप पर सुचारू रूप से चले। ब्राउज़र का Web Speech API महत्वपूर्ण निर्देशों को अंग्रेज़ी, हिंदी और मराठी में पढ़ कर सुनाता है, ताकि ऑडियो मार्गदर्शन पसंद करने वाले किसानों की भी मदद हो सके।',
    aboutFutureTitle: 'आगे की योजना',
    aboutFutureBody1:
      'आगे चलकर हम और अधिक फसलें, क्षेत्रीय भाषाएँ, कम नेटवर्क वाले इलाकों के लिए ऑफलाइन उपयोग और एग्री-इनपुट सप्लायर्स तथा सरकारी योजनाओं के साथ गहरा इंटीग्रेशन जोड़ना चाहते हैं। किसानों की अनुमति से जुटाई गई वास्तविक तस्वीरों से हम रोग पहचान मॉडल को लगातार बेहतर बनाते रहेंगे।'
  },
  mr: {
    navHome: 'मुख्यपृष्ठ',
    navAbout: 'आमच्याबद्दल',
    navContact: 'संपर्क',
    logout: 'लॉगआउट',
    login: 'लॉगिन',
    register: 'नोंदणी',
    aboutHeroTitle: 'आमचा एआय पिक काळजी प्लॅटफॉर्म',
    aboutHeroSubtitle: 'शेतकऱ्यांना जलद आणि सुरक्षित निर्णय घेण्यासाठी तयार केलेले साधन.',
    aboutMissionTitle: 'आमचे ध्येय',
    aboutMissionBody1:
      'प्रत्येक शेतकऱ्याला सोपी, व्यवहार्य आणि परवडणारी कृषी सल्ला मिळावा हे आमचे ध्येय आहे. अनेक वेळा रोग उशिरा लक्षात येतात किंवा चुकीची औषधे आणि खते वापरली जातात, त्यामुळे उत्पादन घटते. आमचा प्लॅटफॉर्म प्रतिमा विश्लेषण, स्थानिक हवामान आणि कृषी विज्ञान यांचे मिश्रण करून टप्प्याटप्प्याने मार्गदर्शन करतो.',
    aboutMissionBody2:
      'उद्देश स्थानिक कृषी तज्ज्ञांची जागा घेणे नाही, तर शेतकऱ्याला एक विश्वासार्ह डिजिटल सहाय्यक देणे आहे जो वेळ वाचवतो, अंदाज कमी करतो आणि विशेषतः लहान व सीमांत शेतकऱ्यांचे उत्पन्न वाढवण्यास मदत करतो.',
    aboutHowTitle: 'सिस्टम तुमची कशी मदत करते',
    aboutHowPoint1:
      'बाधित पान किंवा पिकाच्या भागाचा स्वच्छ फोटो अपलोड करा आणि संभाव्य रोगाचे नाव व वर्णन पहा.',
    aboutHowPoint2:
      'त्या रोगासाठी सुचवलेली खते आणि कीटकनाशके पहा, जे तुम्ही तुमच्या भाषेत वाचू किंवा ऐकू शकता.',
    aboutHowPoint3:
      'जवळच्या कृषी दुकानांची माहिती पहा, जेणेकरून सुचवलेले इनपुट सहज खरेदी करता येतील.',
    aboutHowPoint4:
      'फवारणी करण्यापूर्वी हवामान आणि सल्ला तपासा, योग्य वेळ निवडा आणि तोटा टाळा.',
    aboutHowPoint5:
      'हिंदी / मराठी / इंग्रजी व्हॉइस असिस्टंटचा वापर करा, ज्यामुळे लांब मजकूर वाचणे कठीण वाटणाऱ्या शेतकऱ्यांनाही स्पष्ट मार्गदर्शन मिळेल.',
    aboutTechTitle: 'प्लॅटफॉर्म मागची तंत्रज्ञान',
    aboutTechBody1:
      'या प्लॅटफॉर्मचा बॅकएंड Python आणि Flask फ्रेमवर्कवर आधारित आहे. कॉन्वोल्यूशनल न्यूरल नेटवर्क मॉडेल (TensorFlow / Keras) पिकांच्या प्रतिमांचे विश्लेषण करून त्यांना ज्ञात रोग पॅटर्नशी जुळवते. हवामानाची माहिती सार्वजनिक API मधून घेतली जाते आणि सोप्या नियमांसह एकत्र करून समजण्यास सोप्या सूचना तयार केल्या जातात.',
    aboutTechBody2:
      'फ्रंटएंडसाठी आम्ही रेस्पॉन्सिव HTML, CSS आणि JavaScript वापरतो, त्यामुळे हे अॅप मोबाईल, टॅबलेट आणि डेस्कटॉपवर चांगल्या पद्धतीने चालते. ब्राउजरचा Web Speech API महत्त्वाच्या सूचना इंग्रजी, हिंदी आणि मराठीत वाचून दाखवतो, त्यामुळे ऑडिओ मार्गदर्शन पसंत करणाऱ्या शेतकऱ्यांनाही मदत मिळते.',
    aboutFutureTitle: 'आगामी योजना',
    aboutFutureBody1:
      'पुढील टप्प्यात आम्ही अधिक पिके, अधिक प्रादेशिक भाषा, कमी नेटवर्क असलेल्या भागांसाठी ऑफलाइन वापर आणि एग्री-इनपुट पुरवठादार व शासकीय योजनांसोबत सखोल एकत्रीकरण जोडण्याचे उद्दिष्ट ठेवले आहे. शेतकऱ्यांच्या संमतीने गोळा झालेल्या प्रत्यक्ष प्रतिमांवर आधारित आपण रोग ओळख मॉडेल सतत सुधारत राहू.'
  }
};

function applyAboutLanguage() {
  var lang = aboutLang();
  var t = ABOUT_TEXT[lang] || ABOUT_TEXT.en;
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var key = el.dataset.i18n;
    if (t[key]) {
      el.textContent = t[key];
    }
  });
}

document.addEventListener('DOMContentLoaded', applyAboutLanguage);

