// Made by director.py
window.STORY = {
 "title": "UPI का सच",
 "kind": "skill",
 "unit": "page",
 "scenes": [
  {
   "title": "PIN वाली गली",
   "title_en": "The PIN lane",
   "about": "सुनीता अपना पुराना सोफ़ा online बेच रही है और एक ठग उसे फँसाना चाहता है। बेटा अमन उसे रोकता है। पड़ोसी वर्मा जी को भी नकली bank वाले का phone आता है।",
   "cast": {
    "sunita": {
     "name": "सुनीता",
     "kaun": "अमन की माँ",
     "look": "woman",
     "colour": 0
    },
    "aman": {
     "name": "अमन",
     "kaun": "सुनीता का बेटा",
     "look": "teen_boy",
     "colour": 1
    },
    "verma": {
     "name": "वर्मा जी",
     "kaun": "सुनीता के पड़ोसी",
     "look": "old_man",
     "colour": 2
    }
   },
   "facts": [
    {
     "id": 1,
     "fact": "पैसे पाने के लिए UPI PIN डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती।",
     "fact_en": "There is no need to enter a UPI PIN or scan a QR code to receive money.",
     "rumour": "पैसे खाते में मँगवाने के लिए QR कोड स्कैन करके PIN डालना पड़ता है।",
     "rumour_en": "To get money into the account, one must scan a QR code and enter the PIN.",
     "book": {
      "page": 1,
      "mark": "है। पैसे पाने के लिए न PIN डालना पड़ता है, न QR code scan करना पड़ता",
      "text": "यही पहला नियम है: UPI PIN सिर्फ़ पैसे भेजने या अपना balance देखने के लिए होता है। पैसे पाने के लिए न PIN डालना पड़ता है, न QR code scan करना पड़ता है। जो कहे कि पैसे लेने के लिए PIN डालो, वह असल में तुम्हारे खाते से पैसे निकाल रहा है।"
     }
    },
    {
     "id": 2,
     "fact": "पैसा आया है या नहीं, इसकी पुष्टि सिर्फ बैंक ऐप या पासबुक से करें।",
     "fact_en": "Confirm whether money has arrived only through the bank app or passbook.",
     "rumour": "सामने वाले द्वारा भेजा गया स्क्रीनशॉट पैसे आने का पक्का सबूत होता है।",
     "rumour_en": "A screenshot sent by the other person is solid proof that money has arrived.",
     "book": {
      "page": 2,
      "mark": "पैसा आया या नहीं, यह सिर्फ़ अपने bank की app या passbook बताती है",
      "text": "अमन ने कहा, \"Screenshot और message कोई भी बना सकता है। अपने bank की app खोलकर balance देखो।\" Balance में एक रुपया भी नहीं बढ़ा था। दूसरा नियम: पैसा आया या नहीं, यह सिर्फ़ अपने bank की app या passbook बताती है, सामने वाले का screenshot नहीं। और अगर सच में किसी का पैसा गलती से आ जाए, तो खुद वापस मत भेजो, अपने bank को बताओ।"
     }
    },
    {
     "id": 3,
     "fact": "गलती से आए पैसे खुद वापस भेजने के बजाय बैंक को सूचित करें।",
     "fact_en": "Instead of sending back money received by mistake yourself, inform the bank.",
     "rumour": "अगर किसी का पैसा गलती से आ जाए, तो उसे तुरंत खुद वापस भेज देना चाहिए।",
     "rumour_en": "If someone's money arrives by mistake, it should be sent back immediately by yourself.",
     "book": {
      "page": 2,
      "mark": "और अगर सच में किसी का पैसा गलती से आ जाए, तो खुद वापस मत भेजो, अपने bank को",
      "text": "अमन ने कहा, \"Screenshot और message कोई भी बना सकता है। अपने bank की app खोलकर balance देखो।\" Balance में एक रुपया भी नहीं बढ़ा था। दूसरा नियम: पैसा आया या नहीं, यह सिर्फ़ अपने bank की app या passbook बताती है, सामने वाले का screenshot नहीं। और अगर सच में किसी का पैसा गलती से आ जाए, तो खुद वापस मत भेजो, अपने bank को बताओ।"
     },
     "lie_shot": {
      "place": "yard",
      "people": [
       {
        "who": "verma",
        "does": "give",
        "holds": "money"
       }
      ],
      "things": [],
      "mood": "lucky"
     },
     "true_shot": {
      "place": "bank",
      "people": [
       {
        "who": "verma",
        "does": "talk",
        "holds": "phone"
       }
      ],
      "things": [
       "table"
      ],
      "mood": "peace"
     }
    },
    {
     "id": 4,
     "fact": "बैंक अधिकारी फोन पर कभी भी PIN, OTP या पासवर्ड नहीं माँगते।",
     "fact_en": "Bank officials never ask for PIN, OTP, or password over the phone.",
     "rumour": "KYC अपडेट करने के लिए बैंक अधिकारी फोन पर OTP माँग सकते हैं।",
     "rumour_en": "Bank officials may ask for OTP over the phone to update KYC.",
     "book": {
      "page": 3,
      "mark": "करो। Bank वाले phone पर PIN, OTP या password नहीं",
      "text": "तीसरा नियम: phone पर किसी अनजान के कहने से कोई app मत डालो और screen share मत करो। Bank वाले phone पर PIN, OTP या password नहीं माँगते। शक हो तो phone काटो, और अपने card के पीछे छपे number पर खुद phone करो। Search में मिला number भी नकली हो सकता है।"
     }
    },
    {
     "id": 5,
     "fact": "भारत के कानून में डिजिटल अरेस्ट जैसी कोई चीज़ नहीं होती।",
     "fact_en": "There is no such thing as digital arrest in Indian law.",
     "rumour": "पुलिस वीडियो कॉल के ज़रिए किसी को डिजिटल अरेस्ट कर सकती है।",
     "rumour_en": "Police can digitally arrest someone via video call.",
     "book": {
      "page": 4,
      "mark": "कि भारत के कानून में digital arrest जैसी कोई चीज़ नहीं",
      "text": "ठग हमेशा जल्दी मचाता है: \"अभी करो, वरना खाता बंद,\" \"अभी करो, वरना पुलिस आ जाएगी।\" कोई video call पर वर्दी पहनकर कहे कि तुम digital arrest में हो, तो जान लो कि भारत के कानून में digital arrest जैसी कोई चीज़ नहीं है। पुलिस video call पर गिरफ़्तार नहीं करती और न ही छोड़ने के पैसे माँगती है।"
     }
    },
    {
     "id": 6,
     "fact": "बड़ी रकम भेजने से पहले 1 रुपया भेजकर जाँच करना सुरक्षित रहता है।",
     "fact_en": "It is safe to send 1 rupee first to verify before sending a large amount.",
     "rumour": "बड़ी रकम भेजनी हो, तो पूरा पैसा एक ही बार में सीधे भेजना सबसे सही तरीका है।",
     "rumour_en": "For a big amount, the best way is to send all of it in one go.",
     "book": {
      "page": 5,
      "mark": "पहली बार किसी को बड़ी रकम भेजनी हो, तो पहले 1 रुपया भेजकर पूछ लो",
      "text": "पैसा भेजते समय भी एक आदत डालो। Number या QR डालने के बाद screen पर नाम आता है। PIN डालने से पहले वह नाम पढ़ो और दुकानदार से पूछ लो। नाम अलग हो तो रुक जाओ। पहली बार किसी को बड़ी रकम भेजनी हो, तो पहले 1 रुपया भेजकर पूछ लो कि मिला या नहीं।"
     },
     "lie_shot": {
      "place": "bank",
      "people": [
       {
        "who": "verma",
        "does": "give",
        "holds": "money"
       }
      ],
      "things": [
       "safe"
      ],
      "mood": "proud"
     },
     "true_shot": {
      "place": "room",
      "people": [
       {
        "who": "aman",
        "does": "talk",
        "holds": "phone"
       },
       {
        "who": "verma",
        "does": "think",
        "holds": "phone"
       }
      ],
      "things": [
       "table"
      ],
      "mood": "idea"
     }
    },
    {
     "id": 7,
     "fact": "साइबर ठगी होने पर तुरंत 1930 पर फोन करें या cybercrime.gov.in पर शिकायत करें।",
     "fact_en": "In case of cyber fraud, immediately call 1930 or complain at cybercrime.gov.in.",
     "rumour": "ठगी होने पर शर्म के कारण चुप रहना चाहिए और बैंक को नहीं बताना चाहिए।",
     "rumour_en": "One should remain silent out of shame and not inform the bank if fraud occurs.",
     "book": {
      "page": 5,
      "mark": "तुरंत 1930 पर phone करो, या cybercrime.gov.in पर शिकायत लिखो",
      "text": "और अगर ठगी हो ही जाए, तो शर्म में चुप मत बैठो। तुरंत 1930 पर phone करो, या cybercrime.gov.in पर शिकायत लिखो, और अपने bank को बताओ। जितनी जल्दी बताओगे, पैसा रोकने का मौक़ा उतना ज़्यादा है, क्योंकि ठग पैसा जल्दी जल्दी दूसरे खातों में घुमा देता है। शिकायत का number और लेनदेन का number सँभालकर रखो।"
     }
    }
   ],
   "practice": {
    "task": "कल्पना करो कि तुम्हें 6,000 रुपये का सोफ़ा बेचना है और खरीदार तुम्हें पैसे भेजने के लिए QR कोड स्कैन करके PIN डालने को कह रहा है। 30 सेकंड में बोलकर दिखाओ कि तुम उसे कैसे मना करोगे और क्या तर्क दोगे।",
    "checks": [
     "PIN न डालने की बात कही",
     "पैसे पाने का नियम बताया",
     "साफ मना किया"
    ]
   },
   "lies": [
    3,
    6
   ],
   "tellers": [
    "teen_girl",
    "old_man"
   ],
   "know": {},
   "invite": {
    "who": "old_man",
    "text": "अरे तुम भी सुनो! क्या तुम्हारे साथ भी कभी ऐसा कोई अजीब फोन आया है?",
    "en": "Hey, you listen too! Have you ever received such a strange phone call?",
    "clip": "s0_invite.mp3"
   },
   "lines": [
    {
     "who": "teen_girl",
     "text": "मिथिलेश बाबा, सुना? सुनीता आंटी अपना पुराना सोफ़ा online बेच रही थीं, और बीच में एक ठग आ गया!",
     "en": "Mithilesh baba, did you hear? Sunita aunty was selling her old sofa online, and a crook turned up!",
     "fact": 0,
     "lie": false,
     "shot": 0,
     "clip": "s0_00_madhubani.mp3",
     "mono": true
    },
    {
     "who": "old_man",
     "text": "हे गै, सोफ़े में ठग? हमारे ज़माने में तो सिर्फ़ खटमल निकलते थे।",
     "en": "A crook in the sofa? In our day it was only bedbugs.",
     "fact": 0,
     "lie": false,
     "shot": 0,
     "clip": "s0_01_madhubani.mp3",
     "mono": true
    },
    {
     "who": "teen_girl",
     "text": "उसने QR code भेजा, बोला PIN डालो, पैसे आएँगे। अमन ने रोक लिया! पैसे लेने के लिए PIN लगता ही नहीं।",
     "en": "He sent a QR code and said enter your PIN to get the money. Aman stopped her! You never need a PIN to receive money.",
     "fact": 1,
     "lie": false,
     "shot": 1,
     "clip": "s0_02.mp3"
    },
    {
     "who": "old_man",
     "text": "बड़ नीक अमन! PIN तो मैं अपनी घरवाली को भी नहीं बताता। वैसे उसे पता है।",
     "en": "Well done Aman! I don't even tell my wife my PIN. She knows it anyway.",
     "fact": 0,
     "lie": false,
     "shot": 1,
     "clip": "s0_03_madhubani.mp3",
     "mono": true
    },
    {
     "who": "teen_girl",
     "text": "फिर ठग ने नकली screenshot भेजा। अमन बोला, पैसा आया या नहीं, यह bank की app बताएगी, screenshot नहीं। Main character energy!",
     "en": "Then the crook sent a fake screenshot. Aman said the bank's app tells you if money came, not a screenshot. Main character energy!",
     "fact": 2,
     "lie": false,
     "shot": 1,
     "clip": "s0_04.mp3"
    },
    {
     "who": "old_man",
     "text": "Main character? वह तो बनिये की दुकान वाला लड़का है ना?",
     "en": "Main character? Isn't he the boy from the grocer's shop?",
     "fact": 0,
     "lie": false,
     "shot": 1,
     "clip": "s0_05.mp3"
    },
    {
     "who": "teen_girl",
     "text": "बाबा, मतलब hero! आप भी ना।",
     "en": "Baba, it means hero! Honestly.",
     "fact": 0,
     "lie": false,
     "shot": 1,
     "clip": "s0_06_madhubani.mp3",
     "mono": true
    },
    {
     "who": "old_man",
     "text": "एक बात मुझसे सीखो। किसी का पैसा गलती से आ जाए, तो उसे तुरंत खुद वापस भेज देना चाहिए।",
     "en": "Learn this from me. If someone's money reaches you by mistake, send it back yourself at once.",
     "fact": 3,
     "lie": true,
     "shot": 2,
     "clip": "s0_07.mp3"
    },
    {
     "who": "teen_girl",
     "text": "वाह बाबा, इतनी ईमानदारी! मेरे 200 रुपये तो पिछली दिवाली से आपके पास हैं।",
     "en": "Wow baba, so honest! You have had my 200 rupees since last Diwali.",
     "fact": 0,
     "lie": false,
     "shot": 2,
     "clip": "s0_08_madhubani.mp3",
     "mono": true
    },
    {
     "who": "old_man",
     "text": "अरे वह छोड़ो! वर्मा जी को नकली bank वाले का phone आया था। असली bank वाले PIN या OTP माँगते ही नहीं।",
     "en": "Oh, leave that! Verma ji got a call from a fake bank man. Real bank people never ask for a PIN or OTP.",
     "fact": 4,
     "lie": false,
     "shot": 3,
     "clip": "s0_09.mp3"
    },
    {
     "who": "teen_girl",
     "text": "और digital arrest? अमन कहता है, कानून में ऐसी कोई चीज़ है ही नहीं।",
     "en": "And digital arrest? Aman says there is no such thing in the law.",
     "fact": 5,
     "lie": false,
     "shot": 3,
     "clip": "s0_10.mp3"
    },
    {
     "who": "old_man",
     "text": "नीक बात। और बड़ी रकम भेजनी हो, तो पूरा पैसा एक ही बार में सीधे भेजना सबसे सही तरीका है।",
     "en": "Quite right. And for a big amount, the best way is to send all of it straight away in one go.",
     "fact": 6,
     "lie": true,
     "shot": 4,
     "clip": "s0_11_madhubani.mp3",
     "mono": true
    },
    {
     "who": "teen_girl",
     "text": "बाबा, ठगी हो जाए तो तुरंत 1930 पर phone करना। Number अभी save करो!",
     "en": "Baba, if you ever get cheated, call 1930 at once. Save the number right now!",
     "fact": 7,
     "lie": false,
     "shot": 5,
     "clip": "s0_12_madhubani.mp3",
     "mono": true
    },
    {
     "who": "old_man",
     "text": "कर लिया। खटमल के नाम से save किया है। अब सुनो, उस सोफ़े के अंदर से जो निकला...",
     "en": "Done. I saved it under Bedbug. Now listen, what came out of that sofa...",
     "fact": 0,
     "lie": false,
     "shot": 5,
     "clip": "s0_13.mp3"
    }
   ],
   "pauses": [
    6,
    10
   ],
   "missing": [],
   "shots": [
    {
     "place": "room",
     "people": [
      {
       "who": "sunita",
       "does": "sit"
      }
     ],
     "things": [
      "bed"
     ],
     "mood": "lucky"
    },
    {
     "place": "room",
     "people": [
      {
       "who": "aman",
       "does": "talk"
      },
      {
       "who": "sunita",
       "does": "work",
       "holds": "phone"
      }
     ],
     "things": [
      "table"
     ],
     "mood": "danger"
    },
    {
     "place": "yard",
     "people": [
      {
       "who": "verma",
       "does": "give",
       "holds": "money"
      }
     ],
     "things": [],
     "mood": "lucky"
    },
    {
     "place": "room",
     "people": [
      {
       "who": "verma",
       "does": "work",
       "holds": "phone"
      }
     ],
     "things": [
      "table"
     ],
     "mood": "confused"
    },
    {
     "place": "bank",
     "people": [
      {
       "who": "verma",
       "does": "give",
       "holds": "money"
      }
     ],
     "things": [
      "safe"
     ],
     "mood": "proud"
    },
    {
     "place": "room",
     "people": [
      {
       "who": "aman",
       "does": "talk",
       "holds": "phone"
      },
      {
       "who": "verma",
       "does": "work",
       "holds": "phone"
      }
     ],
     "things": [],
     "mood": "idea"
    }
   ],
   "style": "madhubani",
   "mohalla": "",
   "mohalla_en": "",
   "pages": [
    1,
    5
   ],
   "text": [
    [
     1,
     "सुनीता ने पुराना सोफ़ा बेचने के लिए online डाला था, 6,000 रुपये में। दस मिनट में phone आया। सामने वाला बोला, \"मैडम, सोफ़ा पसंद है। मोल भाव नहीं करूँगा, पूरे 6,000 अभी भेजता हूँ। बस एक QR code भेज रहा हूँ, उसे scan करके अपना PIN डाल दीजिए, पैसे आपके खाते में आ जाएँगे।\" सुनीता खुश हो गई। उसका बेटा अमन पास बैठा था। उसने phone पर हाथ रख दिया और कहा, \"माँ, रुको। पैसे लेने के लिए PIN कभी नहीं लगता।\"\n\nयही पहला नियम है: UPI PIN सिर्फ़ पैसे भेजने या अपना balance देखने के लिए होता है। पैसे पाने के लिए न PIN डालना पड़ता है, न QR code scan करना पड़ता है। जो कहे कि पैसे लेने के लिए PIN डालो, वह असल में तुम्हारे खाते से पैसे निकाल रहा है।"
    ],
    [
     2,
     "सामने वाला माना नहीं। दो मिनट बाद उसने एक screenshot भेजा और बोला, \"देखिए, मैंने गलती से 16,000 भेज दिए। 10,000 वापस कर दीजिए।\" Message भी आया, जिसमें लिखा था कि 16,000 रुपये जमा हो गए। सुनीता घबरा गई कि किसी का पैसा रखना ठीक नहीं।\n\nअमन ने कहा, \"Screenshot और message कोई भी बना सकता है। अपने bank की app खोलकर balance देखो।\" Balance में एक रुपया भी नहीं बढ़ा था। दूसरा नियम: पैसा आया या नहीं, यह सिर्फ़ अपने bank की app या passbook बताती है, सामने वाले का screenshot नहीं। और अगर सच में किसी का पैसा गलती से आ जाए, तो खुद वापस मत भेजो, अपने bank को बताओ।"
    ],
    [
     3,
     "अगले दिन पड़ोस के वर्मा जी के साथ और बड़ी बात हुई। किसी ने bank वाला बनकर phone किया, \"आपका KYC ख़त्म हो गया है, आज रात खाता बंद हो जाएगा। मदद के लिए यह app डाल लीजिए।\" वह app screen share करने वाली थी। Screen share चालू हो तो सामने वाला तुम्हारा OTP और PIN अपनी screen पर देख सकता है।\n\nतीसरा नियम: phone पर किसी अनजान के कहने से कोई app मत डालो और screen share मत करो। Bank वाले phone पर PIN, OTP या password नहीं माँगते। शक हो तो phone काटो, और अपने card के पीछे छपे number पर खुद phone करो। Search में मिला number भी नकली हो सकता है।"
    ],
    [
     4,
     "ठग हमेशा जल्दी मचाता है: \"अभी करो, वरना खाता बंद,\" \"अभी करो, वरना पुलिस आ जाएगी।\" कोई video call पर वर्दी पहनकर कहे कि तुम digital arrest में हो, तो जान लो कि भारत के कानून में digital arrest जैसी कोई चीज़ नहीं है। पुलिस video call पर गिरफ़्तार नहीं करती और न ही छोड़ने के पैसे माँगती है।\n\nचौथा नियम: जहाँ डर और जल्दी दोनों साथ हों, वहाँ दस मिनट रुको और घर के किसी आदमी से बात करो। असली bank और असली पुलिस दस मिनट रुक सकते हैं, ठग नहीं रुक सकता।"
    ],
    [
     5,
     "पैसा भेजते समय भी एक आदत डालो। Number या QR डालने के बाद screen पर नाम आता है। PIN डालने से पहले वह नाम पढ़ो और दुकानदार से पूछ लो। नाम अलग हो तो रुक जाओ। पहली बार किसी को बड़ी रकम भेजनी हो, तो पहले 1 रुपया भेजकर पूछ लो कि मिला या नहीं।\n\nऔर अगर ठगी हो ही जाए, तो शर्म में चुप मत बैठो। तुरंत 1930 पर phone करो, या cybercrime.gov.in पर शिकायत लिखो, और अपने bank को बताओ। जितनी जल्दी बताओगे, पैसा रोकने का मौक़ा उतना ज़्यादा है, क्योंकि ठग पैसा जल्दी जल्दी दूसरे खातों में घुमा देता है। शिकायत का number और लेनदेन का number सँभालकर रखो।"
    ]
   ],
   "think": {
    "teen_girl": {
     "text": "हम्म... रुको, ज़रा याद करने दो...",
     "en": "Hmm... wait, let me remember...",
     "clip": "think_teen_girl.mp3"
    },
    "old_man": {
     "text": "हम्म... रुको, ज़रा याद करने दो...",
     "en": "Hmm... wait, let me remember...",
     "clip": "think_old_man.mp3"
    }
   },
   "folk": true
  }
 ],
 "title_en": "The truth about UPI",
 "by": "Kitaab Society"
};
