export const EMPTY_SLIDE = {
  image: '',
  title: '',
  title_hi: '',
  title_mr: '',
  subtitle: '',
  subtitle_hi: '',
  subtitle_mr: '',
  ctaText: '',
  ctaText_hi: '',
  ctaText_mr: '',
  ctaLink: '',
};

export const HERO_SLOTS = [
  { index: 0, number: 1, position: 'Large left', defaultLink: '/products' },
  { index: 1, number: 2, position: 'Top right', defaultLink: '/products?search=corporate' },
  { index: 2, number: 3, position: 'Bottom right', defaultLink: '/visiting-cards' },
];

export const normalizeHeroSlides = (slides) =>
  HERO_SLOTS.map(({ index }) => ({
    ...EMPTY_SLIDE,
    ...(Array.isArray(slides) && slides[index] ? slides[index] : {}),
  }));

export const EMPTY_BANNER = {
  image: '',
  badge: '',
  badge_hi: '',
  badge_mr: '',
  title: '',
  title_hi: '',
  title_mr: '',
  subtitle: '',
  subtitle_hi: '',
  subtitle_mr: '',
  ctaText: '',
  ctaText_hi: '',
  ctaText_mr: '',
  ctaLink: '',
};
export const EMPTY_COLUMN = { title: '', links: [{ label: '', href: '' }] };

export const DEFAULT_FOOTER = {
  tagline: '',
  supportPhone: '',
  supportEmail: '',
  social: { facebook: '', instagram: '', twitter: '', linkedin: '' },
  columns: [],
};

export const DEFAULT_OFFER_STRIP = {
  isActive: false,
  badge: 'SPECIAL OFFER',
  badge_hi: 'विशेष ऑफर',
  badge_mr: 'विशेष ऑफर',
  text: 'Flat 40% OFF on all Bulk & Corporate Orders | Free Pan-India Delivery',
  text_hi: 'सभी बल्क और कॉर्पोरेट ऑर्डर पर फ्लैट 40% की छूट | मुफ़्त अखिल भारतीय डिलीवरी',
  text_mr: 'सर्व मोठ्या आणि कॉर्पोरेट ऑर्डर्सवर 40% सूट | मोफत भारतभर वितरण',
  linkLabel: 'Order Now',
  linkLabel_hi: 'अभी ऑर्डर करें',
  linkLabel_mr: 'आता ऑर्डर करा',
  linkTarget: '/products',
  bgStyle: 'blue',
};

export const DEFAULT_TRUST_ITEMS = [
  {
    icon: 'ShieldCheck',
    title: 'Premium Quality',
    title_hi: 'प्रीमियम क्वालिटी',
    title_mr: 'प्रीमियम क्वालिटी',
    description: 'Advanced printing technology for best colors and durability.',
    description_hi: 'बेहतरीन रंग और टिकाऊपन के लिए उन्नत प्रिंटिंग तकनीक।',
    description_mr: 'उत्तम रंग आणि टिकाऊपणासाठी प्रगत प्रिंटिंग तंत्रज्ञान.',
    isActive: true,
  },
  {
    icon: 'Zap',
    title: 'Fast Turnaround',
    title_hi: 'तेज़ डिलीवरी',
    title_mr: 'जलद वितरण',
    description: 'Pan-India express delivery directly to your doorstep.',
    description_hi: 'पूरे भारत में सीधे आपके दरवाज़े पर एक्सप्रेस डिलीवरी।',
    description_mr: 'संपूर्ण भारतात थेट तुमच्या दारात एक्सप्रेस वितरण.',
    isActive: true,
  },
  {
    icon: 'Star',
    title: '100% Satisfaction',
    title_hi: '100% संतुष्टि',
    title_mr: '100% समाधान',
    description: 'Trusted by businesses across India.',
    description_hi: 'पूरे भारत के व्यवसाय हम पर भरोसा करते हैं।',
    description_mr: 'संपूर्ण भारतातील व्यवसाय आमच्यावर विश्वास ठेवतात.',
    isActive: true,
  },
  {
    icon: 'CreditCard',
    title: 'Secure Payments',
    title_hi: 'सुरक्षित भुगतान',
    title_mr: 'सुरक्षित पेमेंट्स',
    description: '100% safe checkout with SSL encryption.',
    description_hi: 'SSL एन्क्रिप्शन के साथ 100% सुरक्षित चेकआउट।',
    description_mr: 'SSL एन्क्रिप्शनसह 100% सुरक्षित चेकआउट.',
    isActive: true,
  },
];

