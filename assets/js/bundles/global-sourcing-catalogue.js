(() => {
  "use strict";

  const root = document.querySelector("[data-sourcing-browser]");
  if (!root) return;

  const language = (document.documentElement.lang || "en").toLowerCase().slice(0, 2);
  const copy = {
    en: {
      family: "Product family",
      products: "Products",
      search: "Search this family",
      searchPlaceholder: "Search product, OEM reference or usage",
      noResults: "No products match this search.",
      noProductsTitle: "No individual item is listed in this family yet.",
      noProductsText: "Share the OEM reference, vehicle or engine model, serial number and a photo. We will check the sourcing route.",
      familyEnquiry: "Enquire about this family",
      enquiryOnly: "Enquiry-led",
      chooseTitle: "Select a product to view its details",
      chooseText: "Choose an item in the middle column. Its details will open here without sending you to another page.",
      oem: "OEM reference",
      usage: "Usage",
      application: "Application",
      fitment: "Fitment check",
      fitmentText: "Illustrative reference only. Confirm the exact OEM number, engine serial, configuration and dimensions before ordering. Listed cross-references are not assumed interchangeable.",
      add: "Add to enquiry",
      close: "Close details",
      view: "Illustrative product view",
      item: "item",
      items: "items",
    },
    bn: {
      family: "পণ্যের পরিবার",
      products: "পণ্য",
      search: "এই পরিবারে খুঁজুন",
      searchPlaceholder: "পণ্য, OEM রেফারেন্স বা ব্যবহার খুঁজুন",
      noResults: "এই অনুসন্ধানের সঙ্গে কোনও পণ্য মেলেনি।",
      noProductsTitle: "এই পরিবারে এখনও আলাদা পণ্যের রেফারেন্স নেই।",
      noProductsText: "OEM রেফারেন্স, গাড়ি বা ইঞ্জিনের মডেল, সিরিয়াল নম্বর এবং একটি ছবি দিন। আমরা সোর্সিংয়ের সম্ভাবনা যাচাই করব।",
      familyEnquiry: "এই পরিবার সম্পর্কে অনুসন্ধান করুন",
      enquiryOnly: "অনুসন্ধান-ভিত্তিক",
      chooseTitle: "বিস্তারিত দেখতে একটি পণ্য নির্বাচন করুন",
      chooseText: "মাঝের কলাম থেকে একটি পণ্য বেছে নিন। অন্য পাতায় না গিয়েই তার বিবরণ এখানে খুলবে।",
      oem: "OEM রেফারেন্স",
      usage: "ব্যবহার",
      application: "প্রয়োগ",
      fitment: "ফিটমেন্ট যাচাই",
      fitmentText: "এটি কেবল দৃষ্টান্তমূলক রেফারেন্স। অর্ডারের আগে সঠিক OEM নম্বর, ইঞ্জিন সিরিয়াল, কনফিগারেশন ও মাপ যাচাই করুন। তালিকাভুক্ত ক্রস-রেফারেন্সগুলি পরস্পর বিনিময়যোগ্য বলে ধরা হয় না।",
      add: "অনুসন্ধানে যোগ করুন",
      close: "বিবরণ বন্ধ করুন",
      view: "দৃষ্টান্তমূলক পণ্যের ছবি",
      item: "টি পণ্য",
      items: "টি পণ্য",
    },
    hi: {
      family: "उत्पाद परिवार",
      products: "उत्पाद",
      search: "इस परिवार में खोजें",
      searchPlaceholder: "उत्पाद, OEM संदर्भ या उपयोग खोजें",
      noResults: "इस खोज से कोई उत्पाद मेल नहीं खाता।",
      noProductsTitle: "इस परिवार में अभी कोई अलग उत्पाद संदर्भ सूचीबद्ध नहीं है।",
      noProductsText: "OEM संदर्भ, वाहन या इंजन मॉडल, सीरियल नंबर और एक फोटो साझा करें। हम सोर्सिंग विकल्प जाँचेंगे।",
      familyEnquiry: "इस परिवार के लिए पूछताछ करें",
      enquiryOnly: "पूछताछ-आधारित",
      chooseTitle: "विवरण देखने के लिए उत्पाद चुनें",
      chooseText: "बीच की सूची से कोई उत्पाद चुनें। उसका विवरण इसी पेज पर खुलेगा; दूसरे पेज पर नहीं जाना होगा।",
      oem: "OEM संदर्भ",
      usage: "उपयोग",
      application: "एप्लिकेशन",
      fitment: "फिटमेंट जाँच",
      fitmentText: "यह केवल उदाहरणात्मक संदर्भ है। ऑर्डर से पहले सही OEM नंबर, इंजन सीरियल, कॉन्फ़िगरेशन और माप की पुष्टि करें। सूचीबद्ध क्रॉस-रेफरेंस को परस्पर बदलने योग्य नहीं माना गया है।",
      add: "पूछताछ में जोड़ें",
      close: "विवरण बंद करें",
      view: "उदाहरणात्मक उत्पाद चित्र",
      item: "उत्पाद",
      items: "उत्पाद",
    }
  }[language] || {
    family: "Product family",
    products: "Products",
    search: "Search this family",
    searchPlaceholder: "Search product, OEM reference or usage",
    noResults: "No products match this search.",
    noProductsTitle: "No individual item is listed in this family yet.",
    noProductsText: "Share the OEM reference, vehicle or engine model, serial number and a photo. We will check the sourcing route.",
    familyEnquiry: "Enquire about this family",
    chooseTitle: "Select a product to view its details",
    chooseText: "Choose an item in the middle column. Its details will open here without sending you to another page.",
    oem: "OEM reference",
    usage: "Usage",
    application: "Application",
    fitment: "Fitment check",
    fitmentText: "Illustrative reference only. Confirm the exact OEM number, engine serial, configuration and dimensions before ordering.",
    add: "Add to enquiry",
    close: "Close details",
    view: "Illustrative product view",
    item: "item",
    items: "items",
    selected: "Selected"
  };

  const families = [
    {
      id: "air-compressors",
      name: {
        en: "Air compressors",
        bn: "এয়ার কম্প্রেসর",
        hi: "एयर कंप्रेसर"
      },
      description: {
        en: "Engine-driven compressors and related air-system components for heavy-duty diesel applications.",
        bn: "ভারী ডিজেল ইঞ্জিনের জন্য ইঞ্জিনচালিত কম্প্রেসর ও সংশ্লিষ্ট এয়ার-সিস্টেমের যন্ত্রাংশ।",
        hi: "भारी डीज़ल इंजनों के लिए इंजन-चालित कंप्रेसर और संबंधित एयर-सिस्टम पार्ट्स।"
      }
    },
    {
      id: "turbochargers",
      name: {
        en: "Turbochargers and boost-system parts",
        bn: "টার্বোচার্জার ও বুস্ট-সিস্টেমের যন্ত্রাংশ",
        hi: "टर्बोचार्जर और बूस्ट-सिस्टम पार्ट्स"
      },
      description: {
        en: "Turbocharger assemblies, oil feed and return pipes, charge-air hoses and connections.",
        bn: "টার্বোচার্জার অ্যাসেম্বলি, অয়েল ফিড ও রিটার্ন পাইপ, চার্জ-এয়ার হোস এবং সংযোগ।",
        hi: "टर्बोचार्जर असेंबली, ऑयल फीड व रिटर्न पाइप, चार्ज-एयर होज़ और कनेक्शन।"
      }
    },
    {
      id: "engine-blocks",
      name: {
        en: "Engine blocks, heads and internal parts",
        bn: "ইঞ্জিন ব্লক, হেড ও অভ্যন্তরীণ যন্ত্রাংশ",
        hi: "इंजन ब्लॉक, हेड और आंतरिक पार्ट्स"
      },
      description: {
        en: "Selected cylinder-block references. Casting, build level and engine revision must be checked.",
        bn: "নির্বাচিত সিলিন্ডার-ব্লকের রেফারেন্স। কাস্টিং, বিল্ড-লেভেল ও ইঞ্জিনের সংস্করণ যাচাই করতে হবে।",
        hi: "चयनित सिलेंडर-ब्लॉक संदर्भ। कास्टिंग, बिल्ड-लेवल और इंजन संस्करण की जाँच आवश्यक है।"
      }
    },
    {
      id: "rotating-components",
      name: {
        en: "Crankshafts and rotating components",
        bn: "ক্র্যাঙ্কশ্যাফ্ট ও ঘূর্ণায়মান যন্ত্রাংশ",
        hi: "क्रैंकशाफ्ट और रोटेटिंग पार्ट्स"
      },
      description: {
        en: "Crankshafts, camshafts and connecting rods. Match journals, stroke, dimensions and revision.",
        bn: "ক্র্যাঙ্কশ্যাফ্ট, ক্যামশ্যাফ্ট ও কানেক্টিং রড। জার্নাল, স্ট্রোক, মাপ ও সংস্করণ মিলিয়ে নিতে হবে।",
        hi: "क्रैंकशाफ्ट, कैमशाफ्ट और कनेक्टिंग रॉड। जर्नल, स्ट्रोक, माप और संस्करण मिलाएँ।"
      }
    },
    {
      id: "fuel-system",
      name: {
        en: "Fuel pumps, injectors and engine controls",
        bn: "ফুয়েল পাম্প, ইনজেক্টর ও ইঞ্জিন কন্ট্রোল",
        hi: "फ्यूल पंप, इंजेक्टर और इंजन कंट्रोल"
      },
      description: {
        en: "Injection, transfer and PT pump references, plus selected injectors. Calibration and configuration are critical.",
        bn: "ইনজেকশন, ট্রান্সফার ও PT পাম্পের রেফারেন্স এবং নির্বাচিত ইনজেক্টর। ক্যালিব্রেশন ও কনফিগারেশন গুরুত্বপূর্ণ।",
        hi: "इंजेक्शन, ट्रांसफर और PT पंप संदर्भ तथा चुने हुए इंजेक्टर। कैलिब्रेशन और कॉन्फ़िगरेशन महत्वपूर्ण हैं।"
      }
    },
    {
      id: "cooling-system",
      name: {
        en: "Engine oil and cooling pumps",
        bn: "ইঞ্জিন অয়েল ও কুলিং পাম্প",
        hi: "इंजन ऑयल और कूलिंग पंप"
      },
      description: {
        en: "Pre-lubrication pumps, water pumps and oil-cooler references. Confirm the supplied assembly and engine serial range.",
        bn: "প্রি-লুব্রিকেশন পাম্প, ওয়াটার পাম্প ও অয়েল-কুলারের রেফারেন্স। সরবরাহকৃত অ্যাসেম্বলি ও ইঞ্জিন সিরিয়াল যাচাই করুন।",
        hi: "प्री-ल्यूब्रिकेशन पंप, वाटर पंप और ऑयल-कूलर संदर्भ। सप्लाई असेंबली और इंजन सीरियल रेंज की पुष्टि करें।"
      }
    },
    {
      id: "filters-pipes",
      name: {
        en: "Filters, thermostats, pipes and hoses",
        bn: "ফিল্টার, থার্মোস্ট্যাট, পাইপ ও হোস",
        hi: "फ़िल्टर, थर्मोस्टैट, पाइप और होज़"
      },
      description: {
        en: "Air, fuel, coolant and lube filtration, thermostats, engine lines and moulded hoses.",
        bn: "এয়ার, ফুয়েল, কুল্যান্ট ও লুব্রিকেশন ফিল্টার, থার্মোস্ট্যাট, ইঞ্জিন লাইন ও মোল্ডেড হোস।",
        hi: "एयर, फ्यूल, कूलेंट और ल्यूब फ़िल्ट्रेशन, थर्मोस्टैट, इंजन लाइन और मोल्डेड होज़।"
      }
    },
    {
      id: "scania-parts",
      name: {
        en: "Scania engine, chassis and service parts",
        bn: "Scania ইঞ্জিন, চ্যাসিস ও সার্ভিস পার্টস",
        hi: "Scania इंजन, चेसिस और सर्विस पार्ट्स"
      },
      description: {
        en: "Selected Scania cooling and service references. Model, chassis and hose dimensions require confirmation.",
        bn: "Scania কুলিং ও সার্ভিসের নির্বাচিত রেফারেন্স। মডেল, চ্যাসিস ও হোসের মাপ যাচাই করতে হবে।",
        hi: "चयनित Scania कूलिंग और सर्विस संदर्भ। मॉडल, चेसिस और होज़ के माप की पुष्टि आवश्यक है।"
      }
    },
    {
      id: "european-controls",
      name: {
        en: "European truck pneumatic and electronic controls",
        bn: "ইউরোপীয় ট্রাকের নিউম্যাটিক ও ইলেকট্রনিক কন্ট্রোল",
        hi: "यूरोपीय ट्रक के न्यूमैटिक और इलेक्ट्रॉनिक कंट्रोल"
      },
      description: {
        en: "Gearbox actuators, air valves, ECAS, EBS and other controls matched by exact OE reference and system version.",
        bn: "গিয়ারবক্স অ্যাকচুয়েটর, এয়ার ভালভ, ECAS, EBS এবং অন্যান্য কন্ট্রোল—সঠিক OE রেফারেন্স ও সিস্টেম সংস্করণ অনুযায়ী।",
        hi: "गियरबॉक्स एक्ट्यूएटर, एयर वाल्व, ECAS, EBS और अन्य कंट्रोल—सटीक OE संदर्भ और सिस्टम संस्करण के अनुसार।"
      }
    }
  ];

  const sprite = "/assets/images/global-sourcing/reference/generated-product-grid.webp";
  const products = [
    {
      id: "cylinder-block-4bt39",
      family: "engine-blocks",
      title: "Cylinder block – Cummins 4BT3.9",
      oem: "3903920",
      usage: "Engine block for Cummins 4BT3.9 diesel engines; confirm casting and engine serial.",
      application: "Cummins 4BT3.9 diesel engine",
      image: sprite,
      position: "0% 0%"
    },
    {
      id: "cylinder-block-isf28-qsf28",
      family: "engine-blocks",
      title: "Cylinder block – Cummins ISF2.8 / QSF2.8",
      oem: "5261257 / 5334639",
      usage: "Block / short-block listing for ISF2.8 and QSF2.8; confirm supplied build level and casting.",
      application: "Cummins ISF2.8 / QSF2.8",
      image: sprite,
      position: "0% 0%"
    },
    {
      id: "cylinder-block-isf38-qsf38",
      family: "engine-blocks",
      title: "Cylinder block – Cummins ISF3.8 / QSF3.8",
      oem: "5261375 / 5306413",
      usage: "Block listing for ISF3.8 / QSF3.8; verify whether bare, short or mid-block assembly.",
      application: "Cummins ISF3.8 / QSF3.8",
      image: sprite,
      position: "0% 0%"
    },
    {
      id: "crankshaft-4bt39",
      family: "rotating-components",
      title: "Crankshaft – Cummins 4BT3.9",
      oem: "3907803 / 3929036",
      usage: "Crankshaft for 4BT3.9 diesel engine; match journals, stroke and revision.",
      application: "Cummins 4BT3.9 diesel engine",
      image: sprite,
      position: "33.333% 0%"
    },
    {
      id: "crankshaft-6bt59-6d102",
      family: "rotating-components",
      title: "Crankshaft – Cummins 6BT5.9 / 6D102",
      oem: "3929037 / 3903828 / 3905619 / 3907804",
      usage: "Crankshaft references listed for 6BT5.9 / 6D102; do not assume cross-reference interchangeability.",
      application: "Cummins 6BT5.9 / 6D102",
      image: sprite,
      position: "33.333% 0%"
    },
    {
      id: "crankshaft-isf28-qsf28",
      family: "rotating-components",
      title: "Crankshaft – Cummins ISF2.8 / QSF2.8",
      oem: "5264231 / 5443207",
      usage: "Crankshaft for ISF2.8 / QSF2.8 applications; verify dimensions and revision.",
      application: "Cummins ISF2.8 / QSF2.8",
      image: sprite,
      position: "33.333% 0%"
    },
    {
      id: "crankshaft-isf38-qsf38",
      family: "rotating-components",
      title: "Crankshaft – Cummins ISF3.8 / QSF3.8",
      oem: "5261376 / 5561336",
      usage: "Crankshaft for ISF3.8 / QSF3.8; verify journal dimensions and engine revision.",
      application: "Cummins ISF3.8 / QSF3.8",
      image: sprite,
      position: "33.333% 0%"
    },
    {
      id: "camshaft-4bt39",
      family: "rotating-components",
      title: "Camshaft – Cummins 4BT3.9",
      oem: "3929039",
      usage: "Operates the engine valve train on 4BT3.9 applications.",
      application: "Cummins 4BT3.9 diesel engine",
      image: sprite,
      position: "66.667% 0%"
    },
    {
      id: "connecting-rod-6bt",
      family: "rotating-components",
      title: "Connecting rod – Cummins 6BT",
      oem: "3901569",
      usage: "Connects piston to crankshaft in listed 6BT engine applications; verify length and bearing sizes.",
      application: "Cummins 6BT diesel engine",
      image: sprite,
      position: "100% 0%"
    },
    {
      id: "fuel-injection-pump-isle-qsc-qsl",
      family: "fuel-system",
      title: "Fuel-injection pump – Cummins ISLE / QSC / QSL",
      oem: "3973228",
      usage: "Complete diesel injection-pump reference for selected ISLE / QSC / QSL engines; verify pump calibration.",
      application: "Cummins ISLE / QSC / QSL",
      image: sprite,
      position: "0% 50%"
    },
    {
      id: "fuel-gear-pump-isle-qsc-qsl",
      family: "fuel-system",
      title: "Fuel gear pump – Cummins ISLE / QSC / QSL",
      oem: "4088866",
      usage: "Fuel gear / transfer-pump reference; supplier must confirm this is the complete pump, not an internal component.",
      application: "Cummins ISLE / QSC / QSL",
      image: sprite,
      position: "33.333% 50%"
    },
    {
      id: "pt-fuel-pump-k19",
      family: "fuel-system",
      title: "PT fuel pump – Cummins K19",
      oem: "3021980",
      usage: "PT fuel-pump reference for K19 marine, generator and off-highway applications; confirm complete assembly.",
      application: "Cummins K19 marine, generator and off-highway engines",
      image: sprite,
      position: "0% 50%"
    },
    {
      id: "pt-fuel-pumps-k38-k50",
      family: "fuel-system",
      title: "PT fuel pumps – Cummins K38 / K50",
      oem: "3080521 / 3080522",
      usage: "PT fuel-pump references for K38 / K50 engines; confirm configuration and calibration.",
      application: "Cummins K38 / K50",
      image: sprite,
      position: "0% 50%"
    },
    {
      id: "prelube-oil-pump-qsk45-qsk60",
      family: "cooling-system",
      title: "Pre-lubrication oil pump – Cummins QSK45 / QSK60",
      oem: "3637969",
      usage: "Auxiliary engine lubricating primer / pre-lube pump for QSK45 / QSK60; verify supplied assembly.",
      application: "Cummins QSK45 / QSK60",
      image: sprite,
      position: "0% 100%"
    },
    {
      id: "fuel-injector-nt855",
      family: "fuel-system",
      title: "Fuel injector – Cummins NT855",
      oem: "3054219",
      usage: "Injector reference for NT855 / QSNT855 engines; confirm complete injector versus nozzle-only supply.",
      application: "Cummins NT855 / QSNT855",
      image: sprite,
      position: "66.667% 50%"
    },
    {
      id: "water-pump-nissan-td42",
      family: "cooling-system",
      title: "Water pump – Nissan TD42",
      oem: "21010-34T29",
      usage: "Engine cooling-water circulation for Nissan TD42; verify housing, impeller and mounting.",
      application: "Nissan TD42 diesel engine",
      image: sprite,
      position: "100% 50%"
    },
    {
      id: "water-pump-john-deere-re546918",
      family: "cooling-system",
      title: "Water pump – John Deere",
      oem: "RE546918",
      usage: "Engine cooling-water pump for listed John Deere applications; confirm engine serial range.",
      application: "Selected John Deere engine applications",
      image: sprite,
      position: "100% 50%"
    },
    {
      id: "water-pump-john-deere-re505980",
      family: "cooling-system",
      title: "Water pump – John Deere",
      oem: "RE505980",
      usage: "Engine cooling-water pump reference for John Deere; confirm exact engine and serial range.",
      application: "Selected John Deere engine applications",
      image: sprite,
      position: "100% 50%"
    },
    {
      id: "radiator-hose-scania-4-series",
      family: "scania-parts",
      title: "Radiator hose – Scania 4 Series",
      oem: "1376896",
      usage: "Radiator/cooling-system hose; match bore, length, reinforcement and end fittings before supply.",
      application: "Scania 4 Series cooling system",
      image: sprite,
      position: "66.667% 100%"
    },
    {
      id: "cylinder-block-6bt59-6d102",
      family: "engine-blocks",
      title: "Cylinder block – Cummins 6BT5.9 / 6D102",
      oem: "3928797 / 3916255 / 3929048 / 392798 / 3942162 / 3935934 / 3935942 / 3935936",
      usage: "Cylinder-block references for 6BT5.9 / 6D102 engines; confirm casting, bore and engine serial before supply.",
      application: "Cummins 6BT5.9 / Komatsu 6D102",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6bt59-6d102.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-qsb67-6d107",
      family: "engine-blocks",
      title: "Cylinder block – Cummins QSB6.7 / 6D107",
      oem: "4946586 / 4929972 / 4932333 / 4932528 / 4932675 / 4990451 / 4991099 / 4955412 / 5302096",
      usage: "Cylinder-block references for selected QSB6.7 / 6D107 engines; verify casting and whether the application is road or off-highway.",
      application: "Cummins QSB6.7 / Komatsu 6D107",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-qsb67-6d107.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-6ct83-single",
      family: "engine-blocks",
      title: "Cylinder block – Cummins 6CT8.3 (single thermostat)",
      oem: "3939313 / 3970752 / 3971387 / 4947363 / 4993493 / 5289666 / 4089241 / 5260561",
      usage: "Single-thermostat block configuration for selected 6CT8.3 engines; do not mix with the dual-thermostat casting.",
      application: "Cummins 6CT8.3 – single-thermostat configuration",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6ct83-single-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-6ct83-dual",
      family: "engine-blocks",
      title: "Cylinder block – Cummins 6CT8.3 (dual thermostat)",
      oem: "3971411",
      usage: "Dual-thermostat block configuration for selected 6CT8.3 engines; confirm engine variant and casting before quotation.",
      application: "Cummins 6CT8.3 – dual-thermostat configuration",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6ct83-dual-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "egr-valve-isbe-isde-qsb67",
      family: "fuel-system",
      title: "EGR valve – Cummins ISBE / ISDE / QSB6.7",
      oem: "2882045 / 5566895",
      usage: "Exhaust-gas-recirculation valve references; confirm valve design, electrical connector and engine calibration.",
      application: "Cummins ISBE / ISDE / QSB6.7",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "cge-ecu-isf28-isf38",
      family: "fuel-system",
      title: "CGE ECU – Cummins ISF2.8 / ISF3.8",
      oem: "5258889 / 5293524",
      usage: "Engine-control-unit references for ISF2.8 / ISF3.8; confirm software calibration, voltage, connector and engine specification.",
      application: "Cummins ISF2.8 / ISF3.8",
      image: "/assets/images/global-sourcing/reference/cge-ecu-cummins-isf28-isf38.svg",
      imageStandalone: true
    },
    {
      id: "engine-mount-scania",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "1469277",
      usage: "Engine mounting; source dimensions are approximately Ø110 mm × 120 mm and weight 1.2 kg. Confirm mounting position and chassis.",
      application: "Scania – exact chassis / mounting position to be confirmed",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "blade-fan-scania",
      family: "scania-parts",
      title: "Blade fan – Scania",
      oem: "1321876",
      usage: "Separate engine-cooling fan blade reference; source weight is approximately 3.5 kg. Confirm blade count, diameter and hub fitment.",
      application: "Scania engine cooling system – exact chassis to be confirmed",
      image: "/assets/images/global-sourcing/reference/blade-fan-scania-1321876.svg",
      imageStandalone: true
    },
    {
      id: "viscous-drive-fan-scania",
      family: "scania-parts",
      title: "Viscous-drive fan coupling – Scania",
      oem: "1321877 / 1480770",
      usage: "Viscous fan-drive / coupling reference; confirm whether the required supply is the coupling, hub or complete fan assembly.",
      application: "Scania engine cooling system – exact chassis to be confirmed",
      image: "/assets/images/global-sourcing/reference/viscous-drive-fan-scania.svg",
      imageStandalone: true
    },
    {
      id: "tie-rod-scania",
      family: "scania-parts",
      title: "Steering tie rod – Scania",
      oem: "Not stated in source",
      usage: "Steering tie-rod reference; source dimensions are L=435 mm, M24×1.5 and K30. Confirm drawing, ends and OE reference before supply.",
      application: "Scania steering linkage – exact chassis to be confirmed",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "spring-bushing-scania",
      family: "scania-parts",
      title: "Spring bushing – Scania",
      oem: "Not stated in source",
      usage: "Suspension spring-bushing reference; source dimensions are D=65 mm, d=30 mm and h=122 mm. Confirm material, bonded sleeves and position.",
      application: "Scania suspension – exact chassis / position to be confirmed",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    }
  ];

  const familyList = root.querySelector("[data-family-list]");
  const familyTitle = root.querySelector("[data-active-family-title]");
  const familyCount = root.querySelector("[data-active-family-count]");
  const familyDescription = root.querySelector("[data-active-family-description]");
  const productList = root.querySelector("[data-product-list]");
  const productSearch = root.querySelector("[data-product-search]");
  const detailPanel = root.querySelector("[data-product-detail]");
  const familyLabel = root.querySelector("[data-catalogue-family-label]");
  const searchLabel = root.querySelector("[data-catalogue-search-label]");

  if (!familyList || !familyTitle || !familyCount || !familyDescription || !productList || !detailPanel) return;

  let activeFamilyId = "engine-blocks";
  let activeProductId = products.find(item => item.family === activeFamilyId)?.id || null;

  if (familyLabel) familyLabel.textContent = copy.family;
  if (productsLabel) productsLabel.textContent = copy.products;
  if (searchLabel) searchLabel.textContent = copy.search;
  if (productSearch) productSearch.placeholder = copy.searchPlaceholder;

  function nameFor(family) {
    return family.name[language] || family.name.en;
  }

  function descriptionFor(family) {
    return family.description[language] || family.description.en;
  }

  function productsFor(familyId) {
    return products.filter(item => item.family === familyId);
  }

  function createPartImage(item, size) {
    const image = document.createElement("span");
    image.className = "global-sourcing-catalogue__part-image" +
      (size === "large" ? " global-sourcing-catalogue__part-image--large" : "") +
      (item.imageStandalone ? " global-sourcing-catalogue__part-image--standalone" : "");
    image.style.backgroundImage = 'url("' + item.image + '")';
    image.style.backgroundPosition = item.imageStandalone ? "center" : item.position;
    image.setAttribute("role", "img");
    image.setAttribute("aria-label", copy.view + ": " + item.title);
    return image;
  }

  function addToEnquiry(item, family) {
    const productField = document.getElementById("sourceProduct");
    const referenceField = document.getElementById("sourceReference");
    const enquiry = document.getElementById("sourcing-enquiry");

    const title = item ? item.title : nameFor(family);
    const reference = item ? item.oem : "";
    const usage = item ? item.usage : descriptionFor(family);
    const line = title + (reference ? " | " + copy.oem + ": " + reference : "") +
      (usage ? " | " + copy.usage + ": " + usage : "");

    if (productField) {
      const existing = productField.value.trim();
      const entries = existing ? existing.split(/\n+/).map(value => value.trim()) : [];
      if (!entries.includes(line)) {
        productField.value = existing ? existing + "\n" + line : line;
      }
    }

    if (referenceField && reference) {
      const existingReference = referenceField.value.trim();
      const refs = existingReference ? existingReference.split(/[;,]+/).map(value => value.trim()) : [];
      if (!refs.includes(reference)) {
        referenceField.value = existingReference ? existingReference + "; " + reference : reference;
      }
    }

    if (enquiry) {
      enquiry.scrollIntoView({
        behavior: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    }
  }

  function renderFamilies() {
    familyList.replaceChildren();

    families.forEach(family => {
      const count = productsFor(family.id).length;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "global-sourcing-catalogue__family" +
        (family.id === activeFamilyId ? " is-active" : "");
      button.setAttribute("aria-pressed", String(family.id === activeFamilyId));
      button.setAttribute("aria-controls", "global-sourcing-catalogue-products");

      const name = document.createElement("span");
      name.className = "global-sourcing-catalogue__family-name";
      name.textContent = nameFor(family);

      const countBadge = document.createElement("span");
      countBadge.className = "global-sourcing-catalogue__count";
      countBadge.textContent = count ? String(count) : "RFQ";
      countBadge.setAttribute("aria-label", count ? count + " " + (count === 1 ? copy.item : copy.items) : copy.familyEnquiry);

      const chevron = document.createElement("span");
      chevron.className = "global-sourcing-catalogue__chevron";
      chevron.setAttribute("aria-hidden", "true");
      chevron.textContent = "›";

      button.append(name, countBadge, chevron);
      button.addEventListener("click", () => {
        activeFamilyId = family.id;
        const first = productsFor(family.id)[0];
        activeProductId = first ? first.id : null;
        if (productSearch) productSearch.value = "";
        render();
        if (window.matchMedia && window.matchMedia("(max-width: 760px)").matches) {
          root.querySelector("[data-catalogue-product-panel]")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
      familyList.appendChild(button);
    });
  }

  function renderProducts() {
    const family = families.find(item => item.id === activeFamilyId);
    const familyProducts = productsFor(activeFamilyId);
    const query = (productSearch?.value || "").trim().toLowerCase();
    const filtered = familyProducts.filter(item =>
      [item.title, item.oem, item.usage, item.application].join(" ").toLowerCase().includes(query)
    );

    familyTitle.textContent = family ? nameFor(family) : "";
    familyCount.textContent = familyProducts.length
      ? familyProducts.length + " " + (language === "bn" || language === "hi" ? copy.items : (familyProducts.length === 1 ? copy.item : copy.items))
      : copy.enquiryOnly;
    familyDescription.textContent = family ? descriptionFor(family) : "";
    productList.replaceChildren();

    if (!familyProducts.length) {
      const empty = document.createElement("div");
      empty.className = "global-sourcing-catalogue__empty";
      const title = document.createElement("h4");
      title.textContent = copy.noProductsTitle;
      const description = document.createElement("p");
      description.textContent = copy.noProductsText;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-secondary global-sourcing-catalogue__enquiry";
      button.textContent = copy.familyEnquiry;
      button.addEventListener("click", () => addToEnquiry(null, family));
      empty.append(title, description, button);
      productList.appendChild(empty);
      return;
    }

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "global-sourcing-catalogue__no-results";
      empty.textContent = copy.noResults;
      productList.appendChild(empty);
      return;
    }

    filtered.forEach(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "global-sourcing-catalogue__product" +
        (item.id === activeProductId ? " is-active" : "");
      button.setAttribute("aria-pressed", String(item.id === activeProductId));
      button.setAttribute("aria-controls", "global-sourcing-catalogue-detail");

      const thumbnail = createPartImage(item, "small");
      const text = document.createElement("span");
      text.className = "global-sourcing-catalogue__product-copy";

      const title = document.createElement("strong");
      title.textContent = item.title;
      const reference = document.createElement("span");
      reference.className = "global-sourcing-catalogue__product-oem";
      reference.textContent = copy.oem + ": " + item.oem;
      const usage = document.createElement("span");
      usage.className = "global-sourcing-catalogue__product-usage";
      usage.textContent = item.usage;

      text.append(title, reference, usage);
      const arrow = document.createElement("span");
      arrow.className = "global-sourcing-catalogue__chevron";
      arrow.textContent = "›";
      arrow.setAttribute("aria-hidden", "true");
      button.append(thumbnail, text, arrow);

      button.addEventListener("click", () => {
        activeProductId = item.id;
        renderProducts();
        renderDetail();
        if (window.matchMedia && window.matchMedia("(max-width: 760px)").matches) {
          detailPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
      productList.appendChild(button);
    });
  }

  function renderDetail() {
    const item = products.find(product => product.id === activeProductId);
    detailPanel.replaceChildren();

    if (!item) {
      const placeholder = document.createElement("div");
      placeholder.className = "global-sourcing-catalogue__detail-empty";
      const title = document.createElement("h3");
      title.textContent = copy.chooseTitle;
      const text = document.createElement("p");
      text.textContent = copy.chooseText;
      placeholder.append(title, text);
      detailPanel.appendChild(placeholder);
      return;
    }

    const family = families.find(entry => entry.id === item.family);
    const layout = document.createElement("div");
    layout.className = "global-sourcing-catalogue__detail-layout";

    const media = document.createElement("div");
    media.className = "global-sourcing-catalogue__detail-media";
    media.appendChild(createPartImage(item, "large"));

    const content = document.createElement("div");
    content.className = "global-sourcing-catalogue__detail-content";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "global-sourcing-catalogue__close";
    close.setAttribute("aria-label", copy.close);
    close.textContent = "×";
    close.addEventListener("click", () => {
      activeProductId = null;
      renderProducts();
      renderDetail();
    });

    const badge = document.createElement("span");
    badge.className = "global-sourcing-catalogue__family-tag";
    badge.textContent = family ? nameFor(family) : "";

    const title = document.createElement("h3");
    title.textContent = item.title;

    const reference = document.createElement("p");
    reference.className = "global-sourcing-catalogue__detail-reference";
    const refLabel = document.createElement("strong");
    refLabel.textContent = copy.oem + ": ";
    reference.append(refLabel, document.createTextNode(item.oem));

    const usage = document.createElement("p");
    usage.className = "global-sourcing-catalogue__detail-usage";
    const usageLabel = document.createElement("strong");
    usageLabel.textContent = copy.usage + ": ";
    usage.append(usageLabel, document.createTextNode(item.usage));

    const application = document.createElement("div");
    application.className = "global-sourcing-catalogue__detail-row";
    const applicationLabel = document.createElement("strong");
    applicationLabel.textContent = copy.application;
    const applicationValue = document.createElement("span");
    applicationValue.textContent = item.application;
    application.append(applicationLabel, applicationValue);

    const fitment = document.createElement("div");
    fitment.className = "global-sourcing-catalogue__fitment-note";
    const fitmentTitle = document.createElement("strong");
    fitmentTitle.textContent = copy.fitment;
    const fitmentText = document.createElement("p");
    fitmentText.textContent = copy.fitmentText;
    fitment.append(fitmentTitle, fitmentText);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "btn btn-primary global-sourcing-catalogue__add";
    addButton.textContent = copy.add;
    addButton.addEventListener("click", () => addToEnquiry(item, family));

    content.append(close, badge, title, reference, usage, application, fitment, addButton);
    layout.append(media, content);
    detailPanel.appendChild(layout);
  }

  function render() {
    renderFamilies();
    renderProducts();
    renderDetail();
  }

  productSearch?.addEventListener("input", () => {
    const query = productSearch.value.trim().toLowerCase();
    const matches = productsFor(activeFamilyId).filter(item =>
      [item.title, item.oem, item.usage, item.application].join(" ").toLowerCase().includes(query)
    );
    if (!matches.some(item => item.id === activeProductId)) {
      activeProductId = matches[0]?.id || null;
    }
    renderProducts();
    renderDetail();
  });

  render();
})();