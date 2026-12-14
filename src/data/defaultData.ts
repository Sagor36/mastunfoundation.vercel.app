import type {
  ActivityPhoto,
  DonationCategory,
  NewsItem,
  Project,
  SiteSettings,
  VideoItem,
} from '../types.ts';

export const GENERATED_GALLERY_ASSETS = [
  {
    label: 'Food Package Donation Handover',
    url: '/src/assets/images/donate_food_packages_1797251264555.jpg',
  },
  {
    label: 'Community Charity Box Contribution',
    url: '/src/assets/images/donate_charity_box_1797251263731.jpg',
  },
  {
    label: 'School Bag & Book Donation',
    url: '/src/assets/images/donate_school_supplies_1797251265061.jpg',
  },
  {
    label: 'Winter Blanket Donation Drive',
    url: '/src/assets/images/donate_winter_blankets_1797251264956.jpg',
  },
  {
    label: 'Medical Aid Supply Donation',
    url: '/src/assets/images/donate_medical_aid_1797251264693.jpg',
  },
  {
    label: 'Hot Meal Box Distribution',
    url: '/src/assets/images/donate_iftar_meals_1797251264709.jpg',
  },
  {
    label: 'Humanitarian Ambulance & Relief Team',
    url: '/src/assets/images/hero_humanitarian_service_1797191260302.jpg',
  },
  {
    label: 'Education Support Classroom',
    url: '/src/assets/images/project_education_students_1797191260146.jpg',
  },
  {
    label: 'Community Shelter & Orphan Complex',
    url: '/src/assets/images/project_shelter_complex_1797191260817.jpg',
  },
  {
    label: 'Tree Plantation & Climate Action',
    url: '/src/assets/images/project_tree_sapling_1797191260776.jpg',
  },
  {
    label: 'Community Kitchen Meal Distribution',
    url: '/src/assets/images/story_community_meals_1797191260554.jpg',
  },
  {
    label: 'Partnership & Foundation Conference',
    url: '/src/assets/images/news_charity_signing_1797191262170.jpg',
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  orgNameBn: 'মাস্তুন ফাউন্ডেশন',
  orgNameEn: 'MASTUN Foundation',
  orgDescriptionBn:
    'মাস্তুন ফাউন্ডেশন একটি অলাভজনক দাতব্য সংস্থা, যা ২০১২ সাল থেকে মানবতার কল্যাণে নিরলসভাবে কাজ করে যাচ্ছে। (ডেমো পোর্টাল)',
  orgDescriptionEn:
    'MASTUN Foundation is a non-profit charitable organization working for humanity since 2012. (Demo Portal)',
  addressBn: '৭/সি, আল আমিন টাওয়ার (লেভেল ১), ব্লক ডি, লালমাটিয়া, ঢাকা ১২০৭',
  addressEn: '7/C, Al Amin Tower (Level 1), Block D, Lalmatia, Dhaka 1207',
  phone: '+880 1402-899185',
  email: 'mastunfoundation@gmail.com',
  facebookUrl: '',
  youtubeUrl: '',
  whatsappNumber: '+880 1402-899185',
  bkashNumber: '01700-000000',
  bkashAccountType: 'Personal',
  bkashInstructionsBn:
    '১. আপনার বিকাশ অ্যাপ ওপেন করুন অথবা *247# ডায়াল করুন।\n২. "Send Money" (সেন্ড মানি) অপশন নির্বাচন করুন।\n৩. উপরে প্রদর্শিত কনফিগারকৃত বিকাশ নম্বরটি লিখুন এবং সঠিক অনুদানের পরিমাণ দিন।\n৪. আপনার বিকাশ পিন দিয়ে লেনদেন সম্পন্ন করুন (এই ওয়েবসাইটে কখনোই পিন বা ওটিপি দিবেন না)।\n৫. বিকাশ থেকে প্রাপ্ত Transaction ID (TrxID) নিচের ঘরে লিখে জমা দিন।',
  bkashInstructionsEn:
    '1. Open your bKash App or dial *247#.\n2. Select the "Send Money" option.\n3. Enter the configured bKash number shown above and the exact donation amount.\n4. Complete the transfer on your bKash app (NEVER enter your PIN or OTP on this website).\n5. Copy the Transaction ID (TrxID) from your bKash confirmation SMS and submit it below.',
};

export const DEFAULT_CATEGORIES: DonationCategory[] = [
  {
    id: 'cat-education',
    nameBn: 'শিক্ষা সহায়তা',
    nameEn: 'Education Support',
    descriptionBn: 'সুবিধাবঞ্চিত শিশুদের স্কুল ব্যাগ, বই, খাতা ও শিক্ষা বৃত্তি তহবিল।',
    active: true,
    order: 1,
  },
  {
    id: 'cat-sadaqah',
    nameBn: 'সাদাকা তহবিল',
    nameEn: 'Sadaqah Fund',
    descriptionBn: 'দৈনন্দিন মানবিক সহায়তা, খাদ্য বিতরণ ও জরুরি চিকিৎসা তহবিল।',
    active: true,
    order: 2,
  },
  {
    id: 'cat-permanent-sadaqah',
    nameBn: 'সাদাকার স্থায়ী তহবিল',
    nameEn: 'Permanent Sadaqah Fund',
    descriptionBn: 'এতিমখানা, আশ্রয়কেন্দ্র ও দীর্ঘমেয়াদী জনকল্যাণমূলক অবকাঠামো উন্নয়ন।',
    active: true,
    order: 3,
  },
  {
    id: 'cat-zakat',
    nameBn: 'যাকাত তহবিল',
    nameEn: 'Zakat Fund',
    descriptionBn: 'শরীয়াহসম্মতভাবে স্বাবলম্বী প্রকল্প ও দারিদ্র্য বিমোচন সহায়তা।',
    active: true,
    order: 4,
  },
  {
    id: 'cat-mehman-khana',
    nameBn: 'মেহমানখানা খাদ্য তহবিল',
    nameEn: 'Mehman Khana Food Fund',
    descriptionBn: 'অসহায় ও পথশিশুদের জন্য নিয়মিত পুষ্টিকর খাবার আয়োজন (ডেমো বিভাগ)।',
    active: true,
    order: 5,
  },
  {
    id: 'cat-tree-plantation',
    nameBn: 'বৃক্ষরোপণ ও জরুরি ত্রাণ',
    nameEn: 'Tree Plantation & Relief',
    descriptionBn: 'পরিবেশ সুরক্ষা ও দুর্যোগকালীন জরুরি সহায়তা কার্যক্রম।',
    active: true,
    order: 6,
  },
];

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'proj-education',
    titleBn: 'শিক্ষা সহায়তা',
    titleEn: 'Education Support',
    descriptionBn:
      'সুবিধাবঞ্চিত ও এতিম শিশুদের নিয়মিত বিদ্যালয়ে উপস্থিতি নিশ্চিত করতে বই, খাতা, স্কুল ড্রেস এবং মাসিক শিক্ষা উপবৃত্তি প্রদানের জন্য পরিচালিত একটি নমুনা মানবিক কর্মসূচি।',
    descriptionEn:
      'A sample humanitarian program dedicated to providing textbooks, school uniforms, supplies, and educational stipends to underserved children.',
    imageUrl: '/src/assets/images/project_education_students_1797191260146.jpg',
    categoryId: 'cat-education',
    order: 1,
    isDemo: true,
  },
  {
    id: 'proj-sadaqah',
    titleBn: 'সাদাকা তহবিল',
    titleEn: 'Sadaqah Fund',
    descriptionBn:
      'সাদাকা তহবিলের মাধ্যমে প্রতিদিন অসহায়, শ্রমজীবী ও ছিন্নমূল মানুষের জন্য পুষ্টিকর খাবার, বিশুদ্ধ পানি এবং জরুরি মানবিক সহায়তা কার্যক্রম পরিচালনা করা হয়।',
    descriptionEn:
      'Through the Sadaqah Fund, daily nutritious meals, clean water, and urgent humanitarian support are organized for vulnerable families.',
    imageUrl: '/src/assets/images/story_community_meals_1797191260554.jpg',
    categoryId: 'cat-sadaqah',
    order: 2,
    isDemo: true,
  },
  {
    id: 'proj-permanent-sadaqah',
    titleBn: 'সাদাকার স্থায়ী তহবিল',
    titleEn: 'Permanent Sadaqah Fund',
    descriptionBn:
      'এতিম শিশু ও অসহায় প্রবীণদের নিরাপদ আবাসন, কারিগরি প্রশিক্ষণ ও মাস্তুন শেল্টারহোম কমপ্লেক্সের মতো স্থায়ী সাদাকায়ে জারিয়াহ প্রকল্প গড়ে তোলার উদ্যোগ।',
    descriptionEn:
      'Building sustainable Sadaqah Jariyah infrastructure including community shelters, vocational training centers, and orphan care complexes.',
    imageUrl: '/src/assets/images/project_shelter_complex_1797191260817.jpg',
    categoryId: 'cat-permanent-sadaqah',
    order: 3,
    isDemo: true,
  },
  {
    id: 'proj-tree-plantation',
    titleBn: 'বৃক্ষরোপণ ও পরিবেশ তহবিল',
    titleEn: 'Tree Plantation Fund',
    descriptionBn:
      'জলবায়ু পরিবর্তনের ঝুঁকি মোকাবিলায় গ্রাম ও শহরের শিক্ষা প্রতিষ্ঠান এবং সড়কের পাশে ফলদ ও বনজ বৃক্ষরোপণ কর্মসূচি (নমুনা প্রকল্প)।',
    descriptionEn:
      'Community tree plantation and green campus initiative across schools and climate-vulnerable districts (sample project).',
    imageUrl: '/src/assets/images/project_tree_sapling_1797191260776.jpg',
    categoryId: 'cat-tree-plantation',
    order: 4,
    isDemo: true,
  },
  {
    id: 'proj-ambulance',
    titleBn: 'মানবিক অ্যাম্বুলেন্স ও জরুরি সেবা',
    titleEn: 'Humanitarian Ambulance Service',
    descriptionBn:
      'অসহায় রোগী পরিবহন এবং মর্যাদাপূর্ণ শেষ বিদায় সহায়তার জন্য স্বেচ্ছাসেবী অ্যাম্বুলেন্স ও জরুরি সহায়তা নেটওয়ার্ক।',
    descriptionEn:
      'Volunteer ambulance and dignified emergency community transport network for underserved families.',
    imageUrl: '/src/assets/images/hero_humanitarian_service_1797191260302.jpg',
    categoryId: 'cat-sadaqah',
    order: 5,
    isDemo: true,
  },
  {
    id: 'proj-partnership',
    titleBn: 'স্বাবলম্বী যাকাত কর্মসূচি',
    titleEn: 'Self-Reliance Zakat Program',
    descriptionBn:
      'যাকাত তহবিলের সহায়তায় কর্মসংস্থান সৃষ্টি, সেলাই মেশিন ও ক্ষুদ্র ব্যবসার উপকরণ বিতরণের মাধ্যমে পরিবারকে স্বাবলম্বী করার নমুনা উদ্যোগ।',
    descriptionEn:
      'Sample livelihood and small-enterprise support initiative empowering vulnerable households toward lasting self-reliance.',
    imageUrl: '/src/assets/images/news_charity_signing_1797191262170.jpg',
    categoryId: 'cat-zakat',
    order: 6,
    isDemo: true,
  },
];

