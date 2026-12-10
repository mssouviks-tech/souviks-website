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
      oemMissing: "Not listed in supplier catalogue",
      usage: "Usage",
      application: "Application",
      fitment: "Fitment check",
      fitmentText: "OEM numbers and cross-references are provided for reference only. Multiple numbers may indicate serial breaks, manufacturer supersessions or aftermarket cross-references; they are not assumed interchangeable. Confirm the exact vehicle/machine model, engine serial, configuration, dimensions and mounting before ordering.",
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
      oemMissing: "সরবরাহকারীর ক্যাটালগে উল্লেখ নেই",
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
      oemMissing: "आपूर्तिकर्ता कैटलॉग में नहीं दिया गया",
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
    oemMissing: "Not listed in supplier catalogue",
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
      application: "Scania – PGRT, 4 Series truck and K Bus fitments shown in a cross-reference catalogue; confirm mounting position and chassis.",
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
      oem: "1343283 / 1759691",
      usage: "Steering tie-rod reference; source dimensions are L=435 mm, M24×1.5 and K30. Confirm drawing, ends and OE reference before supply.",
      application: "Scania steering linkage – exact chassis to be confirmed",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "spring-bushing-scania",
      family: "scania-parts",
      title: "Spring bushing – Scania",
      oem: "1362710 / 255669 / 445589",
      usage: "Suspension spring-bushing reference; source dimensions are D=65 mm, d=30 mm and h=122 mm. Confirm material, bonded sleeves and position.",
      application: "Scania suspension – exact chassis / position to be confirmed",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-k19",
      family: "rotating-components",
      title: "Crankshaft – Cummins K19",
      oem: "3347569 / 3096362",
      usage: "The YC crankshaft catalogue lists the K19 engine application without an OEM reference. The adjacent application notes identify marine, off-highway generator and mining uses; verify engine serial and crankshaft dimensions.",
      application: "Cummins K19 – marine, off-highway generator and mining equipment",
      source: "YC Auto catalogue, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "gasket-set-isf28",
      family: "engine-blocks",
      title: "Full gasket set – Cummins ISF2.8",
      oem: "4352430 / 5257188",
      usage: "The catalogue identifies an ISF2.8 full-gasket set for Foton Auman; no OEM reference is shown. Confirm kit contents and engine variant.",
      application: "Cummins ISF2.8 – Foton Auman",
      source: "YC Auto catalogue, p. 17",
      image: "/assets/images/global-sourcing/reference/catalogue-engine-gasket-set.svg",
      imageStandalone: true
    },
    {
      id: "gasket-set-isf38",
      family: "engine-blocks",
      title: "Full gasket set – Cummins ISF3.8",
      oem: "4943052",
      usage: "The catalogue identifies an ISF3.8 full-gasket set for Foton; no OEM reference is shown. Confirm kit contents and engine variant.",
      application: "Cummins ISF3.8 – Foton",
      source: "YC Auto catalogue, p. 17",
      image: "/assets/images/global-sourcing/reference/catalogue-engine-gasket-set.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-hino-j05e",
      family: "cooling-system",
      title: "Oil pump – Hino J05E",
      oem: "15110-2160 / 151102160 / VH151102160A / 15110-2160C",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Hino J05E",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-hino-j08e",
      family: "cooling-system",
      title: "Oil pump – Hino J08E",
      oem: "15110-2150 / 15110-2040 / 15110-E0310 / S1511-02150",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Hino J08E",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-yanmar-4tnv94",
      family: "cooling-system",
      title: "Oil pump – Yanmar 4TNV94",
      oem: "129900-32001",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Yanmar 4TNV94",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-yanmar-4tnv98",
      family: "cooling-system",
      title: "Oil pump – Yanmar 4TNV98",
      oem: "129900-32001",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Yanmar 4TNV98",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-yanmar-4tnv106",
      family: "cooling-system",
      title: "Oil pump – Yanmar 4TNV106",
      oem: "123900-32001",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Yanmar 4TNV106",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-daewoo-db58-long",
      family: "cooling-system",
      title: "Oil pump – Daewoo DB58 (long type)",
      oem: "",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Daewoo DB58 (long type)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-daewoo-db58-short",
      family: "cooling-system",
      title: "Oil pump – Daewoo DB58 (short type)",
      oem: "",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Daewoo DB58 (short type)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-daewoo-d1146",
      family: "cooling-system",
      title: "Oil pump – Daewoo D1146",
      oem: "65.05100-6022",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Daewoo D1146",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-daewoo-de12-32gear",
      family: "cooling-system",
      title: "Oil pump – DE12 (32-gear configuration)",
      oem: "",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "DE12 (32-gear configuration)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-mitsubishi-6d34",
      family: "cooling-system",
      title: "Oil pump – Mitsubishi 6D34",
      oem: "ME014230",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Mitsubishi 6D34",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-mitsubishi-4d31-single",
      family: "cooling-system",
      title: "Oil pump – Mitsubishi 4D31 (single type)",
      oem: "MD014603",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Mitsubishi 4D31 (single type)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-mitsubishi-4d31-double",
      family: "cooling-system",
      title: "Oil pump – Mitsubishi 4D31 (double type)",
      oem: "MD014603",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Mitsubishi 4D31 (double type)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-mitsubishi-6d31",
      family: "cooling-system",
      title: "Oil pump – Mitsubishi 6D31",
      oem: "ME084586",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Mitsubishi 6D31",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-mitsubishi-4m40",
      family: "cooling-system",
      title: "Oil pump – Mitsubishi 4M40",
      oem: "ME204053 / ME201735 / ME201736 / ME204054",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Mitsubishi 4M40",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-deutz-d6d",
      family: "cooling-system",
      title: "Oil pump – Deutz D6D",
      oem: "",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Deutz D6D",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-deutz-d7d",
      family: "cooling-system",
      title: "Oil pump – Deutz D7D",
      oem: "",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Deutz D7D",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-deutz-three-hole",
      family: "cooling-system",
      title: "Oil pump – Deutz (3-hole mounting)",
      oem: "",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Deutz (3-hole mounting)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-deutz-four-hole",
      family: "cooling-system",
      title: "Oil pump – Deutz (4-hole mounting)",
      oem: "",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Deutz (4-hole mounting)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-6bg1-120mm",
      family: "cooling-system",
      title: "Oil pump – Isuzu 6BG1 (120 mm)",
      oem: "1-13100-199-0 / 1-13100-208-0 / 1-13100-277-0",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 6BG1 (120 mm)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-6bd1-90mm",
      family: "cooling-system",
      title: "Oil pump – Isuzu 6BD1 (90 mm)",
      oem: "1-13100-204-0 / 1-13100-244-1",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 6BD1 (90 mm)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-4bd1-45mm",
      family: "cooling-system",
      title: "Oil pump – Isuzu 4BD1 (45 mm)",
      oem: "8-94459-515-0",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 4BD1 (45 mm)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-4hk1",
      family: "cooling-system",
      title: "Oil pump – Isuzu 4HK1",
      oem: "1-13100-313-3 / 97757244",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 4HK1",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-6hk1-direct",
      family: "cooling-system",
      title: "Oil pump – Isuzu 6HK1 (direct-injection)",
      oem: "8-94390-414-2 / 8-94390-414-3 / 8-94390-414-4",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 6HK1 (direct-injection)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-6hk1-electronic",
      family: "cooling-system",
      title: "Oil pump – Isuzu 6HK1 (electronic-injection)",
      oem: "8-94390-414-2 / 8-94390-414-3 / 8-94390-414-4",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 6HK1 (electronic-injection)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-4hf1-aluminium",
      family: "cooling-system",
      title: "Oil pump – Isuzu 4HF1 (aluminium type)",
      oem: "8-97147-338-1 / 8-97147-338-2 / 8-97147-338-3",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 4HF1 (aluminium type)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-4jb1-big-head",
      family: "cooling-system",
      title: "Oil pump – Isuzu 4JB1 (large-head type)",
      oem: "8-94362-923-3 / 8-97033-176-3",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 4JB1 (large-head type)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-4bd1-suction-cup",
      family: "cooling-system",
      title: "Oil pump – Isuzu 4BD1 (suction-cup type)",
      oem: "8-94366-241-1 / 8-94459-515-0",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 4BD1 (suction-cup type)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-isuzu-4bd1-4bg1-elbow",
      family: "cooling-system",
      title: "Oil pump – Isuzu 4BD1 / 4BG1 (elbow type)",
      oem: "8-94366-241-1 / 8-94459-515-0",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Isuzu 4BD1 / 4BG1 (elbow type)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-kubota-v2403",
      family: "cooling-system",
      title: "Oil pump – Kubota V2403",
      oem: "15471-3501-3",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Kubota V2403",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-kubota-v2403-2203-gear",
      family: "cooling-system",
      title: "Oil pump – Kubota V2403 / 2203 (with gear)",
      oem: "15471-3501-3 / 15471-3501-0 / 15471-3501-2 / 1E013-3501-0",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Kubota V2403 / 2203 (with gear)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-c9-two-gear",
      family: "cooling-system",
      title: "Oil pump – Caterpillar C9 (2-gear)",
      oem: "331-8905",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar C9 (2-gear)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-c9-one-gear",
      family: "cooling-system",
      title: "Oil pump – Caterpillar C9 (1-gear)",
      oem: "331-8905",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar C9 (1-gear)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-c7",
      family: "cooling-system",
      title: "Oil pump – Caterpillar C7",
      oem: "189-8777 / 496-4800 / 420-0454",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar C7",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-c12",
      family: "cooling-system",
      title: "Oil pump – Caterpillar C12",
      oem: "233-5220 / 10R-2296",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar C12",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-c13",
      family: "cooling-system",
      title: "Oil pump – Caterpillar C13",
      oem: "223-1608 / 10R-2130",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar C13",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-3306-611",
      family: "cooling-system",
      title: "Oil pump – Caterpillar 3306-611",
      oem: "6I1346 / 5M7864",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar 3306-611",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-e320b",
      family: "cooling-system",
      title: "Oil pump – Caterpillar E320B",
      oem: "178-6539 / 34335-23010",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar E320B",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-e200b",
      family: "cooling-system",
      title: "Oil pump – Caterpillar E200B",
      oem: "34311-10011 / 34335-23010",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar E200B",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-e320-no-intercooling",
      family: "cooling-system",
      title: "Oil pump – Caterpillar E320 (without intercooling)",
      oem: "178-6539 / 34335-23010",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar E320 (without intercooling)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-cat-e320-intercooling",
      family: "cooling-system",
      title: "Oil pump – Caterpillar E320 (with intercooling)",
      oem: "",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Caterpillar E320 (with intercooling)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-hyundai-6d16-59gear",
      family: "cooling-system",
      title: "Oil pump – Hyundai 6D16 (59-gear)",
      oem: "ME074345",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Hyundai 6D16 (59-gear)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-hyundai-6d16-49gear",
      family: "cooling-system",
      title: "Oil pump – Hyundai 6D16 (49-gear)",
      oem: "ME074345",
      usage: "The supplier oil-pump catalogue lists this engine/configuration without an OEM reference. Match the exact housing, gear, pickup, mounting and engine revision before quotation.",
      application: "Hyundai 6D16 (49-gear)",
      source: "YC Auto catalogue, pp. 43–47",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-kamaz-aluminium",
      family: "cooling-system",
      title: "Water pump – KamAZ (aluminium type)",
      oem: "",
      usage: "The catalogue lists an aluminium water-pump entry for KamAZ but no distinct OEM reference. Its adjacent “536” wording is treated as a descriptor, not a verified OEM number; confirm casting and mounting.",
      application: "KamAZ – aluminium-pump listing",
      source: "YC Auto catalogue, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-massey-ferguson-095",
      family: "cooling-system",
      title: "Water pump – Massey Ferguson 095",
      oem: "",
      usage: "The supplier lists a water-pump application for Massey Ferguson 095 without a separate OEM reference. Confirm tractor model and pump housing.",
      application: "Massey Ferguson 095",
      source: "YC Auto catalogue, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-ford-5000-large-wheel",
      family: "cooling-system",
      title: "Water pump – Ford 5000 (large-wheel)",
      oem: "C5NN-8501A / C5NN-8501E",
      usage: "The catalogue distinguishes Ford 5000 large-wheel and small-wheel water-pump versions but gives no OEM reference. Match pulley and housing before supply.",
      application: "Ford 5000 – large-wheel configuration",
      source: "YC Auto catalogue, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-ford-5000-small-wheel",
      family: "cooling-system",
      title: "Water pump – Ford 5000 (small-wheel)",
      oem: "C5NN-8501A / C5NN-8501E",
      usage: "The catalogue distinguishes Ford 5000 large-wheel and small-wheel water-pump versions but gives no OEM reference. Match pulley and housing before supply.",
      application: "Ford 5000 – small-wheel configuration",
      source: "YC Auto catalogue, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-repair-kit-detroit-s60-14",
      family: "cooling-system",
      title: "Water pump repair kit – Detroit S60-14",
      oem: "23501579 / 23509105 / 23529962",
      usage: "The water-pump catalogue lists a repair kit for Detroit S60-14 without an OEM reference. Confirm kit contents, including seals, bearing, impeller and gasket.",
      application: "Detroit Diesel Series 60-14",
      source: "YC Auto catalogue, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump-repair-kit.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-cat-d06f",
      family: "cooling-system",
      title: "Water pump – Caterpillar D06F",
      oem: "",
      usage: "The supplier lists a D06F water-pump application without an OEM reference. Confirm the engine designation and housing/impeller arrangement.",
      application: "Caterpillar D06F",
      source: "YC Auto catalogue, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-cat-c7-single-hole",
      family: "cooling-system",
      title: "Water pump – Caterpillar C7 (single-hole)",
      oem: "236-4413 / 10R-4429",
      usage: "The catalogue shows a single-hole C7 water-pump variant but no OEM reference. It is distinct from a separate double-hole listing; verify the mounting pattern.",
      application: "Caterpillar C7 – single-hole configuration",
      source: "YC Auto catalogue, p. 32",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-pipe-liugong",
      family: "filters-pipes",
      title: "High-pressure injector pipe – LiuGong application",
      oem: "",
      usage: "The YC fuel-pipe catalogue shows an injector-pipe image entry associated with LiuGong but does not state an OEM/part reference or engine model. Confirm tube routing, cylinder position and fittings from the sample.",
      application: "LiuGong – exact engine/model not stated in catalogue row",
      source: "YC Auto catalogue, p. 52",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-pipe-dongfeng",
      family: "filters-pipes",
      title: "High-pressure injector pipes – Dongfeng (DFM)",
      oem: "",
      usage: "The catalogue contains several DFM injector-pipe image entries but no OEM/part reference or exact engine model. Confirm tube routing, cylinder position and fittings from the sample.",
      application: "Dongfeng Motor (DFM) – exact engine/model not stated in catalogue rows",
      source: "YC Auto catalogue, p. 53",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-isuzu-unreferenced",
      family: "filters-pipes",
      title: "Thermostat – Isuzu (catalogue application)",
      oem: "",
      usage: "The thermostat catalogue includes an Isuzu application row without an OEM reference or model detail. Match housing and opening temperature before supply.",
      application: "Isuzu – model not stated in catalogue row",
      source: "YC Auto catalogue, p. 79",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-kia-unreferenced",
      family: "filters-pipes",
      title: "Thermostat – Kia (catalogue application)",
      oem: "",
      usage: "The thermostat catalogue includes a Kia application row without an OEM reference or model detail. Match housing and opening temperature before supply.",
      application: "Kia – model not stated in catalogue row",
      source: "YC Auto catalogue, p. 80",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-cat-330c-336c",
      family: "filters-pipes",
      title: "Thermostat – Caterpillar 330C (336C fitment unverified)",
      oem: "160-3672",
      usage: "The catalogue lists a thermostat application for CAT 330C/336C without an OEM reference. Confirm exact engine, housing and opening temperature.",
      application: "Caterpillar 330C; 336C application requires serial-specific confirmation",
      source: "YC Auto catalogue, p. 90",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-d950",
      family: "filters-pipes",
      title: "Thermostat – D950 engine",
      oem: "",
      usage: "The catalogue lists a D950 thermostat application without an OEM reference or manufacturer. Confirm engine make, housing and opening temperature.",
      application: "D950 engine – manufacturer not stated",
      source: "YC Auto catalogue, p. 91",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-hf",
      family: "filters-pipes",
      title: "Thermostat – HF engine",
      oem: "",
      usage: "The catalogue contains an HF thermostat entry without an OEM reference or manufacturer. Treat the engine code as provisional until the exact engine identity is supplied.",
      application: "HF engine code – manufacturer/model not stated",
      source: "YC Auto catalogue, p. 93",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-d19",
      family: "filters-pipes",
      title: "Thermostat – D19 engine",
      oem: "",
      usage: "The catalogue contains a D19 thermostat entry without an OEM reference or manufacturer. Confirm the precise engine identity, housing and opening temperature.",
      application: "D19 engine code – manufacturer/model not stated",
      source: "YC Auto catalogue, p. 93",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-yellow",
      family: "scania-parts",
      title: "Engine mounting – Scania (yellow variant)",
      oem: "1371729 / 1423012 / 1475868",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting Yellow. Catalogue dimensions/weight: Ø110 × 120 mm; approx. 1.2 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify mount colour, dimensions and vehicle position",
      source: "FORALL Scania Product Catalogue 2026, pp. 6–7",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-green",
      family: "scania-parts",
      title: "Engine mounting – Scania (green variant)",
      oem: "1423011 / 1496288",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting Green. Catalogue dimensions/weight: Ø110 × 120 mm; approx. 1.2 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify mount colour, dimensions and vehicle position",
      source: "FORALL Scania Product Catalogue 2026, pp. 6–7",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-red",
      family: "scania-parts",
      title: "Engine mounting – Scania (red variant)",
      oem: "1496749",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting Red. Catalogue dimensions/weight: Ø110 × 120 mm; approx. 1.2 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify mount colour, dimensions and vehicle position",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-red-white",
      family: "scania-parts",
      title: "Engine mounting – Scania (red/white variant)",
      oem: "1778532",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting Red White. Catalogue dimensions/weight: Ø110 × 120 mm; approx. 1.26 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify mount colour, dimensions and vehicle position",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-yellow-white",
      family: "scania-parts",
      title: "Engine mounting – Scania (yellow/white variant)",
      oem: "1778529",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting Yellow White. Catalogue dimensions/weight: Ø110 × 120 mm; approx. 1.239 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify mount colour, dimensions and vehicle position",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-green-white",
      family: "scania-parts",
      title: "Engine mounting – Scania (green/white variant)",
      oem: "1336885 / 1778530",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting Green White. Catalogue dimensions/weight: Ø110 × 120 mm; approx. 1.203 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify mount colour, dimensions and vehicle position",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-1336882",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "1336882 / 1371725",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: Approx. 5.886 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; match casting and mounting geometry",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-278599",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "0278599 / 278599 / 0364833 / 364833",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: Approx. 3.106 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; match casting and mounting geometry",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-1469287",
      family: "scania-parts",
      title: "Engine mounting – Scania (heavy-duty)",
      oem: "1469287 / 1779609 / 1782203 / 1906590 / 1921972",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: M16×2; Ax=60/40; d=Ø15; Ax=125/180; approx. 7.215 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify bracket spacing and mounting position",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-2222212",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "2222212 / 2592762",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: M14×2; Ax=250; approx. 7.5 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify bolt spacing and application",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-2222211",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "2222211 / 2592761",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: M14×2; Ax=250; approx. 7.42 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify bolt spacing and application",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mounting-1532558",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1532558",
      usage: "FORALL Scania 2026 catalogue lists this as Spring Mounting. Catalogue dimensions/weight: Ax=200 / 100; M14×1.5; approx. 5.8 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – suspension mounting; exact chassis and position to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-engine-mounting-2080263",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "2080263",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: Approx. 7.385 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify assembly dimensions and mounting",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-pur-mounting",
      family: "scania-parts",
      title: "PUR mounting – Scania",
      oem: "137207 / 332708",
      usage: "FORALL Scania 2026 catalogue lists this as PUR Mounting. Catalogue dimensions/weight: Ø100 × 66 mm; M12×1.75; approx. 1.06 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – mounting application; exact chassis/position to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-engine-mounting-146526",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "146526",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: M12×1.75; Ø84.5 × 62 mm; approx. 0.888 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify mounting location",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-engine-mounting-2495102S2",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "2495102S2 / 2611113 / 2611117",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: Height 135 mm; approx. 3.834 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; confirm serial break and mounting geometry",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-engine-mounting-2495102S1",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "2495102S1 / 2506780 / 2611114 / 2611116",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: Height 135 mm; approx. 3.886 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; confirm serial break and mounting geometry",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-engine-mounting-lh",
      family: "scania-parts",
      title: "Engine mounting – Scania (left-hand)",
      oem: "2545647",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting LH. Catalogue dimensions/weight: Approx. 3.91 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – left-hand position; confirm chassis and engine mounting location",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-engine-mounting-rh",
      family: "scania-parts",
      title: "Engine mounting – Scania (right-hand)",
      oem: "2545648",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting RH. Catalogue dimensions/weight: Approx. 3.92 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – right-hand position; confirm chassis and engine mounting location",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-engine-mounting-2611102",
      family: "scania-parts",
      title: "Engine mounting – Scania",
      oem: "2611102",
      usage: "FORALL Scania 2026 catalogue lists this as Engine Mounting. Catalogue dimensions/weight: Ax=60 / 38; approx. 3.8 kg. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – chassis/model not specified; verify dimensions and position",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-mount-repair-kit",
      family: "scania-parts",
      title: "Engine mounting repair kit – Scania",
      oem: "1441237",
      usage: "FORALL Scania 2026 catalogue lists this as Repair Kit. Catalogue dimensions/weight: Dimensions not stated in catalogue row. Cross-reference numbers are provided for reference only; confirm the exact chassis, position, measurements and mounting before ordering.",
      application: "Scania – confirm kit contents and the mounting assembly it services",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/engine-mount-scania-1469277.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140026",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "318350",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=470 mm; 0.877 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140027",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "313134",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø15 / Ø15; L=210 mm; 0.071 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140028",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "380514",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø28 / Ø32; L=510 mm; 0.33 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140029",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "371074",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø32 / Ø42; L=260 mm; 0.13 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140030",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1377997",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø50 / Ø55; L=560 mm; 0.563 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140031",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "298829",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=355 mm; 0.412 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 6",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140032",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "297394",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=120 mm; 0.15 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140049",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1376293 / 1394522 / 1449431",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=580 mm; 0.778 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140050",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1377231",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=440 mm; 0.673 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140051",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1375874 / 1426194",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø31 / Ø34; L=410 mm; 0.274 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140091",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1529007",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø54 / Ø54; L=640 mm; 0.73 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140092",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1376895",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø10 / Ø10; L=540 mm; 0.135 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140104",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1385086",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=410 mm; 0.63 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140105",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1384464 / 1395066",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=420 mm; 0.695 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140195",
      family: "scania-parts",
      title: "Breather hose – Scania",
      oem: "1370488 / 1797845",
      usage: "FORALL Scania 2026 catalogue identification: Breather hose. Listed dimensions/weight: Ø56 / Ø56; L=270 mm; 0.305 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140196",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1422498 / 1494718 / 1511620",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=510 mm; 0.54 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140197",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1380106 / 1854058",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=390 mm; 0.47 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 8",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140198",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1380621 / 1448384 / 1531776 / 1545116",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø30 / Ø30; L=850 mm; 0.61 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140199",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "486819",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=415 mm; 0.43 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140200",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "481886",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=360 mm; 0.485 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140201",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "485995",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø49; L=495 mm; 0.475 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140212",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1886819",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø9 / Ø9; L=600 mm; 0.13 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140213",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1446229 / 1755951",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø55 / Ø55; L=670 mm; 0.78 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140214",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1514108 / 1755956",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø19 / Ø19; L=305 mm; 0.14 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 10",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140380",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1446228 / 1755953",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=455 mm; 0.63 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 10",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140381",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1447198 / 1496815",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=630 mm; 0.685 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 10",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140382",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1444948",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø32 / Ø32; L=405 mm; 0.44 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 10",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140383",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1733734 / 1755954",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø25 / Ø31; L=75 mm; 0.065 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 10",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140384",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1733735 / 1733741 / 1790072 / 1883423",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø20 / Ø25 / Ø20 / Ø32; 0.815 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 10",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140385",
      family: "scania-parts",
      title: "Expansion tank hose – Scania",
      oem: "1376949",
      usage: "FORALL Scania 2026 catalogue identification: Expansion tank hose. Listed dimensions/weight: Ø18 / Ø31 / Ø31; 0.72 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 11",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140386",
      family: "scania-parts",
      title: "Oil hose – Scania",
      oem: "1375390",
      usage: "FORALL Scania 2026 catalogue identification: Oil hose. Listed dimensions/weight: Ø22 / Ø28; L=135 mm; 0.09 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 11",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140474",
      family: "scania-parts",
      title: "Radiator upper hose – Scania",
      oem: "1444944",
      usage: "FORALL Scania 2026 catalogue identification: Radiator upper hose. Listed dimensions/weight: Ø55 / Ø55; L=620 mm; 0.715 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 11",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140475",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1759415 / 1802618",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø55 / Ø55; L=512 mm; 0.575 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 11",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140476",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1778326",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=630 mm; 0.65 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 11",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140477",
      family: "scania-parts",
      title: "Thermostat hose – Scania",
      oem: "1514110",
      usage: "FORALL Scania 2026 catalogue identification: Thermostat hose. Listed dimensions/weight: Ø20 / Ø20; L=200 mm; 0.085 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 11",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140478",
      family: "scania-parts",
      title: "Water tank hose – Scania",
      oem: "1375391",
      usage: "FORALL Scania 2026 catalogue identification: Water tank hose. Listed dimensions/weight: Ø15 / Ø21; L=118 mm; 0.4 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 12",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140479",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "318364",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø57 / Ø57; L=295 mm; 0.37 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 12",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140480",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1377566",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=238 mm; 0.27 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 12",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140481",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1446221",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø10 / Ø10; L=600 mm; 0.15 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 12",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140482",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1514111",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø20 / Ø20; L=282 mm; 0.14 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 12",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140483",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1797962",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø57 / Ø57; L=550 mm; 0.14 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 12",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140484",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1422499",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56; L=465 mm; 0.6 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140485",
      family: "scania-parts",
      title: "Oil cooling hose – Scania",
      oem: "1763340",
      usage: "FORALL Scania 2026 catalogue identification: Oil cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=390 mm; 0.6 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140486",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1377567",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=210 mm; 0.21 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140487",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1377331",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=500 mm; 0.58 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140488",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1446227",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø10 / Ø10; L=620 mm; 0.16 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140489",
      family: "scania-parts",
      title: "Expansion tank hose – Scania",
      oem: "1376295",
      usage: "FORALL Scania 2026 catalogue identification: Expansion tank hose. Listed dimensions/weight: Ø32 / Ø32; L=80 mm; 0.07 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140510",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1446379 / 2010515",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=580 mm; 0.73 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 14",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140511",
      family: "scania-parts",
      title: "Water hose – Scania",
      oem: "0561408",
      usage: "FORALL Scania 2026 catalogue identification: Water hose. Listed dimensions/weight: Ø10 / Ø10; L=1020 mm; 0.225 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 14",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140512",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "278474",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø57 / Ø57; L=240 mm; 0.235 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 14",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140513",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1493708",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø57 / Ø57; L=240 mm; 0.24 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 14",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140514",
      family: "scania-parts",
      title: "Radiator lower hose – Scania",
      oem: "1517770",
      usage: "FORALL Scania 2026 catalogue identification: Radiator lower hose. Listed dimensions/weight: Ø56; L=475 mm; 0.61 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 14",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140515",
      family: "scania-parts",
      title: "Oil cooler hose – Scania",
      oem: "1375603",
      usage: "FORALL Scania 2026 catalogue identification: Oil cooler hose. Listed dimensions/weight: Ø45 / Ø45; L=200 mm; 0.16 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 14",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140516",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1375604",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø45 / Ø44; L=105 mm; 0.15 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 15",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140599",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1373918",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=450 mm; 0.43 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 15",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140600",
      family: "scania-parts",
      title: "Expansion tank hose – Scania",
      oem: "1391380",
      usage: "FORALL Scania 2026 catalogue identification: Expansion tank hose. Listed dimensions/weight: Ø32 / Ø32; L=1600 mm; 1.175 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 15",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140601",
      family: "scania-parts",
      title: "Expansion tank hose – Scania",
      oem: "1391796",
      usage: "FORALL Scania 2026 catalogue identification: Expansion tank hose. Listed dimensions/weight: Ø31 / Ø31; L=412 mm; 0.3 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 15",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140602",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1341729",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=550 mm; 0.625 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 15",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140603",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1516785",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56; L=510 mm; 0.415 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 15",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140631",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1800883",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø25 / Ø25; L=305 mm; 0.145 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 21",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140632",
      family: "scania-parts",
      title: "Heating hose – Scania",
      oem: "1755948",
      usage: "FORALL Scania 2026 catalogue identification: Heating hose. Listed dimensions/weight: Ø10 / Ø10; L=585 mm; 0.15 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 21",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140633",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1797848",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=465 mm; 0.475 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 21",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140634",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1797847",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=420 mm; 0.405 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 21",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140635",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1856607",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø25 / Ø25; L=225 mm; 0.125 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 21",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140636",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1856603",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=485 mm; 0.515 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 21",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140637",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1527359",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø9 / Ø10; L=425 mm; 0.085 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 22",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140638",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1865347",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=215 mm; 0.215 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 22",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140639",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1777736",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø25 / Ø25; L=240 mm; 0.12 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 22",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140640",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1538943",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø16 / Ø16; L=240 mm; 0.08 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 22",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140641",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1917386",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=82 mm; 0.09 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 22",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140642",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1878891",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56 / Ø31; L=400/200/215 mm; 0.795 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 22",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140643",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "2155439",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=280 mm; 0.12 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 23",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140644",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1917388",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=95 mm; 0.14 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 23",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140645",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1876630",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=205 mm; 0.209 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 23",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140646",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1802702",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=167 mm; 0.175 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 23",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140647",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1856602",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø25 / Ø25; L=290 mm; 0.13 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 23",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140648",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1860178",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=272 mm; 0.33 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 23",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140649",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1797849",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=325 mm; 0.25 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 24",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140650",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1768346",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø10 / Ø10; L=370 mm; 0.095 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 24",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140651",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "2038640",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø20 / Ø25 / Ø31; dimensions partly shown; 0.75 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 24",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140727",
      family: "scania-parts",
      title: "Air cooling hose – Scania",
      oem: "1880263",
      usage: "FORALL Scania 2026 catalogue identification: Air cooling hose. Listed dimensions/weight: Ø30 / Ø35; L=540 mm; 0.35 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 24",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140728",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1879173",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø56 / Ø56; L=580 mm; 0.58 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 24",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140729",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1930743",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø56 / Ø56; L=410 mm; 0.48 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 24",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140730",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1880264",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø30 / Ø35; L=170 mm; 0.125 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 25",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140731",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1535402",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø28 / Ø33; L=203 mm; 0.1 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 25",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140732",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "2008963",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø56 / Ø56; L=430 mm; 0.46 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 25",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140733",
      family: "scania-parts",
      title: "Thermostat hose – Scania",
      oem: "1856606",
      usage: "FORALL Scania 2026 catalogue identification: Thermostat hose. Listed dimensions/weight: Ø56 / Ø56; L=720 mm; 0.79 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 25",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140734",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1545164",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=600 mm; 0.645 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 25",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140735",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1762650",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=350 mm; 0.495 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 25",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140736",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1755957",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø18 / Ø18; L=460 mm; 0.15 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 26",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140737",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1801973",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø24 / Ø24; L=335 mm; 0.155 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 26",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140738",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1790535",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=460 mm; 0.535 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 26",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140739",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1879172",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=435 mm; 0.43 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 26",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140740",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1545166",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=615 mm; 0.69 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 26",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140741",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1545170",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=700 mm; 0.79 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 26",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140742",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1533950",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=645 mm; 0.715 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 27",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140743",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1545168",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=625 mm; 0.79 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 27",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140744",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1738669",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=510 mm; 0.58 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 27",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140745",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1755960",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø10 / Ø10; L=500 mm; 0.12 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 27",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140746",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1546608",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=440 mm; 0.5 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 27",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140747",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1754646",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø32 / Ø20; L=660 mm; 0.775 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 27",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140748",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1755962",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=420 mm; 0.455 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 28",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140749",
      family: "scania-parts",
      title: "Heating hose – Scania",
      oem: "1518338",
      usage: "FORALL Scania 2026 catalogue identification: Heating hose. Listed dimensions/weight: Ø8.5 / Ø10; L=340 mm; 0.09 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 28",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140750",
      family: "scania-parts",
      title: "Heating hose – Scania",
      oem: "1755961",
      usage: "FORALL Scania 2026 catalogue identification: Heating hose. Listed dimensions/weight: Ø10 / Ø10; L=500 mm; 0.13 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 28",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140751",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1755963",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø25 / Ø25; L=207 mm; 0.1 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 28",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140752",
      family: "scania-parts",
      title: "Heating hose – Scania",
      oem: "1444945",
      usage: "FORALL Scania 2026 catalogue identification: Heating hose. Listed dimensions/weight: Ø10 / Ø10; L=515 mm; 0.13 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 28",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140753",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1445011",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=715 mm; 0.8 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 28",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140754",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1444946",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=430 mm; 0.455 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140755",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1449834",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø32 / Ø32; L=200 mm; 0.13 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140756",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1497477",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø32 / Ø32; L=1710 mm; 1.095 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140757",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1446377",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=700 mm; 0.77 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140758",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1449838",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø32 / Ø32; L=1630 mm; 1.1 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140759",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1533948",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=555 mm; 0.7 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 30",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140760",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1525984",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø32 / Ø32; L=770 mm; 0.775 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 30",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140761",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1533949",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø20 / Ø20; L=197 mm; 0.09 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 30",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140805",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1888121",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø57 / Ø57; L=555 mm; 0.64 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 30",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140806",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1802619",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø55 / Ø55; L=78 mm; 0.097 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 30",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140807",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "2006697",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø57 / Ø57; L=420 mm; 0.54 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 30",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140808",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1897951",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø57 / Ø57; L=280 mm; 0.335 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140809",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1525755",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø57 / Ø57; L=525 mm; 0.605 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140810",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1888097",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø57 / Ø57; L=520 mm; 0.625 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140811",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1904564",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø55.5 / Ø55.5; L=255 mm; 0.27 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140812",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "483685",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=500 mm; 0.56 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140813",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "485926",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=600 mm; 0.59 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140820",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1432904",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=610 mm; 0.66 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 33",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140821",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1802620",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=190 mm; 0.225 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 33",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140822",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1916151",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø57 / Ø57; L=187 mm; 0.205 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 33",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140823",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1545165",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø20 / Ø20; L=315 mm; 0.14 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 33",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140824",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1761750",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø10 / Ø10; L=305 mm; 0.8 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 33",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140825",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1547813",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø35 / Ø32; L=163 mm; 0.1 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 33",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140826",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1888134",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=560 mm; 0.525 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 34",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140827",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "242653",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø30 / Ø30; L=500 mm; 0.32 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 34",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140828",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "2095472",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø21 / Ø15; L=186 mm; 0.85 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 34",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140829",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1853231",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø28 / Ø28; L=230 mm; 0.14 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 34",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140830",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "432241",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø55 / Ø55; L=345 mm; 0.383 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 34",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140831",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1532223",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø20 / Ø20; L=510 mm; 0.24 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 34",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140832",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1377996",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=170 mm; 0.19 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140833",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "327927",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56.5 / Ø56.5; L=195 mm; 0.19 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140834",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "290864",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø32 / Ø32; L=178 mm; 0.115 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140835",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "461737 / 1872597",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø55 / Ø55; L=295 mm; 0.315 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140836",
      family: "scania-parts",
      title: "Compressor hose – Scania",
      oem: "1508108",
      usage: "FORALL Scania 2026 catalogue identification: Compressor hose. Listed dimensions/weight: Ø16 / Ø16; L=190 mm; 0.065 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140837",
      family: "scania-parts",
      title: "Compressor hose – Scania",
      oem: "1508104",
      usage: "FORALL Scania 2026 catalogue identification: Compressor hose. Listed dimensions/weight: Ø16 / Ø16; L=165 mm; 0.06 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140838",
      family: "scania-parts",
      title: "Compressor hose – Scania",
      oem: "1872753",
      usage: "FORALL Scania 2026 catalogue identification: Compressor hose. Listed dimensions/weight: Ø16 / Ø16; L=163 mm; 0.05 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 36",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140839",
      family: "scania-parts",
      title: "Expansion tank hose – Scania",
      oem: "481937",
      usage: "FORALL Scania 2026 catalogue identification: Expansion tank hose. Listed dimensions/weight: Ø32 / Ø32; L=152 mm; 0.1 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 36",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140840",
      family: "scania-parts",
      title: "Compressor hose – Scania",
      oem: "1379888",
      usage: "FORALL Scania 2026 catalogue identification: Compressor hose. Listed dimensions/weight: Ø28 / Ø28; L=80 mm; 0.07 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 36",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140841",
      family: "scania-parts",
      title: "Compressor hose – Scania",
      oem: "205118",
      usage: "FORALL Scania 2026 catalogue identification: Compressor hose. Listed dimensions/weight: Ø16 / Ø16; L=117 mm; 0.06 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 36",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140842",
      family: "scania-parts",
      title: "Heating pipe hose – Scania",
      oem: "2055561",
      usage: "FORALL Scania 2026 catalogue identification: Heating pipe hose. Listed dimensions/weight: Ø32 / Ø32; L=65 mm; 0.068 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 36",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140843",
      family: "scania-parts",
      title: "Compressor hose – Scania",
      oem: "1420523",
      usage: "FORALL Scania 2026 catalogue identification: Compressor hose. Listed dimensions/weight: Ø16 / Ø16; L=121 mm; 0.035 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 36",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140844",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1903083",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø57 / Ø57; L=210 mm; 0.24 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140845",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1857301",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø56 / Ø56; L=310 mm; 0.35 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140846",
      family: "scania-parts",
      title: "Water cooling hose – Scania",
      oem: "1857019",
      usage: "FORALL Scania 2026 catalogue identification: Water cooling hose. Listed dimensions/weight: Ø31 / Ø34; L=270 mm; 0.155 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140858",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "2038639",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø20 / Ø31; approx. 0.825 kg; length not stated. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140859",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1727617",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=580 mm; 0.582 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140860",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "382983",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø56 / Ø56; L=710 mm; 1.04 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140861",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "377337",
      usage: "FORALL Scania 2026 catalogue identification: Radiator hose. Listed dimensions/weight: Ø32 / Ø32; L=465 mm; 0.356 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 38",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140862",
      family: "scania-parts",
      title: "Thermostat hose – Scania",
      oem: "2141303",
      usage: "FORALL Scania 2026 catalogue identification: Thermostat hose. Listed dimensions/weight: Ø10 / Ø10; L=370 mm; 0.094 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 38",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140863",
      family: "scania-parts",
      title: "Expansion tank hose – Scania",
      oem: "1936474",
      usage: "FORALL Scania 2026 catalogue identification: Expansion tank hose. Listed dimensions/weight: Ø10 / Ø10; L=640 mm; 0.135 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 38",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140864",
      family: "scania-parts",
      title: "Expansion tank hose – Scania",
      oem: "1936475",
      usage: "FORALL Scania 2026 catalogue identification: Expansion tank hose. Listed dimensions/weight: Ø10 / Ø10; L=650 mm; 0.138 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 38",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140865",
      family: "scania-parts",
      title: "Thermostat hose – Scania",
      oem: "1863461",
      usage: "FORALL Scania 2026 catalogue identification: Thermostat hose. Listed dimensions/weight: Ø24 / Ø24; L=265 mm; 0.161 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 38",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140866",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1785219",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø19 / Ø19; L=430 mm; 0.156 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 38",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140867",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1859030",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø10 / Ø10; L=230 mm; 0.061 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 39",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140868",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "2141234",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø20 / Ø20; L=295 mm; 0.12 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 39",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140869",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1755958",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø19 / Ø19; L=320 mm; 0.122 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 39",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140870",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "2175692",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø19 / Ø19; L=123 mm; 0.065 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 39",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140871",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1876632",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø57 / Ø57; L=410 mm; 0.485 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 39",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140872",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1802616",
      usage: "FORALL Scania 2026 catalogue identification: Cooling water hose. Listed dimensions/weight: Ø56 / Ø56; L=300 mm; 0.375 kg. OE/reference numbers are for reference only; match hose routing, connection diameters, bend shape and chassis before ordering.",
      application: "Scania – exact chassis/model not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 39",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-isle-qsc-qsl",
      family: "engine-blocks",
      title: "Cylinder block – Cummins ISLE 6L / QSC8.3 / QSL9.3",
      oem: "5260555 / 4946370 / 5293409",
      usage: "Block references shown for ISLE 6L, QSC8.3 and QSL9.3. Verify casting, assembly level and engine serial.",
      application: "Cummins ISLE 6L / QSC8.3 / QSL9.3 – Dongfeng, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 3",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6bt59-6d102.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-isg12",
      family: "engine-blocks",
      title: "Cylinder block – Cummins ISG12",
      oem: "5486618",
      usage: "Block reference for ISG12; confirm casting and Foton Auman engine variant.",
      application: "Cummins ISG12 – Foton Auman",
      source: "YC Auto catalogue, p. 3",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6bt59-6d102.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-ism11-qsm11-m11",
      family: "engine-blocks",
      title: "Cylinder block – Cummins ISM11 / QSM11 / M11",
      oem: "4060393 / 4060394",
      usage: "Block references shown for ISM11, QSM11 and M11; confirm build level and serial range.",
      application: "Cummins ISM11 / QSM11 / M11 – XCMG, Shacman, marine and drilling-rig applications listed",
      source: "YC Auto catalogue, p. 4",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6bt59-6d102.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-nt855-qsnt855",
      family: "engine-blocks",
      title: "Cylinder block – Cummins NT855 / QSNT855",
      oem: "3081283",
      usage: "Block reference for NT855 / QSNT855; confirm engine series and marine/industrial configuration.",
      application: "Cummins NT855 / QSNT855 – Shantui, marine and off-highway generator applications listed",
      source: "YC Auto catalogue, p. 4",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6bt59-6d102.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-k19-kta19-qsk19",
      family: "engine-blocks",
      title: "Cylinder block – Cummins K19 / KTA19 / QSK19",
      oem: "3088303",
      usage: "Block reference for K19 / KTA19 / QSK19; verify casting and engine build.",
      application: "Cummins K19 / KTA19 / QSK19 – marine and off-highway generator applications listed",
      source: "YC Auto catalogue, p. 4",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6bt59-6d102.svg",
      imageStandalone: true
    },
    {
      id: "cylinder-block-x15-isx15-qsx15",
      family: "engine-blocks",
      title: "Cylinder block – Cummins X15 / ISX15 / QSX15",
      oem: "4376170",
      usage: "Block reference for X15 / ISX15 / QSX15. Confirm exact engine family and equipment application.",
      application: "Cummins X15 / ISX15 / QSX15 – Foton Auman, mining-truck and Hyundai excavator applications listed",
      source: "YC Auto catalogue, p. 4",
      image: "/assets/images/global-sourcing/reference/cylinder-block-cummins-6bt59-6d102.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-qsb45-isde45",
      family: "rotating-components",
      title: "Crankshaft – Cummins QSB4.5 / ISDE4.5 / ISBE4.5",
      oem: "3974539 / 5289840 / 5370755",
      usage: "References listed for QSB4.5, ISDE4.5, ISBE4.5 and 4D107. Check journal and stroke dimensions.",
      application: "Cummins QSB4.5 / ISDE4.5 / ISBE4.5 – Komatsu 4D107, Dongfeng, Case and Hyundai applications listed",
      source: "YC Auto catalogue, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-isbe6-qsb67-6d107",
      family: "rotating-components",
      title: "Crankshaft – Cummins ISBE6 / QSB6.7 / 6D107",
      oem: "4934862 / 5301009 / 3974538",
      usage: "References listed for ISDE6, ISBE6 and QSB6.7; verify engine serial and journal sizes.",
      application: "Cummins ISDE6 / ISBE6 / QSB6.7 – Komatsu 6D107, Dongfeng, Case and Hyundai applications listed",
      source: "YC Auto catalogue, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-6ct83",
      family: "rotating-components",
      title: "Crankshaft – Cummins 6CT8.3",
      oem: "3917320 / 3905625 / 3910968 / 3914584",
      usage: "Crankshaft references for 6CT8.3; confirm crank nose, flywheel flange and journals.",
      application: "Cummins 6CT8.3 – Dongfeng, Case, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-qsc83",
      family: "rotating-components",
      title: "Crankshaft – Cummins QSC8.3",
      oem: "3965008",
      usage: "Crankshaft reference for QSC8.3; verify configuration and engine serial.",
      application: "Cummins QSC8.3 – Dongfeng, Case, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-isle-qsl93",
      family: "rotating-components",
      title: "Crankshaft – Cummins ISLE 6L / QSL9.3",
      oem: "3965010",
      usage: "Crankshaft reference for ISLE 6L / QSL9.3; verify engine revision and journal sizes.",
      application: "Cummins ISLE 6L / QSL9.3 – Dongfeng, Case, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 7",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-m11-ism11-qsm11",
      family: "rotating-components",
      title: "Crankshaft – Cummins M11 / ISM11 / QSM11",
      oem: "2882729 / 3073707",
      usage: "References listed for M11 / ISM11 / QSM11; validate engine arrangement and serial break.",
      application: "Cummins M11 / ISM11 / QSM11 – XCMG, Shacman, marine and drilling-rig applications listed",
      source: "YC Auto catalogue, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-x15-isx15-qsx15",
      family: "rotating-components",
      title: "Crankshaft – Cummins X15 / ISX15 / QSX15",
      oem: "4925762 / 5440758 / 3691444 / 4330732 / 3681911",
      usage: "Multiple crankshaft references for X15 / ISX15 / QSX15; compare engine serial and geometry before supply.",
      application: "Cummins X15 / ISX15 / QSX15 – marine, off-highway generator and mining-truck applications listed",
      source: "YC Auto catalogue, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-nt855-qsnt855",
      family: "rotating-components",
      title: "Crankshaft – Cummins NT855 / QSNT855",
      oem: "3024923 / 3608833",
      usage: "Crankshaft references for NT855 / QSNT855; check counterweight and flange arrangement.",
      application: "Cummins NT855 / QSNT855 – Shantui, marine and off-highway generator applications listed",
      source: "YC Auto catalogue, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-qst30",
      family: "rotating-components",
      title: "Crankshaft – Cummins QST30",
      oem: "3092921",
      usage: "Crankshaft reference for QST30; confirm serial range and dimensions.",
      application: "Cummins QST30 – marine, off-highway generator and mining-equipment applications listed",
      source: "YC Auto catalogue, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-k50",
      family: "rotating-components",
      title: "Crankshaft – Cummins K50",
      oem: "3648618 / 3648619 / 4098998 / 3629276 / 3627642 / 3626832",
      usage: "Several K50 references are listed; verify engine build and serial before quotation.",
      application: "Cummins K50 – marine, off-highway generator and mining-equipment applications listed",
      source: "YC Auto catalogue, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-qsk45",
      family: "rotating-components",
      title: "Crankshaft – Cummins QSK45",
      oem: "5375374 / 3647087 / 3089796",
      usage: "Crankshaft references for QSK45; confirm engine configuration and serial.",
      application: "Cummins QSK45 – marine, off-highway generator and mining-equipment applications listed",
      source: "YC Auto catalogue, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "crankshaft-isg11-isg12",
      family: "rotating-components",
      title: "Crankshaft – Cummins ISG11 / ISG12",
      oem: "3698239 / 3696627",
      usage: "Crankshaft references listed for ISG11 / ISG12; check exact engine family and Foton build.",
      application: "Cummins ISG11 / ISG12 – Foton applications listed",
      source: "YC Auto catalogue, p. 9",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-4bt",
      family: "cooling-system",
      title: "Oil pump – 4BT",
      oem: "4939585 / 3930336",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins 4BT",
      source: "YC Auto catalogue, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-6bta-isbe",
      family: "cooling-system",
      title: "Oil pump – 6BTA / ISBE",
      oem: "4939586 / 4897480 / 5273937 / 5313086",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins 6BTA / ISBE",
      source: "YC Auto catalogue, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-6isbe-6d102",
      family: "cooling-system",
      title: "Oil pump – 6ISBE / 6D102",
      oem: "4939587 / 3937028 / 3932449",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins 6ISBE / 6D102",
      source: "YC Auto catalogue, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-6bt-6d107",
      family: "cooling-system",
      title: "Oil pump – 6BT / 6D107 / PC200",
      oem: "4939588 / 3971544 / 5291050 / 3415365 / 4897481",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins 6BT / 6D107; Komatsu PC200",
      source: "YC Auto catalogue, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-6bt-alt",
      family: "cooling-system",
      title: "Oil pump – 6BT",
      oem: "3941742 / 3937404 / 3926203 / 4935792 / 1011Q01",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins 6BT",
      source: "YC Auto catalogue, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-6ct",
      family: "cooling-system",
      title: "Oil pump – 6CT",
      oem: "3800828 / 3930338 / 3415365 / 3802278 / 3926201 / 3910066",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins 6CT",
      source: "YC Auto catalogue, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-isc",
      family: "cooling-system",
      title: "Oil pump – ISC",
      oem: "3948072 / 3966840 / 3942723 / 76195180 / 87775216",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins ISC",
      source: "YC Auto catalogue, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-6l",
      family: "cooling-system",
      title: "Oil pump – 6L",
      oem: "3991123 / 4941464 / 4983588 / 5449240",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins 6L / ISLE family",
      source: "YC Auto catalogue, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-m11",
      family: "cooling-system",
      title: "Oil pump – M11",
      oem: "4003950 / 4955706",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins M11",
      source: "YC Auto catalogue, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-k38",
      family: "cooling-system",
      title: "Oil pump – K38",
      oem: "3634640",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins K38",
      source: "YC Auto catalogue, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-qsx15",
      family: "cooling-system",
      title: "Oil pump – QSX15",
      oem: "4955955 / 4309499 / 3687528 / 5532492",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins QSX15",
      source: "YC Auto catalogue, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-isx15",
      family: "cooling-system",
      title: "Oil pump – ISX15",
      oem: "4955954 / 4309500 / 3687527 / 2881757",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins ISX15",
      source: "YC Auto catalogue, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-nt855",
      family: "cooling-system",
      title: "Oil pump – NT855",
      oem: "3609833 / 3821579 / 3803369",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins NT855",
      source: "YC Auto catalogue, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-n14",
      family: "cooling-system",
      title: "Oil pump – N14",
      oem: "3803698",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins N14",
      source: "YC Auto catalogue, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-b33-spur",
      family: "cooling-system",
      title: "Oil pump – B3.3 spur-gear variant",
      oem: "491148 / 6204-53-1200",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins B3.3 – 21-tooth spur-gear configuration",
      source: "YC Auto catalogue, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-cummins-b33-helical",
      family: "cooling-system",
      title: "Oil pump – B3.3 helical-gear variant",
      oem: "4982682 / 6204-51-1201",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Cummins B3.3 – 21-tooth helical-gear configuration",
      source: "YC Auto catalogue, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-komatsu-4d95-12mm",
      family: "cooling-system",
      title: "Oil pump – Komatsu 4D95 – 12 mm",
      oem: "6204-51-1200",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Komatsu 4D95 – 12 mm variant",
      source: "YC Auto catalogue, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-komatsu-4d95-16mm",
      family: "cooling-system",
      title: "Oil pump – Komatsu 4D95 – 16 mm",
      oem: "6206-51-1200",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Komatsu 4D95 – 16 mm variant",
      source: "YC Auto catalogue, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-komatsu-6d95-21gear",
      family: "cooling-system",
      title: "Oil pump – Komatsu 6D95 – 21 gear / 32 mm",
      oem: "6206-51-1201",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Komatsu 6D95 – 21-gear, 32 mm variant",
      source: "YC Auto catalogue, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "oil-pump-catalogue-komatsu-6d95-20gear",
      family: "cooling-system",
      title: "Oil pump – Komatsu 6D95 – 20 gear / 32 mm",
      oem: "6209-51-1700",
      usage: "The YC Auto oil-pump catalogue lists these references against the stated engine/configuration. Confirm pump body, drive gear, pickup and serial break before supply.",
      application: "Komatsu 6D95 – 20-gear, 32 mm variant",
      source: "YC Auto catalogue, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-scania-water-pump",
      family: "cooling-system",
      title: "Water pump – Scania",
      oem: "1778923 / 1789555 / 1884327 / 1939481 / 2034084 / 0104081",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Scania – exact chassis and pump type to be confirmed",
      source: "YC Auto catalogue, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-scania-water-pump-assembly",
      family: "cooling-system",
      title: "Water pump assembly – Scania",
      oem: "1787120 / 1789522 / 1787121",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Scania – exact chassis and assembly version to be confirmed",
      source: "YC Auto catalogue, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-man-water-pump-51065006694",
      family: "cooling-system",
      title: "Water pump – MAN",
      oem: "51065006694",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "MAN – engine/application to be confirmed against vehicle VIN",
      source: "YC Auto catalogue, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-man-water-pump-51065006700",
      family: "cooling-system",
      title: "Water pump – MAN",
      oem: "51065006700",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "MAN – engine/application to be confirmed against vehicle VIN",
      source: "YC Auto catalogue, p. 29",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-navistar-t444e-water-pump",
      family: "cooling-system",
      title: "Water pump – Navistar T444E",
      oem: "1823669C92",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Navistar T444E",
      source: "YC Auto catalogue, p. 30",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-detroit-aw2-130-water-pump",
      family: "cooling-system",
      title: "Water pump – Detroit AW2 130 WP3",
      oem: "23532543 / 23531258 / 23535018",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Detroit Diesel AW2 130 WP3 – verify exact engine serial",
      source: "YC Auto catalogue, p. 30",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cat-e3208t-water-pump",
      family: "cooling-system",
      title: "Water pump – Caterpillar E3208T",
      oem: "2W1225",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Caterpillar E3208T",
      source: "YC Auto catalogue, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cat-e3204t-water-pump",
      family: "cooling-system",
      title: "Water pump – Caterpillar E3204T",
      oem: "2W1223",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Caterpillar E3204T",
      source: "YC Auto catalogue, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cat-320c-3066-water-pump",
      family: "cooling-system",
      title: "Water pump – Caterpillar 320C / 3066 / E315D",
      oem: "1786633 / 296-4655 / 212-8555 / 324-4004",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Caterpillar 320C / 3066 / E315D – verify exact pump application",
      source: "YC Auto catalogue, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cat-320b-e200b-water-pump",
      family: "cooling-system",
      title: "Water pump – Caterpillar 320B / E200B",
      oem: "517693",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Caterpillar 320B / E200B",
      source: "YC Auto catalogue, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cat-c71-water-pump",
      family: "cooling-system",
      title: "Water pump – Caterpillar C7.1",
      oem: "4131A131 / 4854895",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Caterpillar C7.1",
      source: "YC Auto catalogue, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cat-c44-e315c-water-pump",
      family: "cooling-system",
      title: "Water pump – Caterpillar C4.4 / E315C",
      oem: "U5MW0206 / 4131A068 / 3541672 / 2258016",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Caterpillar C4.4 / E315C – check engine serial",
      source: "YC Auto catalogue, p. 31",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cat-3306t-water-pump",
      family: "cooling-system",
      title: "Water pump – Caterpillar 3306T",
      oem: "1727776 / 2P0662 / 1727775 / 2P0661 / 1727766 / 2W8002 / 1727767 / 2W8001",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Caterpillar 3306T – several variants; match pump casting",
      source: "YC Auto catalogue, pp. 32–33",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-4bt-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins 4BT / 6BT / 6D102",
      oem: "3389145 / 3802970 / 3283602 / 4935793 / 4089731 / 3928395 / 3286275 / 3802358 / 3913432 / 3802971",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins 4BT / 6BT / Komatsu 6D102 and PC220-7 applications listed",
      source: "YC Auto catalogue, p. 33",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-6bt-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins 6BT",
      oem: "3802944 / 5294873 / 4089700 / 3286277 / 3802004 / 3285410 / 3286278 / 3285414 / 4892175 / 4089142 / 5473238 / 3927015",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins 6BT – multiple pump versions listed; match housing and mounting",
      source: "YC Auto catalogue, pp. 33–34",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-qsb67-komatsu-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins QSB6.7 / Komatsu 6D107",
      oem: "3800984 / 4891252 / 3800745 / 4955706 / 5312296 / 5524785 / 6754-61-1100 / 4955394 / 2852114 / 5473172",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins QSB6.7 / Komatsu 6D107 / PC200-8",
      source: "YC Auto catalogue, p. 34",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-komatsu-pc200-m08-water-pump",
      family: "cooling-system",
      title: "Water pump – Komatsu PC200-M08",
      oem: "6754-61-1312",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Komatsu PC200-M08",
      source: "YC Auto catalogue, p. 34",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-6d114-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins 6D114 / Komatsu PC300-7",
      oem: "6742-01-5040 / 3415366 / 87453208 / 3934058 / 4089647 / 3286293 / 3804927",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins 6D114 / Komatsu PC300, PC360 and PC350-7 applications listed",
      source: "YC Auto catalogue, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-qsc-qsb-qsl-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins QSC / QSB / QSL",
      oem: "5291444 / 4376357 / 4309344 / 3959582 / 2882044 / 3973115 / 5579023 / 5346204 / 5291443 / 5346203 / 4089952 / 4309417 / 4376358 / 5579022 / 5291445 / 3804927 / 4089647 / 4309418 / 4376359",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins QSC / QSB / QSL – multiple pump groups and impeller variants; confirm exact engine",
      source: "YC Auto catalogue, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-nt855-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins NT855",
      oem: "3801708 / 3022474 / 3051384 / AR45184 / 3801715 / 3051408 / 4915398 / 3045163 / 3051358 / 3801784 / 3051370",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins NT855",
      source: "YC Auto catalogue, pp. 35–36",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-n14-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins N14 / QSN14",
      oem: "3803605 / 3803361 / 3067998 / 3080609 / 3804826 / 3084024",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins N14 / QSN14",
      source: "YC Auto catalogue, p. 35",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-kta19-qsk19-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins KTA19 / QSK19",
      oem: "3011389 / 3098964 / 3098960 / AR3239097 / 3018785 / 3201986 / 3098961 / 4025310 / 3967921 / 4081093 / 4081095 / 3286473 / 3098963 / 3635783 / 3647029 / 4372338 / 3627083",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins KTA19 / QSK19",
      source: "YC Auto catalogue, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-kt38-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins KT38",
      oem: "3050445 / 4089301 / 3803283 / 3629785 / 4376119 / 3634033 / 4376118 / 3635066",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins KT38",
      source: "YC Auto catalogue, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-kt50-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins KT50",
      oem: "3627084 / 4089302 / 3634035 / 3647030 / 3635809",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins KT50",
      source: "YC Auto catalogue, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-isx15-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins ISX15",
      oem: "4089908 / 4059254 / 4923759 / 4089910 / 4920465 / 4089158 / 3682311 / 4089911 / 4920466 / 4089432 / 5473365",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins ISX15",
      source: "YC Auto catalogue, pp. 37–38",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-qsx15-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins QSX15",
      oem: "4089909 / 3687590 / 4920464 / 4024886 / 3101331 / 5484601 / 3081580 / 5473363",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins QSX15",
      source: "YC Auto catalogue, p. 37",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "water-pump-catalogue-cummins-m11-water-pump",
      family: "cooling-system",
      title: "Water pump – Cummins M11",
      oem: "4955705 / 4972853 / 4965430 / 3803403 / 3073695 / 4299026 / 3800737 / 4926553 / 2882144 / 3882615 / 3038991 / 3073694 / 3801840 / 3925540 / 3803402 / 4972857 / 3073693 / 4299029 / 4972862 / 4955706 / 2882145 / 4955707 / 4955708 / 4955709",
      usage: "Supplier catalogue numbers are grouped by the stated machine/engine application. These may represent different castings, pulleys or serial breaks; verify sample and dimensions before ordering.",
      application: "Cummins M11; Komatsu PC450-7 / 8R450 applications listed",
      source: "YC Auto catalogue, p. 38",
      image: "/assets/images/global-sourcing/reference/catalogue-water-pump.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-isuzu-4hk1",
      family: "filters-pipes",
      title: "Thermostat – Isuzu 4HK1",
      oem: "8-97300790-3 / 8-97300787-3 / 8-98295921-0",
      usage: "Isuzu Select Parts lists these references for 4HK1 applications; opening temperatures differ between versions. Match the required 82°C/85°C specification.",
      application: "Isuzu 4HK1 – ELF / FORWARD / FR / FS / FT / FV / GS / GV / LR / LV / MR / MS / NM / NN / NP / NQ and related models listed",
      source: "Isuzu Select Parts list, July 2024",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-isuzu-6hk1",
      family: "filters-pipes",
      title: "Thermostat – Isuzu 6HK1",
      oem: "8-98295921-0 / 8-97602048-3",
      usage: "Isuzu Select Parts lists 8-98295921-0 for 4HK1/6HK1 and 8-97602048-3 for 6HK1. Verify opening temperature and vehicle model.",
      application: "Isuzu 6HK1 – FORWARD / FR / FS / FT / FV / FX / GV / GX / LT / LV / LR / MT / MV applications listed",
      source: "Isuzu Select Parts list, July 2024",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-0445120153-kamaz",
      family: "fuel-system",
      title: "Common-rail fuel injector – KamAZ",
      oem: "0445120153",
      usage: "Bosch 120-series reference catalogue identifies 0445120153 as an injector for KamAZ/Russia applications. Verify the engine model, control-valve/nozzle build and injector calibration before ordering.",
      application: "KamAZ – Russian-market application listed; exact engine model and serial not stated",
      source: "YC Auto catalogue, p. 14; Bosch 120 Series catalogue",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-0445120142-kamaz",
      family: "fuel-system",
      title: "Common-rail fuel injector – Russian/KamAZ application",
      oem: "0445120142",
      usage: "YC Auto lists this Bosch-type injector against a Russian-market/KAMAZ entry. Bosch's product page identifies it as a heavy-duty genuine OE injector, but the exact engine application is not stated in the source row. Verify by removed injector number.",
      application: "Russian-market/KamAZ-style application as listed by supplier; exact engine/model not stated",
      source: "YC Auto catalogue, p. 16; Bosch Genuine OE Injectors product page",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-0445120123-qsb67",
      family: "fuel-system",
      title: "Common-rail fuel injector – Cummins QSB6.7 / ISBE / ISDE",
      oem: "0445120123 / 4937065 / 4937064",
      usage: "Bosch/common-rail references associated with Cummins QSB6.7 and ISBE/ISDE applications. Confirm calibration code, nozzle, control valve and engine serial; listed references are for reference only.",
      application: "Cummins QSB6.7 / ISBE / ISDE – Dongfeng, Case, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 16; FuelPartsDB Cummins injector cross-reference",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-0445120121-isle",
      family: "fuel-system",
      title: "Common-rail fuel injector – Cummins ISLE / QSL9.3",
      oem: "0445120121 / 4940640",
      usage: "Bosch 0445120121 is independently listed for Cummins ISLe; the YC supplier catalogue also pairs it with reference 4940640 in the ISLE/QSL9.3 section. Confirm engine serial and nozzle/control-valve revision.",
      application: "Cummins ISLE / QSL9.3; Dongfeng application listed",
      source: "YC Auto catalogue, p. 16; Diesel Injection Supply parts listing",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-0445120007-isbe",
      family: "fuel-system",
      title: "Common-rail fuel injector – Cummins ISBE / Iveco EuroCargo",
      oem: "0445120007 / 2830957 / 4897271 / 4896444",
      usage: "Bosch 0445120007 is listed for selected Cummins ISBe and Iveco EuroCargo applications. Multiple manufacturer cross-references are provided for identification only; check engine code and calibration.",
      application: "Cummins ISBe / ISBe4 / ISBe6; selected Iveco EuroCargo, DAF LF and Volkswagen commercial applications listed",
      source: "YC Auto catalogue, p. 16; CR Injectors cross-reference; Bascolin application listing",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-0445120080-doosan",
      family: "fuel-system",
      title: "Common-rail fuel injector – Daewoo/Doosan DL06",
      oem: "0445120080 / 65.10401-7004A",
      usage: "Independent Doosan application guide identifies Bosch 0445120080 as an injector for DL06 EU3/Tier3/EU4/5; YC Auto lists the same injector reference under Korean Daewoo/Doosan. Match emission level and injector calibration.",
      application: "Doosan DL06 – selected EU3/Tier3 and EU4/5 applications",
      source: "YC Auto catalogue, p. 16; DieselGroup Doosan Application Guide",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-0445110317-nissan",
      family: "fuel-system",
      title: "Diesel fuel injector – Nissan pickup",
      oem: "0445110317",
      usage: "YC Auto lists Bosch 0445110317 against a Nissan pickup application. This is an injector reference; the engine code and model year are not stated on that catalogue row, so verify by VIN and removed-injector code.",
      application: "Nissan pickup – exact engine/model/year not stated",
      source: "YC Auto catalogue, p. 16",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-4062569-x15",
      family: "fuel-system",
      title: "Fuel injector – Cummins X15 / ISX15 / QSX15",
      oem: "4062569",
      usage: "Cummins injector catalogue identifies 4062569 as an HPI injector for ISX / QSX15 applications. Confirm CPL, engine serial, emission level and injector configuration.",
      application: "Cummins ISX / QSX15 / QSX15-C440 – selected ISX1/ISX2 applications",
      source: "YC Auto catalogue, p. 14; ISX-QSX-X15 catalogue",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-4026222-m11",
      family: "fuel-system",
      title: "CELECT fuel injector – Cummins M11 / ISM11 / QSM11",
      oem: "4026222 / 3081319",
      usage: "Cummins parts catalogues identify 4026222 as an original M11 CELECT2 injector; cross-reference 3081319 is also listed. Verify CPL and CELECT generation.",
      application: "Cummins M11 / ISM11 / QSM11 – CELECT2; selected CPL configurations",
      source: "YC Auto catalogue, p. 14; Cummins M11/QSM11 parts catalogue",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-3411754-m11",
      family: "fuel-system",
      title: "Fuel injector – Cummins M11 / ISM11 / QSM11",
      oem: "3411754 / 3083871 / 3087772",
      usage: "Independent Cummins injector listings identify 3411754 as an M11 injector and list 3083871/3087772 as alternative references. Confirm CPL, CELECT family and calibration before supply.",
      application: "Cummins M11 / ISM11 / QSM11",
      source: "YC Auto catalogue, p. 14; M11 CELECT injector catalogue",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-pump-3417677-m11",
      family: "fuel-system",
      title: "Fuel injection pump – Cummins M11 / ISM11 / QSM11",
      oem: "3417677 / 3417677X / 3090942 / 3960752",
      usage: "Independent parts listings identify 3417677 as the fuel injection pump for ISM11/QSM11; 3090942 and 3960752 are listed references. Do not substitute 3417674 without checking the filter-seat configuration.",
      application: "Cummins ISM11 / QSM11 – Shacman, Shaanxi/Delong and Auman applications listed by supplier",
      source: "YC Auto catalogue, p. 11; Shilin Diesel; Cummins QSM11 parts catalogue",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-4902828-qsk23",
      family: "fuel-system",
      title: "Unit injector – Cummins QSK23",
      oem: "4902828 / 4902827 / 4088431",
      usage: "Supplier catalogue and independent QSK23 listings identify these as unit-injector references. 4902828 and 4902827 should be checked against the engine serial; 4088431 is another QSK23 injector reference, not an assumed drop-in substitute.",
      application: "Cummins QSK23 / QSK23-G3; Komatsu PC1250 application listed",
      source: "YC Auto catalogue, pp. 13–14; Shilin Diesel QSK23 injector listing; National Power QSK23 parts schedule",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-4088431-qsk23",
      family: "fuel-system",
      title: "Unit injector – Cummins QSK23-G3 / 6D170",
      oem: "4088431",
      usage: "Public QSK23-G3 parts schedule lists 4088431 as the engine injector. Confirm QSK23 serial, CPL and machine variant before quotation.",
      application: "Cummins QSK23-G3 / 6D170 – Komatsu PC1250 applications listed",
      source: "YC Auto catalogue, p. 14; National Power QSK23 parts schedule",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-injector-4914325-nt855",
      family: "fuel-system",
      title: "Fuel-system injector reference – Cummins NT855 / QSNT855",
      oem: "4914325",
      usage: "YC Auto lists this reference under the NT855/QSNT855 fuel-system section. The row does not independently identify the component type; verify against the removed part and engine serial before quoting.",
      application: "Cummins NT855 / QSNT855 – Shantui, marine and off-highway generator applications listed",
      source: "YC Auto catalogue, p. 14",
      image: "/assets/images/global-sourcing/reference/egr-valve-cummins-isbe-isde-qsb67.svg",
      imageStandalone: true
    },
    {
      id: "fuel-pump-4307244-qsk45-qsk60",
      family: "fuel-system",
      title: "Fuel pump – Cummins QSK45 / QSK60",
      oem: "4307244",
      usage: "YC Auto identifies this as a fuel pump for QSK45/QSK60. Confirm pump arrangement, calibration and engine serial before ordering.",
      application: "Cummins QSK45 / QSK60 – marine, off-highway generator and mining-equipment applications listed",
      source: "YC Auto catalogue, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "fuel-pump-4089431-x15",
      family: "fuel-system",
      title: "Gear fuel pump – Cummins X15 / QSX15 / ISX15",
      oem: "4089431",
      usage: "YC Auto's Chinese description identifies this as a gear fuel pump for X15/QSX15/ISX15. Confirm gear profile, mounting and engine revision.",
      application: "Cummins X15 / QSX15 / ISX15 – marine, off-highway generator and mining-truck applications listed",
      source: "YC Auto catalogue, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "fuel-system-component-4306517-qsk19-qsk38",
      family: "fuel-system",
      title: "Fuel-system component – Cummins QSK19 / QSK38",
      oem: "4306517",
      usage: "YC Auto lists this reference against QSK19/QSK38. Cummins application material indexes it in the QSK19 fuel system, but the exact supplied component variant must be confirmed before describing it more narrowly.",
      application: "Cummins QSK19 / QSK38 – marine, off-highway generator and mining-equipment applications listed",
      source: "YC Auto catalogue, p. 13; DieselGroup Cummins Application Guide",
      image: "/assets/images/global-sourcing/reference/catalogue-oil-pump.svg",
      imageStandalone: true
    },
    {
      id: "fuel-manifold-3977530-qsb67",
      family: "fuel-system",
      title: "Common-rail fuel manifold – Cummins ISBe6.7 / QSB6.7",
      oem: "3977530 / 570107990101",
      usage: "Cummins parts catalogue identifies 3977530 as the Bosch common-rail fuel manifold for ISBe6.7 PRIMA; 570107990101 is listed as a reference. Verify rail type, emission level and connector/pressure specification.",
      application: "Cummins ISBe6.7 PRIMA / QSB6.7 – Dongfeng, Case, Hyundai and Komatsu applications in supplier catalogue",
      source: "YC Auto catalogue, p. 13; Cummins India Engine Parts Catalog",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "fuel-system-component-4937282-qsb45",
      family: "fuel-system",
      title: "Fuel-system component – Cummins QSB4.5 / ISBE4.5",
      oem: "4937282",
      usage: "YC Auto lists this reference against ISBE/ISDE/QSB4.5, but the individual component description is not legible in the text row. Keep as a sourcing enquiry item pending confirmation of injector, pump or rail type.",
      application: "Cummins QSB4.5 / ISBE4.5 – Dongfeng, Case, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "fuel-system-component-3977530-qsb67-alt",
      family: "fuel-system",
      title: "Fuel-system reference – Cummins QSB6.7",
      oem: "3977530",
      usage: "YC Auto lists this number against ISBE/ISDE/QSB6.7. A separate Cummins catalogue identifies 3977530 as an ISBe6.7 common-rail fuel manifold; confirm the correct assembly and serial before supply.",
      application: "Cummins ISBE/ISDE/QSB6.7 – Dongfeng, Case, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 13; Cummins India Engine Parts Catalog",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "fuel-system-component-3977727-qsb45",
      family: "fuel-system",
      title: "Fuel-system component – Cummins QSB4.5",
      oem: "3977727",
      usage: "YC Auto lists this reference against ISBE/ISDE/QSB4.5, but the row does not clearly identify the component. Keep as enquiry-only until supplier confirms its exact function.",
      application: "Cummins QSB4.5 / ISBE / ISDE – Dongfeng, Case, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 13",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "fuel-system-component-4899320-qsb45",
      family: "fuel-system",
      title: "Fuel-system component – Cummins QSB4.5",
      oem: "4899320",
      usage: "YC Auto lists this reference against ISBE/ISDE/QSB4.5, but the row does not clearly identify the component. Verify the part against a sample and engine serial.",
      application: "Cummins QSB4.5 / ISBE / ISDE – Dongfeng, Case, Hyundai and Komatsu applications listed",
      source: "YC Auto catalogue, p. 14",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "fuel-system-component-5259557-isf38",
      family: "fuel-system",
      title: "Fuel-system component – Cummins ISF3.8 / QSF3.8",
      oem: "5259557",
      usage: "YC Auto lists this reference against ISF3.8/QSF3.8. Exact component function should be confirmed with a photo or supplier part description before quotation.",
      application: "Cummins ISF3.8 / QSF3.8 – Foton applications listed",
      source: "YC Auto catalogue, p. 14",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-water-outlet-tubes-6d107-6ct",
      family: "filters-pipes",
      title: "Water outlet tubes – Komatsu 6D107 / Cummins 6CT",
      oem: "6752-61-6130 (6D107); 3913030 / 3940631 / 3944929 (6CT)",
      usage: "YC lists these as water-outlet connector tubes for 6D107 and 6CT. Check tube form, end diameters and engine serial.",
      application: "Komatsu 6D107; Cummins 6CT",
      source: "YC Auto catalogue, p. 48",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-coolant-outlet-tube-isg-isf",
      family: "filters-pipes",
      title: "Coolant outlet tube – Cummins ISG / ISF",
      oem: "5268356",
      usage: "Cooler/water outlet tube reference for ISG/ISF. Verify connector angle and hose/piping interface.",
      application: "Cummins ISG / ISF",
      source: "YC Auto catalogue, p. 48",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-oil-return-drain-tubes-isle-l93-qsb67",
      family: "filters-pipes",
      title: "Oil return / lube-oil drain tubes – Cummins",
      oem: "5258273 (ISLE/6L); 5305185 (L9.3); 5333380 / 5333381 (QSB6.7)",
      usage: "Supplier identifies oil return pipe and lubricating-oil drain tubes for the listed Cummins families. Confirm fitting/thread and routing.",
      application: "Cummins ISLE/6L, L9.3, QSB6.7",
      source: "YC Auto catalogue, p. 48",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-fuel-return-manifolds-4bt-6bt",
      family: "filters-pipes",
      title: "Fuel return manifolds – Cummins 4BT / 6BT",
      oem: "3284579 (4BT); 3909696 / 3930847 / 3960453 (6BT); 3960041 / 3966863 (4BT)",
      usage: "Fuel return manifold references. Match banjo/fitting layout and cylinder count before supply.",
      application: "Cummins 4BT / 6BT",
      source: "YC Auto catalogue, p. 49",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-flexible-hoses-k19-k38-k50",
      family: "filters-pipes",
      title: "Flexible and turbocharger return hoses – Cummins K19 / K38 / K50",
      oem: "3632015 / 3632017; 3632334 / 3632336 / 3632339 / 3682975; 3693685",
      usage: "The catalogue groups flexible hose, turbocharger return hose and water tube lines for K19/K38/K50. Each reference is a distinct routing/shape; verify sample.",
      application: "Cummins K19 / K38 / K50",
      source: "YC Auto catalogue, pp. 49–50",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-fuel-manifold-isbe",
      family: "filters-pipes",
      title: "Fuel manifold – Cummins ISBE",
      oem: "3964119",
      usage: "Supplier identifies this as a fuel manifold for ISBE. Confirm rail/return function and fittings.",
      application: "Cummins ISBE",
      source: "YC Auto catalogue, p. 50",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-qsx15-flexible-hose",
      family: "filters-pipes",
      title: "Flexible hose – Cummins QSX15",
      oem: "4059312",
      usage: "Flexible hose entry for QSX15; verify diameter, bend and connection style.",
      application: "Cummins QSX15",
      source: "YC Auto catalogue, p. 50",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-qsk-v-clamp-bellows",
      family: "filters-pipes",
      title: "V-clamp and bellows – Cummins QSK / QSK60",
      oem: "4065488 (V-clamp); 4080158 / 4080141 / 3968643 / 1001622347 (bellows)",
      usage: "Catalogue lists V-clamp and bellows for QSK and QSK60. Match flange diameter and joint style.",
      application: "Cummins QSK / QSK60",
      source: "YC Auto catalogue, p. 50",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-qsf-water-tube",
      family: "filters-pipes",
      title: "Compressor water tube – Cummins QSF",
      oem: "5348963",
      usage: "Water tube for compressor cooling circuit; match port diameters and engine variant.",
      application: "Cummins QSF",
      source: "YC Auto catalogue, p. 50",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-qsb-fuel-manifold",
      family: "filters-pipes",
      title: "Fuel manifold / supply tube – Cummins QSB",
      oem: "5524149",
      usage: "Supplier identifies this as a fuel manifold/supply tube for QSB. Verify exact engine family and connection layout.",
      application: "Cummins QSB",
      source: "YC Auto catalogue, p. 50",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-fuel-return-manifold-4bt-6bt",
      family: "filters-pipes",
      title: "Fuel return manifolds – Cummins 4BT / 6BT (additional)",
      oem: "3284579 / 3909696 / 3930847 / 3960041 / 3960453 / 3966863",
      usage: "Grouped return-manifold range; confirm whether the required article is a single-cylinder branch or complete manifold assembly.",
      application: "Cummins 4BT / 6BT",
      source: "YC Auto catalogue, p. 49",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-high-pressure-injector-tubes-6d125",
      family: "filters-pipes",
      title: "High-pressure injector tubes – Komatsu 6D125",
      oem: "6156-71-5111 / 6156-71-5122 / 6156-71-5132 / 6156-71-5141 / 6156-71-5152 / 6156-71-5161; 6245-71-5110 / 6245-71-5120 / 6245-71-5130 / 6245-71-5140 / 6245-71-5150 / 6245-71-5160",
      usage: "Multiple cylinder-specific high-pressure injector tubes. Each line has an individual cylinder position and must not be treated as a complete set without checking the drawing.",
      application: "Komatsu 6D125",
      source: "YC Auto catalogue, p. 51",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-high-pressure-injector-tubes-6d125-6d140",
      family: "filters-pipes",
      title: "High-pressure injector tubes – Komatsu 6D125 / 6D140",
      oem: "6217-71-5112 / 6217-71-5122 / 6217-71-5132 / 6217-71-5142 / 6217-71-5152 / 6217-71-5162",
      usage: "Cylinder-specific injector tube references for 6D125/6D140. Confirm number/position and line bend from sample or parts diagram.",
      application: "Komatsu 6D125 / 6D140",
      source: "YC Auto catalogue, p. 51",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-fuel-supply-tubes-6d125",
      family: "filters-pipes",
      title: "Fuel supply tubes – Komatsu 6D125",
      oem: "6251-71-4112 / 6251-71-4123",
      usage: "Fuel supply tube references. Check the exact pump/rail connections and equipment model.",
      application: "Komatsu 6D125",
      source: "YC Auto catalogue, p. 51",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-k19-k38-k50-fuel-and-return-lines",
      family: "filters-pipes",
      title: "Fuel and oil return lines – Cummins K19 / K38 / K50",
      oem: "3201384 (fuel/vent line); 3405042 / 3913769 (return lines)",
      usage: "Separate fuel-line and oil-return tube references for the K-series. Verify exact end connections and routing.",
      application: "Cummins K19 / K38 / K50",
      source: "YC Auto catalogue, p. 51",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-flexible-hoses-6bt",
      family: "filters-pipes",
      title: "Flexible hose assemblies – Cummins 6BT",
      oem: "3913909 / 3938512",
      usage: "Flexible hose assembly references for 6BT; confirm routing and fitting style.",
      application: "Cummins 6BT",
      source: "YC Auto catalogue, p. 52",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-breather-6bt",
      family: "filters-pipes",
      title: "Breather – Cummins 6BT",
      oem: "4935078",
      usage: "Engine breather reference for 6BT. Verify port connections and housing.",
      application: "Cummins 6BT",
      source: "YC Auto catalogue, p. 52",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-turbo-oil-feed-hose-faw",
      family: "filters-pipes",
      title: "Turbocharger oil-feed hose – FAW",
      oem: "111808AM01-074A",
      usage: "Supplier identifies this as a turbo oil-feed hose; exact FAW engine/vehicle model is not stated on the row.",
      application: "FAW – engine/model not specified",
      source: "YC Auto catalogue, p. 52",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-dfm-flexible-hose",
      family: "filters-pipes",
      title: "Flexible hose – Dongfeng Motor (DFM)",
      oem: "1207175-E9600 / 2852195 / 5310905 / 5400563 / 1016051177 / A130052J-X040",
      usage: "YC catalogue lists these DFM hose/pipe references across flexible hose, tracheal/exhaust, oil-feed and connector descriptions; verify each exact function before ordering.",
      application: "Dongfeng Motor (DFM) – exact model/engine not specified on individual rows",
      source: "YC Auto catalogue, p. 52",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-qsk-fuel-supply-tubes",
      family: "filters-pipes",
      title: "Fuel supply tubes – Cummins QSK family",
      oem: "2896831 / 2896833 / 2896835 / 3093365 / 3093367 / 3093368 / 3093370 / 3093372 / 3093373 / 3093374",
      usage: "Multiple cylinder/line-specific fuel supply tubes shown for QSK; use the removed line number and engine diagram to select the correct position.",
      application: "Cummins QSK",
      source: "YC Auto catalogue, pp. 53–54",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-qst-fuel-tubes",
      family: "filters-pipes",
      title: "Fuel supply tubes – Cummins QST",
      oem: "3093375 / 3093683 / 3093684 / 3177046 / 3287870 / 3630591",
      usage: "Catalogue lists QST fuel-supply tube and flexible-pipe references. Confirm the exact route and end fittings.",
      application: "Cummins QST",
      source: "YC Auto catalogue, pp. 54–55",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-oil-dipsticks-isde-isf-isle",
      family: "filters-pipes",
      title: "Oil dipsticks – Cummins ISDE / ISF / ISLE / ISG / QSC",
      oem: "5346431 / 3939117 / 5525869 / 3695911 (ISDE); 3974288 / 5711494 / 3908772 (ISF/ISG); 4994563 / 5367678 / 5258892 (ISLE/QSL/QSC)",
      usage: "Oil dipstick references are grouped by engine family; length, markings and tube arrangement must match the installed sump/engine.",
      application: "Cummins ISDE / ISF / ISG / ISLE / QSL / QSC",
      source: "YC Auto catalogue, pp. 55–58",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-oil-dipsticks-4bt-6bt-6ct",
      family: "filters-pipes",
      title: "Oil dipsticks – Cummins 4BT / 6BT / 6CT / ISM11",
      oem: "4327506 / 4932089 / 5305707 (4BT); 3974751 / 5260073 / 4937482 (6CT); 3287099 (ISM11)",
      usage: "Multiple dipstick lengths and markings are listed. Confirm insertion depth and sump configuration; do not mix variants.",
      application: "Cummins 4BT / 6BT / 6CT / ISM11",
      source: "YC Auto catalogue, pp. 55–58",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-compressor-coolant-pipes-isbe-isde-isf",
      family: "filters-pipes",
      title: "Air-compressor coolant inlet/outlet/return pipes – Cummins ISBE / ISDE / ISF / ISLE",
      oem: "3287416 / 3287418 / 3287430 / 3695606 / 3960067 / 3960387 / 4933284 / 3960550 / 3960572 / 4934668 / 4995236 / 5294136 / 5294946 / 5367358 / 4995238 / 5294949 / 3964002 / 4948037 / 5302256 / 5369777 / 5369780 / 4948041 / 5255186 / 5338288 / 5395825 / 3973388 / 4948043 / 5338685 / 5402081 / 3976439 / 4974352",
      usage: "Large application-led compressor cooling pipe range. The references correspond to different engine families and hose routing; check each individual source-row engine code.",
      application: "Cummins ISBE / ISDE / ISF / ISLE / 4BT / 6BT / 6CT / L9.3 / ISM11",
      source: "YC Auto catalogue, pp. 58–61",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-air-compressor-water-pipes-6bt-isf-isde",
      family: "filters-pipes",
      title: "Air-compressor water pipes – Cummins 6BT / ISF / ISDE / ISM11",
      oem: "5570900-00 / 3976440 / 4980190 / 5268495 / 5339575 / 3978557 / 4980465 / 5287534 / 5341906 / 5583164 / 4083500 / 4991867 / 5344429 / 54000628",
      usage: "Water inlet/outlet and compressor water pipes with engine-specific routing. Verify port positions and whether a row is mislabelled as oil or water pipe in the supplier file.",
      application: "Cummins ISF / ISDE / ISM11 / 6BT / 6CT",
      source: "YC Auto catalogue, pp. 61–62",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-fuel-supply-tubes-4bt-6bt",
      family: "filters-pipes",
      title: "Fuel supply tubes – Cummins 4BT / 6BT / 6CT",
      oem: "3971125 / 3960541 / 3972002 / 3973800 / 3960700 / 3973805 / 3966128 / 3969649 / 3937342 / 3960018 / 3971123 / 3960421 / 3971124 / 4930058 / 4988370 / 4993398",
      usage: "Engine-specific fuel supply tube references; confirm the cylinder position and pump/rail design before quoting.",
      application: "Cummins 4BT / 6BT / 6CT",
      source: "YC Auto catalogue, pp. 63–68",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-fuel-supply-tubes-isde",
      family: "filters-pipes",
      title: "Fuel supply tubes – Cummins ISDE / ISBE / ISLE / ISZ",
      oem: "3161618 / 3161622 / 3914753 / 4983832 / 4988330 / 4994932 / 4994936 / 4997660 / 5254428 / 5272722 / 5294944 / 5272723 / 5301919 / 5273267 / 5301920 / 5273283 / 5302024 / 5284909 / 5304321 / 5287680 / 5304323 / 4983831 / 3695691 / 3695692 / 4983279 / 3927637 / 3970729 / 4928882 / 3863180",
      usage: "Grouped engine fuel tubes; exact cylinder numbers and connections need the engine piping diagram.",
      application: "Cummins ISDE / ISBE / ISLE / ISZ / ISG",
      source: "YC Auto catalogue, pp. 63–70",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-fuel-supply-tubes-qsb-isle-l95",
      family: "filters-pipes",
      title: "Fuel supply tubes – Cummins QSB / QSL / L9.5",
      oem: "3200404 / 4932393 / 3284820 / 4933432 / 3698449 / 5312317 / 5312319 / 5321114 / 5338661 / 5400018 / 5568155 / 5400022 / 5312417 / 5313178 / 5343469 / 5592587 / 5294942 / 5304325 / 5311291 / 5318807 / 5346114 / 5559841 / 5312124 / 5318808 / 5366202",
      usage: "Grouped fuel supply tubes for QSB6.7, QSL, ISLE and L9.5; verify each item by engine serial and tube routing.",
      application: "Cummins QSB6.7 / QSL / ISLE / L9.5",
      source: "YC Auto catalogue, pp. 64–70",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "yc-pipe-oil-suction-and-turbo-return-lines",
      family: "filters-pipes",
      title: "Oil suction and turbocharger oil return/supply tubes – Cummins 4BT / 6BT / 6CT / ISF / ISDE",
      oem: "3905206 / 5624573 / 3920795 (4BT oil suction); 3921992 / 3934942 (6BT oil suction); 5310346 (6CT oil suction); 3926842 / 3270272 / 5297747 / 3287570 / 3975061 / 3977614 / 5342941 / 3287818 / 3977617 / 3899508 / 5257527 / 5287573 / 3415471 / 5282269 / 3692479 / 5312035 / 5318044 / 3974115 / 5348606 / 4899794",
      usage: "Oil suction and turbo oil feed/return lines for multiple engines. Match pipe routing, connection thread and turbocharger configuration.",
      application: "Cummins 4BT / 6BT / 6CT / ISF / ISDE / ISLE / QSM11 / ISG",
      source: "YC Auto catalogue, pp. 71–73",
      image: "/assets/images/global-sourcing/reference/catalogue-fuel-injector-pipes.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210310",
      family: "scania-parts",
      title: "Tie rod – Scania drag link (1,677 mm)",
      oem: "395348 / 1363964 / 1363984 / 1378436",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania drag link (1,677 mm). Catalogue specification: L=1,677 mm; M24×1.5; K30; 12 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631 / 2-8632",
      source: "FORALL Scania Product Catalogue 2026, p. 79",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210132",
      family: "scania-parts",
      title: "Tie rod – Scania drag link (1,736 mm)",
      oem: "301639 / 311847 / 395350 / 1378435 / 1397866 / 1734020 / 2028998",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania drag link (1,736 mm). Catalogue specification: L=1,736 mm; M24×1.5; K30; 11.5 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631 / 2-8632",
      source: "FORALL Scania Product Catalogue 2026, p. 79",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210910",
      family: "scania-parts",
      title: "Rod end – Scania drag link (1,743 mm)",
      oem: "2393679 / 2926551",
      usage: "FORALL Scania 2026 Steering Group lists this as a rod end – scania drag link (1,743 mm). Catalogue specification: L=1,743 mm; M24×1.5; K30; 14.13 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631 / 2-8632",
      source: "FORALL Scania Product Catalogue 2026, p. 79",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210990",
      family: "scania-parts",
      title: "Tie rod – Scania (M20 thread)",
      oem: "1904971 / 1948154 / 2007286",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (m20 thread). Catalogue specification: M20×1.5; K26; 4.32 kg; length not stated. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 79",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210074",
      family: "scania-parts",
      title: "Tie rod – Scania (433 mm)",
      oem: "1394884 / 1938387",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (433 mm). Catalogue specification: L=433 mm; M20×1.5 K26 / M24×1.5 K30; 4.45 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 79",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210355",
      family: "scania-parts",
      title: "Tie rod – Scania (554 mm)",
      oem: "328702 / 382780",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (554 mm). Catalogue specification: L=554 mm; M24×1.5; K30; 5.515 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis not specified",
      source: "FORALL Scania Product Catalogue 2026, p. 79",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210071",
      family: "scania-parts",
      title: "Tie rod – Scania (578 mm)",
      oem: "300308 / 300309 / 306912 / 306913 / 382774 / 1369917",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (578 mm). Catalogue specification: L=578 mm; M24×1.5; K30; 5.9 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 80",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210312",
      family: "scania-parts",
      title: "Tie rod – Scania (629 mm)",
      oem: "0450870",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (629 mm). Catalogue specification: L=629 mm; M24×1.5; K30; 7 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 80",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210350",
      family: "scania-parts",
      title: "Tie rod – Scania (728 mm)",
      oem: "291395 / 291396",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (728 mm). Catalogue specification: L=728 mm; M24×1.5; K30; 6.24 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 80",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210351",
      family: "scania-parts",
      title: "Tie rod – Scania (761 mm)",
      oem: "291398",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (761 mm). Catalogue specification: L=761 mm; M24×1.5; K30. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 80",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210263",
      family: "scania-parts",
      title: "Tie rod – Scania (765 mm)",
      oem: "1300284",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (765 mm). Catalogue specification: L=765 mm; M24×1.5; K30; 9 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 80",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210261",
      family: "scania-parts",
      title: "Tie rod – Scania (784 mm)",
      oem: "389867",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (784 mm). Catalogue specification: L=784 mm; M24×1.5; K30; 7.525 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 80",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210237",
      family: "scania-parts",
      title: "Tie rod – Scania (843 mm)",
      oem: "1112511",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (843 mm). Catalogue specification: L=843 mm; M24×1.5; K30; 8.79 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 81",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210268",
      family: "scania-parts",
      title: "Tie rod – Scania (870 mm)",
      oem: "475463 / 1897673",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (870 mm). Catalogue specification: L=870 mm; M24×1.5; K30; 7.4 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 81",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210011",
      family: "scania-parts",
      title: "Tie rod – Scania (888 mm)",
      oem: "0390784 / 390784",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (888 mm). Catalogue specification: L=888 mm; M24×1.5; K30; 7.78 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 81",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210352",
      family: "scania-parts",
      title: "Tie rod – Scania (898 mm)",
      oem: "412406",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (898 mm). Catalogue specification: L=898 mm; M24×1.5; K30. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 81",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210301",
      family: "scania-parts",
      title: "Tie rod – Scania (900 mm)",
      oem: "1112023",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (900 mm). Catalogue specification: L=900 mm; M24×1.5; K30; 9.1 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 81",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101011",
      family: "scania-parts",
      title: "Tie rod – Scania (heavy assembly)",
      oem: "1421981 / 1765382",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (heavy assembly). Catalogue specification: 24 kg; length not stated. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis and configuration to be checked",
      source: "FORALL Scania Product Catalogue 2026, p. 81",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210069",
      family: "scania-parts",
      title: "Tie rod – Scania (912 mm)",
      oem: "370875 / 1304569 / 1369919",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (912 mm). Catalogue specification: L=912 mm; M24×1.5; K30; 9.3 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 82",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210129",
      family: "scania-parts",
      title: "Tie rod – Scania (915 mm)",
      oem: "381339 / 1304571",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (915 mm). Catalogue specification: L=915 mm; M24×1.5; K30; 10.3 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 82",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210251",
      family: "scania-parts",
      title: "Tie rod – Scania (927 mm)",
      oem: "345124",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (927 mm). Catalogue specification: L=927 mm; M24×1.5; K30; 9.44 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 82",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210068",
      family: "scania-parts",
      title: "Tie rod – Scania (940 mm)",
      oem: "278665 / 278666",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (940 mm). Catalogue specification: L=940 mm; M24×1.5; K30; 7.8 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 82",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210130",
      family: "scania-parts",
      title: "Tie rod – Scania (947 mm)",
      oem: "306981",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (947 mm). Catalogue specification: L=947 mm; M24×1.5; K30; 9.78 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 82",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210242",
      family: "scania-parts",
      title: "Tie rod – Scania (947 mm, variant 2)",
      oem: "352637",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (947 mm, variant 2). Catalogue specification: L=947 mm; M24×1.5; K30; 7.64 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 82",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210267",
      family: "scania-parts",
      title: "Tie rod – Scania (947 mm, variant 3)",
      oem: "278663 / 278664 / 352635",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (947 mm, variant 3). Catalogue specification: L=947 mm; M24×1.5; K30; 7.82 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 83",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210278",
      family: "scania-parts",
      title: "Tie rod – Scania (992 mm)",
      oem: "466335",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (992 mm). Catalogue specification: L=992 mm; M24×1.5; K30; 8 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 83",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210353",
      family: "scania-parts",
      title: "Tie rod – Scania (992 mm, variant 2)",
      oem: "466336",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (992 mm, variant 2). Catalogue specification: L=992 mm; M24×1.5; K30. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 83",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210232",
      family: "scania-parts",
      title: "Tie rod – Scania (1,015 mm)",
      oem: "0415400",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,015 mm). Catalogue specification: L=1,015 mm; M24×1.5; K30; 10.52 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 83",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210354",
      family: "scania-parts",
      title: "Tie rod – Scania (1,015 mm, variant 2)",
      oem: "417676",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,015 mm, variant 2). Catalogue specification: L=1,015 mm; M24×1.5; K30; 10.63 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 83",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210614",
      family: "scania-parts",
      title: "Tie rod – Scania (1,044 mm)",
      oem: "482779 / 1507260 / 1897667",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,044 mm). Catalogue specification: L=1,044 mm; M24×1.5; K30; 11.64 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 83",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210023",
      family: "scania-parts",
      title: "Tie rod – Scania (1,054 mm)",
      oem: "1356055 / 1379071 / 1384025 / 1768898 / 1847311 / 1912757",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,054 mm). Catalogue specification: L=1,054 mm; M24×1.5; K30; 10 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 84",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210016",
      family: "scania-parts",
      title: "Tie rod – Scania (1,059 mm)",
      oem: "1361289 / 1379072 / 1384027 / 1769597 / 1847312 / 1912758",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,059 mm). Catalogue specification: L=1,059 mm; M24×1.5; K30; 9.875 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 84",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210270",
      family: "scania-parts",
      title: "Tie rod – Scania (1,062 mm)",
      oem: "1348271 / 2007276",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,062 mm). Catalogue specification: L=1,062 mm; M24×1.5; K30; 12 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 84",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210221",
      family: "scania-parts",
      title: "Tie rod – Scania (1,105 mm)",
      oem: "466881",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,105 mm). Catalogue specification: L=1,105 mm; M24×1.5; K30; 11.04 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 84",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210807",
      family: "scania-parts",
      title: "Tie rod – Scania (1,055 mm)",
      oem: "1755096 / 1795096 / 1921332 / 1955096 / 2007285",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,055 mm). Catalogue specification: L=1,055 mm; M24×1.5; K30; 10.05 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 84",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210824",
      family: "scania-parts",
      title: "Tie rod – Scania (578 mm, variant)",
      oem: "0382778",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (578 mm, variant). Catalogue specification: L=578 mm; M24×1.5; K30; 5.6 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 84",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210840",
      family: "scania-parts",
      title: "Tie rod – Scania (1,052 mm)",
      oem: "1772413 / 2007288",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,052 mm). Catalogue specification: L=1,052 mm; M24×1.5; K30; 11 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 85",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210846",
      family: "scania-parts",
      title: "Tie rod – Scania (1,055 mm, variant)",
      oem: "1795150 / 2007283",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,055 mm, variant). Catalogue specification: L=1,055 mm; M24×1.5; K30; 9.92 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 85",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210862",
      family: "scania-parts",
      title: "Tie rod – Scania (990 mm)",
      oem: "2662015",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (990 mm). Catalogue specification: L=990 mm; M24×1.5; K30; 9.1 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 85",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210878",
      family: "scania-parts",
      title: "Tie rod – Scania (1,059 mm, variant)",
      oem: "2636655",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,059 mm, variant). Catalogue specification: L=1,059 mm; M24×1.5; K30; 11.16 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 85",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210881",
      family: "scania-parts",
      title: "Tie rod – Scania (990 mm, variant)",
      oem: "2662014",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (990 mm, variant). Catalogue specification: L=990 mm; M24×1.5; K30; 9.5 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 85",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210893",
      family: "scania-parts",
      title: "Tie rod – Scania (1,000 mm)",
      oem: "2552444 / 2723146",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,000 mm). Catalogue specification: L=1,000 mm; M24×1.5; K30; 10.36 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-8631",
      source: "FORALL Scania Product Catalogue 2026, p. 85",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210896",
      family: "scania-parts",
      title: "Tie rod – Scania (990 mm, type 1-11579)",
      oem: "2723123",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (990 mm, type 1-11579). Catalogue specification: L=990 mm; M24×1.5; K30; 10.41 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-11579",
      source: "FORALL Scania Product Catalogue 2026, p. 92",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210949",
      family: "scania-parts",
      title: "Tie rod – Scania (1,620 mm, type 1-11579)",
      oem: "2265412",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,620 mm, type 1-11579). Catalogue specification: L=1,620 mm; M24×1.5; K30; 18.1 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-11579",
      source: "FORALL Scania Product Catalogue 2026, p. 92",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210149",
      family: "scania-parts",
      title: "Tie rod – Scania (1,743 mm, type 1-12912)",
      oem: "1527978 / 1723896 / 1737684 / 1897336 / 2146104",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,743 mm, type 1-12912). Catalogue specification: L=1,743 mm; M24×1.5; K30; 16.621 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-12912",
      source: "FORALL Scania Product Catalogue 2026, p. 92",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210883",
      family: "scania-parts",
      title: "Tie rod – Scania (988 mm, type 1-16706)",
      oem: "2723143",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (988 mm, type 1-16706). Catalogue specification: L=988 mm; M24×1.5; K30; 13.2 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-16706",
      source: "FORALL Scania Product Catalogue 2026, p. 92",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210884",
      family: "scania-parts",
      title: "Tie rod – Scania (992 mm, type 1-16706)",
      oem: "2723144",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (992 mm, type 1-16706). Catalogue specification: L=992 mm; M24×1.5; K30; 13.9 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-16706",
      source: "FORALL Scania Product Catalogue 2026, p. 92",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210885",
      family: "scania-parts",
      title: "Tie rod – Scania (990 mm, type 1-16707)",
      oem: "2723135",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (990 mm, type 1-16707). Catalogue specification: L=990 mm; M24×1.5; K30; 12.8 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-16707",
      source: "FORALL Scania Product Catalogue 2026, p. 92",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210886",
      family: "scania-parts",
      title: "Tie rod – Scania (998 mm, type 1-16706)",
      oem: "2677371",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (998 mm, type 1-16706). Catalogue specification: L=998 mm; M24×1.5; K30; 11.2 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-16706",
      source: "FORALL Scania Product Catalogue 2026, p. 93",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210922",
      family: "scania-parts",
      title: "Tie rod – Scania (1,000 mm, type 1-16706)",
      oem: "2197552 / 2549928",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,000 mm, type 1-16706). Catalogue specification: L=1,000 mm; M24×1.5; K30; 12.735 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-16706",
      source: "FORALL Scania Product Catalogue 2026, p. 93",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210950",
      family: "scania-parts",
      title: "Tie rod – Scania (995 mm, type 1-16706)",
      oem: "2723138",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (995 mm, type 1-16706). Catalogue specification: L=995 mm; M24×1.5; K30; 13.8 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-16706",
      source: "FORALL Scania Product Catalogue 2026, p. 93",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210951",
      family: "scania-parts",
      title: "Tie rod – Scania (995 mm, type 1-16706 variant)",
      oem: "2197551 / 2549927",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (995 mm, type 1-16706 variant). Catalogue specification: L=995 mm; M24×1.5; K30; 12.67 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-16706",
      source: "FORALL Scania Product Catalogue 2026, p. 93",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210980",
      family: "scania-parts",
      title: "Tie rod – Scania (990 mm, heavy variant)",
      oem: "2723139",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (990 mm, heavy variant). Catalogue specification: L=990 mm; M24×1.5; K30; 14 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact model to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 93",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101007",
      family: "scania-parts",
      title: "Tie rod – Scania (heavy variant)",
      oem: "2636650",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (heavy variant). Catalogue specification: 11 kg; length not stated. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis and geometry to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 93",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101008",
      family: "scania-parts",
      title: "Tie rod – Scania (long assembly)",
      oem: "2252405 / 2412631",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (long assembly). Catalogue specification: 12 kg; length not stated. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis and geometry to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 94",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101010",
      family: "scania-parts",
      title: "Tie rod – Scania (1,953 mm)",
      oem: "1393383 / 1788520",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,953 mm). Catalogue specification: L=1,953 mm; M24; K30; 21 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 94",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101013",
      family: "scania-parts",
      title: "Tie rod – Scania (2,783 mm)",
      oem: "2007277",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (2,783 mm). Catalogue specification: L=2,783 mm; M24; K30; 25 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 94",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101014",
      family: "scania-parts",
      title: "Tie rod – Scania (2,787 mm)",
      oem: "1881450",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (2,787 mm). Catalogue specification: L=2,787 mm; M24; K30; 33 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 94",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101015",
      family: "scania-parts",
      title: "Tie rod – Scania (1,927 mm)",
      oem: "2007280",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,927 mm). Catalogue specification: L=1,927 mm; M27; K30; 18 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 94",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210072",
      family: "scania-parts",
      title: "Tie rod – Scania (130 mm)",
      oem: "445626 / 1766015",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (130 mm). Catalogue specification: L=130 mm; M20×1.5; K26.5; 2.06 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 94",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210099",
      family: "scania-parts",
      title: "Tie rod – Scania (100 mm)",
      oem: "463245 / 1766014",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (100 mm). Catalogue specification: L=100 mm; M20×1.5; K26; 1.616 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 95",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210097",
      family: "scania-parts",
      title: "Tie rod – Scania (160 mm)",
      oem: "486590",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (160 mm). Catalogue specification: L=160 mm; M20×1.5; K26; 1.88 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 95",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210098",
      family: "scania-parts",
      title: "Tie rod – Scania (160 mm, variant)",
      oem: "488056",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (160 mm, variant). Catalogue specification: L=160 mm; M20×1.5; K26; 1.885 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 95",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-360186",
      family: "scania-parts",
      title: "Tie rod – Scania (82 mm)",
      oem: "1746644 / 2147948",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (82 mm). Catalogue specification: L=82 mm; M10×1.5; 0.19 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 95",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210095",
      family: "scania-parts",
      title: "Tie rod – Scania (145 mm)",
      oem: "488739",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (145 mm). Catalogue specification: L=145 mm; Ø15; Ax=90; M20×1.5; 2.438 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-7596",
      source: "FORALL Scania Product Catalogue 2026, p. 95",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210093",
      family: "scania-parts",
      title: "Tie rod – Scania (150 mm)",
      oem: "1506924",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (150 mm). Catalogue specification: L=150 mm; Ø15; Ax=90; M20×1.5; 2.465 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-7596",
      source: "FORALL Scania Product Catalogue 2026, p. 95",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210094",
      family: "scania-parts",
      title: "Tie rod – Scania (150 mm, variant)",
      oem: "1506925",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (150 mm, variant). Catalogue specification: L=150 mm; Ø15; Ax=90; M20×1.5; 2.465 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-7596",
      source: "FORALL Scania Product Catalogue 2026, p. 96",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210092",
      family: "scania-parts",
      title: "Tie rod – Scania (210 mm)",
      oem: "416159",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (210 mm). Catalogue specification: L=210 mm; M16×1.5; K20; 1.725 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 96",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210073",
      family: "scania-parts",
      title: "Tie rod – Scania (284 mm)",
      oem: "483527 / 1455327 / 1751418 / 1789082 / 1928859",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (284 mm). Catalogue specification: L=284 mm; M20×1.5; K26; 2.908 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 96",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210096",
      family: "scania-parts",
      title: "Tie rod – Scania (293 mm)",
      oem: "488738",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (293 mm). Catalogue specification: L=293 mm; Ø15; Ax=90; M20×1.5; 3.468 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – type 1-7596",
      source: "FORALL Scania Product Catalogue 2026, p. 96",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210655",
      family: "scania-parts",
      title: "Tie rod – Scania (538 mm)",
      oem: "486760 / 488834 / 1755507",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (538 mm). Catalogue specification: L=538 mm; M24×1.5; K30; 7.964 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 96",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210131",
      family: "scania-parts",
      title: "Tie rod – Scania (603 mm)",
      oem: "1343262",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (603 mm). Catalogue specification: L=603 mm; M20×1.5; K26; 5.27 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 97",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210711",
      family: "scania-parts",
      title: "Tie rod – Scania (2,783 mm)",
      oem: "1423007 / 1765384",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (2,783 mm). Catalogue specification: L=2,783 mm; M24×1.5; K30; 32.8 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 97",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210713",
      family: "scania-parts",
      title: "Tie rod – Scania (2,783 mm, variant)",
      oem: "1343278 / 2007274",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (2,783 mm, variant). Catalogue specification: L=2,783 mm; M24×1.5; K30; 25.1 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 97",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210714",
      family: "scania-parts",
      title: "Tie rod – Scania (1,926 mm)",
      oem: "1733471 / 1747467 / 2007279",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,926 mm). Catalogue specification: L=1,926 mm; M24×1.5; K30; 17.9 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 97",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210761",
      family: "scania-parts",
      title: "Tie rod – Scania (1,921 mm)",
      oem: "1777323 / 2007281",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,921 mm). Catalogue specification: L=1,921 mm; M24×1.5; K30; 18.14 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 97",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210768",
      family: "scania-parts",
      title: "Tie rod – Scania (601 mm)",
      oem: "1869413",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (601 mm). Catalogue specification: L=601 mm; M20×1.5; K26; 5.27 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 97",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210809",
      family: "scania-parts",
      title: "Tie rod – Scania (1,077 mm)",
      oem: "2723150",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,077 mm). Catalogue specification: L=1,077 mm; M20–24; K26–30; 14.53 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 98",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210851",
      family: "scania-parts",
      title: "Tie rod – Scania (514 mm)",
      oem: "2549904 / 2708054",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (514 mm). Catalogue specification: L=514 mm; M24×1.5; K30; 6.01 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 98",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210908",
      family: "scania-parts",
      title: "Tie rod – Scania (1,077 mm, variant)",
      oem: "2739227",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,077 mm, variant). Catalogue specification: L=1,077 mm; M20–24; K26–30; 9.26 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 98",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-210909",
      family: "scania-parts",
      title: "Tie rod – Scania (1,076 mm)",
      oem: "2723149",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,076 mm). Catalogue specification: L=1,076 mm; M20–24; K26–30; 9.3 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 98",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101055",
      family: "scania-parts",
      title: "Tie rod – Scania (1,580 mm)",
      oem: "2411510 / 2668055",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (1,580 mm). Catalogue specification: L=1,580 mm; Ø60; K=1/10; 20 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 98",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-steering-2101060",
      family: "scania-parts",
      title: "Tie rod – Scania (648.5 mm)",
      oem: "2496845",
      usage: "FORALL Scania 2026 Steering Group lists this as a tie rod – scania (648.5 mm). Catalogue specification: L=648.5 mm; M24×1.5; K30; 5.165 kg. OE/reference numbers are for reference only; match steering side, axle, drag-link length, thread and chassis/VIN before ordering.",
      application: "Scania steering – exact chassis to be confirmed",
      source: "FORALL Scania Product Catalogue 2026, p. 98",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-2585272",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "2585272",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: d=Ø15; h=90; 1.243 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 118",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1361156",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1361156 / 1370142 / 1377692",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: A=130.5; B=83; h=125; Ax=50; d=Ø15; 1.195 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 118",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1370144",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1370144",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: A=130; B=85; h=143; Ax=50; d=Ø15; 1.21 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 118",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1370141",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1370141",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: A=140; h=174; Ax=100; d=Ø15; 1.715 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 118",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1427981",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1427981",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: d=Ø15; Ax=100; 2.165 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 118",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1528208",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1528208",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: A=80; B=100; 0.278 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 118",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1730310",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1730310 / 1770292",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: d=Ø15; L=130; 0.67 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 119",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1322341",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1322341",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø67; d=Ø17; h=100; 0.322 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 119",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1324366",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1324366",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø67; d=Ø17; h=100; 0.322 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 119",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1428389",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1428389",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø140; d=Ø12; h=120; 1.85 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 119",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-0306902",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "0306902",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 0.41 kg; dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 119",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-mount-1516496",
      family: "scania-parts",
      title: "Spring mounting – Scania",
      oem: "1516496 / 2196775",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø46.5; d=Ø16; h=24; 0.106 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 134",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1324367",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1324367 / 1726129",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M22×2.5; A=93; 187; 1.335 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 122",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1726130",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1726130",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M22×2.5; A=93; 215; 1.435 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 122",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1331197",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1331197 / 1726131",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M22×2.5; A=93; 226; 1.515 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 122",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1331198",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1331198 / 1726132",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M22×2.5; A=93; 240; 1.575 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 122",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1384444",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1384444 / 1726133",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M22×2.5; A=93; 256; 1.635 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 122",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1331200",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1331200 / 1726134",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M22×2.5; A=105; 305; 1.745 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 122",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1377702",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1377702 / 1739274",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M24×3; A=105; 308; 2.04 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 123",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1377700",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1377700 / 1739272",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M24×3; A=105; 310; 2.115 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 123",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1377701",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1377701 / 1739273",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M22×2.5; A=105; 325; 2.16 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 123",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-550296",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "550296",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M24×3; A=105; 308; 2.095 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 123",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1739282",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1739282",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M24×3; A=105; 310; 2.335 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 123",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1377698",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1377698",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M24×3; A=105; 328; 2.6 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 123",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-spring-u-bolt-1377699",
      family: "scania-parts",
      title: "Spring U-bolt – Scania",
      oem: "1377699",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: M24×3; A=105; 338; 2.675 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 124",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-half-bush-1904248",
      family: "scania-parts",
      title: "Stabilizer bush half – Scania",
      oem: "1904248",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø94; d=Ø50; h=70/80; 0.555 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 132",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-rubber-metal-bushing-1725213",
      family: "scania-parts",
      title: "Rubber-metal bushing – Scania",
      oem: "1725213 / 1772693",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø120; d=Ø84; h=91.5; 0.414 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 132",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-bush-475468",
      family: "scania-parts",
      title: "Stabilizer bush – Scania",
      oem: "475468",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø75; d=Ø45; h=80/70; 0.315 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 132",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-rubber-0228483",
      family: "scania-parts",
      title: "Stabilizer rubber – Scania",
      oem: "0228483 / 1880751",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø71; d=Ø50; h=103; 0.31 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 132",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-rubber-0213604",
      family: "scania-parts",
      title: "Stabilizer rubber – Scania",
      oem: "0213604 / 1880750",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø56; d=Ø40; h=122; 0.259 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 132",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-rubber-0295751",
      family: "scania-parts",
      title: "Stabilizer rubber – Scania",
      oem: "0295751",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø107; d=Ø49.5; h=100; 0.604 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 132",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-rubber-1344190",
      family: "scania-parts",
      title: "Stabilizer rubber – Scania",
      oem: "1344190 / 1535026",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: d=Ø65; A=104; B=104; 0.445 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 133",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-rubber-469081",
      family: "scania-parts",
      title: "Stabilizer rubber – Scania",
      oem: "469081 / 1919010",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: A=82; B=100; d=Ø39; 0.405 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 133",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-rubber-1919024",
      family: "scania-parts",
      title: "Stabilizer rubber – Scania",
      oem: "1919024",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: A=72; B=120; d=Ø44; 0.245 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 133",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-rubber-1798776",
      family: "scania-parts",
      title: "Stabilizer rubber – Scania",
      oem: "1798776",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: A=100; B=104; d=Ø60; 0.39 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 133",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-bush-2296839",
      family: "scania-parts",
      title: "Stabilizer bush – Scania",
      oem: "2296839 / 2789588",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø82; L=69; 0.3 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 133",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-bush-2392177",
      family: "scania-parts",
      title: "Stabilizer bush – Scania",
      oem: "2392177",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø82; d=Ø55; h=69; 0.327 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 133",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-bush-2392175",
      family: "scania-parts",
      title: "Stabilizer bush – Scania",
      oem: "2392175",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø84; d=Ø37; h=69; 0.415 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 134",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-bush-2392176",
      family: "scania-parts",
      title: "Stabilizer bush – Scania",
      oem: "2392176",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø82; d=Ø81; h=69; 0.36 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 134",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-rubber-1504082",
      family: "scania-parts",
      title: "Stabilizer rubber – Scania",
      oem: "1504082",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 0.305 kg; dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 134",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-bush-1404313",
      family: "scania-parts",
      title: "Stabilizer bush – Scania",
      oem: "1404313 / 1732460",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø99; d=Ø25; Ax=130; H=24; 3.02 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 134",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-bush-310808",
      family: "scania-parts",
      title: "Stabilizer bush – Scania",
      oem: "310808 / 1429110 / 1477867 / 2156626",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø57; d=Ø20; h=30; 0.091 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 134",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-repair-kit-310808S",
      family: "scania-parts",
      title: "Stabilizer repair kit – Scania",
      oem: "310808S / 1429110S / 1477867S",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø57; d=Ø20; h=30; 0.553 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 135",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-repair-kit-228483S",
      family: "scania-parts",
      title: "Stabilizer repair kit – Scania",
      oem: "228483S",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø71; d=Ø50; h=103; 2.02 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 135",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-repair-kit-213604S1",
      family: "scania-parts",
      title: "Stabilizer repair kit – Scania",
      oem: "213604S1",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø56; d=Ø40; h=122; 0.94 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 135",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-repair-kit-213604S2",
      family: "scania-parts",
      title: "Stabilizer repair kit – Scania",
      oem: "213604S2",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø56; d=Ø40; h=122; 1.82 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 135",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-repair-kit-295751S",
      family: "scania-parts",
      title: "Stabilizer repair kit – Scania",
      oem: "295751S",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø107; d=Ø49.5; h=100; 1.844 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 136",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-repair-kit-1344190S",
      family: "scania-parts",
      title: "Stabilizer repair kit – Scania",
      oem: "1344190S",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: d=Ø65; A=104; B=104; 1.47 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 136",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-repair-kit-228483S3",
      family: "scania-parts",
      title: "Stabilizer repair kit – Scania",
      oem: "228483S3",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø71; d=Ø50; h=103; 1.127 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 137",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-stabilizer-bush-2280638",
      family: "scania-parts",
      title: "Stabilizer bush – Scania",
      oem: "2280638",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: D=Ø48; d=Ø16; h=45; 0.35 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 137",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1370267",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1370267 / 1547113 / 1867874 / 1868263",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=689; Lmin=409; upper ØM14×1.5; lower ØM22×51; 3.306 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 156",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1370093",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1370093 / 1380425 / 1397523 / 1478507 / 1519631",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=950; Lmin=555; upper/lower Ø20×50; 8.07 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 156",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1481718",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania (3/4 truck and PGRT)",
      oem: "216976 / 279011 / 307111 / 1012044 / 1314479 / 1340260 / 1381807 / 1421062",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=690; Lmin=412; upper M16×77; lower Ø21.5×42.5; 4.815 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 156",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1371447",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1371447 / 1371448 / 1478499 / 1478500",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=865; Lmin=495; upper M14×64; lower Ø20×50; 4.73 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 156",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1401877",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1401877 / 1454753 / 1478511 / 1861121",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=548; Lmin=341; upper M14×64; lower Ø20×50; 3.526 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 156",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1390898",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1390898 / 1478501",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=735; Lmin=430; upper M14×64; lower Ø20×50; 4.123 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 156",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1380427",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1380427 / 1478509 / 1519633",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=913; Lmin=543; upper/lower Ø20×50; 7.455 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 157",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1854537",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1854537",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=949; Lmin=563; 6.637 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 157",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1923370",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1923370",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=690; Lmin=410; upper Ø16×63; lower Ø22×50; 5.667 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 157",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1866129",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1866129",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=914; Lmin=544; 6.989 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 157",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1867014",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1867014",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=572; Lmin=363; 3.531 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 157",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1497641",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1497641 / 2031229",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=888; Lmin=577; upper Ø16×100; lower Ø20×50; 4.834 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 157",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1438392",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1438392 / 1438527 / 1478540 / 1478541",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=847; Lmin=487; upper M14×60; lower Ø20×50; 4.058 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 159",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-395063",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "395063 / 1110588 / 1356723 / 1388417",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=690; Lmin=410; upper Ø14×61; lower Ø22×50; 4.028 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 159",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2392393",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2392393",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 6.277 kg; dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 159",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2392394",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2392394 / 3004671",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 6.03 kg; dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 159",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-483552",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "483552 / 488274 / 1462240 / 1488337 / 1920822 / 1920824 / 1920833",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 159",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1435340",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1435340 / 1920825 / 481700004939",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 159",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2402568",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2402568",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=949; Lmin=559; upper Ø16×100; lower Ø20×50; 7.05 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 160",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2392395",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2392395",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 6.365 kg; dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 160",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-483553",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "483553 / 1478316 / 1478317",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=602; Lmin=362; upper M14×76; lower M14×72; 4.34 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 160",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2540166",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2540166",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 4.2 kg; dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 160",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1878194",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1878194",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=766; Lmin=463; upper Ø16×100; lower Ø20×50; 6.029 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 160",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2545297",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2545297",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=810; Lmin=480; upper Ø16×100; lower Ø20×50; 6.785 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 160",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1475731",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1475731",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=567; Lmin=350; 5.715 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 161",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1498732",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1498732",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=647; Lmin=412; upper M16×72; lower Ø20×50; 5.774 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 161",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1498733",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1498733",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=596; Lmin=361; upper M16×72; lower M16×75; 5.85 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 161",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1498734",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1498734 / 1523283",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 5.655 kg; dimensions not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 161",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2489172",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2489172",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=921.5; Lmin=541.5; upper Ø16×100; lower Ø20×50; 4.883 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 161",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2489213",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2489213",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=840; Lmin=500; upper Ø16×100; lower Ø20×50; 4.574 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 161",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2402570",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2402570",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=825; Lmin=495; upper Ø16×100; lower Ø20×50; 6.37 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 162",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2540170",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2540170",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=840; Lmin=500; upper Ø16×100; lower Ø20×50; 4.56 kg. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 162",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-483271",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "483271 / 485132 / 488824 / 1523289",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=596; Lmin=361; upper M16×72; lower M16×75. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 162",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1866131",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1866131 / 2402571",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=869; Lmin=521; upper Ø16×100; lower Ø20×50. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 162",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-2578997",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "2578997",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Upper Ø16×100; lower Ø20×50; length not stated. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 162",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-shock-1380426",
      family: "scania-parts",
      title: "Chassis shock absorber – Scania",
      oem: "1380426 / 1478508 / 1519632",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: Lmax=823; Lmin=493; upper/lower Ø20×50. OE/reference numbers are for identification only; match axle/position, chassis/VIN, dimensions, mounting and supplied assembly before ordering.",
      application: "Scania suspension / chassis – exact model, axle and position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 162",
      image: "/assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1428349",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1428349",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=522 mm; Ø17/17; Ax=115/115; 7.5 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 145",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1326771",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1326771 / 1326775",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=522 mm; Ø17/17; Ax=115/115; 10.1 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 145",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1367281",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1367281",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=522 mm; Ø17/17; Ax=115/115; 10.15 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 145",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1486758",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1486758",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=522 mm; Ø19/19; Ax=115/115; 7.788 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 145",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1485753",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1485753",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=522 mm; Ø19/19; Ax=115/115; 8.4 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 145",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1782019",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1782019",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=522 mm; Ø17/17; Ax=115/115; 10.37 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 145",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1782021",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1782021",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=522 mm; Ø19/19; Ax=115/115; 10.012 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 146",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-0477889",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "0477889 / 477889 / 1431471",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=532 mm; Ø17/17; Ax=115/115; 10.15 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 146",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1438475",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1438475 / 1863130",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=539 mm; Ø17/17; Ax=115/115; 10.606 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 146",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1367282",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1367282",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=540 mm; Ø17/17; Ax=115/115; 10.25 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 146",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1770730",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1770730",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=552 mm; Ø17/17; Ax=115/115; 8.3 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 146",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1494296",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1494296 / 1782022",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=552 mm; Ø19/19; Ax=115/115; 9.78 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 146",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1338769",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1338769 / 1399180",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=568 mm; Ø17/17; Ax=115/115; 10.35 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 147",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1428347",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1428347",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=568 mm; Ø19/19; Ax=115/115; 8.15 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 147",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1500572",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1500572",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=568 mm; Ø17/17; Ax=115/115; 10.71 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 147",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1499474",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1499474 / 1722746",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=568 mm; Ø19/19; Ax=115/115; 10.62 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 147",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1499475",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1499475 / 1500573 / 1722747",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=568 mm; Ø19/19; Ax=115/115; 10.7 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 147",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1485758",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1485758 / 1486757",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=568.5 mm; Ø19/19; Ax=115/115; 8.145 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 147",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1782023",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1782023",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=568.5 mm; Ø19/19; Ax=115/115; 10.2 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 148",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1399182",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1399182",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=580 mm; Ø17/17; Ax=115/115; 10.4 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 148",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1485759",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1485759",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=580 mm; Ø19/19; Ax=115/115; 8.4 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 148",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1782024",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1782024",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=580 mm; Ø19/19; Ax=115/115; 10.3 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 148",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1388436",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1388436 / 1485756 / 1494293 / 1499476 / 1500574 / 1722748 / 1906942",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=592 mm; Ø19/19; Ax=115/115; 10.9 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 148",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1940845",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1940845 / 2474583",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=571 mm; Ø21/21; Ax=152/152; 20.02 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 148",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-2474585",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "2474585",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=585 mm; Ø21/21; Ax=152/152; 20.26 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 149",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1782020",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1782020",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=540 mm; Ax=115; Ø19; 10.11 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 149",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-2474621",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "2474621",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=554 mm; Ax=152/152; Ø21/21; 19.9 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 149",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1399020",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1399020 / 1499477 / 1722749",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=606 mm; Ø19/19; Ax=115/115; 11 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 149",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1940848",
      family: "scania-parts",
      title: "Axle rod – Scania (alternative rubber)",
      oem: "1940848",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=610 mm; Ø21/21; Ax=152/152; 14.034 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 149",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1485760",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1485760 / 1499478 / 1722750",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=616.5 mm; Ø19/19; Ax=115/115; 11.044 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 149",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1399019",
      family: "scania-parts",
      title: "Axle rod – Scania (alternative rubber)",
      oem: "1399019 / 1500576",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=616.5 mm; Ø17/17; Ax=115/115; 11 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 150",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1499479",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1499479 / 1722751",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=629 mm; Ø19/19; Ax=115/115; 11.07 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 150",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1770732",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1770732",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=637 mm; Ø17/17; Ax=115/115; 10.666 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 150",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1431710",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1431710",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=640 mm; Ø19/19; Ax=130/130; 13.084 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 150",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-465816",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "465816 / 466801 / 489987",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=650 mm; Ø19/19; Ax=130/130; 13.5 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 150",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-445599",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "445599 / 489989 / 1796671",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=650 mm; Ø19/19; Ax=130/130; 15.35 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 150",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1324889",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1324889 / 1431474 / 1770733",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=652 mm; Ø17/17; Ax=115/115; 8.4 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 151",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-481959",
      family: "scania-parts",
      title: "Axle rod – Scania (alternative rubber)",
      oem: "481959 / 0481959 / 1431475 / 2123910",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=670 mm; Ø19/19; Ax=130/130; 14.168 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 151",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1770734",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1770734",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=695 mm; Ax=115; Ø17; 10.94 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 151",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1444674",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1444674",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=650 mm; Ø17; Ax=115; 11.095 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 151",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1324890",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1324890",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=697 mm; Ø17/17; Ax=115/115; 11.07 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 151",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-0478058",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "0478058 / 1431473",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=600 mm; Ø17/17; Ax=115/115; 9.95 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 151",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1940850",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1940850",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=618 mm; Ø21/21; Ax=152/152; 14.37 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 152",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1940849",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1940849",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=605 mm; Ø21; Ax=152/152; 13.66 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 152",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-2474584",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "2474584",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=611 mm; Ø21/21; Ax=152/152; 20.35 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 152",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-463435",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "463435",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=750 mm; Ø17/17; Ax=100/100; 7.68 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 152",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-463436",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "463436",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=750 mm; Ø17/17; Ax=100/100; 8.205 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 152",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1101843",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1101843 / 1379423 / 1393298",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=752 mm; Ø17/17; Ax=115/115; 9.36 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 152",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1942075",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1942075",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=752 mm; Ø17/17; Ax=115/115; 9.4 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 153",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1431470",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1431470 / 1770731",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=752 mm; Ø17/17; Ax=115/115; 11.245 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 153",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-0475087",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "0475087 / 1431469",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=654 mm; Ø17/17; Ax=115/115; 7.9 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 153",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1353445",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1353445 / 1464611 / 1942147",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=705 mm; Ø17; Ax=115; M=30×1.5; 9.13 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 153",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-1486756",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "1486756",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=658 mm; Ø19/19; Ax=115/115; 10.79 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 153",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-2969003",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "2969003",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 7.048 kg; dimensions not stated. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 153",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-2969004",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "2969004",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 7.048 kg; dimensions not stated. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 154",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-2929803",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "2929803 / 2969006",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 8.35 kg; dimensions not stated. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 154",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-axle-rod-2929802",
      family: "scania-parts",
      title: "Axle rod – Scania",
      oem: "2929802 / 2969005",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: 8.313 kg; dimensions not stated. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 154",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-v-arm-1440028",
      family: "scania-parts",
      title: "V-arm axle rod – Scania",
      oem: "1440028 / 1722582",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=613.5 mm; d=Ø25/19/19; Ax=152/115/115; 19.23 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 155",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-v-arm-489986",
      family: "scania-parts",
      title: "V-arm axle rod – Scania",
      oem: "489986",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=902 mm; Ax=130; d=Ø19; 27.53 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 155",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-v-arm-1440029",
      family: "scania-parts",
      title: "V-arm axle rod – Scania",
      oem: "1440029 / 1740364",
      usage: "FORALL Scania 2026 Suspension Group listing. Catalogue specification: L=646 mm; Ax=152/115/115; d=Ø25/19; 23.94 kg. OE/reference numbers are for identification only; verify rod length, axle connection diameters, mounting centres and chassis/VIN before ordering.",
      application: "Scania suspension / axle group – exact model and axle position to be verified by chassis/VIN",
      source: "FORALL Scania Product Catalogue 2026, p. 155",
      image: "/assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-toyota-1",
      family: "filters-pipes",
      title: "Thermostat – Toyota (set 1)",
      oem: "90916-03118 / 90916-03117 / 90916-03122 / 90048-33088 / 90916-031046 / 90916-03120 / 90916-03100 / 90916-03079 / 90916-03123 / 90916-03093 / 90916-03099 / 90916-03129",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Toyota – multiple vehicle applications; exact engine/model must be matched by VIN",
      source: "YC Auto catalogue, p. 77",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-toyota-2",
      family: "filters-pipes",
      title: "Thermostat – Toyota (set 2)",
      oem: "16031-31020 / 16031-31011 / 90916-03052 / 90916-03014 / 90916-03059 / 90916-03102",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Toyota – multiple vehicle applications; exact engine/model must be matched by VIN",
      source: "YC Auto catalogue, p. 78",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-nissan",
      family: "filters-pipes",
      title: "Thermostat – Nissan",
      oem: "101004M500 / 21200P7906 / 21200P7901 / 2120053J00 / 21200-53J10 / 21200-0C811 / 2120005D01 / 2120005D02",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Nissan – models/engines not individually stated in source rows",
      source: "YC Auto catalogue, p. 78–79",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-hyundai",
      family: "filters-pipes",
      title: "Thermostat – Hyundai",
      oem: "25500-2B000 / 25500-23010 / 25500-23000 / 25500-38001 / 25500-22600 / 2500-42100 / 25500-37200 / 25500-27000 / 25500-27001 / 25510-42010 / 25500-22250 / 2551042100 / 25500-02500 / 25510-41020",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Hyundai – vehicle/engine variants need VIN confirmation",
      source: "YC Auto catalogue, p. 79–80",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-kia",
      family: "filters-pipes",
      title: "Thermostat – Kia",
      oem: "8AZ415171 / KHE4115171 / 19310-5A2-A01",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Kia – exact vehicle/engine variant not stated on supplier row",
      source: "YC Auto catalogue, p. 80 / 83",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-daewoo",
      family: "filters-pipes",
      title: "Thermostat – Daewoo",
      oem: "3038094 / 96143939 / 96282726 / 94580182 / 96407677 / 96835286 / 65.064016047 / 65.06401-6049 / 65.06401-6040 / 1306010-29D / 17L04",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Daewoo – engine/vehicle variant must be confirmed by VIN",
      source: "YC Auto catalogue, p. 80–92",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-opel",
      family: "filters-pipes",
      title: "Thermostat – Opel",
      oem: "1338052 / 1338008 / 1338049 / 1338043 / 1338331 / 1338003 / 24564633",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Opel – engine/vehicle variant must be confirmed by VIN",
      source: "YC Auto catalogue, p. 80–85",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-peugeot",
      family: "filters-pipes",
      title: "Thermostat – Peugeot",
      oem: "133811 / 133837 / 141575 / 1336N5 / 1338A0 / 1336N1",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Peugeot – model/engine variant not stated for each item",
      source: "YC Auto catalogue, p. 81",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-mitsubishi",
      family: "filters-pipes",
      title: "Thermostat – Mitsubishi",
      oem: "MD351861 / MD310106 / SMD313946 / SMD315301",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Mitsubishi – model/engine variant not stated for each row",
      source: "YC Auto catalogue, p. 82 / 84",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-subaru",
      family: "filters-pipes",
      title: "Thermostat – Subaru",
      oem: "1767076A01",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Subaru – model/engine variant not stated",
      source: "YC Auto catalogue, p. 82",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-suzuki",
      family: "filters-pipes",
      title: "Thermostat – Suzuki",
      oem: "17670-65D00",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Suzuki – model/engine variant not stated",
      source: "YC Auto catalogue, p. 82",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-honda",
      family: "filters-pipes",
      title: "Thermostat – Honda",
      oem: "19301-P08-305 / 19301-RNA-003 / 19301-PNA-003 / 19301-RAF-003 / 19310-5AY-A01 / 19301-R4-A01",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Honda – multiple engine/model applications; match by VIN",
      source: "YC Auto catalogue, p. 82–83",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-buick",
      family: "filters-pipes",
      title: "Thermostat – Buick",
      oem: "9025192",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Buick – supplier does not specify engine or vehicle model",
      source: "YC Auto catalogue, p. 83",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-chrysler",
      family: "filters-pipes",
      title: "Thermostat – Chrysler",
      oem: "89018168 / 19180610 / 68253514AA-001 / 5184977AE / 5184977AG / 5184651AG / 05184651AH",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Chrysler – vehicle/engine variant not stated in catalogue rows",
      source: "YC Auto catalogue, p. 83",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-chery",
      family: "filters-pipes",
      title: "Thermostat – Chery",
      oem: "481H-1306020 / 372-1306020",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Chery – engine/model needs confirmation from VIN",
      source: "YC Auto catalogue, p. 84",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-lifan-byd",
      family: "filters-pipes",
      title: "Thermostat – Lifan / BYD",
      oem: "491-13060104Y / LF479Q1-1306100A / 483-1306020 / BYD483QA / 371QA-1306020",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Lifan and BYD – references grouped by supplier catalogue brand",
      source: "YC Auto catalogue, p. 85",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-sail-c14",
      family: "filters-pipes",
      title: "Thermostat – Chevrolet Sail / C14",
      oem: "9025192 / 24521479",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Chevrolet Sail 1.2L / C14 applications listed; confirm engine variant",
      source: "YC Auto catalogue, p. 85",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-isuzu-set-1",
      family: "filters-pipes",
      title: "Thermostat – Isuzu (set 1)",
      oem: "8-87300787-2 / 8-973007903-1 / 897602-0353 / 8-97602037-2 / 8-98158-7780 / 8-97602048-2",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Isuzu – model-specific variants; verify thermostat housing and opening temperature by VIN",
      source: "YC Auto catalogue, p. 86",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-isuzu-set-2",
      family: "filters-pipes",
      title: "Thermostat – Isuzu (set 2)",
      oem: "XS7Q8575-AA / 8973617700 / 1306050BB / 8972112090 / 8-97362894-0 / 8-98017027-1",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Isuzu – model-specific variants; verify thermostat housing and opening temperature by VIN",
      source: "YC Auto catalogue, p. 86",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-isuzu-set-3",
      family: "filters-pipes",
      title: "Thermostat – Isuzu (set 3)",
      oem: "8-94472331-1 / 8-94470-0301-1 / 1-13770070-0 / 8-94336068-0 / 8-94214962-0",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Isuzu – model-specific variants; verify thermostat housing and opening temperature by VIN",
      source: "YC Auto catalogue, p. 86–87",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-isuzu-set-4",
      family: "filters-pipes",
      title: "Thermostat – Isuzu (set 4)",
      oem: "ME995106 / A161-20333-75 / 1-13770089-1 / 1-13770080-1 / 13770069-1",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Isuzu – model-specific variants; verify thermostat housing and opening temperature by VIN",
      source: "YC Auto catalogue, p. 87",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-cummins-1",
      family: "filters-pipes",
      title: "Thermostat – Cummins (set 1)",
      oem: "3802273 / 4930315 / 4900260 / 5259708 / 5256423 / 5337966 / 5337967 / 5257076",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Cummins – engine serial and thermostat housing need confirmation",
      source: "YC Auto catalogue, p. 87",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-cummins-2",
      family: "filters-pipes",
      title: "Thermostat – Cummins (set 2)",
      oem: "3928639 / 3928640 / 3696214 / 3696215 / 5273379 / 4936026 / 3913028",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Cummins – multiple engine families; confirm by ESN",
      source: "YC Auto catalogue, p. 87–88",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-cummins-qsk60",
      family: "filters-pipes",
      title: "Thermostat – Cummins QSK60",
      oem: "613060 / 3651379",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Cummins QSK60 – confirm engine serial and thermostat opening specification",
      source: "YC Auto catalogue, p. 88",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-cummins-3",
      family: "filters-pipes",
      title: "Thermostat – Cummins (set 3)",
      oem: "5337942 / 5274887 / 3968559 / 3629205 / 3411335 / 4336659 / 4973373 / 4318947 / 4080631 / 3864178 / 4952629 / 4952630 / 3076489",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Cummins – mixed engine applications; verify each reference against ESN before supply",
      source: "YC Auto catalogue, p. 88–89",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-perkins",
      family: "filters-pipes",
      title: "Thermostat – Perkins",
      oem: "2485C034 / 145206230 / 2485613 / T402103 / 1830256C93 / 1830120C2 / 4133L507 / T413847 / 417-7782 / 4133L056 / 4133L066 / 4133L509 / 4133L508",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Perkins – model-specific; confirm engine family and serial",
      source: "YC Auto catalogue, p. 89–90",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-cat",
      family: "filters-pipes",
      title: "Thermostat – Caterpillar (catalogue range)",
      oem: "5I-8010 / 1118010 / 248-5513 / 247-7133 / 249-55441 / 206230507",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Caterpillar – multiple engine/equipment applications; verify serial and housing",
      source: "YC Auto catalogue, p. 90",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-cat-c330c-official",
      family: "filters-pipes",
      title: "Thermostat – Caterpillar 330C / related excavators",
      oem: "160-3672",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Cat Parts Store lists 160-3672 for various machines including 330C; confirm equipment PIN and engine arrangement",
      source: "Cat Parts Store compatibility listing; YC Auto catalogue p. 90",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-kubota",
      family: "filters-pipes",
      title: "Thermostat – Kubota",
      oem: "1E399-73010 / MM43354801 / 121750-49800 / 1A021-73012 / 19434-73014 / 119717-49800",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Kubota – model/engine-specific variants; match serial and housing",
      source: "YC Auto catalogue, p. 91",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-komatsu-6d140",
      family: "filters-pipes",
      title: "Thermostat – Komatsu 6D140",
      oem: "6212-95-2610",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Komatsu 6D140",
      source: "YC Auto catalogue, p. 91",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-jcb",
      family: "filters-pipes",
      title: "Thermostat – JCB",
      oem: "320104618",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "JCB – engine/model not stated on this row",
      source: "YC Auto catalogue, p. 91",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-hino",
      family: "filters-pipes",
      title: "Thermostat – Hino",
      oem: "S163-E9020A1 / S1932-E9030 / S0401-66112 / S1632-E9000",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Hino – exact engine/model not stated; confirm by chassis/VIN",
      source: "YC Auto catalogue, p. 92",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-deutz",
      family: "filters-pipes",
      title: "Thermostat – Deutz",
      oem: "0420-4796 / 0422-4847 / 0422-4846 / 0422-2003 / 0491-1830 / 13021132 / 13020684",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Deutz – exact engine series not stated for each row",
      source: "YC Auto catalogue, p. 92",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-weichai-wp10-wp13",
      family: "filters-pipes",
      title: "Thermostat – Weichai WP10 / WP13",
      oem: "611600060088 / 1000042280",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Weichai WP10 / WP13 – confirm engine generation and housing",
      source: "YC Auto catalogue, p. 92–93",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-str-wd10",
      family: "filters-pipes",
      title: "Thermostat – STR / WD10",
      oem: "615G00060016 / 61500060116",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "STR / WD10 – exact vehicle/equipment make needs confirmation",
      source: "YC Auto catalogue, p. 93",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-mb-1",
      family: "filters-pipes",
      title: "Thermostat – Mercedes-Benz (set 1)",
      oem: "0022037675 / 1022001515 / 1002000715 / 32037975 / 6012000115 / 6062030575 / 0052032875",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Mercedes-Benz – engine and chassis variant must be confirmed",
      source: "YC Auto catalogue, p. 93",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-mb-2",
      family: "filters-pipes",
      title: "Thermostat – Mercedes-Benz (set 2)",
      oem: "2712000015 / 2712030575 / 2712030375 / 1112000315 / 6112030575 / 4107171 / 1122030275 / 1122000015",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Mercedes-Benz – engine and chassis variant must be confirmed",
      source: "YC Auto catalogue, p. 93–94",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-mb-3",
      family: "filters-pipes",
      title: "Thermostat – Mercedes-Benz (set 3)",
      oem: "6422000215 / A1132030275 / 1112030675 / 1112000415 / 1112000815 / 1112000915 / 6112000015 / 6112030075 / 6112030275",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Mercedes-Benz – engine and chassis variant must be confirmed",
      source: "YC Auto catalogue, p. 94",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-volvo",
      family: "filters-pipes",
      title: "Thermostat – Volvo",
      oem: "21705453 / 8149182 / 8149186 / 21237213 / 21412639",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Volvo – truck/engine variant must be confirmed by chassis/VIN",
      source: "YC Auto catalogue, p. 94",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-scania-1",
      family: "filters-pipes",
      title: "Thermostat – Scania (set 1)",
      oem: "524942 / 283281 / 1395856 / 1745449 / 1404925 / 2281640",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Scania – verify chassis and thermostat opening temperature",
      source: "YC Auto catalogue, p. 95",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "thermostat-scania-2",
      family: "filters-pipes",
      title: "Thermostat – Scania (set 2)",
      oem: "2475974 / 1545906 / 2259412 / 2268067 / 1404924",
      usage: "YC Auto thermostat catalogue reference. Multiple part numbers are grouped only as a brand/application sourcing range; they are not assumed interchangeable. Confirm engine code, thermostat opening temperature, housing and VIN before ordering.",
      application: "Scania – verify chassis and thermostat opening temperature",
      source: "YC Auto catalogue, p. 95",
      image: "/assets/images/global-sourcing/reference/catalogue-thermostat.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140873",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "485827",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø57 / Ø57; L=595 mm; 0.595 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 40",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140874",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1802617",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø57 / Ø57; L=360 mm; 0.365 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 40",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140875",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1451072",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø50 / Ø57; L=235 mm; 0.28 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 40",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140876",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1904565",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø49 / Ø56; L=368 mm; 0.4 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 40",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140877",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1888175",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø57 / Ø57; L=380 mm; 0.355 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 40",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140895",
      family: "scania-parts",
      title: "Expansion tank hose – Scania",
      oem: "1790071 / 2038638",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø20 / Ø25 / Ø32; 0.87 kg; length not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 40",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140900",
      family: "scania-parts",
      title: "EGR cooling water hose – Scania",
      oem: "1723007",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø18 / Ø25; L=120 mm; 0.11 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140901",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "0382985",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø30 / Ø22; L=115 mm; 0.09 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140902",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1777735",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø19 / Ø19; L=254 mm; 0.11 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140903",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1778325",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=530 mm; 0.65 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140904",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1778330",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø9 / Ø9; L=370 mm; 0.09 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140905",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1797846",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=535 mm; 0.52 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 41",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140906",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1797850",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=345 mm; 0.42 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140907",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1798347",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=680 mm; 0.735 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140908",
      family: "scania-parts",
      title: "Oil hose – Scania",
      oem: "2095474 / 2124547",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø28 / Ø28; L=157 mm; 0.115 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140909",
      family: "scania-parts",
      title: "Oil hose – Scania",
      oem: "1344223 / 1400420",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø30 / Ø30; L=625 mm; 0.46 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140938",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1351070",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=595 mm; 0.64 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140939",
      family: "scania-parts",
      title: "Heating hose – Scania",
      oem: "1391379",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø32 / Ø32; L=1,700 mm; 1.085 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 42",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140940",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1754649",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø19 / Ø19; L=335 mm; 0.155 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140941",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1429395",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø20 / Ø20; L=390 mm; 0.5 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140942",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1449850",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø10 / Ø10; L=1,535 mm; 0.335 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140943",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1515970",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø20 / Ø20; L=340 mm; 0.155 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140944",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "1351078",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø57 / Ø57; L=710 mm; 0.875 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140945",
      family: "scania-parts",
      title: "Water hose – Scania",
      oem: "1392216",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø10 / Ø10; L=1,155 mm; 0.875 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 43",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140946",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "2045756",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=375 mm; 0.425 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 44",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-140947",
      family: "scania-parts",
      title: "Cooling water hose – Scania",
      oem: "2094296 / 2507616",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=400 mm; 0.49 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 44",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401221",
      family: "scania-parts",
      title: "Thermostat hose – Scania P/G/R/T",
      oem: "1809967",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; 0.48 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 44",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401040",
      family: "scania-parts",
      title: "Heating hose – Scania 4 Series",
      oem: "1391795",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 4 Series CP / DSC11 74/75/7…; Ø31 / Ø31; L=610 mm; 0.4 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 44",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401041",
      family: "scania-parts",
      title: "Heating hose – Scania 4 Series CR144",
      oem: "1381443",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 4 Series CR144; Ø31 / Ø31; L=810 mm; 0.515 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 44",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401042",
      family: "scania-parts",
      title: "Radiator hose – Scania 4 Series",
      oem: "1376226",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 4 Series CP / DSC11 74/75/7…; Ø57 / Ø57; L=190 mm; 0.25 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 44",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401043",
      family: "scania-parts",
      title: "Heating hose – Scania 4 Series",
      oem: "1383993",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 4 Series CP / DSC11 74/75/7…; Ø16 / Ø16; L=197 mm; 0.065 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 45",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401044",
      family: "scania-parts",
      title: "Heating hose – Scania 4 Series CR/CT 164",
      oem: "1331309",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 4 Series CR/CT 164; Ø28 / Ø28; L=160 mm; 0.011 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 45",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401045",
      family: "scania-parts",
      title: "Oil hose – Scania 3 Series",
      oem: "313139 / 346627",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 3 Series; Ø21 / Ø21; L=178 mm; 0.07 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 45",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401046",
      family: "scania-parts",
      title: "Heating hose – Scania 4 Series",
      oem: "1385484",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 4 Series; Ø20 / Ø20; L=445 mm; 0.195 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 45",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401047",
      family: "scania-parts",
      title: "Cooling water hose – Scania P/G/R/T",
      oem: "349348",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; Ø32; L=690 mm; 0.425 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 45",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401048",
      family: "scania-parts",
      title: "Cooling water hose – Scania P/G/R/T",
      oem: "1729116",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; Ø15 / Ø58; L=102 mm; 0.115 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 45",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401049",
      family: "scania-parts",
      title: "Cooling water hose – Scania P/G/R/T",
      oem: "349346",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; Ø45 / Ø56; L=312 mm; 0.29 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 46",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401050",
      family: "scania-parts",
      title: "Cooling water hose – Scania P/G/R/T",
      oem: "1538942",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; Ø16 / Ø16; L=125 mm; 0.145 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 46",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401051",
      family: "scania-parts",
      title: "Cooling water hose – Scania P/G/R/T",
      oem: "1495821",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; Ø10 / Ø10; L=510 mm; 0.11 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 46",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401052",
      family: "scania-parts",
      title: "Cooling water hose – Scania P/G/R/T",
      oem: "1874926",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; Ø24 / Ø24; L=350 mm; 0.155 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 46",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401053",
      family: "scania-parts",
      title: "Cooling water hose – Scania P/G/R/T",
      oem: "1387044",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; Ø57 / Ø57; L=190 mm; 0.26 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 46",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401054",
      family: "scania-parts",
      title: "Cooling water hose – Scania P/G/R/T",
      oem: "1724129",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: P/G/R/T series; Ø25 / Ø17.5; L=158 mm; 0.065 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 46",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401139",
      family: "scania-parts",
      title: "Cooling hose – Scania",
      oem: "2470548",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=295 mm; 0.35 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 56",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401140",
      family: "scania-parts",
      title: "Cooling hose – Scania",
      oem: "2591853",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=635 mm; 0.865 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 56",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401141",
      family: "scania-parts",
      title: "Cooling hose – Scania",
      oem: "2591857",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=585 mm; 0.82 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 56",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401142",
      family: "scania-parts",
      title: "Cooling hose – Scania",
      oem: "2596367",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=640 mm; 0.828 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 56",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401143",
      family: "scania-parts",
      title: "Cooling hose – Scania",
      oem: "2596772",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56 / Ø56; L=300 mm; 0.39 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 56",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401144",
      family: "scania-parts",
      title: "Cooling hose – Scania",
      oem: "2817269",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56; L=530 mm; 0.775 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 56",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401145",
      family: "scania-parts",
      title: "Cooling hose – Scania",
      oem: "2375144",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø10; L=360 mm; 0.105 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 57",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401146",
      family: "scania-parts",
      title: "Oil hose – Scania",
      oem: "1742882",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø30 / Ø30; L=780 mm; 0.61 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 57",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401147",
      family: "scania-parts",
      title: "Oil hose – Scania",
      oem: "1860496",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø30 / Ø30; L=630 mm; 0.485 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 57",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401392",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1519088",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.245 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 58",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401393",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1888167",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.2 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 58",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401395",
      family: "scania-parts",
      title: "Coolant hose – Scania",
      oem: "1778294",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.1 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 58",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401396",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "217376 / 241805",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.09 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 58",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401399",
      family: "scania-parts",
      title: "Steering hose – Scania",
      oem: "1446715",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.065 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 58",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-hose-1401410",
      family: "scania-parts",
      title: "Radiator hose – Scania",
      oem: "1943567",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø55; L=114 mm; 0.132 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 58",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401494",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "1507014",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 59",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401495",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "2145694",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 59",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401496",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "2145693",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 59",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401497",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "1507013",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 59",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401498",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "1473979",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 59",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-air-filter-dust-rubber",
      family: "scania-parts",
      title: "Air filter dust rubber – Scania",
      oem: "1507878",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Reference shown in the filter/pipe section; verify bellows/dust seal arrangement and filter box. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 59",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401500",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "1539611 / 2078132",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 60",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401501",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "2107466",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 60",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401502",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "2354575",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 60",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401503",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "2076573",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 60",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401504",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "2076574",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 60",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-fuel-filter-1745008",
      family: "scania-parts",
      title: "Fuel filter – Scania",
      oem: "1745008",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Fuel filter reference; exact engine/chassis fitment not stated on line. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 60",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-fuel-filter-1745009",
      family: "scania-parts",
      title: "Fuel filter – Scania",
      oem: "1745009",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Fuel filter reference; exact engine/chassis fitment not stated on line. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 61",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-adblue-filter-set",
      family: "scania-parts",
      title: "AdBlue filter set – Scania",
      oem: "2006483 / 2655854 / 2052055 / 2090702 / 2237597 / 2245880 / 2265672 / 2265673 / 2655853",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Catalogue groups these references under an AdBlue filter-set assembly; verify exact generation, filter media and chassis/VIN. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 61",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-adblue-filter-cover",
      family: "scania-parts",
      title: "AdBlue filter cover – Scania",
      oem: "2006483S / 2655854S / 2052055S / 2090702S / 2237597S / 2245880S / 2265672S / 2265673S / 2655853S",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Catalogue groups these references under an AdBlue filter cover; confirm fitment and exact assembly contents. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 61",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-pipe-1401509",
      family: "scania-parts",
      title: "Pipe – Scania",
      oem: "1501199 / 1724875",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Function and dimensions not further specified in catalogue row. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 61",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150039",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "488368 / 1470040",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø90; L=140 mm; Hump=1; 0.23 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 62",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150040",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "1358202 / 1442579 / 1522010 / 1522011 / 1794725 / 1809771",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø80; L=182 mm; Hump=5; 0.34 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 62",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150169",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "412080",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø55; L=110/110 mm; 0.255 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 62",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150170",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "1525145 / 2057832",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø80; L=180 mm; Hump=6; 0.4 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 62",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150171",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "312646",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø90; L=103 mm; 0.23 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 62",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150172",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "375527",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø75; L=65 mm; 0.115 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 62",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150173",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "452663",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø65 / Ø78; L=90 mm; 0.15 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 63",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150174",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "325244 / 350572",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø50; L=50 mm; 0.55 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 63",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150175",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "290849 / 368559 / 1315195 / 1375718",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø56; L=280 mm; Hump=17; 0.33 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 63",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150176",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "325699 / 325814 / 326712 / 390581 / 525050",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø90; L=140 mm; Hump=3; 0.295 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 63",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150524",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "1305644 / 1375602",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.105 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 63",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150538",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "139463 / 366940 / 397999 / 1423508 / 1433110",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.03 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 63",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150539",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "267353 / 312965 / 373210",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Silicone hose; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 64",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150548",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "1857265",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.55 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 64",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-1401231",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "1795139",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.355 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 64",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150552",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "2673593",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.26 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 64",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150553",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "2345957",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.245 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 64",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150554",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "2192156",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.495 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 64",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150555",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "2192155",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.465 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 65",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-silicone-hose-150556",
      family: "scania-parts",
      title: "Silicone hose – Scania",
      oem: "2057833",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Silicone hose; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 65",
      image: "/assets/images/global-sourcing/reference/catalogue-flexible-hose.svg",
      imageStandalone: true
    },
    {
      id: "scania-radiator-rubber-mount-160016",
      family: "scania-parts",
      title: "Radiator rubber-metal mounting – Scania",
      oem: "391555",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: A=109; B=157; h=31; 0.47 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 66",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-radiator-rubber-mount-160018",
      family: "scania-parts",
      title: "Radiator rubber-metal mounting – Scania",
      oem: "1363634",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: A=110; B=48; h=35; d=Ø9; Ax=90; M10×1.5; 0.334 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 66",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-radiator-rubber-mount-160043",
      family: "scania-parts",
      title: "Radiator rubber-metal mounting – Scania",
      oem: "1388070",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: D=Ø30; d=Ø25; h=8×14; 0.054 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 66",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-radiator-rubber-mount-160041",
      family: "scania-parts",
      title: "Radiator rubber-metal mounting – Scania",
      oem: "2481313 / 2630546",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ax=228; 0.88 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 66",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-radiator-rubber-mount-160042",
      family: "scania-parts",
      title: "Radiator rubber-metal mounting – Scania",
      oem: "2481311 / 2630545",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ax=229; 0.891 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 66",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-radiator-rubber-mount-160052",
      family: "scania-parts",
      title: "Radiator rubber-metal mounting – Scania",
      oem: "1791181",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.59 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 66",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-radiator-rubber-mount-160053",
      family: "scania-parts",
      title: "Radiator rubber-metal mounting – Scania",
      oem: "1791182",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.586 kg; dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 67",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-radiator-repair-kit-160048",
      family: "scania-parts",
      title: "Radiator mounting repair kit – Scania",
      oem: "2477603",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: 0.079 kg; contents not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 67",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-exhaust-alternator-heating-bush-170022",
      family: "scania-parts",
      title: "Rubber-metal bushing – Scania exhaust/alternator/heating mount",
      oem: "1789713",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: D=41; d=32; L=40; 0.056 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 68",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-air-filter-bellows-180012",
      family: "scania-parts",
      title: "Air-filter bellows mounting – Scania",
      oem: "0285248",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: D=Ø30; h=20; M8×1.25; 0.048 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 69",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-air-filter-bellows-180016",
      family: "scania-parts",
      title: "Air-filter bellows rubber bushing – Scania",
      oem: "1940621",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: D=Ø30; d=Ø8; h=40; 0.046 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 69",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-oil-filter-ring-190008",
      family: "scania-parts",
      title: "Oil-filter sealing ring – Scania",
      oem: "182931",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: d=Ø31; d=Ø6.5; 0.04 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 70",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-oil-filter-ring-190009",
      family: "scania-parts",
      title: "Oil-filter sealing ring – Scania",
      oem: "182929",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: d=Ø23; d=Ø6.2; 0.005 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 70",
      image: "/assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-flywheel-111053",
      family: "scania-parts",
      title: "Flywheel – Scania",
      oem: "1388336 / 1465412 / 1487558",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø480; d=Ø62; h=83 mm; 47.6 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 71",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "scania-flywheel-111054",
      family: "scania-parts",
      title: "Flywheel – Scania",
      oem: "1388326 / 1465411 / 1487557",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø480; d=Ø62; h=83 mm; 49.335 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 71",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "scania-flywheel-111058",
      family: "scania-parts",
      title: "Flywheel – Scania",
      oem: "1539450 / 1805085",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø480; d=Ø62; h=83.5 mm; 46.85 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 71",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "scania-flywheel-111065",
      family: "scania-parts",
      title: "Flywheel – Scania",
      oem: "1506393 / 1805086",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø480; d=Ø62; h=83.5 mm; 46.7 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 71",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "scania-flywheel-111069",
      family: "scania-parts",
      title: "Flywheel – Scania",
      oem: "1776466",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø480; d=Ø62; h=85 mm; 47 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 71",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "scania-flywheel-111086",
      family: "scania-parts",
      title: "Flywheel – Scania",
      oem: "1930509 / 2060240",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Approx. 47 kg; other dimensions not stated. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 71",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "scania-starter-ring-gear-111078",
      family: "scania-parts",
      title: "Starter ring gear – Scania",
      oem: "139625 / 1471237",
      usage: "FORALL Scania 2026 Engine and Transmission Group listing. Catalogue specification: Ø429.5; 5.335 kg. REF/OE numbers are for identification only; match exact P/G/R/T or 3/4 Series vehicle, engine, dimensions and mounting/connection before ordering.",
      application: "Scania – engine/transmission group; exact model/chassis to be confirmed by VIN and part dimensions",
      source: "FORALL Scania Product Catalogue 2026, p. 72",
      image: "/assets/images/global-sourcing/reference/catalogue-crankshaft.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-steering-cylinder-1300048",
      family: "scania-parts",
      title: "Steering cylinder – Scania cab/steering group",
      oem: "1300048 / 1378315 / 2083400",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=365 mm; d=Ø35; 16.02 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-steering-cylinder-2567560",
      family: "scania-parts",
      title: "Steering cylinder – Scania",
      oem: "2567560",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=736 mm; d=Ø33; 11.57 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-steering-cylinder-2567558",
      family: "scania-parts",
      title: "Steering cylinder – Scania",
      oem: "2567558",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=767 mm; d=Ø33; 11.55 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-cylinder-2567559",
      family: "scania-parts",
      title: "Cab cylinder – Scania",
      oem: "2567559",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=767 mm; d=Ø33; 11.726 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-cylinder-2567561",
      family: "scania-parts",
      title: "Cab cylinder – Scania",
      oem: "2567561",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=645 mm; d=Ø33; 10.67 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-steering-cylinder-2649403",
      family: "scania-parts",
      title: "Steering cylinder – Scania",
      oem: "2649403",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=767 mm; d=Ø33; 11.76 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-steering-cylinder-2276109",
      family: "scania-parts",
      title: "Steering cylinder – Scania",
      oem: "2276109",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=520 mm; d=Ø32; 9.49 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/tie-rod-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-hydraulic-cylinder-377938",
      family: "scania-parts",
      title: "Hydraulic cylinder – Scania",
      oem: "377938",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Dimensions/weight not stated in catalogue row. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-hydraulic-cylinder-2541176",
      family: "scania-parts",
      title: "Hydraulic cylinder – Scania",
      oem: "2541176 / 2541410",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Dimensions/weight not stated in catalogue row. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-hydraulic-cylinder-1775746",
      family: "scania-parts",
      title: "Hydraulic cylinder – Scania",
      oem: "1775746 / 2656044",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Dimensions/weight not stated in catalogue row. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-tilting-cylinder-2024012",
      family: "scania-parts",
      title: "Cab-tilting cylinder – Scania",
      oem: "2024012",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Dimensions/weight not stated in catalogue row. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1377562",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1377562 / 2129313",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø60; d=Ø16; h=80; 0.407 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1105972",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1105972 / 1514505",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø50; d=Ø16.5; h=50; 0.471 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1394544",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1394544",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø60; d=Ø16; h=104; 0.417 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1353959",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1353959",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø55; d=Ø10.5; h=70; 0.305 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1788239",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1788239",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø60; d=Ø16.5; h=69; 0.357 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1892896",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1892896",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø59; d=Ø16.5; h=69; 0.327 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1870611",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1870611",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø42; d=Ø14; h=47; 0.12 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-2157762",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "2157762",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø60; d=Ø16; h=80; 0.386 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-2250372",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "2250372",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø60; d=Ø16; h=80; 0.388 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-2330320",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "2330320 / 2545537 / 2623549",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: d=Ø16; h=70; 0.504 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-2308635",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "2308635",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø80; d=Ø18; h=57; 0.628 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1379244",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1379244",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø39; d=Ø16; h=44; 0.052 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-320775",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "320775 / 1356668 / 1393555",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø65; d=Ø24; h=90; 0.49 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-388058",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "388058 / 1356667",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø65; d=Ø24; h=90; 0.476 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1368039",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1368039",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø50; d=Ø16; h=60; 0.235 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-0165332",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "0165332 / 165332 / 0347245 / 347245 / 0390359 / 390359",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø90; d=Ø28; h=44; 0.2 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-mounting-305345",
      family: "scania-parts",
      title: "Cab mounting – Scania",
      oem: "305345 / 329583",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø56; h=36.5; M10×1.5; 0.179 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-bushing-1357380",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1357380",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø39; d=Ø30; h=8.5; 0.005 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-rubber-metal-bushing-1372432",
      family: "scania-parts",
      title: "Rubber-metal bushing – Scania cab",
      oem: "1372432",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø71; d=Ø24; h=79.5; 0.267 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-bushing-1372430",
      family: "scania-parts",
      title: "Cab bushing – Scania",
      oem: "1372430 / 13724325",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: d=Ø24; L=79; 1.517 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-pipe-430267",
      family: "scania-parts",
      title: "Cab mounting pipe – Scania",
      oem: "369658",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø75; d=Ø35; h=3; 0.033 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-washer-369658",
      family: "scania-parts",
      title: "Metal washer – Scania cab mounting",
      oem: "369658",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: d=Ø35; D=Ø75; h=3; 0.033 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spacer-ring-1381893",
      family: "scania-parts",
      title: "Cab spacer ring – Scania",
      oem: "1381893 / 1385170",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø75; h=8; 0.015 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-stabilizer-bush-1353965",
      family: "scania-parts",
      title: "Stabilizer bush – Scania cab group",
      oem: "1353965",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø74; d=Ø21; h=10; 0.014 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-stabilizer-bush-1343134",
      family: "scania-parts",
      title: "Stabilizer bush – Scania cab group",
      oem: "1343134 / 1481245 / 1781929S2 / 1894408",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø63; d=Ø21; h=20; 0.015 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-pur-mounting-0384595",
      family: "scania-parts",
      title: "PUR mounting – Scania cab",
      oem: "0384595",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø60; h=41; M8×1.25; 0.08 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-pur-bushing-385266",
      family: "scania-parts",
      title: "Cab PUR bushing – Scania",
      oem: "385266",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø55; d=Ø22; h=44; 0.026 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-pur-mounting-1349810",
      family: "scania-parts",
      title: "PUR mounting – Scania cab",
      oem: "1349810 / 1899632",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø40; h=32; M8×1.25; 0.03 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-pur-mounting-1349805",
      family: "scania-parts",
      title: "PUR mounting – Scania cab",
      oem: "1349805 / 1923654",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø55; h=45; M8×1.25; 0.075 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-repair-kit-1349810S3",
      family: "scania-parts",
      title: "Cabin repair kit – Scania",
      oem: "1349810S3 / 1870611S / 1892896S2 / 2285646S3",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Kit mass 0.513 kg; catalogue cross-ref schedule lists related bushing references. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-repair-kit-1343134S2",
      family: "scania-parts",
      title: "Cab repair kit – Scania",
      oem: "1343134S2 / 1343135S2 / 1481245S2 / 1781929S3 / 1894408S2",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Kit mass 1.457 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-metal-washer-1324793",
      family: "scania-parts",
      title: "Metal washer – Scania cab",
      oem: "1324793",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø60; d=Ø14; h=5; 0.107 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-pur-bushing-2773898",
      family: "scania-parts",
      title: "PUR bushing – Scania cab",
      oem: "2773898",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø57; d=Ø24; h=21; 0.016 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-metal-bush-2416404",
      family: "scania-parts",
      title: "Metal bush – Scania cab",
      oem: "2416404",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø25; d=Ø14; h=40; 0.103 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-metal-bush-2213649",
      family: "scania-parts",
      title: "Metal bush – Scania cab",
      oem: "2213649",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø60; d=Ø14; h=27; 0.19 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-repair-kit-1324793S",
      family: "scania-parts",
      title: "Cab bushing repair kit – Scania",
      oem: "1324793S / 2213649S / 2416404S / 2773898S / 2894789S",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Kit mass 0.6 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-traverse-repair-kit-2402500",
      family: "scania-parts",
      title: "Cab traverse repair kit – Scania",
      oem: "2402500 / 2773896",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Kit mass 1.31 kg; cross-reference schedule for traverse repair. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-traverse-arm-2402503",
      family: "scania-parts",
      title: "Cab traverse arm – Scania",
      oem: "2402503",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=241 mm; 0.738 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-traverse-repair-kit-1324793S1",
      family: "scania-parts",
      title: "Cab traverse repair kit – Scania",
      oem: "1324793S1 / 2342005S / 2387355S / 2413404S1 / 2773896S / 2773898S1",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Kit mass 0.576 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-plate-sheet-2342005",
      family: "scania-parts",
      title: "Cab plate sheet – Scania",
      oem: "2342005",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Mass 0.201 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-connecting-pin-2387355",
      family: "scania-parts",
      title: "Cab connecting pin – Scania",
      oem: "2387355",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: L=23; M5×0.8; D=Ø8; 0.437 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-traverse-repair-kit-2894789",
      family: "scania-parts",
      title: "Cab traverse repair kit – Scania",
      oem: "2894789",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: d=Ø14; h=50.4; Ax=241; 1.3 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-traverse-arm-2894790",
      family: "scania-parts",
      title: "Cab traverse arm – Scania",
      oem: "2894790",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=241; d=Ø43; h=42; 0.7 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-traverse-arm-1343131",
      family: "scania-parts",
      title: "Cab traverse arm – Scania",
      oem: "1343131 / 1781929",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Ax=186; h=30; d=Ø36; 0.534 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/spring-bushing-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-2537454",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "2537454 / 2537466 / 2623821 / 2623822 / 2795265 / 2795266",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 3.417 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-2537465",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "2537465",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 3.744 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-1793982",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "1793982 / 1923647 / 2023669 / 2023671",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=378; LD=U; 2.982 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-1761379",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "1761379 / 2074003",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=408; LD=Ø14×50; UD=M12×1.75; 3.8 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-2023667",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "2023667",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=376; LD=M12×1.75; UD=M12×1.75; 3.283 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-1462266",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "1462266",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=376; LD=M12×1.75; UD=M12×1.75; 3.422 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-2023666",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "2023666",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=376; LD=M12×1.75; UD=M12×1.75; 3.548 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-2537453",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "2537453",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 3.795 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-2537469",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "2537469",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 3.525 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-2537472",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "2537472",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: LD=Ø14×50; 3.536 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-1802569",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "1802569 / 1923646 / 2023670",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=378; Lmin=280; UD=Ø14×47; 3.2 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-coil-spring-1761377",
      family: "scania-parts",
      title: "Cab shock absorber coil spring – Scania",
      oem: "1761377",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Cab shock absorber coil spring; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-370227",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "370227 / 393257 / 550365 / 1116535 / 1117320 / 1117334 / 1331620 / 1331621",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø14; Lmin=228; Lmax=368; 2.425 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1363120",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1363120 / 1349840 / 1424227",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: M12×1.75; Lmin=327; Lmax=420; 2.712 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1349844",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1349844 / 1382826 / 1382827 / 1382829 / 1424229",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: M12×1.75 and M16×2; Lmin=327; Lmax=420; 2.67 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1381903",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1381903 / 1381904 / 1381919 / 1397395 / 1397399 / 1397400 / 1435859",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmin=278; Lmax=369; 2.115 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1381905",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1381905 / 1381906 / 1397393 / 1397397 / 1397398 / 1435853 / 1435856",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmin=325; Lmax=427; 2.67 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1502470",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1502470 / 1502468 / 1502472 / 2477273 / 1502474 / 2453686 / 1502471 / 1870893 / 1871658",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø14; Lmin=327; Lmax=429; 2.494 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1363120-alt",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1363120 / 1424231 / 1424227",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: M12×1.75; Lmin=327; Lmax=420; 2.183 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1434380",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1434380 / 1495642 / 1444016 / 1505563",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø14; Lmin=328; Lmax=424; 2.697 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1397390",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1363120 / 1397390 / 1397392 / 1397396",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmin=330; Lmax=417; 2.366 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1495642",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1495642 / 1349840 / 1424231 / 1505563",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 2.67 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1870615",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1870615 / 1923645",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=380; Lmin=285; UD=Ø14×47; 2.396 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1908097",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1908097 / 2493165",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 2.64 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-1873668",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "1873668 / 2493164",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 2.433 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-2392806",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "2392806 / 2621046",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 2.125 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-air-spring-2392805",
      family: "scania-parts",
      title: "Cab shock absorber air spring – Scania",
      oem: "2392805 / 2621045 / 2955066",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 2.123 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1340581",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1340581 / 1348119 / 1348120",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=329; Lmin=229; UD=M12×41; LD=Ø14×50; 1.56 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1363120",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1363120 / 1424227",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.178 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1349844",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1349844 / 1382826 / 1382827 / 1382829 / 1424229",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.27 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1381904",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1381904 / 1397396 / 1397400 / 1435859",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.07 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1381906",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1381906 / 1397394 / 1397398 / 1402271 / 1435856",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.1 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1495642",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1495642 / 1505563",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.67 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1502470",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1502470 / 1502471 / 1502472 / 1502474 / 1871658 / 2291743",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=335; Lmin=235; LD=Ø14×50; 1.53 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1466184",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1466184 / 1943267",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=310; Lmin=206; LD=M12×1.75; 0.932 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1731203",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1731203 / 1731204 / 1741736 / 1761372 / 1761373 / 1761374 / 1761375 / 1761376 / 2074020",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=341.5; Lmin=234; LD=Ø14×50; 1.315 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-2537485",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "2537485 / 2537496 / 2537500 / 2537503 / 2537504 / 2537507 / 2537508 / 2617477 / 2740031 / 2740032 / 2740033 / 2740036 / 2740037",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=329; Lmin=231; 1.215 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-2623818",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "2623818",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.371 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1871657",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1871657 / 1923649",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.7 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1908098",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1908098",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.75 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1910106",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1910106",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.46 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-2331199",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "2331199",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.39 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-2331197",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "2331197 / 2613648",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.35 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1466185",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1466185 / 1943268 / 2023668",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=310; Lmin=206; UD=M12×90; LD=M12×25; 0.955 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-2537499",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "2537499",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=329; Lmin=233; 1.21 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-2537505",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "2537505 / 2537509",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: LD=Ø14×50; 1.354 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-2231832",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "2231832 / 2567770",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=284; Lmin=264; UD=Ø14×40; LD=Ø14×40; 0.994 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-shock-1761377S",
      family: "scania-parts",
      title: "Cab shock absorber – Scania",
      oem: "1761377S",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Lmax=341.5; Lmin=234. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1466176",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1466176 / 1466178",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø65 / Ø72.5; L=268; 1.562 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1466175",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1466175",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø63.3 / Ø70; L=270; 1.21 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1466177",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1466177",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø63.3 / Ø70; L=270; 1.24 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-2425443",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "2425443",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø87; L=243; 1.34 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-2425442",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "2425442",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Dimensions/weight not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-2740027",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "2740027",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: Dimensions/weight not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1348121",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1348121",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø45; L=285; 0.962 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1349840",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1349840",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø45; L=255; weight not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1381919",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1381919 / 1476415",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø44; L=280; 1 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1424231",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1424231",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø45; L=275; 0.975 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1502468",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1502468 / 2453686 / 2477273",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø44; L=275; 0.92 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1444016",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1444016",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: D=Ø45; L=260; 1.16 kg. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1498864",
      family: "scania-parts",
      title: "Driver suspension spring – Scania",
      oem: "1498864 / 2133704",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 0.45 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1802567",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1802567",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 0.7 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1926779",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1926779 / 2477112",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 0.88 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-2086674",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "2086674",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.175 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1907301",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1907301 / 2453685",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 0.85 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-1390293",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "1390293 / 1390295",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 1.37 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-2086673",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "2086673",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 0.966 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-2621044",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "2621044",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 0.834 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
      imageStandalone: true
    },
    {
      id: "scania-cab-scania-cab-cab-spring-2621043",
      family: "scania-parts",
      title: "Cab suspension spring – Scania",
      oem: "2621043",
      usage: "FORALL Scania 2026 Cab Group listing. Catalogue specification: FORALL Scania 2026 Cab Group listing. Catalogue specification: 0.65 kg; dimensions not stated. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.. REF/OE numbers are for identification only; verify cab generation, mounting position, dimensions and supplied assembly against chassis/VIN before ordering.",
      application: "Scania Cab Group – exact cab/chassis variant to be verified by VIN",
      source: "FORALL Scania Product Catalogue 2026, PDF p.undefined",
      image: "/assets/images/global-sourcing/reference//assets/images/global-sourcing/reference/shock-absorber-scania.svg",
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
      reference.textContent = copy.oem + ": " + (item.oem || copy.oemMissing);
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
    reference.append(refLabel, document.createTextNode(item.oem || copy.oemMissing));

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