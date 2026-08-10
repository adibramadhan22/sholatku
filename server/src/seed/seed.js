import dotenv from 'dotenv';
dotenv.config();
import { pool, query } from '../config/db.js';

const duas = [
  {
    category: 'sebelum-makan', title: 'Doa Sebelum Makan',
    arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ',
    latin: "Allahumma baarik lanaa fiimaa razaqtanaa wa qinaa 'adzaaban naar",
    translation_id: 'Ya Allah, berkahilah kami pada apa yang telah Engkau rezekikan kepada kami, dan peliharalah kami dari siksa api neraka.',
    source: 'HR. Ibnu Sunni'
  },
  {
    category: 'sesudah-makan', title: 'Doa Sesudah Makan',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    latin: 'Alhamdulillaahilladzii ath’amanii haadzaa wa razaqaniihi min ghairi haulin minnii wa laa quwwah',
    translation_id: 'Segala puji bagi Allah yang telah memberiku makan makanan ini dan memberikan rezeki ini kepadaku tanpa daya dan kekuatan dariku.',
    source: 'HR. Abu Dawud, Tirmidzi'
  },
  {
    category: 'sebelum-tidur', title: 'Doa Sebelum Tidur',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    latin: 'Bismika Allahumma amuutu wa ahyaa',
    translation_id: 'Dengan nama-Mu ya Allah aku mati dan aku hidup.',
    source: 'HR. Bukhari'
  },
  {
    category: 'bangun-tidur', title: 'Doa Bangun Tidur',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    latin: 'Alhamdulillaahil ladzii ahyaanaa ba’da maa amaatanaa wa ilaihin nusyuur',
    translation_id: 'Segala puji bagi Allah yang telah menghidupkan kami setelah mematikan kami (tidur), dan hanya kepada-Nya kami kembali.',
    source: 'HR. Bukhari'
  },
  {
    category: 'keluar-rumah', title: 'Doa Keluar Rumah',
    arabic: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    latin: 'Bismillaahi tawakkaltu ‘alallaah, laa haula wa laa quwwata illaa billaah',
    translation_id: 'Dengan nama Allah, aku bertawakal kepada Allah, tiada daya dan kekuatan kecuali dengan (pertolongan) Allah.',
    source: 'HR. Abu Dawud, Tirmidzi'
  },
  {
    category: 'masuk-rumah', title: 'Doa Masuk Rumah',
    arabic: 'بِسْمِ اللَّهِ وَلَجْنَا وَبِسْمِ اللَّهِ خَرَجْنَا وَعَلَى اللَّهِ رَبِّنَا تَوَكَّلْنَا',
    latin: 'Bismillaahi walajnaa wa bismillaahi kharajnaa wa ‘alallaahi rabbinaa tawakkalnaa',
    translation_id: 'Dengan nama Allah kami masuk dan dengan nama Allah kami keluar, dan hanya kepada Allah Tuhan kami, kami bertawakal.',
    source: 'HR. Abu Dawud'
  },
  {
    category: 'masuk-masjid', title: 'Doa Masuk Masjid',
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    latin: 'Allahummaftah lii abwaaba rahmatik',
    translation_id: 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.',
    source: 'HR. Muslim'
  },
  {
    category: 'keluar-masjid', title: 'Doa Keluar Masjid',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin: 'Allahumma innii as-aluka min fadhlik',
    translation_id: 'Ya Allah, sesungguhnya aku memohon kepada-Mu karunia-Mu.',
    source: 'HR. Muslim'
  },
  {
    category: 'bepergian', title: 'Doa Bepergian (Safar)',
    arabic: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    latin: 'Allaahu akbar, Allaahu akbar, Allaahu akbar. Subhaanalladzii sakhkhara lanaa haadzaa wa maa kunnaa lahu muqriniin, wa innaa ilaa rabbinaa lamunqalibuun',
    translation_id: 'Allah Maha Besar, Allah Maha Besar, Allah Maha Besar. Maha Suci Allah yang telah menundukkan ini untuk kami, padahal kami sebelumnya tidak mampu menguasainya, dan sesungguhnya kami akan kembali kepada Tuhan kami.',
    source: 'HR. Muslim'
  },
  {
    category: 'naik-kendaraan', title: 'Doa Naik Kendaraan',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    latin: 'Subhaanalladzii sakhkhara lanaa haadzaa wa maa kunnaa lahu muqriniin, wa innaa ilaa rabbinaa lamunqalibuun',
    translation_id: 'Maha Suci Allah yang telah menundukkan semua ini bagi kami padahal kami sebelumnya tidak mampu menguasainya, dan sesungguhnya kami akan kembali kepada Tuhan kami.',
    source: 'QS. Az-Zukhruf: 13-14'
  }
];