export const DEFAULT_NEWS: NewsItem[] = [
  {
    id: 'story-1',
    type: 'story',
    titleBn: 'নমুনা গল্প: কমিউনিটি মেহমানখানায় প্রতিদিন পুষ্টিকর খাবারের আয়োজন',
    titleEn: 'Sample Story: Daily Nutritious Meal Program at Community Kitchen',
    summaryBn:
      'এটি একটি নমুনা প্রতিবেদন। সুবিধাবঞ্চিত মানুষ ও পথশিশুদের জন্য কমিউনিটি মেহমানখানা কীভাবে পরিচালিত হয় তার একটি ডেমো বিবরণ।',
    summaryEn:
      'This is a sample/demo story illustrating how community meal distributions are coordinated for underserved residents.',
    contentBn:
      'নোট: এটি ওয়েবসাইট প্রদর্শনের জন্য একটি নমুনা প্রতিবেদন (Sample Demo Story)।\n\nঢাকার বিভিন্ন পয়েন্টে অসহায়, শ্রমজীবী ও পথশিশুদের মাঝে স্বাস্থ্যকর ও পুষ্টিকর খাবার পৌঁছে দেওয়ার লক্ষ্যে কমিউনিটি মেহমানখানা উদ্যোগটি পরিকল্পিত হয়েছে। স্বেচ্ছাসেবক দল প্রতিদিন নির্ধারিত সময়ে পরিচ্ছন্ন পরিবেশে খাবার প্রস্তুত ও বিতরণ তদারকি করেন।\n\nঅ্যাডমিন ড্যাশবোর্ড থেকে যাচাইকৃত বাস্তব প্রতিবেদন প্রকাশ না করা পর্যন্ত এখানে নমুনা তথ্য প্রদর্শিত হচ্ছে।',
    contentEn:
      'Note: This is a clearly labeled sample story for preview purposes.\n\nThe Community Kitchen initiative demonstrates how volunteers coordinate daily warm meal boxes in a hygienic and dignified setting. Replace this sample item from the Admin Dashboard once verified field reports are ready to publish.',
    imageUrl: '/src/assets/images/story_community_meals_1797191260554.jpg',
    publishedDate: '২০২৬-১২-০১',
    isDemo: true,
    order: 1,
  },
  {
    id: 'story-2',
    type: 'story',
    titleBn: 'নমুনা গল্প: শিক্ষা উপকরণ ও স্কুল ব্যাগ বিতরণ কর্মসূচি',
    titleEn: 'Sample Story: School Kits & Textbook Support Initiative',
    summaryBn:
      'নমুনা বিবরণ: সুবিধাবঞ্চিত শিক্ষার্থীদের পড়াশোনা অব্যাহত রাখতে নতুন বই, খাতা ও স্কুল ব্যাগ সহায়তার মডেল কার্যক্রম।',
    summaryEn:
      'Sample overview: Supporting primary students with textbooks, notebooks, and school backpacks to prevent dropouts.',
    contentBn:
      'নোট: এটি একটি নমুনা প্রতিবেদন (Sample Story)।\n\nঅর্থনৈতিক সীমাবদ্ধতার কারণে যেন কোনো শিশুর শিক্ষাজীবন থেমে না যায়, সে উদ্দেশ্যে মাস্তুন ফাউন্ডেশনের শিক্ষা সহায়তা প্রকল্পের অধীনে শিক্ষার্থীদের প্রয়োজনীয় শিক্ষা সামগ্রী ও পরামর্শ সহায়তা প্রদানের উদ্যোগ নেওয়া হয়।\n\nপ্রকৃত মাঠপর্যায়ের তথ্য ও ছবি অ্যাডমিন প্যানেল থেকে যুক্ত করা যাবে।',
    contentEn:
      'Note: This is a sample demonstration article.\n\nDesigned to illustrate the Education Support program workflow, this sample story highlights how school kits and mentoring help children stay enrolled. Verified updates can be published anytime via the Admin Dashboard.',
    imageUrl: '/src/assets/images/project_education_students_1797191260146.jpg',
    publishedDate: '২০২৬-১১-২৪',
    isDemo: true,
    order: 2,
  },
  {
    id: 'story-3',
    type: 'story',
    titleBn: 'নমুনা গল্প: সবুজ ভবিষ্যতের লক্ষ্যে কমিউনিটি বৃক্ষরোপণ উদ্যোগ',
    titleEn: 'Sample Story: Community Tree Plantation for Climate Resilience',
    summaryBn:
      'নমুনা প্রতিবেদন: স্থানীয় স্বেচ্ছাসেবকদের অংশগ্রহণে পরিবেশ সুরক্ষা ও সবুজায়ন কার্যক্রমের একটি প্রদর্শনী বিবরণ।',
    summaryEn:
      'Sample report: Engaging local youth volunteers in neighborhood tree planting and environmental stewardship.',
    contentBn:
      'নোট: এটি একটি নমুনা প্রতিবেদন (Sample Story)।\n\nজলবায়ু পরিবর্তনের বিরূপ প্রভাব মোকাবিলা এবং টেকসই পরিবেশ গড়ে তুলতে স্থানীয় স্কুল ও কমিউনিটি প্রাঙ্গণে চারাগাছ রোপণ ও পরিচর্যার নমুনা উদ্যোগ।\n\nবাস্তব পরিসংখ্যান ও যাচাইকৃত ছবি অ্যাডমিন প্যানেলের মাধ্যমে আপডেট করা যাবে।',
    contentEn:
      'Note: Sample demonstration story.\n\nThis sample entry showcases community-led sapling plantation and care programs. Administrators can publish verified updates and real documentation directly from the Admin Dashboard.',
    imageUrl: '/src/assets/images/project_tree_sapling_1797191260776.jpg',
    publishedDate: '২০২৬-১১-১৫',
    isDemo: true,
    order: 3,
  },
  {
    id: 'story-4',
    type: 'story',
    titleBn: 'নমুনা গল্প: শেল্টারহোম ও স্থায়ী মানবিক কেন্দ্রের পরিকল্পনা',
    titleEn: 'Sample Story: Community Shelter Complex Blueprint',
    summaryBn:
      'নমুনা বিবরণ: এতিম ও আশ্রয়হীনদের জন্য নিরাপদ আবাসন ও প্রশিক্ষণ কেন্দ্রের কাঠামোগত পরিচিতি।',
    summaryEn:
      'Sample overview: Architectural and program overview of a dedicated community shelter and training center.',
    contentBn:
      'নোট: এটি একটি নমুনা প্রতিবেদন (Sample Story)।\n\nসাদাকার স্থায়ী তহবিলের মাধ্যমে দীর্ঘমেয়াদী আবাসন ও কারিগরি দক্ষতা উন্নয়নের একটি মডেল কাঠামো এখানে উপস্থাপন করা হয়েছে।',
    contentEn:
      'Note: Sample demonstration story.\n\nPresents the structural concept for long-term shelter and vocational training supported by the Permanent Sadaqah Fund.',
    imageUrl: '/src/assets/images/project_shelter_complex_1797191260817.jpg',
    publishedDate: '২০২৬-১১-০৫',
    isDemo: true,
    order: 4,
  },
  {
    id: 'mnews-1',
    type: 'mastul_news',
    titleBn: 'নমুনা সংবাদ: মানবিক সহায়তা সম্প্রসারণে প্রাতিষ্ঠানিক অংশীদারিত্ব চুক্তি',
    titleEn: 'Sample News: Institutional Partnership for Humanitarian Outreach',
    summaryBn:
      'নমুনা সংবাদ বিবরণ: সামাজিক কল্যাণ ও মানবিক কার্যক্রম সমন্বয়ের লক্ষ্যে আয়োজিত এক মতবিনিময় ও সমঝোতা সভার প্রদর্শনী প্রতিবেদন।',
    summaryEn:
      'Sample press release: Overview of a collaborative partnership meeting to strengthen community welfare programs.',
    contentBn:
      'নোট: এটি একটি নমুনা সংবাদ (Sample Demo News)।\n\nযৌথ সামাজিক উদ্যোগ, স্বচ্ছ অনুদান ব্যবস্থাপনা এবং স্বেচ্ছাসেবী নেটওয়ার্ক শক্তিশালী করার বিষয়ে অংশীদার প্রতিনিধিদের সাথে আলোচনার নমুনা প্রতিবেদন। যাচাইকৃত প্রেস রিলিজ অ্যাডমিন ড্যাশবোর্ড থেকে যুক্ত করা যাবে।',
    contentEn:
      'Note: This is a sample press item for website layout demonstration.\n\nVerified institutional announcements and press coverage can be added and edited directly through the Admin Dashboard.',
    imageUrl: '/src/assets/images/news_charity_signing_1797191262170.jpg',
    publishedDate: '২০২৬-১২-০৪',
    isDemo: true,
    order: 1,
  },
  {
    id: 'mnews-2',
    type: 'mastul_news',
    titleBn: 'নমুনা সংবাদ: জরুরি অ্যাম্বুলেন্স ও মানবিক পরিবহন সেবা আপডেট',
    titleEn: 'Sample News: Community Ambulance & Emergency Transport Network',
    summaryBn:
      'নমুনা সংবাদ বিবরণ: জরুরি চিকিৎসাসেবা ও মানবিক পরিবহনে স্বেচ্ছাসেবী অ্যাম্বুলেন্স সমন্বয় সংক্রান্ত ডেমো তথ্য।',
    summaryEn:
      'Sample press item: Coordinating volunteer emergency transport and humanitarian assistance services.',
    contentBn:
      'নোট: এটি একটি নমুনা সংবাদ (Sample Demo News)।\n\nঢাকা ও পার্শ্ববর্তী এলাকায় জরুরি মানবিক সহায়তা ও রোগী পরিবহনে সমন্বিত হেল্পলাইন ও স্বেচ্ছাসেবী প্রস্তুতি বিষয়ক প্রদর্শনী প্রতিবেদন।',
    contentEn:
      'Note: Sample demo news.\n\nHighlights volunteer readiness and emergency transport coordination. Replace with verified operational announcements in Admin.',
    imageUrl: '/src/assets/images/hero_humanitarian_service_1797191260302.jpg',
    publishedDate: '২০২৬-১১-২৮',
    isDemo: true,
    order: 2,
  },
  {
    id: 'mnews-3',
    type: 'mastul_news',
    titleBn: 'নমুনা সংবাদ: শীতকালীন মানবিক প্রস্তুতি ও স্বেচ্ছাসেবক সম্মেলন',
    titleEn: 'Sample News: Seasonal Preparedness & Volunteer Orientation',
    summaryBn:
      'নমুনা সংবাদ বিবরণ: আসন্ন মৌসুমি মানবিক কার্যক্রমের জন্য নতুন স্বেচ্ছাসেবকদের প্রশিক্ষণ ও কর্মশালা সংক্রান্ত ডেমো প্রতিবেদন।',
    summaryEn:
      'Sample press item: Orientation workshop preparing community volunteers for seasonal relief outreach.',
    contentBn:
      'নোট: এটি একটি নমুনা সংবাদ (Sample Demo News)।\n\nস্বেচ্ছাসেবকদের মাঠপর্যায়ের সমন্বয়, স্বচ্ছ হিসাবরক্ষণ এবং মানবিক শিষ্টাচার বিষয়ক প্রশিক্ষণ কর্মশালার নমুনা সংবাদ।',
    contentEn:
      'Note: Sample demo news.\n\nDescribes a sample volunteer training workshop focused on ethical outreach and transparent field reporting.',
    imageUrl: '/src/assets/images/story_community_meals_1797191260554.jpg',
    publishedDate: '২০২৬-১১-১৮',
    isDemo: true,
    order: 3,
  },
  {
    id: 'mnews-4',
    type: 'mastul_news',
    titleBn: 'নমুনা সংবাদ: শিক্ষা ও দক্ষতা উন্নয়ন বার্ষিক পর্যালোচনা সভা',
    titleEn: 'Sample News: Annual Education & Skills Program Review',
    summaryBn:
      'নমুনা সংবাদ বিবরণ: শিক্ষা সহায়তা প্রকল্পের পাঠ্যক্রম ও আগামী বছরের কর্মপরিকল্পনা সংক্রান্ত নমুনা বুলেটিন।',
    summaryEn:
      'Sample bulletin: Reviewing curriculum support and next year’s community education roadmap.',
    contentBn:
      'নোট: এটি একটি নমুনা সংবাদ (Sample Demo News)।\n\nনতুন শিক্ষাবর্ষে শিক্ষার্থীদের উপকরণ ও বৃত্তি সমন্বয়ের নমুনা কর্মপরিকল্পনা।',
    contentEn:
      'Note: Sample demo news.\n\nCovers sample planning milestones for the upcoming academic support cycle.',
    imageUrl: '/src/assets/images/project_education_students_1797191260146.jpg',
    publishedDate: '২০২৬-১১-০২',
    isDemo: true,
    order: 4,
  },
];

