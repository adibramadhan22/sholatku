import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { quranApi } from '../api/external.js';
import { useAuth } from '../context/AuthContext.jsx';
import { bookmarkApi } from '../api/endpoints.js';
import { useToast } from '../context/ToastContext.jsx';
import { IconPlay, IconPause, IconBookmark, IconChevronLeft, IconChevronRight } from '../components/Icons.jsx';

const QARI = '05'; // Misyari Rasyid Al-Afasy

export default function SurahDetail() {
  const { nomor } = useParams();
  const [surah, setSurah] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playingAyat, setPlayingAyat] = useState(null);
  const [bookmarkedAyat, setBookmarkedAyat] = useState(new Set());
  const audioRef = useRef(new Audio());
  const { user } = useAuth();
  const toast = useToast();

  useEffect(() => {
    setLoading(true);
    audioRef.current.pause();
    setPlayingAyat(null);
    quranApi.getSurah(nomor).then(setSurah).finally(() => setLoading(false));
    window.scrollTo({ top: 0 });
  }, [nomor]);

  useEffect(() => {
    if (user) {
      bookmarkApi.list().then(({ data }) => {
        const set = new Set(data.data.filter((b) => b.surah_number === Number(nomor)).map((b) => b.ayat_number));
        setBookmarkedAyat(set);
      }).catch(() => {});
    }
  }, [user, nomor]);

  useEffect(() => {
    const audio = audioRef.current;
    const onEnded = () => setPlayingAyat(null);
    audio.addEventListener('ended', onEnded);
    return () => audio.removeEventListener('ended', onEnded);
  }, []);

  const togglePlay = (ayat) => {
    const audio = audioRef.current;
    if (playingAyat === ayat.nomorAyat) {
      audio.pause();
      setPlayingAyat(null);
    } else {
      audio.src = ayat.audio[QARI];
      audio.play();
      setPlayingAyat(ayat.nomorAyat);
    }
  };

  const toggleBookmark = async (ayat) => {
    if (!user) { toast.info('Silakan masuk untuk menyimpan bookmark'); return; }
    const isBookmarked = bookmarkedAyat.has(ayat.nomorAyat);
    if (isBookmarked) {
      const existing = await bookmarkApi.list();
      const target = existing.data.data.find((b) => b.surah_number === Number(nomor) && b.ayat_number === ayat.nomorAyat);
      if (target) await bookmarkApi.remove(target.id);
      setBookmarkedAyat((prev) => { const next = new Set(prev); next.delete(ayat.nomorAyat); return next; });
      toast.success('Bookmark dihapus');
    } else {
      await bookmarkApi.add({ surah_number: Number(nomor), surah_name: surah.namaLatin, ayat_number: ayat.nomorAyat });
      setBookmarkedAyat((prev) => new Set(prev).add(ayat.nomorAyat));
      toast.success('Ayat ditandai');
    }
  };

  if (loading) {
    return <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-24" />)}</div>;
  }
  if (!surah) return <p className="text-center text-slate-400 py-10">Surat tidak ditemukan.</p>;

  return (
    <div className="space-y-6">
      <Link to="/al-quran" className="text-sm text-emerald-600 hover:underline flex items-center gap-1"><IconChevronLeft className="w-4 h-4" /> Kembali</Link>

      <div className="card text-center !py-8 bg-gradient-to-br from-emerald-600 to-emerald-800 text-white !border-0">
        <p dir="rtl" className="font-arabic text-3xl mb-2">{surah.nama}</p>
        <h1 className="text-2xl font-bold">{surah.namaLatin}</h1>
        <p className="text-emerald-100 text-sm mt-1">{surah.arti} &middot; {surah.tempatTurun === 'mekah' ? 'Makkiyah' : 'Madaniyah'} &middot; {surah.jumlahAyat} ayat</p>
      </div>

      <div className="space-y-4">
        {surah.ayat.map((ayat) => (
          <div key={ayat.nomorAyat} id={`ayat-${ayat.nomorAyat}`} className="card space-y-3 scroll-mt-24">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-xs font-bold">
                {ayat.nomorAyat}
              </span>
              <div className="flex items-center gap-2">
                <button onClick={() => togglePlay(ayat)} className="p-2 rounded-lg bg-emerald-50 dark:bg-slate-800 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-slate-700">
                  {playingAyat === ayat.nomorAyat ? <IconPause className="w-4 h-4" /> : <IconPlay className="w-4 h-4" />}
                </button>
                <button onClick={() => toggleBookmark(ayat)} className={`p-2 rounded-lg hover:bg-emerald-100 dark:hover:bg-slate-700 ${bookmarkedAyat.has(ayat.nomorAyat) ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' : 'text-slate-400 bg-slate-50 dark:bg-slate-800'}`}>
                  <IconBookmark className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p dir="rtl" className="font-arabic text-2xl leading-loose text-right">{ayat.teksArab}</p>
            <p className="text-sm italic text-slate-500 dark:text-slate-400">{ayat.teksLatin}</p>
            <p className="text-sm">{ayat.teksIndonesia}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-between gap-3">
        {surah.suratSebelumnya ? (
          <Link to={`/al-quran/${surah.suratSebelumnya.nomor}`} className="btn-secondary flex-1"><IconChevronLeft className="w-4 h-4" /> {surah.suratSebelumnya.namaLatin}</Link>
        ) : <div className="flex-1" />}
        {surah.suratSelanjutnya ? (
          <Link to={`/al-quran/${surah.suratSelanjutnya.nomor}`} className="btn-secondary flex-1">{surah.suratSelanjutnya.namaLatin} <IconChevronRight className="w-4 h-4" /></Link>
        ) : <div className="flex-1" />}
      </div>
    </div>
  );
}