const dzikirPagi = [
  { arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', latin: 'Ashbahnaa wa ashbahal mulku lillaah, walhamdu lillaah', translation_id: 'Kami memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah.', repeat_count: 1 },
  { arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ', latin: 'Allahumma bika ashbahnaa, wa bika amsainaa, wa bika nahyaa, wa bika namuutu wa ilaikan nusyuur', translation_id: 'Ya Allah, dengan-Mu kami memasuki waktu pagi, dengan-Mu kami memasuki waktu sore, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu kebangkitan.', repeat_count: 1 },
  { arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', latin: 'Subhaanallaahi wa bihamdih', translation_id: 'Maha Suci Allah dan segala puji bagi-Nya.', repeat_count: 100 },
  { arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', latin: 'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir', translation_id: 'Tidak ada Tuhan selain Allah semata, tidak ada sekutu bagi-Nya, bagi-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.', repeat_count: 10 }
];

const dzikirPetang = [
  { arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', latin: 'Amsainaa wa amsal mulku lillaah, walhamdu lillaah', translation_id: 'Kami memasuki waktu sore dan kerajaan hanya milik Allah, segala puji bagi Allah.', repeat_count: 1 },
  { arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ', latin: 'Allahumma anta rabbii laa ilaaha illaa anta khalaqtanii wa ana ‘abduk (Sayyidul Istighfar)', translation_id: 'Ya Allah, Engkau adalah Tuhanku, tidak ada Tuhan selain Engkau, Engkau menciptakanku dan aku adalah hamba-Mu.', repeat_count: 1 },
  { arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', latin: 'A’uudzu bikalimaatillaahit taammaati min syarri maa khalaq', translation_id: 'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang Dia ciptakan.', repeat_count: 3 },
  { arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', latin: 'Hasbiyallaahu laa ilaaha illaa huwa ‘alaihi tawakkaltu wa huwa rabbul ‘arsyil ‘azhiim', translation_id: 'Cukuplah Allah bagiku, tidak ada Tuhan selain Dia, kepada-Nya aku bertawakal dan Dia adalah Tuhan yang memiliki ‘Arsy yang agung.', repeat_count: 7 }
];

const dzikirSetelahSholat = [
  { arabic: 'أَسْتَغْفِرُ اللَّهَ', latin: 'Astaghfirullaah', translation_id: 'Aku memohon ampun kepada Allah.', repeat_count: 3 },
  { arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', latin: 'Allahumma antas salaam wa minkas salaam, tabaarakta yaa dzal jalaali wal ikraam', translation_id: 'Ya Allah, Engkau Maha Sejahtera dan dari-Mu kesejahteraan, Maha Berkah Engkau wahai Pemilik keagungan dan kemuliaan.', repeat_count: 1 },
  { arabic: 'سُبْحَانَ اللَّهِ', latin: 'Subhaanallaah', translation_id: 'Maha Suci Allah.', repeat_count: 33 },
  { arabic: 'الْحَمْدُ لِلَّهِ', latin: 'Alhamdulillaah', translation_id: 'Segala puji bagi Allah.', repeat_count: 33 },
  { arabic: 'اللَّهُ أَكْبَرُ', latin: 'Allaahu akbar', translation_id: 'Allah Maha Besar.', repeat_count: 33 },
  { arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', latin: 'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir', translation_id: 'Tidak ada Tuhan selain Allah semata, tidak ada sekutu bagi-Nya, bagi-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.', repeat_count: 1 }
];

const islamicEvents = [
  { name: 'Tahun Baru Islam (1 Muharram)', hijri_day: 1, hijri_month: 1, type: 'hari-besar', description: 'Awal tahun baru dalam kalender Hijriyah.' },
  { name: 'Puasa Tasu’a', hijri_day: 9, hijri_month: 1, type: 'puasa-sunnah', description: 'Puasa sunnah tanggal 9 Muharram.' },
  { name: 'Puasa Asyura', hijri_day: 10, hijri_month: 1, type: 'puasa-sunnah', description: 'Puasa sunnah tanggal 10 Muharram.' },
  { name: 'Maulid Nabi Muhammad SAW', hijri_day: 12, hijri_month: 3, type: 'hari-besar', description: 'Peringatan kelahiran Nabi Muhammad SAW.' },
  { name: 'Isra Mikraj', hijri_day: 27, hijri_month: 7, type: 'hari-besar', description: 'Peringatan perjalanan Isra dan Mikraj Nabi Muhammad SAW.' },
  { name: 'Nisfu Sya’ban', hijri_day: 15, hijri_month: 8, type: 'lainnya', description: 'Malam pertengahan bulan Sya’ban.' },
  { name: 'Awal Ramadhan', hijri_day: 1, hijri_month: 9, type: 'puasa-wajib', description: 'Awal bulan puasa Ramadhan.' },
  { name: 'Nuzulul Qur’an', hijri_day: 17, hijri_month: 9, type: 'hari-besar', description: 'Peringatan turunnya Al-Qur’an.' },
  { name: 'Malam Lailatul Qadar (ganjil 10 hari terakhir)', hijri_day: 27, hijri_month: 9, type: 'lainnya', description: 'Malam yang lebih baik dari seribu bulan, dicari pada malam-malam ganjil 10 hari terakhir Ramadhan.' },
  { name: 'Idul Fitri', hijri_day: 1, hijri_month: 10, type: 'hari-besar', description: 'Hari raya kemenangan setelah sebulan berpuasa Ramadhan.' },
  { name: 'Puasa Syawal (6 hari)', hijri_day: 2, hijri_month: 10, type: 'puasa-sunnah', description: 'Puasa sunnah 6 hari di bulan Syawal.' },
  { name: 'Puasa Arafah', hijri_day: 9, hijri_month: 12, type: 'puasa-sunnah', description: 'Puasa sunnah tanggal 9 Dzulhijjah bagi yang tidak berhaji.' },
  { name: 'Idul Adha', hijri_day: 10, hijri_month: 12, type: 'hari-besar', description: 'Hari raya kurban.' },
  { name: 'Hari Tasyrik (1)', hijri_day: 11, hijri_month: 12, type: 'tasyrik', description: 'Hari tasyrik pertama, hari makan minum dan dzikir kepada Allah.' },
  { name: 'Hari Tasyrik (2)', hijri_day: 12, hijri_month: 12, type: 'tasyrik', description: 'Hari tasyrik kedua.' },
  { name: 'Hari Tasyrik (3)', hijri_day: 13, hijri_month: 12, type: 'tasyrik', description: 'Hari tasyrik ketiga.' },
  { name: 'Puasa Ayyamul Bidh', hijri_day: 13, hijri_month: 0, type: 'puasa-sunnah', description: 'Puasa sunnah tanggal 13, 14, 15 setiap bulan Hijriyah (hijri_month=0 menandakan berlaku tiap bulan).' }
];

async function seed() {
  console.log('[SEED] Menghapus data lama pada tabel referensi ...');
  await query('DELETE FROM duas');
  await query('DELETE FROM dzikir');
  await query('DELETE FROM islamic_events');

  console.log('[SEED] Menambahkan doa harian ...');
  for (let i = 0; i < duas.length; i++) {
    const d = duas[i];
    await query(
      `INSERT INTO duas (category, title, arabic, latin, translation_id, source, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [d.category, d.title, d.arabic, d.latin, d.translation_id, d.source, i]
    );
  }

  console.log('[SEED] Menambahkan dzikir pagi ...');
  for (let i = 0; i < dzikirPagi.length; i++) {
    const d = dzikirPagi[i];
    await query(
      `INSERT INTO dzikir (category, arabic, latin, translation_id, repeat_count, order_index) VALUES ('pagi', ?, ?, ?, ?, ?)`,
      [d.arabic, d.latin, d.translation_id, d.repeat_count, i]
    );
  }

  console.log('[SEED] Menambahkan dzikir petang ...');
  for (let i = 0; i < dzikirPetang.length; i++) {
    const d = dzikirPetang[i];
    await query(
      `INSERT INTO dzikir (category, arabic, latin, translation_id, repeat_count, order_index) VALUES ('petang', ?, ?, ?, ?, ?)`,
      [d.arabic, d.latin, d.translation_id, d.repeat_count, i]
    );
  }

  console.log('[SEED] Menambahkan dzikir setelah sholat ...');
  for (let i = 0; i < dzikirSetelahSholat.length; i++) {
    const d = dzikirSetelahSholat[i];
    await query(
      `INSERT INTO dzikir (category, arabic, latin, translation_id, repeat_count, order_index) VALUES ('setelah-sholat', ?, ?, ?, ?, ?)`,
      [d.arabic, d.latin, d.translation_id, d.repeat_count, i]
    );
  }

  console.log('[SEED] Menambahkan kalender hari besar Islam ...');
  for (const e of islamicEvents) {
    await query(
      `INSERT INTO islamic_events (name, hijri_day, hijri_month, type, description) VALUES (?, ?, ?, ?, ?)`,
      [e.name, e.hijri_day, e.hijri_month, e.type, e.description]
    );
  }

  console.log('[SEED] Selesai.');
  await pool.end();
}

seed().catch((err) => {
  console.error('[SEED] Gagal:', err.message);
  process.exit(1);
});