export const DEFAULT_ACTIVITY_PHOTOS: ActivityPhoto[] = [
  {
    id: 'act-1',
    imageUrl: '/src/assets/images/donate_charity_box_1797251263731.jpg',
    titleBn: 'মানবিক তহবিলে সরাসরি অনুদান প্রদান',
    titleEn: 'Direct Community Charity Box Contribution',
    descriptionBn: 'দাতা ও শুভানুধ্যায়ীদের স্বতঃস্ফূর্ত অনুদানের মাধ্যমে মানবিক কার্যক্রম পরিচালিত হচ্ছে।',
    descriptionEn: 'Generous community contributions supporting local humanitarian relief.',
    order: 1,
  },
  {
    id: 'act-2',
    imageUrl: '/src/assets/images/donate_food_packages_1797251264555.jpg',
    titleBn: 'পরিবারের মাঝে খাদ্যসামগ্রী ও চাল বিতরণ',
    titleEn: 'Grocery & Rice Food Package Handover',
    descriptionBn: 'অসহায় ও নিম্ন-আয়ের পরিবারের হাতে নিত্যপ্রয়োজনীয় খাদ্যপণ্য তুলে দেওয়া হচ্ছে।',
    descriptionEn: 'Volunteers handing over essential rice and grocery donation bags to families.',
    order: 2,
  },
  {
    id: 'act-3',
    imageUrl: '/src/assets/images/donate_school_supplies_1797251265061.jpg',
    titleBn: 'শিক্ষার্থীদের মাঝে স্কুল ব্যাগ ও বই দান',
    titleEn: 'School Backpack & Textbook Donation',
    descriptionBn: 'সুবিধাবঞ্চিত শিশুদের পড়াশোনায় উৎসাহ দিতে নতুন স্কুল ব্যাগ ও শিক্ষা উপকরণ প্রদান।',
    descriptionEn: 'Donors presenting school backpacks and textbooks to smiling students.',
    order: 3,
  },
  {
    id: 'act-4',
    imageUrl: '/src/assets/images/donate_winter_blankets_1797251264956.jpg',
    titleBn: 'শীতার্ত প্রবীণদের মাঝে কম্বল বিতরণ',
    titleEn: 'Winter Blanket Donation to Elders',
    descriptionBn: 'শীতের তীব্রতায় গ্রামীণ এলাকার অসহায় ও প্রবীণ মানুষদের মাঝে উষ্ণ কম্বল হস্তান্তর।',
    descriptionEn: 'Warm winter blankets donated to elderly community members in rural areas.',
    order: 4,
  },
  {
    id: 'act-5',
    imageUrl: '/src/assets/images/donate_medical_aid_1797251264693.jpg',
    titleBn: 'গ্রামীণ স্বাস্থ্যসেবায় চিকিৎসা সামগ্রী দান',
    titleEn: 'Medical Kit & Healthcare Supply Donation',
    descriptionBn: 'প্রয়োজনীয় ওষুধ ও প্রাথমিক চিকিৎসা সামগ্রী কমিউনিটি স্বাস্থ্যকেন্দ্রে হস্তান্তর।',
    descriptionEn: 'Essential medicine and first-aid cartons donated to a community clinic.',
    order: 5,
  },
  {
    id: 'act-6',
    imageUrl: '/src/assets/images/donate_iftar_meals_1797251264709.jpg',
    titleBn: 'মেহমানখানায় গরম খাবার ও পানি বিতরণ',
    titleEn: 'Warm Meal Box & Water Distribution',
    descriptionBn: 'স্বেচ্ছাসেবীদের মাধ্যমে অসহায় মানুষের হাতে পুষ্টিকর খাবারের প্যাকেট তুলে দেওয়া হচ্ছে।',
    descriptionEn: 'Volunteers distributing warm meal boxes and clean drinking water.',
    order: 6,
  },
];

export const DEFAULT_VIDEOS: VideoItem[] = [];