export const DEFAULT_FAQS = [
  {
    question: 'What services does Maza Printwala offer?',
    answer: 'We offer a wide range of services including business printing, custom apparel, packaging, corporate gifts, and personalized items.',
    isActive: true,
  },
  {
    question: 'Can I order custom printed products online?',
    answer: 'Yes, you can browse, customize, and order all our products directly through our website with easy online payment options.',
    isActive: true,
  },
  {
    question: 'Does Maza Printwala provide same-day delivery?',
    answer: 'Same-day delivery is available for select products and pin codes. Standard delivery takes 3-4 working days.',
    isActive: true,
  },
  {
    question: 'What are the most popular products on Maza Printwala?',
    answer: 'Our most popular products include Visiting Cards, Custom T-shirts, Corporate Gift Sets, and Custom Packaging.',
    isActive: true,
  },
  {
    question: 'Can I order small quantities or single-piece prints?',
    answer: 'Yes, we cater to both bulk orders and single-piece custom printing without any strict minimum order quantities.',
    isActive: true,
  },
  {
    question: 'Does Maza Printwala offer printing solutions for businesses?',
    answer: 'Absolutely! We offer dedicated B2B portal access, volume discounts, and GST invoicing for corporate clients.',
    isActive: true,
  },
  {
    question: 'How can I design my product on Maza Printwala?',
    answer: 'You can upload your own artwork, customize ready-made templates, or hire one of our professional designers.',
    isActive: true,
  },
  {
    question: 'Does Maza Printwala deliver across India?',
    answer: 'Yes, we provide fast and secure pan-India shipping covering over 25,000+ pin codes.',
    isActive: true,
  },
  {
    question: 'What types of document printing services are available?',
    answer: 'We offer colour and B&W printing, spiral binding, hardcover thesis binding, lamination, and project report printing.',
    isActive: true,
  },
  {
    question: 'How can I track my print order?',
    answer: 'Once your order is dispatched, you will receive a tracking link via SMS/WhatsApp, or track it directly from your Account.',
    isActive: true,
  },
];

export const DEFAULT_CONTACT = {
  supportPhone: '+91 7700054984',
  whatsappNumber: '+91 7700054984',
  supportEmail: 'imagemazaprintwala@gmail.com',
  addressLine1: 'Shop No. 4, Commercial Print Hub',
  addressLine1_hi: 'दुकान नं. 4, कमर्शियल प्रिंट हब',
  addressLine1_mr: 'दुकान क्र. 4, कमर्शियल प्रिंट हब',
  addressLine2: 'Market Yard Road',
  addressLine2_hi: 'मार्केट यार्ड रोड',
  addressLine2_mr: 'मार्केट यार्ड रोड',
  city: 'Mumbai',
  city_hi: 'मुंबई',
  city_mr: 'मुंबई',
  state: 'Maharashtra',
  state_hi: 'महाराष्ट्र',
  state_mr: 'महाराष्ट्र',
  pincode: '400001',
  workingHours: 'Mon - Sat: 10:00 AM - 7:00 PM',
  workingHours_hi: 'सोम - शनि: 10:00 पूर्वाह्न - 7:00 अपराह्न',
  workingHours_mr: 'सोम - शनि: सकाळी 10:00 - संध्याकाळी 7:00',
  physicalAddress: '',
  physicalAddress_hi: '',
  physicalAddress_mr: '',
  gstin: '27AAAAA0000A1Z5',
};

