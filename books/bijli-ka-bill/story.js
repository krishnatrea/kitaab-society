// Made by director.py
window.STORY = {
 "title": "बिजली के bill का सच",
 "title_en": "The truth about the electricity bill",
 "by": "Kitaab Society",
 "kind": "skill",
 "unit": "page",
 "scenes": [
  {
   "title": "मीटर का चोर कौन",
   "about": "रमेश के घर बिजली का bill 1,300 से 2,400 रुपये हो गया है। रमेश को पड़ोसी पर शक है। बेटी कविता bill और meter लेकर बैठ जाती है।",
   "style": "cheriyal",
   "folk": true,
   "mohalla": "",
   "mohalla_en": "",
   "pages": [
    1,
    5
   ],
   "tellers": [
    "man",
    "teen_girl"
   ],
   "know": {
    "man": "रमेश का bill ग़लती से इनके घर आ गया था",
    "teen_girl": "कविता इसके साथ college जाती है"
   },
   "cast": {
    "ramesh": {
     "name": "रमेश",
     "kaun": "घर के मालिक, bill से परेशान",
     "look": "man",
     "colour": 0
    },
    "kavita": {
     "name": "कविता",
     "kaun": "रमेश की बेटी",
     "look": "teen_girl",
     "colour": 1
    },
    "padosi": {
     "name": "पड़ोसी",
     "kaun": "जिस पर रमेश को शक है",
     "look": "merchant",
     "colour": 2
    }
   },
   "facts": [
    {
     "id": 1,
     "fact": "Bill में रुपये से पहले unit देखनी चाहिए।",
     "rumour": null,
     "book": {
      "page": 1,
      "mark": "नियम: रुपये से पहले unit",
      "text": "पहला नियम: रुपये से पहले unit देखो। कविता ने meter पर जाकर देखा, bill में लिखी reading और meter की reading मेल खा रही थी। यानी bill सही था, चोर कोई नहीं था।"
     },
     "fact_en": "Check the units before the total amount on the bill.",
     "rumour_en": null
    },
    {
     "id": 2,
     "fact": "Bill और meter की reading मेल खा रही थी, चोर कोई नहीं था।",
     "rumour": "पड़ोसी सच में रमेश की line से अपना AC चला रहा था।",
     "book": {
      "page": 1,
      "mark": "यानी bill सही था, चोर कोई नहीं",
      "text": "पहला नियम: रुपये से पहले unit देखो। कविता ने meter पर जाकर देखा, bill में लिखी reading और meter की reading मेल खा रही थी। यानी bill सही था, चोर कोई नहीं था।"
     },
     "fact_en": "The bill and meter reading matched; there was no thief.",
     "rumour_en": "The neighbor really was running his AC on Ramesh's line.",
     "true_shot": {
      "place": "room",
      "people": [
       {
        "who": "ramesh",
        "does": "read",
        "holds": "letter"
       }
      ],
      "things": [
       "table"
      ],
      "mood": "peace"
     },
     "lie_shot": {
      "place": "yard",
      "people": [
       {
        "who": "padosi",
        "does": "argue"
       }
      ],
      "things": [
       "tools"
      ],
      "mood": "betrayal"
     }
    },
    {
     "id": 3,
     "fact": "10 watt का LED bulb सौ घंटे में एक unit जलाता है।",
     "rumour": null,
     "book": {
      "page": 2,
      "mark": "है। 10 watt का LED bulb सौ घंटे चले, तब जाकर एक unit जलती",
      "text": "एक unit का मतलब है एक किलोवाट घंटा। यानी 1,000 watt की चीज़ एक घंटा चले तो एक unit जलती है। 10 watt का LED bulb सौ घंटे चले, तब जाकर एक unit जलती है। पर 2,000 watt का geyser सिर्फ़ आधे घंटे में एक unit जला देता है।"
     },
     "fact_en": "A 10 watt LED bulb uses one unit in a hundred hours.",
     "rumour_en": null
    },
    {
     "id": 4,
     "fact": "2,000 watt का geyser आधे घंटे में एक unit जला देता है।",
     "rumour": null,
     "book": {
      "page": 2,
      "mark": "पर 2,000 watt का geyser सिर्फ़ आधे घंटे में एक unit जला देता",
      "text": "एक unit का मतलब है एक किलोवाट घंटा। यानी 1,000 watt की चीज़ एक घंटा चले तो एक unit जलती है। 10 watt का LED bulb सौ घंटे चले, तब जाकर एक unit जलती है। पर 2,000 watt का geyser सिर्फ़ आधे घंटे में एक unit जला देता है।"
     },
     "fact_en": "A 2,000 watt geyser burns one unit in half an hour.",
     "rumour_en": null
    },
    {
     "id": 5,
     "fact": "ज़्यादा unit जलने पर ऊपर वाली unit महँगी मिलती हैं।",
     "rumour": null,
     "book": {
      "page": 3,
      "mark": "में पहली कुछ unit सस्ती होती हैं, और उसके बाद की unit महँगी होती जाती",
      "text": "Bill में एक और चीज़ होती है, slab। ज़्यादातर राज्यों में पहली कुछ unit सस्ती होती हैं, और उसके बाद की unit महँगी होती जाती हैं। इसलिए unit दुगुनी होने पर bill दुगुने से भी ज़्यादा हो सकता है। महँगा दाम सिर्फ़ ऊपर वाली unit पर लगता है, सारी unit पर नहीं। हर राज्य के दाम अलग हैं, और वे bill के पीछे या बिजली company की website पर लिखे होते हैं।"
     },
     "fact_en": "Higher unit consumption leads to more expensive slabs.",
     "rumour_en": null
    },
    {
     "id": 6,
     "fact": "Fixed charge घर बंद रहे तब भी देना पड़ता है।",
     "rumour": "घर बंद रहे तो fixed charge नहीं लगता, इसलिए रमेश ने पूरे परिवार को मामा के घर भेज दिया।",
     "book": {
      "page": 3,
      "mark": "है। वह connection का दाम है, और घर बंद रहे तब भी देना पड़ता",
      "text": "Bill में fixed charge भी होता है। वह connection का दाम है, और घर बंद रहे तब भी देना पड़ता है।"
     },
     "fact_en": "Fixed charges must be paid even if the house is closed.",
     "rumour_en": "Ramesh sent his family to his uncle's place thinking fixed charges don't apply to closed houses.",
     "true_shot": {
      "place": "room",
      "people": [
       {
        "who": "ramesh",
        "does": "think",
        "holds": "letter"
       }
      ],
      "things": [
       "lamp"
      ],
      "mood": "money"
     },
     "lie_shot": {
      "place": "street",
      "people": [
       {
        "who": "ramesh",
        "does": "leave",
        "holds": "bag"
       }
      ],
      "things": [
       "car"
      ],
      "mood": "hurry"
     }
    },
    {
     "id": 7,
     "fact": "बिजली कटने का डरावना message ठग का हो सकता है।",
     "rumour": null,
     "book": {
      "page": 5,
      "mark": "वह ठग हो सकता है। Bill हमेशा company की अपनी app, website या दफ़्तर में ही देखो",
      "text": "आख़िरी नियम: bill की reading और meter की reading मेल न खाए, तो meter की photo खींचो और बिजली company में शिकायत लिखो। शिकायत का number सँभालकर रखो। और phone पर message आए कि \"आज रात बिजली कट जाएगी, इस number पर call करो,\" तो घबराओ मत। वह ठग हो सकता है। Bill हमेशा company की अपनी app, website या दफ़्तर में ही देखो और भरो।"
     },
     "fact_en": "Scary messages about power cuts could be from scammers.",
     "rumour_en": null
    }
   ],
   "lies": [
    2,
    6
   ],
   "lines": [
    {
     "who": "man",
     "text": "अय्यो श्राव्या, रमेश का bill ग़लती से मेरे घर आ गया। 2,400 रुपये! मेरी तो साँस अटक गई।",
     "fact": 0,
     "lie": false,
     "clip": null,
     "en": "Ayyo Shravya, Ramesh's bill came to my house by mistake. 2,400 rupees! It took my breath away.",
     "shot": 0
    },
    {
     "who": "teen_girl",
     "text": "Uncle, bill उसका और heart attack आपको? Full drama!",
     "fact": 0,
     "lie": false,
     "clip": null,
     "en": "Uncle, it's his bill, why are you the one having a heart attack? Such drama!",
     "shot": 0
    },
    {
     "who": "teen_girl",
     "text": "और चोर भी पकड़ा गया। पड़ोसी उसकी line से अपना AC चला रहा था! कविता मेरे साथ college में है।",
     "fact": 2,
     "lie": true,
     "clip": null,
     "en": "And the thief is caught. The neighbor was running his AC on Ramesh's line! Kavita is in my college.",
     "shot": 1
    },
    {
     "who": "man",
     "text": "मैं कहता था न, जो आदमी चाय फूँककर ठंडी नहीं करता, उसके घर AC होगा।",
     "fact": 0,
     "lie": false,
     "clip": null,
     "en": "I always said so! A man who won't blow on his own tea to cool it must have an AC at home.",
     "shot": 1
    },
    {
     "who": "man",
     "text": "कल रमेश की बेटी कविता ने मुझे भी समझाया, uncle, पहले रुपये नहीं, unit देखो।",
     "fact": 1,
     "lie": false,
     "clip": null,
     "en": "Yesterday Ramesh's daughter Kavita explained it to me too—Uncle, look at the units first, not the money.",
     "shot": 2
    },
    {
     "who": "teen_girl",
     "text": "और आप तो bill को पहले आँख बंद करके देखते हैं, फिर एक आँख खोलकर!",
     "fact": 0,
     "lie": false,
     "clip": null,
     "en": "And you look at the bill with your eyes closed first, then open one eye to double-check!",
     "shot": 2
    },
    {
     "who": "teen_girl",
     "text": "रमेश uncle रोज़ bulb पर चिल्लाते थे। LED bulb तो सौ घंटे में एक unit जलाता है!",
     "fact": 3,
     "lie": false,
     "clip": null,
     "en": "Ramesh uncle used to scream at every bulb. An LED bulb only uses one unit every hundred hours!",
     "shot": 3
    },
    {
     "who": "man",
     "text": "सौ घंटे? और मैं अँधेरे में नहाता रहा! साबुन समझकर कल मोमबत्ती घिस ली।",
     "fact": 0,
     "lie": false,
     "clip": null,
     "en": "Hundred hours? And here I was bathing in the dark! I even rubbed a candle thinking it was soap yesterday.",
     "shot": 3
    },
    {
     "who": "teen_girl",
     "text": "असली खाऊ geyser है। आधे घंटे में एक unit साफ़!",
     "fact": 4,
     "lie": false,
     "clip": null,
     "en": "The real culprit is the geyser. One unit gone in just half an hour!",
     "shot": 4
    },
    {
     "who": "man",
     "text": "अवुना? यानी मेरी पत्नी का गरम पानी मेरी तनख़्वाह उबाल रहा है।",
     "fact": 0,
     "lie": false,
     "clip": null,
     "en": "Really? So my wife's hot water is basically boiling away my salary.",
     "shot": 4
    },
    {
     "who": "teen_girl",
     "text": "और ज़्यादा unit जली तो ऊपर वाली unit महँगी मिलती हैं। इसीलिए bill उछल जाता है।",
     "fact": 5,
     "lie": false,
     "clip": null,
     "en": "And if you use more units, the higher slabs are more expensive. That's why the bill jumps.",
     "shot": 4
    },
    {
     "who": "man",
     "text": "इसीलिए रमेश ने पूरे परिवार को मामा के घर भेजा। घर बंद, तो fixed charge भी बंद!",
     "fact": 6,
     "lie": true,
     "clip": null,
     "en": "That's why Ramesh sent his whole family to his maternal uncle's place. House closed, fixed charges closed!",
     "shot": 5
    },
    {
     "who": "teen_girl",
     "text": "और मामा का bill? वह किसके घर जाएगा?",
     "fact": 0,
     "lie": false,
     "clip": null,
     "en": "And the uncle's bill? Whose house will that go to?",
     "shot": 5
    },
    {
     "who": "man",
     "text": "मामा का bill... रुको, मामा तो मेरे बग़ल में रहते हैं! कहीं उनकी line भी...",
     "fact": 0,
     "lie": false,
     "clip": null,
     "en": "The uncle's bill... wait, he lives right next to me! I wonder if his line is also...",
     "shot": 5
    }
   ],
   "pauses": [
    5,
    9
   ],
   "practice": {
    "task": "मान लो घर का bill अचानक दुगुना आया है। अपने घरवालों को बताओ कि तुम क्या क्या देखोगे।",
    "checks": [
     "पिछली और इस बार की reading या unit देखने की बात कही",
     "Meter की reading से bill मिलाने की बात कही",
     "Geyser, AC या heater जैसी बड़ी चीज़ का ज़िक्र किया"
    ]
   },
   "think": {
    "man": {
     "text": "हम्म... रुको, ज़रा याद करने दो...",
     "en": "Hmm... wait, let me remember...",
     "clip": null
    },
    "teen_girl": {
     "text": "अरे, यह तो सोचना पड़ेगा...",
     "en": "Oh, this one needs some thought...",
     "clip": null
    }
   },
   "invite": {
    "who": "teen_girl",
    "text": "आप बताओ, आपके घर में bulb और पंखे को लेकर सबसे ज़्यादा कौन चिल्लाता है?",
    "clip": null,
    "en": "Tell me, who screams the most about bulbs and fans in your house?"
   },
   "text": [
    [
     1,
     "रमेश के घर बिजली का bill आया, 2,400 रुपये। पिछले महीने 1,300 था। रमेश ने bill मेज़ पर पटका और कहा, \"ज़रूर पड़ोसी हमारी line से बिजली चुरा रहा है।\" उसकी बेटी कविता ने कहा, \"पापा, पहले bill पढ़ तो लो।\" Bill पर दो reading लिखी होती हैं, पिछली और इस बार की। इस बार की reading में से पिछली घटाओ, तो पता चलता है कि कितनी unit बिजली जली।\n\nपहला नियम: रुपये से पहले unit देखो। कविता ने meter पर जाकर देखा, bill में लिखी reading और meter की reading मेल खा रही थी। यानी bill सही था, चोर कोई नहीं था।"
    ],
    [
     2,
     "एक unit का मतलब है एक किलोवाट घंटा। यानी 1,000 watt की चीज़ एक घंटा चले तो एक unit जलती है। 10 watt का LED bulb सौ घंटे चले, तब जाकर एक unit जलती है। पर 2,000 watt का geyser सिर्फ़ आधे घंटे में एक unit जला देता है।\n\nरमेश हर रात सबको डाँटता था कि bulb बंद करो। असली ख़र्च उस bulb का नहीं था। इस महीने ठंड में geyser सुबह से दोपहर तक चालू रहता था। दूसरा नियम: जो चीज़ गरम या ठंडा करती है, जैसे geyser, heater, press और AC, वही सबसे ज़्यादा बिजली खाती है।"
    ],
    [
     3,
     "Bill में एक और चीज़ होती है, slab। ज़्यादातर राज्यों में पहली कुछ unit सस्ती होती हैं, और उसके बाद की unit महँगी होती जाती हैं। इसलिए unit दुगुनी होने पर bill दुगुने से भी ज़्यादा हो सकता है। महँगा दाम सिर्फ़ ऊपर वाली unit पर लगता है, सारी unit पर नहीं। हर राज्य के दाम अलग हैं, और वे bill के पीछे या बिजली company की website पर लिखे होते हैं।\n\nBill में fixed charge भी होता है। वह connection का दाम है, और घर बंद रहे तब भी देना पड़ता है।"
    ],
    [
     4,
     "कविता ने घर में तीन बदलाव किए। Geyser नहाने से पंद्रह मिनट पहले चालू होगा और नहाकर तुरंत बंद होगा। AC 18 की जगह 24 से 26 degree पर चलेगा, साथ में पंखा। और TV और set top box रात को remote से नहीं, switch से बंद होंगे, क्योंकि standby में भी थोड़ी बिजली जलती रहती है।\n\nनई चीज़ ख़रीदते समय star वाला label देखो। Label पर साल भर की unit लिखी होती है। ज़्यादा star वाली चीज़ महँगी आती है, पर रोज़ चलने वाली चीज़, जैसे fridge, में वह पैसा धीरे धीरे वापस आ जाता है।"
    ],
    [
     5,
     "अगले महीने bill 1,450 रुपये आया। रमेश ने पड़ोसी को चाय पर बुलाया, और यह नहीं बताया कि क्यों शर्मिंदा है।\n\nआख़िरी नियम: bill की reading और meter की reading मेल न खाए, तो meter की photo खींचो और बिजली company में शिकायत लिखो। शिकायत का number सँभालकर रखो। और phone पर message आए कि \"आज रात बिजली कट जाएगी, इस number पर call करो,\" तो घबराओ मत। वह ठग हो सकता है। Bill हमेशा company की अपनी app, website या दफ़्तर में ही देखो और भरो।"
    ]
   ],
   "title_en": "The Meter Thief",
   "missing": [
    "things: letter",
    "wanted: AC",
    "wanted: geyser",
    "wanted: meter"
   ],
   "shots": [
    {
     "place": "room",
     "people": [
      {
       "who": "padosi",
       "does": "wow",
       "holds": "letter"
      }
     ],
     "things": [
      "table"
     ],
     "mood": "money"
    },
    {
     "place": "yard",
     "people": [
      {
       "who": "padosi",
       "does": "argue"
      }
     ],
     "things": [
      "tools"
     ],
     "mood": "betrayal"
    },
    {
     "place": "school",
     "people": [
      {
       "who": "kavita",
       "does": "talk",
       "holds": "letter"
      }
     ],
     "things": [
      "board"
     ],
     "mood": "idea"
    },
    {
     "place": "room",
     "people": [
      {
       "who": "ramesh",
       "does": "argue"
      }
     ],
     "things": [
      "lamp"
     ],
     "mood": "fight"
    },
    {
     "place": "kitchen",
     "people": [
      {
       "who": "ramesh",
       "does": "think",
       "holds": "cup"
      }
     ],
     "things": [
      "pot"
     ],
     "mood": "money"
    },
    {
     "place": "street",
     "people": [
      {
       "who": "ramesh",
       "does": "leave",
       "holds": "bag"
      }
     ],
     "things": [
      "car"
     ],
     "mood": "hurry"
    }
   ]
  }
 ]
};
