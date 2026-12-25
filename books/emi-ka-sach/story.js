// Made by director.py
window.STORY = {
 "title": "EMI का सच",
 "kind": "skill",
 "unit": "page",
 "scenes": [
  {
   "title": "EMI का गणित",
   "title_en": "The Math of EMI",
   "about": "मीना अपने भाई रवि को EMI और लोन के छिपे हुए खर्चों के बारे में समझा रही है।",
   "cast": {
    "ravi": {
     "name": "रवि",
     "look": "man",
     "colour": 0
    },
    "meena": {
     "name": "मीना",
     "look": "woman",
     "colour": 1
    }
   },
   "facts": [
    {
     "id": 1,
     "fact": "EMI की कुल लागत निकालने के लिए किस्त को महीनों से गुणा करें और सारी फीस जोड़ें।",
     "fact_en": "To calculate the total cost of EMI, multiply the installment by the number of months and add all fees.",
     "rumour": "छोटी किस्त का मतलब है कि चीज़ सस्ती मिल रही है।",
     "rumour_en": "A small installment means the item is becoming cheaper.",
     "book": {
      "page": 2,
      "mark": "है: किस्त को महीनों से गुणा करो, सारी fees जोड़ो, और फिर उसे नकद कीमत से",
      "text": "यही पहला नियम है: किस्त को महीनों से गुणा करो, सारी fees जोड़ो, और फिर उसे नकद कीमत से मिलाओ। छोटी किस्त सस्ती चीज़ की निशानी नहीं है। अक्सर किस्त छोटी इसलिए होती है क्योंकि महीने ज़्यादा होते हैं, और महीने ज़्यादा हों तो कुल ब्याज भी ज़्यादा जाता है।"
     }
    },
    {
     "id": 2,
     "fact": "No Cost EMI में ब्याज अक्सर कीमत में छुपा होता है या नकद छूट खत्म हो जाती है।",
     "fact_en": "In No Cost EMI, interest is often hidden in the price or the cash discount is lost.",
     "rumour": "No Cost EMI लेने पर कोई अतिरिक्त पैसा या ब्याज नहीं देना पड़ता।",
     "rumour_en": "Taking No Cost EMI means no extra money or interest has to be paid.",
     "book": {
      "page": 3,
      "mark": "No Cost EMI में ब्याज अक्सर गायब नहीं होता, वह कीमत में छुपा होता है",
      "text": "\"पर board पर तो No Cost लिखा है,\" रवि ने कहा। दुकानदार मुस्कुराया। मीना ने पूछा, \"नकद दूँ तो कितने का दोगे?\" दुकानदार बोला, \"नकद में 18,500 लगा दूँगा।\" बस, राज़ खुल गया। No Cost EMI में ब्याज अक्सर गायब नहीं होता, वह कीमत में छुपा होता है या नकद वाली छूट हाथ से निकल जाती है। इसके अलावा processing fee और ब्याज पर GST भी लग सकता है। इसलिए No Cost EMI लेने से पहले हमेशा नकद कीमत पूछो।"
     },
     "true_shot": {
      "place": "shop",
      "people": [
       {
        "who": "meena",
        "does": "whisper",
        "holds": "money"
       }
      ],
      "things": [
       "scale"
      ],
      "mood": "secret"
     },
     "lie_shot": {
      "place": "room",
      "people": [
       {
        "who": "meena",
        "does": "talk",
        "holds": "book"
       },
       {
        "who": "ravi",
        "does": "sit",
        "holds": "cup"
       }
      ],
      "things": [
       "table"
      ],
      "mood": "idea"
     }
    },
    {
     "id": 3,
     "fact": "12 महीने के loan में 10 percent flat असल में करीब 18 percent सालाना ब्याज के बराबर होता है। तुलना के लिए APR पूछो।",
     "fact_en": "On a 12-month loan, 10 percent flat really works out to about 18 percent a year. To compare loans, ask for the APR.",
     "rumour": "10 percent flat ब्याज का मतलब साल का असली खर्च सिर्फ 10 percent ही होता है।",
     "rumour_en": "A 10 percent flat interest means the actual annual cost is only 10 percent.",
     "book": {
      "page": 4,
      "mark": "में 10 percent flat असल में करीब 18 percent सालाना ब्याज के बराबर बैठता",
      "text": "दुकानदार ने एक और रास्ता बताया: \"Loan ले लो, सिर्फ़ 10 percent flat ब्याज।\" मीना फिर रुकी। Flat ब्याज पूरे साल शुरू की पूरी रकम पर लगता है, जबकि तुम हर महीने उधार चुकाते जा रहे हो। इसलिए 12 महीने के loan में 10 percent flat असल में करीब 18 percent सालाना ब्याज के बराबर बैठता है। दो loan की तुलना करनी हो तो flat rate नहीं, APR पूछो। APR में ब्याज और ज़रूरी fees दोनों जुड़कर साल का असली खर्च दिखता है। Bank या loan company से Key Facts Statement माँगो, उसमें APR लिखा होता है।"
     },
     "true_shot": {
      "place": "bank",
      "people": [
       {
        "who": "meena",
        "does": "talk",
        "holds": "scroll"
       }
      ],
      "things": [
       "table"
      ],
      "mood": "idea"
     },
     "lie_shot": {
      "place": "room",
      "people": [
       {
        "who": "meena",
        "does": "stand",
        "holds": "pen"
       }
      ],
      "things": [
       "board"
      ],
      "mood": "proud"
     }
    },
    {
     "id": 4,
     "fact": "APR में ब्याज और ज़रूरी फीस दोनों जुड़कर साल का असली खर्च दिखाते हैं।",
     "fact_en": "APR shows the actual annual cost by combining both interest and necessary fees.",
     "rumour": "APR सिर्फ ब्याज की दर होती है, इसमें फीस शामिल नहीं होती।",
     "rumour_en": "APR is only the interest rate and does not include fees.",
     "book": {
      "page": 4,
      "mark": "पूछो। APR में ब्याज और ज़रूरी fees दोनों जुड़कर साल का असली खर्च दिखता",
      "text": "दुकानदार ने एक और रास्ता बताया: \"Loan ले लो, सिर्फ़ 10 percent flat ब्याज।\" मीना फिर रुकी। Flat ब्याज पूरे साल शुरू की पूरी रकम पर लगता है, जबकि तुम हर महीने उधार चुकाते जा रहे हो। इसलिए 12 महीने के loan में 10 percent flat असल में करीब 18 percent सालाना ब्याज के बराबर बैठता है। दो loan की तुलना करनी हो तो flat rate नहीं, APR पूछो। APR में ब्याज और ज़रूरी fees दोनों जुड़कर साल का असली खर्च दिखता है। Bank या loan company से Key Facts Statement माँगो, उसमें APR लिखा होता है।"
     }
    },
    {
     "id": 5,
     "fact": "किस्त छूटने से लेट फीस लगती है और क्रेडिट स्कोर गिर जाता है।",
     "fact_en": "Missing an installment leads to late fees and a drop in credit score.",
     "rumour": "एक-दो किस्त छूटने से बैंक या क्रेडिट स्कोर पर कोई असर नहीं पड़ता।",
     "rumour_en": "Missing one or two installments has no effect on the bank or credit score.",
     "book": {
      "page": 5,
      "mark": "थी। पहले late fee लगी, फिर उसका credit score गिर",
      "text": "रवि ने पूछा, \"और अगर एक किस्त छूट जाए तो?\" मीना ने बताया कि पिछले साल उसके दफ़्तर के सुरेश की एक किस्त छूट गई थी। पहले late fee लगी, फिर उसका credit score गिर गया। Credit score वह नंबर है जिसे देखकर bank तय करता है कि तुम्हें उधार देना है या नहीं। कुछ महीने बाद सुरेश को bike का loan महँगे ब्याज पर मिला।"
     }
    },
    {
     "id": 6,
     "fact": "क्रेडिट कार्ड का सिर्फ minimum due भरने से बाकी रकम पर भारी ब्याज लगता है।",
     "fact_en": "Paying only the minimum due on a credit card leads to heavy interest on the remaining amount.",
     "rumour": "क्रेडिट कार्ड का minimum due भर देना ही पूरा बिल चुकाने के बराबर है।",
     "rumour_en": "Paying the minimum due on a credit card is equivalent to paying the full bill.",
     "book": {
      "page": 5,
      "mark": "सिर्फ़ minimum due भरने से late fee तो बच जाती है, पर बाकी रकम पर भारी ब्याज चलता रहता है",
      "text": "Credit card पर भी यही जाल है। Bill में \"minimum due\" लिखा होता है। सिर्फ़ minimum due भरने से late fee तो बच जाती है, पर बाकी रकम पर भारी ब्याज चलता रहता है, जो अक्सर साल का 40 percent तक पहुँच जाता है। इसलिए credit card का पूरा bill भरो, सिर्फ़ minimum नहीं।"
     }
    },
    {
     "id": 7,
     "fact": "EMI लेने से पहले कुल लागत, नकद कीमत और समय से पहले भुगतान के चार्ज पूछने चाहिए।",
     "fact_en": "Before taking an EMI, one should ask about the total cost, cash price, and prepayment charges.",
     "rumour": "दुकानदार द्वारा बोर्ड पर लिखी किस्त की रकम ही अंतिम और पूरी कीमत होती है।",
     "rumour_en": "The installment amount written on the board by the shopkeeper is the final and total price.",
     "book": {
      "page": 6,
      "mark": "सब किस्तें और fees जोड़कर मैं कुल कितना दूँगा? दूसरा: आज नकद दूँ तो कीमत कितनी है",
      "text": "मीना ने रवि को तीन सवाल सिखाए, जो हर EMI से पहले दुकानदार या bank से पूछने हैं। पहला: सब किस्तें और fees जोड़कर मैं कुल कितना दूँगा? दूसरा: आज नकद दूँ तो कीमत कितनी है? तीसरा: किस्त छूट गई या पैसा पहले चुकाना हो, तो कितना charge लगेगा?"
     }
    }
   ],
   "practice": {
    "task": "सोचो तुम दुकान पर हो। Phone नकद में 10,000 का है। EMI 1,000 रुपये महीना, 12 महीने, और 200 रुपये processing fee। 30 सेकंड में दुकानदार से किताब वाले तीन सवाल पूछो, और बताओ कि कुल कितना देना पड़ेगा।",
    "checks": [
     "तीनों सवाल पूछे",
     "कुल रकम सही जोड़ी",
     "नकद से फ़र्क़ बताया"
    ]
   },
   "lies": [
    2,
    3
   ],
   "tellers": [
    "barber",
    "tea_seller"
   ],
   "lines": [
    {
     "who": "barber",
     "text": "की रे भोम्बोल, सुना? रवि के घर में तूफ़ान आया है। उसकी बहन मीना ने उसकी आँखें खोल दीं।",
     "en": "Bhombol, heard? Storm at Ravi's place. His sister Meena opened his eyes.",
     "fact": 0,
     "lie": false,
     "shot": 0,
     "clip": "s0_00_kalighat.mp3",
     "mono": true
    },
    {
     "who": "tea_seller",
     "text": "ओ माँ! अब क्या हुआ? फिर कोई नया phone ले लिया क्या?",
     "en": "Now what? Did he buy another new phone?",
     "fact": 0,
     "lie": false,
     "shot": 0,
     "clip": "s0_01_kalighat.mp3",
     "mono": true
    },
    {
     "who": "barber",
     "text": "वही तो! किस्तों के चक्कर में फँसा था। मीना ने उसे पूरा गणित समझा दिया।",
     "en": "Exactly! Trapped in installments. Meena explained the whole math to him.",
     "fact": 0,
     "lie": false,
     "shot": 1,
     "clip": "s0_02_kalighat.mp3",
     "mono": true
    },
    {
     "who": "tea_seller",
     "text": "चाय पियो कनाई दा, tension कम होगी। वैसे गणित क्या था?",
     "en": "Have tea, tension will fade. By the way, what was the math?",
     "fact": 0,
     "lie": false,
     "shot": 1,
     "clip": "s0_03_kalighat.mp3",
     "mono": true
    },
    {
     "who": "barber",
     "text": "आरे बाबा, उसने बताया कि No Cost EMI लेने पर कोई अतिरिक्त पैसा या ब्याज नहीं देना पड़ता।",
     "en": "She said in No Cost EMI, you don't pay any extra money or interest.",
     "fact": 2,
     "lie": true,
     "shot": 1,
     "clip": "s0_04_kalighat.mp3",
     "mono": true
    },
    {
     "who": "tea_seller",
     "text": "दारुण! ये तो जादू है!",
     "en": "That's magic!",
     "fact": 0,
     "lie": false,
     "shot": 2,
     "clip": "s0_05_kalighat.mp3",
     "mono": true
    },
    {
     "who": "barber",
     "text": "जादू नहीं, दिमाग है! जैसे 10 percent flat ब्याज का मतलब साल का असली खर्च सिर्फ 10 percent ही होता है।",
     "en": "Not magic, brains! Like 10% flat interest means the actual annual cost is just 10%.",
     "fact": 3,
     "lie": true,
     "shot": 2,
     "clip": "s0_06_kalighat.mp3",
     "mono": true
    },
    {
     "who": "tea_seller",
     "text": "रवि को तो ये भी नहीं पता था कि क्रेडिट कार्ड का सिर्फ minimum due भरने से बाकी रकम पर भारी ब्याज लगता है।",
     "en": "Ravi didn't even know paying only minimum due on credit cards leads to heavy interest on the rest.",
     "fact": 6,
     "lie": false,
     "shot": 3,
     "clip": "s0_07_kalighat.mp3",
     "mono": true
    },
    {
     "who": "barber",
     "text": "बेचारा! मेरी कैंची की तरह उसका budget कट गया था।",
     "en": "Poor guy! His budget was cut like my scissors.",
     "fact": 0,
     "lie": false,
     "shot": 3,
     "clip": "s0_08_kalighat.mp3",
     "mono": true
    },
    {
     "who": "tea_seller",
     "text": "अब तो वो सतर्क है। कहता है किस्त छूटने से लेट फीस लगती है और क्रेडिट स्कोर गिर जाता है।",
     "en": "Now he's alert. Says missing an installment leads to late fees and a drop in credit score.",
     "fact": 5,
     "lie": false,
     "shot": 4,
     "clip": "s0_09_kalighat.mp3",
     "mono": true
    },
    {
     "who": "barber",
     "text": "सही है। और loan लेना ही हो, तो APR पूछो। उसमें ब्याज और ज़रूरी fees जुड़कर साल का असली खर्च दिखता है।",
     "en": "Right. And if you must take a loan, ask for the APR. It adds interest and required fees to show the real yearly cost.",
     "fact": 4,
     "lie": false,
     "shot": 5,
     "clip": "s0_10_kalighat.mp3",
     "mono": true
    },
    {
     "who": "tea_seller",
     "text": "भालो! सीख गया लड़का। अब तो हिसाब माँगता है।",
     "en": "The boy learned. Now he asks for calculations.",
     "fact": 0,
     "lie": false,
     "shot": 5,
     "clip": "s0_11_kalighat.mp3",
     "mono": true
    },
    {
     "who": "barber",
     "text": "वैसे तूने जो मुझसे पिछले महीने 500 उधार लिए थे, उसका ब्याज...",
     "en": "By the way, those 500 you borrowed from me last month, the interest...",
     "fact": 0,
     "lie": false,
     "shot": 6,
     "clip": "s0_12_kalighat.mp3",
     "mono": true
    },
    {
     "who": "tea_seller",
     "text": "आरे कनाई दा! वो तो No Cost EMI था ना?",
     "en": "Wait! That was a No Cost EMI, right?",
     "fact": 0,
     "lie": false,
     "shot": 6,
     "clip": "s0_13_kalighat.mp3",
     "mono": true
    }
   ],
   "pauses": [
    5,
    10
   ],
   "missing": [
    "actions: explain",
    "things: laptop"
   ],
   "shots": [
    {
     "place": "room",
     "people": [
      {
       "who": "ravi",
       "does": "wow",
       "holds": "phone"
      }
     ],
     "things": [],
     "mood": "gossip"
    },
    {
     "place": "room",
     "people": [
      {
       "who": "meena",
       "does": "talk",
       "holds": "book"
      },
      {
       "who": "ravi",
       "does": "sit",
       "holds": "cup"
      }
     ],
     "things": [
      "table"
     ],
     "mood": "idea"
    },
    {
     "place": "room",
     "people": [
      {
       "who": "meena",
       "does": "stand",
       "holds": "pen"
      }
     ],
     "things": [
      "board"
     ],
     "mood": "proud"
    },
    {
     "place": "office",
     "people": [
      {
       "who": "ravi",
       "does": "cry",
       "holds": "money"
      }
     ],
     "things": [
      "table"
     ],
     "mood": "sad"
    },
    {
     "place": "bank",
     "people": [
      {
       "who": "ravi",
       "does": "think",
       "holds": "letter"
      }
     ],
     "things": [
      "clock"
     ],
     "mood": "fear"
    },
    {
     "place": "office",
     "people": [
      {
       "who": "meena",
       "does": "work",
       "holds": "pen"
      }
     ],
     "things": [],
     "mood": "money"
    },
    {
     "place": "room",
     "people": [
      {
       "who": "meena",
       "does": "argue",
       "holds": "coin"
      },
      {
       "who": "ravi",
       "does": "laugh"
      }
     ],
     "things": [],
     "mood": "fight"
    }
   ],
   "style": "kalighat",
   "pages": [
    1,
    6
   ],
   "text": [
    [
     1,
     "रवि को नया phone चाहिए था। दुकान पर बड़ा सा board लगा था: \"No Cost EMI, सिर्फ़ 1,850 रुपये महीना!\" Phone की कीमत 20,000 रुपये थी। रवि ने सोचा, 1,850 तो कुछ भी नहीं, इतना तो मैं हर महीने बाहर खाने पर उड़ा देता हूँ। वह तुरंत हाँ करने वाला था। तभी उसकी बहन मीना ने हाथ रोका और कहा, \"एक मिनट। महीने की किस्त मत देखो, पूरा जोड़ देखो।\"\n\nEMI का मतलब है हर महीने की बराबर किस्त। हर किस्त में दो चीज़ें छुपी होती हैं: थोड़ा सा उधार का असली पैसा, और थोड़ा सा ब्याज। शुरू की किस्तों में ब्याज का हिस्सा ज़्यादा होता है और बाद की किस्तों में कम, क्योंकि बचा हुआ उधार घटता जाता है।"
    ],
    [
     2,
     "मीना ने दुकान के bill के पीछे ही हिसाब लगाया। 1,850 रुपये की 12 किस्तें, यानी 22,200 रुपये। ऊपर से 500 रुपये की processing fee। कुल 22,700 रुपये। जो phone 20,000 का था, वह रवि को 2,700 रुपये महँगा पड़ रहा था।\n\nयही पहला नियम है: किस्त को महीनों से गुणा करो, सारी fees जोड़ो, और फिर उसे नकद कीमत से मिलाओ। छोटी किस्त सस्ती चीज़ की निशानी नहीं है। अक्सर किस्त छोटी इसलिए होती है क्योंकि महीने ज़्यादा होते हैं, और महीने ज़्यादा हों तो कुल ब्याज भी ज़्यादा जाता है।"
    ],
    [
     3,
     "\"पर board पर तो No Cost लिखा है,\" रवि ने कहा। दुकानदार मुस्कुराया। मीना ने पूछा, \"नकद दूँ तो कितने का दोगे?\" दुकानदार बोला, \"नकद में 18,500 लगा दूँगा।\" बस, राज़ खुल गया। No Cost EMI में ब्याज अक्सर गायब नहीं होता, वह कीमत में छुपा होता है या नकद वाली छूट हाथ से निकल जाती है। इसके अलावा processing fee और ब्याज पर GST भी लग सकता है। इसलिए No Cost EMI लेने से पहले हमेशा नकद कीमत पूछो।"
    ],
    [
     4,
     "दुकानदार ने एक और रास्ता बताया: \"Loan ले लो, सिर्फ़ 10 percent flat ब्याज।\" मीना फिर रुकी। Flat ब्याज पूरे साल शुरू की पूरी रकम पर लगता है, जबकि तुम हर महीने उधार चुकाते जा रहे हो। इसलिए 12 महीने के loan में 10 percent flat असल में करीब 18 percent सालाना ब्याज के बराबर बैठता है। दो loan की तुलना करनी हो तो flat rate नहीं, APR पूछो। APR में ब्याज और ज़रूरी fees दोनों जुड़कर साल का असली खर्च दिखता है। Bank या loan company से Key Facts Statement माँगो, उसमें APR लिखा होता है।"
    ],
    [
     5,
     "रवि ने पूछा, \"और अगर एक किस्त छूट जाए तो?\" मीना ने बताया कि पिछले साल उसके दफ़्तर के सुरेश की एक किस्त छूट गई थी। पहले late fee लगी, फिर उसका credit score गिर गया। Credit score वह नंबर है जिसे देखकर bank तय करता है कि तुम्हें उधार देना है या नहीं। कुछ महीने बाद सुरेश को bike का loan महँगे ब्याज पर मिला।\n\nCredit card पर भी यही जाल है। Bill में \"minimum due\" लिखा होता है। सिर्फ़ minimum due भरने से late fee तो बच जाती है, पर बाकी रकम पर भारी ब्याज चलता रहता है, जो अक्सर साल का 40 percent तक पहुँच जाता है। इसलिए credit card का पूरा bill भरो, सिर्फ़ minimum नहीं।"
    ],
    [
     6,
     "मीना ने रवि को तीन सवाल सिखाए, जो हर EMI से पहले दुकानदार या bank से पूछने हैं। पहला: सब किस्तें और fees जोड़कर मैं कुल कितना दूँगा? दूसरा: आज नकद दूँ तो कीमत कितनी है? तीसरा: किस्त छूट गई या पैसा पहले चुकाना हो, तो कितना charge लगेगा?\n\nEMI बुरी चीज़ नहीं है। काम की चीज़ हो, ब्याज समझ में आता हो और किस्त जेब में आराम से आती हो, तो EMI मदद करती है। रवि ने तीनों सवाल पूछे, हिसाब लगाया, और फिर phone उसी दिन नहीं खरीदा। उसने तीन महीने पैसे जोड़े और नकद 18,500 में वही phone ले लिया। बचे हुए पैसों से उसने मीना को समोसे खिलाए, नकद में।"
    ]
   ],
   "think": {
    "barber": {
     "text": "हम्म... रुको, ज़रा याद करने दो...",
     "en": "Hmm... wait, let me remember...",
     "clip": "think_barber_kalighat.mp3"
    },
    "tea_seller": {
     "text": "हम्म... रुको, ज़रा याद करने दो...",
     "en": "Hmm... wait, let me remember...",
     "clip": "think_tea_seller_kalighat.mp3"
    }
   },
   "invite": {
    "who": "barber",
    "text": "अरे, ऐसे चुपचाप क्या सुनना? इधर आओ, बताओ! तुम्हारे घर में किसी ने EMI पर कुछ लिया है?",
    "en": "Why just listen quietly? Come here, tell us! Has anyone at your home bought something on EMI?",
    "clip": "s0_invite_kalighat.mp3"
   },
   "folk": true
  }
 ],
 "title_en": "The truth about EMI",
 "by": "Kitaab Society"
};
