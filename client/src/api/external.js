import axios from 'axios';

// Public Al-Qur'an API (no key required) - list surat, detail ayat, audio murottal
const quran = axios.create({ baseURL: 'https://equran.id/api/v2' });

export const quranApi = {
  listSurah: () => quran.get('/surat').then((r) => r.data.data),
  getSurah: (nomor) => quran.get(`/surat/${nomor}`).then((r) => r.data.data)
};

// Public Indonesia region API (no key required) - provinsi/kota/kecamatan
const wilayah = axios.create({ baseURL: 'https://www.emsifa.com/api-wilayah-indonesia/api' });

export const wilayahApi = {
  provinces: () => wilayah.get('/provinces.json').then((r) => r.data),
  regencies: (provinceId) => wilayah.get(`/regencies/${provinceId}.json`).then((r) => r.data),
  districts: (regencyId) => wilayah.get(`/districts/${regencyId}.json`).then((r) => r.data)
};

// Aladhan public endpoints used directly by the client for Hijri conversions
const aladhan = axios.create({ baseURL: 'https://api.aladhan.com/v1' });

export const aladhanApi = {
  // Returns Hijri date for every Gregorian day in the given month (1-12)/year
  gToHCalendar: (month, year) => aladhan.get(`/gToHCalendar/${month}/${year}`).then((r) => r.data.data)
};
