require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Store = require('../models/Store');
const Product = require('../models/Product');
const Review = require('../models/Review');

const sampleStores = [
  {
    name: 'Şifa Merkez Eczanesi',
    address: 'Atatürk Bulvarı No: 42',
    city: 'Ankara',
    phone: '+90 312 418 10 20',
    rating: 4.9,
    workingHours: '08:30 - 22:00',
    isOpen: true,
    location: { type: 'Point', coordinates: [32.8541, 39.9208] },
  },
  {
    name: 'Boğaziçi Eczanesi',
    address: 'İstiklal Caddesi No: 118',
    city: 'İstanbul',
    phone: '+90 212 245 30 40',
    rating: 4.8,
    workingHours: '09:00 - 21:00',
    isOpen: true,
    location: { type: 'Point', coordinates: [28.9784, 41.0336] },
  },
  {
    name: 'Ege Yaşam Eczanesi',
    address: 'Alsancak Kıbrıs Şehitleri Cad. No: 75',
    city: 'İzmir',
    phone: '+90 232 421 55 60',
    rating: 4.7,
    workingHours: '08:30 - 21:30',
    isOpen: true,
    location: { type: 'Point', coordinates: [27.1428, 38.4362] },
  },
  {
    name: 'Kadıköy Sağlık Eczanesi',
    address: 'Bahariye Caddesi No: 34',
    city: 'İstanbul',
    phone: '+90 216 336 12 18',
    rating: 4.6,
    workingHours: '09:00 - 20:00',
    isOpen: true,
    location: { type: 'Point', coordinates: [29.0289, 40.9885] },
  },
  {
    name: 'Çankaya Nova Eczanesi',
    address: 'Tunalı Hilmi Caddesi No: 88',
    city: 'Ankara',
    phone: '+90 312 466 78 90',
    rating: 4.8,
    workingHours: '09:00 - 22:00',
    isOpen: true,
    location: { type: 'Point', coordinates: [32.8617, 39.9035] },
  },
  {
    name: 'Nilüfer Park Eczanesi',
    address: 'Fatih Sultan Mehmet Bulvarı No: 21',
    city: 'Bursa',
    phone: '+90 224 249 33 11',
    rating: 4.5,
    workingHours: '09:00 - 20:00',
    isOpen: true,
    location: { type: 'Point', coordinates: [28.9833, 40.2141] },
  },
  {
    name: 'Akdeniz Eczanesi',
    address: 'Işıklar Caddesi No: 56',
    city: 'Antalya',
    phone: '+90 242 243 44 55',
    rating: 4.7,
    workingHours: '08:00 - 22:00',
    isOpen: true,
    location: { type: 'Point', coordinates: [30.7133, 36.8841] },
  },
  {
    name: 'Karşıyaka Sahil Eczanesi',
    address: 'Cemal Gürsel Caddesi No: 102',
    city: 'İzmir',
    phone: '+90 232 369 20 30',
    rating: 4.4,
    workingHours: '09:00 - 19:30',
    isOpen: false,
    location: { type: 'Point', coordinates: [27.1189, 38.4569] },
  },
];