export const DEFAULT_POLICIES = {
  privacy: {
    title: 'Privacy & Cookie Policy',
    lastUpdated: 'November 2026',
    body: 'Maza Printwala respects your privacy. We collect only information essential to process your printing orders, ensure timely delivery, and provide customer assistance. We never sell your personal information or shared artwork files.',
  },
  terms: {
    title: 'Terms of Service',
    lastUpdated: 'November 2026',
    body: 'By placing an order on Maza Printwala, you agree that your submitted design files do not infringe upon any third-party copyrights or trademarks. All printed goods undergo strict quality inspection before dispatch.',
  },
  shipping: {
    title: 'Shipping & Delivery Policy',
    lastUpdated: 'November 2026',
    body: 'We deliver pan-India covering over 25,000+ pin codes via premium logistics partners. Standard delivery turnaround is 3 to 5 business days after artwork approval. Express delivery options are available for select metro locations.',
  },
  returns: {
    title: 'Return & Cancellation Policy',
    lastUpdated: 'November 2026',
    body: 'Because custom-printed goods are customized specifically to your specifications, orders cannot be cancelled once print production begins. If you receive merchandise with physical defects, printing errors, or transit damage, contact support within 48 hours for immediate replacement.',
  },
};

export const DEFAULT_CATEGORY_BLOCKS = [
  {
    title: 'Business Essentials',
    title_hi: 'बिजनेस एसेंशियल्स',
    title_mr: 'बिझनेस एसेंशियल्स',
    tiles: [
      { name: 'Visiting Cards', name_hi: 'विजिटिंग कार्ड्स', name_mr: 'व्हिजिटिंग कार्ड्स', img: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262678/maaza-printwala/images/cat_visiting_cards_new_1785478123231.jpg', link: '/visiting-cards', isActive: true },
      { name: 'Notebooks', name_hi: 'नोटबुक्स व डायरी', name_mr: 'नोटबुक्स आणि डायरी', img: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262673/maaza-printwala/images/cat_notebooks_new_1785478132458.jpg', link: '/stationery?sub=notebooks', isActive: true },
      { name: 'Custom Mugs', name_hi: 'कस्टम प्रिंटेड मग्स', name_mr: 'कस्टम प्रिंटेड मग्स', img: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262674/maaza-printwala/images/cat_mugs_new_1785478141544.jpg', link: '/products?search=mug', isActive: true },
      { name: 'Custom Clothing, Bags & Caps', name_hi: 'कस्टम परिधान, बैग और कैप', name_mr: 'सानुकूल कपडे, बॅग्ज आणि टोप्या', img: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262671/maaza-printwala/images/cat_clothing_new_1785478162007.jpg', link: '/products?search=apparel', isActive: true },
    ],
  },
  {
    title: 'Custom Apparel',
    title_hi: 'कस्टम परिधान (Apparel)',
    title_mr: 'सानुकूल कपडे (Apparel)',
    tiles: [
      { name: 'Custom Polo T-shirts', name_hi: 'पोलो टी-शर्ट्स', name_mr: 'पोलो टी-शर्ट्स', img: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262676/maaza-printwala/images/cat_polo_new_1785478171451.jpg', link: '/products?search=polo', isActive: true },
      { name: 'Custom T-shirts', name_hi: 'कॉटन टी-शर्ट्स', name_mr: 'कॉटन टी-शर्ट्स', img: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262677/maaza-printwala/images/cat_tshirt_new_1785478181285.jpg', link: '/products?search=t-shirt', isActive: true },
      { name: 'Custom Formal Shirts', name_hi: 'फॉर्मल शर्ट्स', name_mr: 'फॉर्मल शर्ट्स', img: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262668/maaza-printwala/images/cat_formal_new_1785478190948.jpg', link: '/products?search=apparel', isActive: true },
      { name: 'Caps', name_hi: 'प्रिंटेड कैप्स', name_mr: 'प्रिंटेड टोप्या', img: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262663/maaza-printwala/images/cat_caps_new_1785478209032.jpg', link: '/products?search=cap', isActive: true },
    ],
  },
];

export const DEFAULT_HOME_HEADINGS = {
  bestSellersTitle: 'Best Selling Products',
  bestSellersTitle_hi: 'सबसे ज्यादा बिकने वाले उत्पाद',
  bestSellersTitle_mr: 'सर्वाधिक विक्री होणारी उत्पादने',
  bestSellersSubtitle: 'Most ordered commercial print and merchandise products',
  bestSellersSubtitle_hi: 'व्यावसायिक प्रिंट एवं मर्चेंडाइज़ के सबसे लोकप्रिय उत्पाद',
  bestSellersSubtitle_mr: 'सर्वाधिक लोकप्रिय व्यावसायिक प्रिंट आणि उत्पादने',
  newArrivalsTitle: 'New Arrivals & Fresh Templates',
  newArrivalsTitle_hi: 'नए आगमन और फ्रेश टेम्प्लेट्स',
  newArrivalsTitle_mr: 'नवीन उत्पादने आणि टेम्पलेट्स',
  newArrivalsSubtitle: 'Fresh new templates and products',
  newArrivalsSubtitle_hi: 'ताज़ा नए टेम्प्लेट और डिज़ाइन उत्पाद',
  newArrivalsSubtitle_mr: 'ताजी नवीन टेम्पलेट्स आणि डिझाइन उत्पादने',
  corporateTitle: 'Corporate Essentials & Gifting',
  corporateTitle_hi: 'कॉर्पोरेट एसेंशियल्स और गिफ्टिंग',
  corporateTitle_mr: 'कॉर्पोरेट एसेंशियल्स आणि गिफ्टिंग',
  corporateSubtitle: 'Bulk corporate solutions with custom GST invoicing',
  corporateSubtitle_hi: 'कस्टम GST इनवॉइसिंग के साथ थोक कॉर्पोरेट समाधान',
  corporateSubtitle_mr: 'सानुकूल GST इनव्हॉइसिंगसह कॉर्पोरेट उपाय',
  trendingTitle: 'Trending Print Catalogue',
  trendingTitle_hi: 'ट्रेंडिंग प्रिंट कैटलॉग',
  trendingTitle_mr: 'ट्रेंडिंग प्रिंट कॅटलॉग',
  trendingSubtitle: 'Top rated commercial solutions popular this month',
  trendingSubtitle_hi: 'इस महीने के शीर्ष रेटेड व्यावसायिक समाधान',
  trendingSubtitle_mr: 'या महिन्यातील टॉप रेटेड व्यावसायिक सोल्यूशन्स',
  popularSearchesTitle: 'Popular Searches',
  popularSearchesTitle_hi: 'लोकप्रिय खोजें',
  popularSearchesTitle_mr: 'लोकप्रिय शोध',
  bestSellersCount: 8,
  topPicksCount: 8,
  newArrivalsCount: 8,
  trendingCount: 8,
};

export const DEFAULT_PAYMENTS = {
  enabled: true,
  badges: [
    { id: 'visa', label: 'VISA', label_hi: 'VISA', label_mr: 'VISA', enabled: true },
    { id: 'mc', label: 'Mastercard', label_hi: 'मास्टरकार्ड', label_mr: 'मास्टरकार्ड', enabled: true },
    { id: 'upi', label: 'UPI', label_hi: 'UPI', label_mr: 'UPI', enabled: true },
    { id: 'rupay', label: 'RuPay', label_hi: 'रुपे (RuPay)', label_mr: 'रुपे (RuPay)', enabled: true },
    { id: 'netbanking', label: 'Net Banking', label_hi: 'नेट बैंकिंग', label_mr: 'नेट बँकिंग', enabled: false },
    { id: 'cod', label: 'Cash on Delivery', label_hi: 'कैश ऑन डिलीवरी', label_mr: 'कॅश ऑन डिलिव्हरी', enabled: false },
  ],
};

export const DEFAULT_ABOUT_PAGE = {
  badge: 'About Maza Printwala',
  badge_hi: 'Maza Printwala के बारे में',
  badge_mr: 'Maza Printwala बद्दल',
  title: 'Precision Industrial Printing For Growing Businesses',
  title_hi: 'उद्योग-अग्रणी गुणवत्ता, आधुनिक व्यवसायों के लिए तैयार',
  title_mr: 'उद्योग-अग्रणी गुणवत्ता, आधुनिक व्यवसायांसाठी सज्ज',
  subtitle: 'From bespoke visiting cards to high-volume commercial packaging, we combine German print machinery with seamless digital convenience.',
  subtitle_hi: 'प्रीमियम विजिटिंग कार्ड्स से लेकर हाई-वॉल्यूम पैकेजिंग और कॉर्पोरेट परिधान तक, हम जर्मन प्रिंट तकनीक को डिजिटल सुविधा के साथ जोड़ते हैं।',
  subtitle_mr: 'प्रीमियम व्हिजिटिंग कार्ड्सपासून ते मोठ्या प्रमाणातील पॅकेजिंग आणि कॉर्पोरेट कपड्यांपर्यंत, आम्ही जर्मन तंत्रज्ञानाला डिजिटल सुलभतेशी जोडतो.',
  story: 'Founded with a mission to eliminate print complexity, Maza Printwala empowers brands, creative agencies, and growing startups across India with world-class printing solutions.\n\nOver the years, we have invested continuously in high-precision Heidelberg offset presses, digital foil and spot-UV finishing stations, and direct-to-garment apparel printing facilities.\n\nWhether you need 100 luxury tactile visiting cards or 50,000 corrugated packaging boxes delivered across multiple branch offices, our manual quality inspection and calibrated color management ensure complete satisfaction.',
  story_hi: 'Maza Printwala की शुरुआत एक स्पष्ट उद्देश्य के साथ हुई: भारत के हर छोटे-बड़े व्यवसाय, डिज़ाइन एजेंसी और उद्यम को बिना किसी रुकावट के अंतरराष्ट्रीय स्तर की मुद्रण सेवा उपलब्ध कराना।\n\nवर्षों में हमने आधुनिक 4-कलर और 6-कलर ऑफ़सेट मशीनों, डिजिटल फ़ॉइल और स्पॉट यूवी स्टेशनों और अत्याधुनिक डायरेक्ट-टू-गारमेंट सेटअप में निवेश किया है।\n\nआज चाहे आपको 100 विलासी बिजनेस कार्ड चाहिए हों या 50,000 कॉर्पोरेट पैकेजिंग बॉक्स, हमारी समर्पित टीम रंग सटीकता, समय पर डिलीवरी और पारदर्शी फैक्ट्री दरों की गारंटी देती है।',
  story_mr: 'Maza Printwala ची स्थापना एका स्पष्ट उद्दिष्टाने झाली: भारतातील प्रत्येक व्यवसाय, डिझायनर आणि उद्योगाला आंतरराष्ट्रीय दर्जाची छपाई सेवा सहज उपलब्ध करून देणे.\n\nवर्षानुवर्षे आम्ही आधुनिक ऑफसेट मशिन्स, डिजिटल फॉइल आणि स्पॉट यूव्ही, तसेच अत्याधुनिक डायरेक्ट-टू-गारमेंट युनिट्समध्ये गुंतवणूक केली आहे.\n\nआज तुम्हाला 100 लक्झरी बिझनेस कार्ड्स हवे असोत किंवा 50,000 कॉर्पोरेट बॉक्स, आमची टीम रंग अचूकता आणि वेळेवर वितरणाची खात्री देते.',
  storyImage: 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262678/maaza-printwala/images/cat_visiting_cards_new_1785478123231.jpg',
  stats: [
    { value: '50,000+', label: 'Happy Clients' },
    { value: '1.2M+', label: 'Orders Shipped' },
    { value: '99.8%', label: 'Quality SLA' },
    { value: '25,000+', label: 'Pin Codes Covered' },
  ],
  values: [
    { title: 'Industrial Precision', desc: 'Imported 400+ GSM art cards, calibrated CMYK color curves, and automated die-cutting.' },
    { title: 'Direct Factory Rates', desc: 'Transparent wholesale pricing with no middlemen markups and automated B2B GST invoicing.' },
    { title: 'Fast Pan-India Logistics', desc: 'Insured, door-step delivery across 25,000+ pin codes with live GPS tracking updates.' },
  ],
};

export const DEFAULT_BULK_ENQUIRY = {
  badge: 'B2B & Corporate Printing',
  badge_hi: 'B2B और कॉर्पोरेट प्रिंटिंग',
  badge_mr: 'B2B आणि कॉर्पोरेट छपाई',
  title: 'Volume Printing & Custom Bulk Quotes',
  title_hi: 'थोक मुद्रण एवं कस्टम कॉर्पोरेट कोट्स',
  title_mr: 'मोठ्या प्रमाणावर छपाई आणि सानुकूल कोट्स',
  subtitle: 'Need 1,000+ units, custom dies, bespoke packaging, or unified branch stationery? Get direct factory rates and dedicated account management.',
  subtitle_hi: '1,000+ यूनिट्स, कस्टम डाईज, पैकेजिंग या ब्रांच स्टेशनरी की आवश्यकता है? डायरेक्ट फैक्ट्री दरें और समर्पित खाता प्रबंधन प्राप्त करें।',
  subtitle_mr: '1,000+ युनिट्स, सानुकूल डाइज किंवा ब्रँच स्टेशनरी हवी आहे? थेट फॅक्टरी दर आणि समर्पित मॅनेजर मिळवा.',
  guarantee: '🔒 Strictly confidential. We never share enterprise artwork or contact data.',
  guarantee_hi: '🔒 पूर्णतः गोपनीय। हम आपका व्यावसायिक आर्टवर्क या संपर्क डेटा कभी साझा नहीं करते।',
  guarantee_mr: '🔒 पूर्णपणे गोपनीय. आम्ही तुमची कलाकृती किंवा संपर्क डेटा कधीही शेअर करत नाही.',
  buttonText: 'Submit Commercial Quote',
  buttonText_hi: 'व्यावसायिक कोटेशन सबमिट करें',
  buttonText_mr: 'व्यावसायिक कोटेशन सादर करा',
  benefits: [
    { title: 'Wholesale Tier Rates', desc: 'Up to 45% discount on high volume enterprise contracts.', type: 'sparkles' },
    { title: 'Complimentary Proofing', desc: 'Physical hardcopy or digital press proof before full production run.', type: 'shield' },
    { title: '24h Turnaround SLA', desc: 'Dedicated print specialist responds with tailored quotation in 24 hours.', type: 'clock' },
  ],
};

export const DEFAULT_PAGE_META = {
  home: {
    title: 'Maza Printwala | Online Printing Services & Custom Merchandise India',
    title_hi: 'Maza Printwala | ऑनलाइन प्रिंटिंग सेवाएं और कस्टम मर्चेंडाइज',
    title_mr: 'Maza Printwala | ऑनलाइन प्रिंटिंग सेवा आणि सानुकूल उत्पादने',
    description: 'Order custom business cards, t-shirts, packaging boxes, mugs, and corporate stationery online with fast Pan-India delivery.',
    description_hi: 'विजिटिंग कार्ड, टी-शर्ट, पैकेजिंग बॉक्स, मग और कॉर्पोरेट स्टेशनरी ऑनलाइन ऑर्डर करें तेज अखिल भारतीय डिलीवरी के साथ।',
    description_mr: 'व्हिजिटिंग कार्ड, टी-शर्ट, पॅकेजिंग बॉक्सेस, मग आणि स्टेशनरी ऑनलाइन ऑर्डर करा जलद अखिल भारतीय डिलिव्हरीसह.',
    keywords: 'printing services, visiting cards, custom tshirts, mug printing, packaging boxes, mumbai print',
    keywords_hi: 'प्रिंटिंग सेवाएं, विजिटिंग कार्ड, कस्टम टीशर्ट, मग प्रिंटिंग, पैकेजिंग बॉक्स',
    keywords_mr: 'प्रिंटिंग सेवा, व्हिजिटिंग कार्ड, सानुकूल टीशर्ट, मग प्रिंटिंग, पॅकेजिंग बॉक्स',
    ogImage: '',
  },
  about: {
    title: 'About Us | Maza Printwala - Crafting Quality Prints Since 2018',
    title_hi: 'हमारे बारे में | Maza Printwala - 2018 से गुणवत्तापूर्ण मुद्रण',
    title_mr: 'आमच्याबद्दल | Maza Printwala - 2018 पासून दर्जेदार छपाई',
    description: 'Learn about Maza Printwala print manufacturing, Heidelberg press infrastructure, and B2B corporate print capabilities.',
    description_hi: 'Maza Printwala की प्रिंट निर्माण क्षमता, हाइडेलबर्ग प्रेस इंफ्रास्ट्रक्चर और B2B कॉर्पोरेट प्रिंट समाधानों के बारे में जानें।',
    description_mr: 'Maza Printwala ची छपाई क्षमता, हायडेलबर्ग प्रेस पायाभूत सुविधा आणि B2B कॉर्पोरेट प्रिंट सोल्यूशन्सबद्दल जाणून घ्या.',
    keywords: 'about maza printwala, print factory mumbai, offset printing india',
    keywords_hi: 'माझा प्रिंटवाला, प्रिंट फैक्ट्री मुंबई, ऑफसेट प्रिंटिंग भारत',
    keywords_mr: 'माझा प्रिंटवाला, प्रिंट फॅक्टरी मुंबई, ऑफसेट प्रिंटिंग भारत',
    ogImage: '',
  },
  bulk: {
    title: 'B2B Volume & Bulk Printing Quotes | Maza Printwala',
    title_hi: 'B2B थोक प्रिंटिंग कोट्स | Maza Printwala',
    title_mr: 'B2B मोठ्या प्रमाणावर छपाई कोट्स | Maza Printwala',
    description: 'Get factory-direct wholesale quotes for volume printing orders above 1,000 units with dedicated GST invoicing.',
    description_hi: '1,000 से अधिक यूनिट्स के वॉल्यूम प्रिंटिंग ऑर्डर्स के लिए समर्पित GST इनवॉइसिंग के साथ डायरेक्ट फैक्ट्री कोट्स प्राप्त करें।',
    description_mr: '1,000 पेक्षा जास्त युनिट्सच्या मोठ्या ऑर्डर्ससाठी समर्पित GST इनव्हॉइसिंगसह थेट फॅक्टरी कोट्स मिळवा.',
    keywords: 'bulk printing, wholesale visiting cards, b2b print orders, corporate gifts bulk',
    keywords_hi: 'थोक प्रिंटिंग, व्यावसायिक विजिटिंग कार्ड, कॉर्पोरेट गिफ्ट्स थोक',
    keywords_mr: 'मोठ्या प्रमाणावर छपाई, व्हिजिटिंग कार्ड्स, कॉर्पोरेट भेटवस्तू',
    ogImage: '',
  },
  policies: {
    title: 'Policies & Customer Service | Maza Printwala',
    title_hi: 'नीतियां और ग्राहक सेवा | Maza Printwala',
    title_mr: 'धोरणे आणि ग्राहक सेवा | Maza Printwala',
    description: 'Review our shipping terms, reprint guarantees, privacy protection, and terms of service.',
    description_hi: 'हमारी शिपिंग शर्तें, पुनर्मुद्रण गारंटी, गोपनीयता सुरक्षा और सेवा की शर्तें पढ़ें।',
    description_mr: 'आमच्या शिपिंग अटी, पुनर्छपाई हमी, गोपनीयता संरक्षण आणि सेवा अटी तपासा.',
    keywords: 'printwala policies, terms of service, shipping policy, privacy',
    keywords_hi: 'प्रिंटवाला नीतियां, सेवा की शर्तें, शिपिंग नीति, गोपनीयता',
    keywords_mr: 'प्रिंटवाला धोरणे, सेवा अटी, शिपिंग धोरण, गोपनीयता',
    ogImage: '',
  },
};

export const DEFAULT_NAVIGATION_MENU = {
  orderedSlugs: [
    'visiting-cards',
    'stationery',
    'custom-apparel',
    'marketing-materials',
    'packaging-boxes',
    'corporate-gifts',
    'photo-gifts',
    'stickers-labels',
  ],
  hiddenSlugs: [],
  labels: {},
  customLinks: [
    {
      label: 'Bulk Enquiry',
      label_hi: 'थोक पूछताछ',
      label_mr: 'मोठी मागणी',
      href: '/bulk-enquiry',
      badge: 'Hot',
      badge_hi: 'हॉट',
      badge_mr: 'हॉट',
      enabled: true,
    },
    {
      label: 'About Us',
      label_hi: 'हमारे बारे में',
      label_mr: 'आमच्याबद्दल',
      href: '/about',
      badge: '',
      badge_hi: '',
      badge_mr: '',
      enabled: true,
    },
  ],
};
