// Example of loading language JSON
const languageData = {
    "en": {
        "blinkHeadingText": "Dry Eye Test",
        "blinkStepHeadingText0_1": "Step 1: Prepare for the Test",
        "blinkStepHeadingText0_2": "Please follow the instructions carefully.",
        "blinkStartButton": "Start the Test",
        "blinkStepHeadingText1": "Position your face correctly",
        "blinkStepHeadingText2_1": "Blink your eyes when you are ready.",
        "blinkStepHeadingText2_2": "The timer will start once you blink.",
        "blinkStepHeadingText2_3": "Focus on the screen and stay still.",
        "blinkSecUnit": "seconds",
        "blinkReadyText": "Are you ready?",
        "blinkRetryButton": "Retry",
        "blinkResultHeadingText": "Your Score",
        "blinkResultScoreText": "Result Score",
        "blinkResultComment1_1": "Excellent! Your blink rate is perfect.",
        "blinkResultComment1_2": "Your eyes are in great condition.",
        "blinkResultComment1_3": "Keep up the good work!",
        "blinkResultComment1_4": "Thank you for taking the test.",
        "blinkIconScoreText": "Score Chart",
        "blinkFooterText1": "Thank you for using our test.",
        "blinkFooterText2": "For more information, visit our website."
    },
    "ar": {
        "blinkHeadingText": "اختبار جفاف العين",
        "blinkStepHeadingText0_1": "الخطوة 1: الاستعداد للاختبار",
        "blinkStepHeadingText0_2": "يرجى اتباع التعليمات بعناية.",
        "blinkStartButton": "ابدأ الاختبار",
        "blinkStepHeadingText1": "ضع وجهك بشكل صحيح",
        "blinkStepHeadingText2_1": "غمض عينيك عندما تكون جاهزًا.",
        "blinkStepHeadingText2_2": "سيبدأ العداد عندما تغمض عينيك.",
        "blinkStepHeadingText2_3": "ركز على الشاشة وابق ثابتًا.",
        "blinkSecUnit": "ثواني",
        "blinkReadyText": "هل أنت جاهز؟",
        "blinkRetryButton": "إعادة المحاولة",
        "blinkResultHeadingText": "نتيجتك",
        "blinkResultScoreText": "نتيجة الاختبار",
        "blinkResultComment1_1": "ممتاز! معدل غمض عينيك مثالي.",
        "blinkResultComment1_2": "عينيك في حالة ممتازة.",
        "blinkResultComment1_3": "استمر في العمل الجيد!",
        "blinkResultComment1_4": "شكرًا لك على إجراء الاختبار.",
        "blinkIconScoreText": "مخطط النقاط",
        "blinkFooterText1": "شكرًا لاستخدامك اختبارنا.",
        "blinkFooterText2": "للمزيد من المعلومات، قم بزيارة موقعنا."
    }
}

  
  // Set language function
  function setLanguage(lang) {
    const elementsToTranslate = document.querySelectorAll('[data-translate]');
    
    elementsToTranslate.forEach((element) => {
      const key = element.getAttribute('data-translate');
      element.innerText = languageData[lang][key];
    });
  }
  
  // Set default language (e.g., English)
  setLanguage('en');
  