const sampleProducts = [
  {
    name: 'Vitamin D3 2000 IU',
    photo: 'https://placehold.co/400x400?text=Vitamin+D3',
    suppliers: 'NutriCare Pharma',
    stock: 45,
    price: 240,
    discount: 15,
    category: 'Vitamin',
    description: 'Kemik, diş ve bağışıklık sistemi sağlığını destekleyen D3 vitamini takviyesi.',
    details: {
      howToUse: 'Günde 1 kapsül yemeklerle birlikte bol su ile alınız.',
      benefits: 'Normal kemik ve kas fonksiyonlarının korunmasına katkıda bulunur.',
      ingredients: 'Kolekalsiferol (Vitamin D3 2000 IU), zeytinyağı.',
      warnings: 'Tavsiye edilen günlük porsiyonu aşmayınız.',
    },
  },
  {
    name: 'Omega-3 Balık Yağı 1000 mg',
    photo: 'https://placehold.co/400x400?text=Omega-3',
    suppliers: 'Nordic Health',
    stock: 30,
    price: 380,
    discount: 20,
    category: 'Takviye',
    description: 'Yüksek EPA ve DHA oranına sahip saflaştırılmış balık yağı kapsülleri.',
    details: {
      howToUse: 'Yetişkinler için günde 1-2 yumuşak kapsül.',
      benefits: 'Kalp ve beyin fonksiyonlarını destekler.',
      ingredients: '1000 mg balık yağı (360 mg EPA, 240 mg DHA).',
      warnings: 'Serin ve kuru yerde saklayınız.',
    },
  },
  {
    name: 'Parasetamol 500 mg Tablet',
    photo: 'https://placehold.co/400x400?text=Parasetamol',
    suppliers: 'Anadolu İlaç',
    stock: 100,
    price: 65,
    discount: 0,
    category: 'Ağrı Kesici',
    description: 'Hafif ve orta şiddetli ağrı ile ateşin semptomatik tedavisinde kullanılır.',
    details: {
      howToUse: 'Doktor tavsiyesine göre 4-6 saatte bir 1 tablet.',
      benefits: 'Hızlı etki gösteren ağrı kesici ve ateş düşürücü.',
      ingredients: '500 mg Parasetamol.',
      warnings: 'Kullanmadan önce prospektüsü okuyunuz.',
    },
  },
  {
    name: 'C Vitamini Efervesan 1000 mg',
    photo: 'https://placehold.co/400x400?text=Vitamin+C',
    suppliers: 'VitalPlus',
    stock: 60,
    price: 175,
    discount: 10,
    category: 'Vitamin',
    description: 'Bağışıklık sistemini destekleyen portakal aromalı efervesan tablet.',
    details: {
      howToUse: '1 tableti 200 ml suda çözündürerek günde 1 kez içiniz.',
      benefits: 'Yorgunluk ve bitkinliğin azalmasına katkıda bulunur.',
      ingredients: '1000 mg Askorbik Asit, çinko 10 mg.',
      warnings: 'Çocukların ulaşamayacağı yerde saklayınız.',
    },
  },
  {
    name: 'Nemlendirici Yüz Kremi SPF 30',
    photo: 'https://placehold.co/400x400?text=SPF+30+Cream',
    suppliers: 'DermaPure',
    stock: 25,
    price: 490,
    discount: 25,
    category: 'Cilt Bakımı',
    description: 'Hassas ciltler için günlük nemlendirme ve UVA/UVB güneş koruması.',
    details: {
      howToUse: 'Sabahları temiz cilde eşit miktarda uygulayınız.',
      benefits: 'Cilt bariyerini güçlendirir ve güneşin zararlı etkilerinden korur.',
      ingredients: 'Hyaluronik asit, Niacinamide, SPF 30 mineral filtre.',
      warnings: 'Göz ile temasından kaçınınız.',
    },
  },
  {
    name: 'Probiyotik Kompleks 30 Kapsül',
    photo: 'https://placehold.co/400x400?text=Probiyotik',
    suppliers: 'BioFlora',
    stock: 40,
    price: 320,
    discount: 0,
    category: 'Sindirim',
    description: 'Sindirim sistemi florasını dengelemeye yardımcı çoklu suş probiyotik.',
    details: {
      howToUse: 'Günde 1 kapsül tercihen aç karnına.',
      benefits: 'Bağırsak sağlığını ve bağışıklığı destekler.',
      ingredients: '10 milyar CFU canlı probiyotik bakteri.',
      warnings: 'Buzdolabında saklanması önerilir.',
    },
  },
  {
    name: 'Magnezyum Bisglisinat 200 mg',
    photo: 'https://placehold.co/400x400?text=Magnezyum',
    suppliers: 'NutriCare Pharma',
    stock: 50,
    price: 295,
    discount: 12,
    category: 'Takviye',
    description: 'Yüksek emilimli magnezyum formu ile kas ve sinir sistemi desteği.',
    details: {
      howToUse: 'Akşam yemeğinden sonra günde 1-2 tablet.',
      benefits: 'Kas kramplarının azalmasına ve uyku kalitesine destek olur.',
      ingredients: '200 mg elementel magnezyum (bisglisinat).',
      warnings: 'İlaç değildir, hastalıkların tedavisinde kullanılmaz.',
    },
  },
  {
    name: 'Antiseptik El Dezenfektanı 250 ml',
    photo: 'https://placehold.co/400x400?text=Dezenfektan',
    suppliers: 'HijyenMed',
    stock: 80,
    price: 95,
    discount: 0,
    category: 'Hijyen',
    description: 'Durulama gerektirmeyen, gliserin içeren nazik el dezenfektanı.',
    details: {
      howToUse: 'Avuç içine yeterli miktarda alıp kuruyana kadar ovunuz.',
      benefits: 'Cildi kurutmadan etkili hijyen sağlar.',
      ingredients: '%70 Etil alkol, gliserin, aloe vera özü.',
      warnings: 'Yanıcıdır, ateşten uzak tutunuz.',
    },
  },
  {
    name: 'Bebek Burun Aspiratörü Seti',
    photo: 'https://placehold.co/400x400?text=Burun+Aspiratoru',
    suppliers: 'MiniCare',
    stock: 22,
    price: 210,
    discount: 10,
    category: 'Anne ve Bebek',
    description: 'Yenidoğan ve bebekler için yumuşak uçlu ergonomik burun aspiratörü.',
    details: {
      howToUse: 'Yedek ucu takarak nazikçe uygulayınız.',
      benefits: 'Bebeğin daha rahat nefes almasına yardımcı olur.',
      ingredients: 'BPA içermeyen medikal silikon uçlar.',
      warnings: 'Tek kullanımlık uçları her kullanım sonrası değiştiriniz.',
    },
  },
  {
    name: 'Dijital Temassız Ateş Ölçer',
    photo: 'https://placehold.co/400x400?text=Ates+Olcer',
    suppliers: 'MedTech',
    stock: 18,
    price: 650,
    discount: 18,
    category: 'Medikal Cihaz',
    description: '1 saniyede hızlı ve hassas ölçüm yapabilen kızılötesi ateş ölçer.',
    details: {
      howToUse: 'Alından 3-5 cm mesafeden ölçüm düğmesine basınız.',
      benefits: '32 kayıt hafızası ve sesli uyarı özelliği.',
      ingredients: 'ABS gövde, LCD ekran (2 adet AAA pil ile çalışır).',
      warnings: 'Direkt güneş ışığına maruz bırakmayınız.',
    },
  },
  {
    name: 'Multivitamin Kompleks 60 Tablet',
    photo: 'https://placehold.co/400x400?text=Multivitamin',
    suppliers: 'VitalPlus',
    stock: 55,
    price: 410,
    discount: 20,
    category: 'Vitamin',
    description: 'Günlük vitamin ve mineral ihtiyacını karşılamaya yardımcı tam kompleks.',
    details: {
      howToUse: 'Kahvaltı sonrası günde 1 tablet.',
      benefits: 'Enerji metabolizmasını ve genel zindeliği destekler.',
      ingredients: 'A, B kompleksi, C, D, E vitaminleri ve mineraller.',
      warnings: 'Doktorunuza danışarak kullanınız.',
    },
  },
  {
    name: 'Hyaluronik Asit Serum 30 ml',
    photo: 'https://placehold.co/400x400?text=Hyaluronik+Serum',
    suppliers: 'DermaPure',
    stock: 32,
    price: 520,
    discount: 15,
    category: 'Cilt Bakımı',
    description: 'Yoğun nemlendirme sağlayan düşük ve yüksek moleküllü hyaluronik asit serumu.',
    details: {
      howToUse: 'Sabah ve akşam nemli cilde 3-4 damla uygulayınız.',
      benefits: 'Cilde dolgunluk ve canlılık kazandırır.',
      ingredients: '%2 Hyaluronik Asit, B5 Vitamini.',
      warnings: 'Haricen kullanılır.',
    },
  },
  {
    name: 'Çinko Sülfat Pastil 24 Adet',
    photo: 'https://placehold.co/400x400?text=Cinko+Pastil',
    suppliers: 'BioFlora',
    stock: 70,
    price: 130,
    discount: 0,
    category: 'Takviye',
    description: 'Boğazı yumuşatmaya ve bağışıklığı desteklemeye yardımcı bal limon aromalı pastil.',
    details: {
      howToUse: 'Günde 2-3 pastili ağızda yavaşça emerek tüketiniz.',
      benefits: 'Mevsim geçişlerinde boğaz konforu sağlar.',
      ingredients: 'Çinko glukonat, bal, limon özü.',
      warnings: '6 yaş altı çocuklar için uygun değildir.',
    },
  },
  {
    name: 'Elastik Bandaj 10 cm x 4 m',
    photo: 'https://placehold.co/400x400?text=Elastik+Bandaj',
    suppliers: 'HijyenMed',
    stock: 90,
    price: 75,
    discount: 0,
    category: 'İlk Yardım',
    description: 'Burkulma ve kas destekleri için nefes alabilen pamuklu elastik bandaj.',
    details: {
      howToUse: 'İlgili bölgeye çok sıkmadan sarınız ve klipsle sabitleyiniz.',
      benefits: 'Hareket kabiliyetini koruyarak destek sağlar.',
      ingredients: 'Pamuk ve elastan dokuma.',
      warnings: 'Dolaşımı engelleyecek kadar sıkı sarmayınız.',
    },
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      Store.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
    ]);

    const insertedStores = await Store.insertMany(sampleStores);
    const insertedProducts = await Product.insertMany(sampleProducts);

    const sampleReviews = [
      {
        name: 'Ayşe Yılmaz',
        testimonial: 'Siparişim aynı gün içinde özenle paketlenmiş şekilde elime ulaştı. Çok memnun kaldım.',
        rating: 5,
        product: insertedProducts[0]._id,
      },
      {
        name: 'Mehmet Kaya',
        testimonial: 'Aradığım vitaminleri indirimli fiyatlarla kolayca buldum. Güvenilir hizmet.',
        rating: 5,
        product: insertedProducts[1]._id,
      },
      {
        name: 'Zeynep Demir',
        testimonial: 'Müşteri desteği çok ilgili ve nöbetçi eczane bilgilerine ulaşmak büyük kolaylık.',
        rating: 4,
        product: insertedProducts[4]._id,
      },
      {
        name: 'Can Öztürk',
        testimonial: 'Arayüz çok sade, sipariş süreci birkaç dakika içinde tamamlandı. Kesinlikle öneririm.',
        rating: 5,
        product: insertedProducts[9]._id,
      },
      {
        name: 'Elif Şahin',
        testimonial: 'Cilt bakım ürünlerim orijinal ambalajında ve hızlı kargoyla geldi.',
        rating: 5,
        product: insertedProducts[11]._id,
      },
      {
        name: 'Burak Arslan',
        testimonial: 'Kapıda ödeme seçeneği olduğu için güvenle alışveriş yapabiliyorum.',
        rating: 4,
        product: null,
      },
    ];

    const insertedReviews = await Review.insertMany(sampleReviews);

    console.log(
      `Seed tamamlandı: ${insertedStores.length} eczane, ${insertedProducts.length} ürün, ${insertedReviews.length} yorum eklendi.`
    );
  } catch (err) {
    console.error('Seed hatası:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();

