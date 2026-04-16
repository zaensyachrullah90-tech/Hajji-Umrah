import React, { useState, useEffect } from 'react';

// ==========================================
// 1. API & HELPER UTILITIES
// ==========================================
// Masukkan URL Web App GAS Anda di bawah ini
const GAS_URL = "https://script.google.com/macros/s/AKfycbwFSOtw06l2P-21BpQSybxUlg84i-tWApdtboPFg9WpMv7_X1QSX00vaODR44FEn1Zy/exec"; 

const parseHarga = (str) => parseInt(str.toString().replace(/[^0-9]/g, ''), 10) || 0;
const formatRupiah = (num) => 'Rp ' + (num || 0).toLocaleString('id-ID');
const handleRupiahInput = (value) => {
  const numericVal = value.replace(/[^0-9]/g, '');
  if (!numericVal) return '';
  return formatRupiah(parseInt(numericVal, 10));
};

const convertToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve({ base64: reader.result.split(',')[1], mime: file.type, name: file.name });
  reader.onerror = error => reject(error);
});

// ==========================================
// 2. ICON COMPONENTS
// ==========================================
const IconWA = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>;
const IconSpark = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path><path d="M5 3v4"></path><path d="M19 17v4"></path></svg>;
const IconSettings = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0 2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>;
const CopyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>;
const ShieldIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>;
const PlaneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 5-3 3-3.2-.8c-.4-.1-.8.2-.9.5L1.5 17l4.5 1 1 4.5.8-.3c.3-.1.6-.5.5-.9L7.5 18l3-3 5 6l1.2-.7c.4-.2.7-.6.6-1.1z"></path></svg>;
const MapPinIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;
const UploadIcon = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>;

// ==========================================
// 3. MAIN COMPONENT (App Root)
// ==========================================
export default function App() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminAuth, setAdminAuth] = useState({ user: 'admin', pass: '12345' });
  const [view, setView] = useState('jamaah'); 
  const [activePage, setActivePage] = useState('beranda');

  // --- GLOBAL STATES ---
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false); // Global loading for mutations
  const [db, setDb] = useState({
    settings: {
      namaTravel: "Al-Hijrah Travel", logoUrl: "", waAdmin: "6281234567890",
      bankName: "BSI", bankRek: "7123456789", bankOwner: "PT Al-Hijrah",
      colorPrimary: "#047857", colorSecondary: "#022c22", colorAccent: "#10b981"
    }, 
    hero: { badge: "Terpercaya", title: "Membimbing Ibadah Anda", desc: "Wujudkan rindu ke Baitullah." }, 
    intros: { paket: { title: "Paket Terbaik", desc: "Pilihan ibadah nyaman." }, jadwal: { title: "Jadwal Fix", desc: "Amankan kursi Anda." } }, 
    promos: [], keunggulan: [], registrations: []
  });

  // --- FETCH DATA DARI GOOGLE SHEETS (API) ---
  useEffect(() => {
    if (!GAS_URL) {
      // Jika GAS_URL kosong (belum diconnect), kita pakai mock data sebagai demo awal
      setDb({
        settings: {
          namaTravel: "Al-Hijrah Travel", logoUrl: "", waAdmin: "6281234567890",
          bankName: "BSI", bankRek: "7123456789", bankOwner: "PT Al-Hijrah",
          colorPrimary: "#047857", colorSecondary: "#022c22", colorAccent: "#10b981"
        },
        hero: { badge: "Amanah & Berpengalaman", title: "Membimbing Ibadah Anda Dengan Hati & Sunnah", desc: "Wujudkan rindu ke Baitullah bersama kami. Pelayanan VIP, Hotel Bintang 5, dan Bimbingan sesuai Tuntunan Rasulullah." },
        intros: { paket: { title: "Pilihan Paket Terbaik", desc: "Berbagai pilihan paket umrah dan haji yang dirancang khusus untuk kenyamanan dan kekhusyukan ibadah Anda." }, jadwal: { title: "Jadwal Keberangkatan", desc: "Pastikan rencana ibadah Anda dengan melihat jadwal keberangkatan resmi yang masih tersedia." } },
        promos: [
          { id: 1, namaPaket: "Umrah Ramadhan VIP", jadwal: "15 Maret 2026", harga: "Rp 42.500.000", hargaCoret: "Rp 45.000.000", headline: "Keberkahan Umrah di Bulan Suci", deskripsi: "Nikmati kekhusyukan ibadah di bulan Ramadhan dengan fasilitas premium hotel tepat di depan Masjidil Haram.", fitur: ["Hotel Dar Al Tawhid", "Kereta Cepat", "Makan Nusantara"], images: ["https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80"] }
        ],
        keunggulan: [
          { id: 1, title: "Legalitas Terjamin", desc: "Berizin resmi Kemenag RI, menjamin keamanan dana pendaftaran Anda." },
          { id: 2, title: "Muthawwif Sunnah", desc: "Bimbingan ibadah intensif sesuai tuntunan syariat islam yang shahih." },
          { id: 3, title: "Akomodasi Bintang 5", desc: "Hotel premium dekat dengan Masjidil Haram dan Masjid Nabawi." }
        ],
        registrations: []
      });
      setIsDataLoaded(true);
      return;
    }

    // Ambil Data Asli dari Backend Spreadsheet
    fetch(GAS_URL + "?action=get_data")
      .then(res => res.json())
      .then(result => {
        if(result.status === 'success') {
          setDb(result.data);
          setIsDataLoaded(true);
        }
      }).catch(err => {
        console.error(err);
        alert("Gagal terhubung ke Database. Pastikan VITE_GAS_URL sudah benar di Vercel.");
      });
  }, []);

  // --- API CALLER HELPER ---
  const callAPI = async (action, payload) => {
    if (!GAS_URL) {
      alert("Mode Mockup: Fitur ini membutuhkan koneksi Google Apps Script (VITE_GAS_URL) agar data tersimpan.");
      return null;
    }
    setIsProcessing(true);
    try {
      const res = await fetch(GAS_URL, { method: "POST", body: JSON.stringify({ action, payload }) });
      const result = await res.json();
      setIsProcessing(false);
      return result;
    } catch (e) {
      setIsProcessing(false);
      alert("Koneksi gagal. Cek jaringan Anda.");
      return null;
    }
  };

  // Mengubah favicon secara dinamis
  useEffect(() => {
    if (db.settings.logoUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.getElementsByTagName('head')[0].appendChild(link); }
      link.href = db.settings.logoUrl;
    }
  }, [db.settings.logoUrl]);

  if (!isDataLoaded) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-emerald-600 font-bold uppercase tracking-widest text-sm flex-col gap-4">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      Menyinkronkan Database Server...
    </div>
  );

  const themeStyles = { "--p": db.settings.colorPrimary, "--s": db.settings.colorSecondary, "--a": db.settings.colorAccent };

  return (
    <div style={themeStyles} className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* LOADING OVERLAY BILA SEDANG MENGIRIM DATA (Gambar/Promo) */}
      {isProcessing && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[999] flex flex-col items-center justify-center text-white animate-[fadeIn_0.2s_ease-out]">
           <div className="w-20 h-20 border-4 border-white/20 border-t-emerald-400 rounded-full animate-spin mb-6"></div>
           <p className="font-bold tracking-widest uppercase text-sm">Menyimpan Data Ke Server...</p>
           <p className="text-xs text-slate-400 mt-2">Mohon jangan tutup halaman ini</p>
        </div>
      )}

      {/* --- NAVBAR UTAMA --- */}
      <nav className={`fixed top-0 w-full z-50 transition-all ${view === 'admin' ? 'bg-slate-900 border-b border-slate-800 shadow-lg' : 'bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 lg:px-8 flex justify-between items-center h-16 sm:h-20">
            {/* Logo */}
            <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => { setView('jamaah'); setActivePage('beranda'); }}>
              {db.settings.logoUrl ? (
                <img src={db.settings.logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded-lg shadow-sm" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-[var(--p)] text-white flex items-center justify-center font-bold text-xl shadow-md group-hover:scale-105 transition-all">
                  {db.settings.namaTravel?.charAt(0) || 'U'}
                </div>
              )}
              <span className={`font-bold text-lg sm:text-xl tracking-tight leading-none ${view === 'admin' ? 'text-white' : 'text-slate-800'}`}>
                {db.settings.namaTravel} <br/>
                <span className={`text-[10px] uppercase tracking-widest font-semibold ${view === 'admin' ? 'text-slate-400' : 'text-[var(--p)]'}`}>Official Agent</span>
              </span>
            </div>

            {/* Menu Jamaah Desktop */}
            {view === 'jamaah' && (
              <div className="hidden md:flex items-center space-x-1 bg-slate-50 p-1 rounded-full border border-slate-200">
                {['Beranda', 'Paket', 'Jadwal'].map(m => (
                  <button key={m} onClick={() => setActivePage(m.toLowerCase())} 
                    className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${activePage === m.toLowerCase() ? 'bg-[var(--p)] text-white shadow-md' : 'text-slate-500 hover:text-[var(--p)] hover:bg-slate-100'}`}>
                    {m}
                  </button>
                ))}
              </div>
            )}

            {/* Toggle Admin */}
            <button 
              onClick={() => { if (view === 'jamaah') setView('admin'); else setView('jamaah'); }}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95 ${view === 'admin' ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
            >
              {view === 'jamaah' ? <><IconSettings /> <span className="hidden sm:inline">PANEL ADMIN</span></> : <span>← KELUAR SISTEM</span>}
            </button>
        </div>

        {/* Mobile Menu Jamaah */}
        {view === 'jamaah' && (
          <div className="md:hidden w-full bg-white border-t border-slate-100 flex overflow-x-auto hide-scrollbar">
             <div className="flex w-full px-4 py-2 space-x-2">
              {['Beranda', 'Paket', 'Jadwal'].map(m => (
                 <button key={m} onClick={() => setActivePage(m.toLowerCase())} className={`flex-1 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all ${activePage === m.toLowerCase() ? 'bg-[var(--p)] text-white' : 'bg-slate-50 text-slate-500'}`}>
                   {m}
                 </button>
              ))}
             </div>
          </div>
        )}
      </nav>

      {/* --- CONTENT ROUTER --- */}
      <main className={`${view === 'jamaah' ? 'pt-28 md:pt-20' : 'pt-20'}`}>
        {view === 'jamaah' ? (
          <JamaahView page={activePage} db={db} callAPI={callAPI} />
        ) : (
          <AdminView isLoggedIn={isAdminLoggedIn} setLogin={setIsAdminLoggedIn} auth={adminAuth} setAuth={setAdminAuth} db={db} setDb={setDb} callAPI={callAPI} />
        )}
      </main>

      {/* --- WHATSAPP FLOATING --- */}
      {view === 'jamaah' && (
        <a href={`https://wa.me/${db.settings.waAdmin}?text=Assalamu'alaikum%20Admin%20${db.settings.namaTravel},%20saya%20ingin%20tanya%20paket%20Umrah.`} 
           target="_blank" rel="noreferrer"
           className="fixed bottom-6 right-6 z-40 bg-[#25D366] text-white p-4 rounded-full shadow-xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center animate-bounce border-4 border-white">
           <IconWA />
        </a>
      )}
    </div>
  );
}

// ==========================================
// 4. JAMAAH VIEW (Frontend Web)
// ==========================================
function JamaahView({ page, db, callAPI }) {
  const [selectedPromo, setSelectedPromo] = useState(null);

  if (selectedPromo) {
    return <RegistrationForm promo={selectedPromo} settings={db.settings} onBack={() => setSelectedPromo(null)} callAPI={callAPI} />;
  }

  // --- BERANDA ---
  if (page === 'beranda') {
    return (
      <div className="animate-[fadeIn_0.4s_ease-out]">
        <header className="relative py-20 lg:py-32 px-6 overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-br from-[var(--p)] to-[var(--s)]"></div>
           <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
           <div className="max-w-5xl mx-auto text-center relative z-10">
              <span className="bg-white/10 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-[0.2em] px-5 py-2 rounded-full border border-white/20 inline-block mb-8 shadow-sm">
                {db.hero.badge}
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-8 drop-shadow-lg">
                {db.hero.title}
              </h1>
              <p className="text-emerald-50 text-base md:text-lg font-medium max-w-2xl mx-auto mb-10 leading-relaxed opacity-90">
                {db.hero.desc}
              </p>
           </div>
        </header>

        {db.keunggulan.length > 0 && (
          <section className="bg-white py-20 -mt-10 rounded-t-[3rem] relative z-20 border-t border-slate-100 shadow-sm">
             <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16">
                   <h2 className="text-3xl font-bold text-slate-800">Mengapa Memilih Kami?</h2>
                   <div className="w-16 h-1.5 bg-[var(--a)] mx-auto mt-4 rounded-full"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                   {db.keunggulan.map((k, i) => (
                     <div key={i} className="bg-slate-50 p-10 rounded-3xl text-center border border-slate-100 hover:shadow-lg hover:border-emerald-100 transition-all duration-300">
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm mx-auto mb-6 flex items-center justify-center border border-slate-100 text-[var(--p)]">
                          <ShieldIcon />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-3">{k.title}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">{k.desc}</p>
                     </div>
                   ))}
                </div>
             </div>
          </section>
        )}
      </div>
    );
  }

  // --- PAKET & JADWAL ---
  const isPaket = page === 'paket';
  const introData = isPaket ? db.intros.paket : db.intros.jadwal;

  return (
    <div className="animate-[fadeIn_0.4s_ease-out] pb-24 px-4 sm:px-6">
       <div className="max-w-4xl mx-auto pt-12 pb-10 text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4">{introData?.title || 'Daftar Paket Ibadah'}</h1>
          <p className="text-slate-500 text-base md:text-lg font-medium">{introData?.desc || 'Temukan paket terbaik untuk Anda.'}</p>
       </div>

       <div className={`max-w-7xl mx-auto py-8 ${isPaket ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8' : 'space-y-6'}`}>
          {db.promos.length === 0 && (
             <div className="col-span-full text-center p-12 bg-white rounded-3xl border border-slate-100 text-slate-400 font-medium">Belum ada promo yang tersedia saat ini.</div>
          )}
          
          {db.promos.map((p, idx) => isPaket ? (
            <div key={idx} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
               <div className="h-60 relative overflow-hidden">
                 <img src={p.images[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80'} alt={p.namaPaket} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
                 <div className="absolute bottom-5 left-6 pr-6">
                   <h3 className="text-xl font-bold text-white leading-tight drop-shadow-md">{p.namaPaket}</h3>
                 </div>
               </div>
               <div className="p-6 sm:p-8 flex-1 flex flex-col">
                  <p className="text-slate-500 text-sm mb-6 leading-relaxed flex-1 font-medium">{p.deskripsi}</p>
                  <div className="space-y-3 mb-6">
                     {p.fitur.map((f, i) => (
                       <div key={i} className="flex items-center text-xs font-semibold text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                         <div className="w-2 h-2 bg-[var(--a)] rounded-full mr-3 shrink-0"></div> {f}
                       </div>
                     ))}
                  </div>
                  <div className="pt-6 border-t border-slate-100 flex flex-col gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Mulai Dari</p>
                      <p className="text-2xl font-bold text-[var(--p)] tracking-tight">{p.harga}</p>
                    </div>
                    <button onClick={() => setSelectedPromo(p)} className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold text-sm shadow-md hover:bg-[var(--p)] transition-all active:scale-95">DETAIL & DAFTAR</button>
                  </div>
               </div>
            </div>
          ) : (
            <div key={idx} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col md:flex-row items-center gap-6 group hover:border-[var(--p)] transition-all duration-300">
               <div className="bg-emerald-50 p-6 rounded-2xl text-center min-w-[180px] border border-emerald-100 group-hover:bg-[var(--p)] transition-colors w-full md:w-auto">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase mb-2 group-hover:text-emerald-100">Keberangkatan</p>
                  <p className="text-lg font-bold text-slate-800 group-hover:text-white leading-tight">{p.jadwal}</p>
               </div>
               <div className="flex-1 text-center md:text-left">
                  <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-[var(--p)] transition-colors">{p.namaPaket}</h3>
                  <p className="text-slate-500 font-medium text-sm line-clamp-2">{p.headline}</p>
               </div>
               <div className="text-center md:text-right border-t md:border-t-0 md:border-l border-slate-100 pt-6 md:pt-0 md:pl-8 w-full md:w-auto">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Harga Fix</p>
                  <p className="text-2xl font-bold text-[var(--p)] mb-4">{p.harga}</p>
                  <button onClick={() => setSelectedPromo(p)} className="w-full md:w-auto px-8 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-md hover:bg-[var(--p)] active:scale-95 transition-all">BOOKING SEAT</button>
               </div>
            </div>
          ))}
       </div>
    </div>
  );
}

// ==========================================
// 5. REGISTRATION FORM (Checkout & Real Upload)
// ==========================================
function RegistrationForm({ promo, settings, onBack, callAPI }) {
  const [form, setForm] = useState({ nama: '', wa: '', nominal: '', kamar: 'Quad (Berempat)', buktiFile: null, buktiPreview: null });
  const [isDone, setIsDone] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, buktiFile: file, buktiPreview: URL.createObjectURL(file) });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.buktiFile) return alert("Mohon upload bukti transfer terlebih dahulu.");
    
    // Mode Mockup jika GAS_URL kosong
    if (!GAS_URL) {
      alert("Simulasi Berhasil! (Ini adalah mode Mockup karena VITE_GAS_URL belum dipasang).");
      setIsDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Convert ke Base64 untuk dikirim ke Backend
    const base64Data = await convertToBase64(form.buktiFile);

    const payload = {
      id: Date.now(),
      tanggal: new Date().toLocaleString('id-ID', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit'}),
      nama: form.nama,
      phone: form.wa,
      paket: promo.namaPaket,
      kamar: form.kamar,
      tagihan: parseHarga(promo.harga),
      dibayar: parseHarga(form.nominal),
      buktiFile: base64Data, // Base64 Object
      keterangan: "Daftar via Web"
    };

    const res = await callAPI("register", payload);
    if(res && res.status === 'success') {
       setIsDone(true);
       window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const copyRekening = () => {
    try {
        const t = document.createElement("textarea"); t.value = settings.bankRek;
        document.body.appendChild(t); t.select(); document.execCommand("copy"); document.body.removeChild(t);
        alert("Nomor rekening disalin!");
    } catch(e) {}
  };

  if (isDone) return (
    <div className="max-w-lg mx-auto p-10 bg-white rounded-3xl shadow-xl text-center border border-slate-200 mt-12 animate-[fadeIn_0.5s_ease-out]">
       <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8"><CheckIcon /></div>
       <h2 className="text-2xl font-bold text-slate-800 mb-4">Pendaftaran Terekam!</h2>
       <p className="text-slate-500 text-sm mb-10 font-medium">Admin kami akan memvalidasi pembayaran Anda dalam 1x24 jam. Terima kasih.</p>
       <button onClick={() => window.location.reload()} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-md hover:bg-emerald-600 transition-all">SELESAI</button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8 animate-[fadeIn_0.3s_ease-out]">
       <button onClick={onBack} className="mb-8 font-bold text-slate-500 hover:text-[var(--p)] flex items-center gap-2 text-xs transition-colors bg-white px-5 py-2.5 rounded-full shadow-sm border border-slate-200 w-fit">← Batal & Kembali</button>
       
       <div className="bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row border border-slate-200">
          <div className="bg-slate-900 p-10 text-white md:w-2/5 flex flex-col">
             <h2 className="text-3xl font-bold mb-4 leading-tight">{promo.namaPaket}</h2>
             <p className="text-emerald-400 mb-10 font-medium text-sm">{promo.headline}</p>
             <div className="bg-white/10 p-8 rounded-2xl border border-white/10 mt-auto">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400 mb-6">Info Pembayaran</p>
                <p className="text-xs font-semibold text-slate-300 mb-2">{settings.bankName}:</p>
                <p className="text-2xl font-bold tracking-widest text-white mb-3 font-mono">{settings.bankRek}</p>
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-bold text-slate-400 uppercase">A/N {settings.bankOwner}</p>
                  <button type="button" onClick={copyRekening} className="text-xs bg-emerald-600 px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-emerald-500"><CopyIcon/> Salin</button>
                </div>
             </div>
          </div>
          
          <form onSubmit={handleSubmit} className="p-8 sm:p-10 flex-1 space-y-6 bg-white">
             <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 pl-2 block mb-2">Nama Lengkap Jamaah</label>
                <input type="text" required placeholder="Sesuai Paspor/KTP" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold focus:border-[var(--p)]" value={form.nama} onChange={e=>setForm({...form, nama: e.target.value})} />
             </div>
             <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 pl-2 block mb-2">Nomor WhatsApp</label>
                <input type="tel" required placeholder="Cth: 0812345..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold focus:border-[var(--p)]" value={form.wa} onChange={e=>setForm({...form, wa: e.target.value})} />
             </div>

             <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 pl-2 block mb-2">Tipe Kamar</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {['Quad', 'Triple', 'Double'].map(k => (
                  <label key={k} className="flex items-center justify-center p-3 border rounded-xl cursor-pointer has-[:checked]:bg-emerald-50 has-[:checked]:border-emerald-500 transition-all">
                     <input type="radio" name="kamar" value={k} checked={form.kamar===k} onChange={e=>setForm({...form, kamar: e.target.value})} className="sr-only"/>
                     <span className="text-sm font-bold text-slate-700">{k}</span>
                  </label>
                ))}
              </div>
             </div>

             <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 pl-2 block mb-2">Nominal Ditransfer (DP/Lunas)</label>
                <input type="text" required placeholder="Rp 0" className="w-full p-4 bg-emerald-50 border-emerald-200 border rounded-xl outline-none font-bold text-emerald-700 text-xl shadow-inner focus:border-emerald-500" value={form.nominal} onChange={e=>setForm({...form, nominal: handleRupiahInput(e.target.value)})} />
             </div>
             
             {/* Upload Area */}
             <div className="border-2 border-dashed border-emerald-300 p-8 rounded-2xl text-center bg-emerald-50/50 hover:bg-emerald-50 transition-all">
                {form.buktiPreview ? (
                  <div className="relative inline-block">
                    <img src={form.buktiPreview} className="h-32 rounded-xl border border-emerald-200 shadow-sm object-cover" alt="Bukti Transfer" />
                    <button type="button" onClick={() => setForm({...form, buktiFile: null, buktiPreview: null})} className="absolute -top-3 -right-3 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600"><TrashIcon/></button>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                     <div className="bg-white p-3 rounded-xl shadow-sm border border-emerald-100 w-12 h-12 flex items-center justify-center mx-auto mb-3"><UploadIcon className="text-emerald-500 w-6 h-6"/></div>
                     <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-widest block mb-1">Upload Bukti Transfer (Wajib)</span>
                     <span className="text-xs text-slate-500">Format PNG/JPG maksimal 5MB</span>
                     <input type="file" required className="hidden" accept="image/*" onChange={handleFile} />
                  </label>
                )}
             </div>

             <button type="submit" className="w-full py-5 bg-[var(--p)] text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-xl active:scale-95 transition-all mt-4">KIRIM PENDAFTARAN SEKARANG</button>
          </form>
       </div>
    </div>
  );
}

// ==========================================
// 6. ADMIN SYSTEM (Full API Connect)
// ==========================================
function AdminView({ isLoggedIn, setLogin, auth, setAuth, db, setDb, callAPI }) {
  const [loginForm, setLoginForm] = useState({ u: '', p: '' });
  const [activeTab, setActiveTab] = useState('pendaftar');

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.u === auth.user && loginForm.p === auth.pass) setLogin(true);
    else alert('Login Gagal! Kredensial tidak cocok.');
  };

  if (!isLoggedIn) return (
    <div className="flex items-center justify-center p-6 min-h-[80vh]">
       <form onSubmit={handleLogin} className="bg-white p-10 sm:p-12 rounded-3xl shadow-xl border border-slate-200 w-full max-w-sm animate-[fadeIn_0.4s_ease-out]">
          <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center">Login Sistem</h2>
          <div className="space-y-5">
             <input type="text" placeholder="Username Admin" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-center focus:border-slate-800" value={loginForm.u} onChange={e=>setLoginForm({...loginForm, u: e.target.value})} />
             <input type="password" placeholder="Password" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-center focus:border-slate-800" value={loginForm.p} onChange={e=>setLoginForm({...loginForm, p: e.target.value})} />
             <button className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold shadow-md hover:bg-emerald-600 transition-colors mt-4 text-sm">MASUK DASHBOARD</button>
          </div>
       </form>
    </div>
  );

  // Sync DB to Web (Backend API Call)
  const syncWebDataToCloud = async (newDbState) => {
    // Jika mockup mode
    if (!GAS_URL) {
      setDb(newDbState);
      alert("Tersimpan secara lokal (Mockup Mode).");
      return;
    }

    const payload = { 
       settings: newDbState.settings, hero: newDbState.hero, 
       intros: newDbState.intros, promos: newDbState.promos, keunggulan: newDbState.keunggulan 
    };
    const res = await callAPI("update_web_data", payload);
    if(res && res.status === 'success') {
      setDb(newDbState); // Update Local UI
      alert("Tersimpan di Cloud Database!");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 pt-8 animate-[fadeIn_0.3s_ease-out]">
       
       <div className="flex overflow-x-auto bg-white p-2 rounded-2xl mb-8 shadow-sm border border-slate-200 hide-scrollbar gap-2">
         {[
           {id: 'pendaftar', label: 'Data Jamaah'},
           {id: 'paket', label: 'Kelola Promo'},
           {id: 'konten', label: 'Teks & AI'},
           {id: 'keunggulan', label: 'Nilai Jual'},
           {id: 'settings', label: 'Branding & Bank'},
           {id: 'security', label: 'Keamanan'}
         ].map(t => (
           <button key={t.id} onClick={() => setActiveTab(t.id)} className={`whitespace-nowrap px-6 py-3 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all flex-1 md:flex-none text-center ${activeTab === t.id ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 border border-transparent hover:border-slate-200'}`}>
             {t.label}
           </button>
         ))}
       </div>

       {activeTab === 'pendaftar' && <AdminTabPendaftar db={db} setDb={setDb} callAPI={callAPI} />}
       {activeTab === 'paket' && <AdminTabPaket db={db} sync={syncWebDataToCloud} callAPI={callAPI} />}
       {activeTab === 'konten' && <AdminTabKonten db={db} sync={syncWebDataToCloud} callAPI={callAPI} />}
       {activeTab === 'keunggulan' && <AdminTabKeunggulan db={db} sync={syncWebDataToCloud} />}
       {activeTab === 'settings' && <AdminTabSettings db={db} sync={syncWebDataToCloud} />}
       {activeTab === 'security' && <AdminTabSecurity auth={auth} setAuth={setAuth} />}
    </div>
  );
}

// --- ADMIN TAB: DATA JAMAAH (REAL DB SYNC) ---
function AdminTabPendaftar({ db, setDb, callAPI }) {
  const [editing, setEditing] = useState(null);
  const [inputBayar, setInputBayar] = useState("");
  const [inputKet, setInputKet] = useState("");

  const updateBayar = async () => {
    const val = parseHarga(inputBayar);
    const newDibayar = editing.dibayar + val;
    
    if (GAS_URL) {
      const res = await callAPI("update_registration", { id: editing.id, dibayar: newDibayar, keterangan: inputKet });
      if(res && res.status === 'success') {
        const newRegs = db.registrations.map(r => r.id === editing.id ? {...r, dibayar: newDibayar, keterangan: inputKet} : r);
        setDb({...db, registrations: newRegs});
      }
    } else {
      const newRegs = db.registrations.map(r => r.id === editing.id ? {...r, dibayar: newDibayar, keterangan: inputKet} : r);
      setDb({...db, registrations: newRegs});
    }
    
    setEditing(null);
    setInputBayar("");
  };

  const handleDelete = async (id) => {
    if(window.confirm('Hapus permanen data ini dari Spreadsheet?')) {
      if (GAS_URL) {
        const res = await callAPI("delete_registration", { id });
        if(res && res.status === 'success') {
           setDb({...db, registrations: db.registrations.filter(x => x.id !== id)});
        }
      } else {
        setDb({...db, registrations: db.registrations.filter(x => x.id !== id)});
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
       <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Database Pendaftar</h2>
          <span className="bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm">{db.registrations.length} Data Realtime</span>
       </div>
       
       <div className="overflow-x-auto w-full hide-scrollbar">
          <table className="w-full text-left min-w-[900px] whitespace-nowrap">
            <thead className="bg-white text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200">
               <tr>
                 <th className="p-5 pl-6">Nama & Kontak</th>
                 <th className="p-5">Pilihan Paket</th>
                 <th className="p-5 text-right">Tagihan</th>
                 <th className="p-5 text-right">Telah Bayar</th>
                 <th className="p-5 text-right">Sisa Hutang</th>
                 <th className="p-5 text-center">Tindakan</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {db.registrations.length === 0 ? <tr><td colSpan="6" className="p-16 text-center text-slate-400 font-medium">Belum ada transaksi tercatat di Spreadsheet.</td></tr> : db.registrations.map((r, idx) => {
                 const sisa = r.tagihan - r.dibayar;
                 const lunas = sisa <= 0;
                 return (
                   <tr key={idx} className="hover:bg-slate-50 transition-colors">
                     <td className="p-5 pl-6">
                        <p className="font-bold text-slate-800 text-sm">{r.nama}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">{r.phone} <span className="mx-1">•</span> {r.tanggal}</p>
                     </td>
                     <td className="p-5">
                        <p className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 inline-block">{r.paket}</p>
                        <p className="text-[10px] text-slate-400 mt-1">Kamar: {r.kamar}</p>
                     </td>
                     <td className="p-5 text-right font-mono font-medium text-slate-500 text-sm">{formatRupiah(r.tagihan)}</td>
                     <td className="p-5 text-right font-mono font-bold text-emerald-600 text-sm">{formatRupiah(r.dibayar)}</td>
                     <td className="p-5 text-right font-mono font-bold text-sm">
                        {lunas ? <span className="text-emerald-500">Rp 0 (LUNAS)</span> : <span className="text-red-500">{formatRupiah(sisa)}</span>}
                     </td>
                     <td className="p-5 text-center">
                        <div className="flex items-center justify-center gap-2">
                           <button onClick={()=>{setEditing(r); setInputKet(r.keterangan||"");}} className="bg-slate-800 text-white px-4 py-2 rounded-lg text-[10px] font-bold hover:bg-emerald-600 transition-colors shadow-sm">CEK BUKTI & UPDATE</button>
                           <button onClick={()=>handleDelete(r.id)} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"><TrashIcon/></button>
                        </div>
                     </td>
                   </tr>
                 );
               })}
            </tbody>
          </table>
       </div>

       {editing && (
         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md animate-[fadeIn_0.2s_ease-out] flex flex-col">
               <div className="flex justify-between items-center mb-6 border-b pb-4">
                 <h3 className="text-xl font-bold text-slate-800">Kasir: {editing.nama}</h3>
                 <button onClick={()=>setEditing(null)} className="text-slate-400 hover:text-red-500 font-bold">X</button>
               </div>
               
               {editing.buktiBayar ? (
                  <div className="mb-4 rounded-xl overflow-hidden border border-slate-200 relative">
                    <a href={editing.buktiBayar} target="_blank" rel="noreferrer">
                      <img src={editing.buktiBayar} alt="Bukti Transfer" className="w-full h-40 object-cover hover:opacity-90" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity text-white text-xs font-bold">Klik Untuk Perbesar</div>
                    </a>
                  </div>
               ) : <div className="mb-4 h-32 bg-slate-100 flex items-center justify-center text-xs text-slate-400 rounded-xl">TIDAK ADA LAMPIRAN BUKTI</div>}

               <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Tambah Cicilan Baru (Rp)</label>
               <input type="text" className="w-full p-4 bg-emerald-50 rounded-xl border border-emerald-200 outline-none font-bold text-emerald-700 text-2xl text-center mb-4 focus:border-emerald-500" value={inputBayar} onChange={e=>setInputBayar(handleRupiahInput(e.target.value))} placeholder="Rp 0" />
               
               <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Keterangan / Catatan</label>
               <textarea className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 outline-none text-sm mb-6 h-20" value={inputKet} onChange={e=>setInputKet(e.target.value)} placeholder="..." />

               <button onClick={updateBayar} className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 shadow-md">SIMPAN KE SPREADSHEET</button>
            </div>
         </div>
       )}
    </div>
  );
}

// --- ADMIN TAB: KELOLA PAKET (CRUD, FILE UPLOAD & AI) ---
function AdminTabPaket({ db, sync, callAPI }) {
  const [form, setForm] = useState({ namaPaket: '', harga: '', jadwal: '', fitur: '' });
  const [isAI, setIsAI] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [previewFiles, setPreviewFiles] = useState([]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setPreviewFiles(files);
  };

  const askAI = async () => {
    if(!form.namaPaket || !form.harga) return alert('Isi minimal Nama Paket & Harga Jual.');
    setIsAI(true);
    
    if(GAS_URL) {
      const res = await callAPI("ask_gemini", { prompt: `Buatkan iklan travel umrah. Nama Paket: ${form.namaPaket}. Harga: ${form.harga}. Buat menarik dan islami.` });
      if(res && res.status === 'success') {
         setAiResult({ h: res.data.headline || form.namaPaket, d: res.data.deskripsi || "Penawaran spesial dari kami." });
         setIsAI(false);
         return;
      }
    }
    
    // Fallback Lokal
    setTimeout(() => {
      setAiResult({ h: `Promo Spesial ${form.namaPaket}`, d: `Segera daftar paket ${form.namaPaket} dengan harga ${form.harga}. Kuota sangat terbatas, pastikan ibadah Anda nyaman.`});
      setIsAI(false);
    }, 1500);
  };

  const publish = async () => {
    let imagesBase64 = [];
    if (previewFiles.length > 0 && GAS_URL) {
       for(let i=0; i<previewFiles.length; i++) {
          const b64 = await convertToBase64(previewFiles[i]);
          imagesBase64.push(b64);
       }
    }

    const promoData = {
      id: Date.now(),
      namaPaket: form.namaPaket,
      jadwal: form.jadwal,
      harga: form.harga,
      headline: aiResult.h,
      deskripsi: aiResult.d,
      fitur: form.fitur ? form.fitur.split(',') : ["Fasilitas Terbaik"],
      saran_layout: previewFiles.length >= 2 ? "split_screen" : "hero_only"
    };

    if (GAS_URL) {
      const res = await callAPI("add_promo", { promoData, imagesFile: imagesBase64 });
      if (res && res.status === 'success') {
         window.location.reload(); 
      }
    } else {
      // Mockup Mode
      promoData.images = previewFiles.length > 0 ? [URL.createObjectURL(previewFiles[0])] : ["https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80"];
      sync({ ...db, promos: [promoData, ...db.promos] });
      setForm({ namaPaket:'', harga:'', jadwal:'', fitur:'' });
      setPreviewFiles([]);
      setAiResult(null);
    }
  };

  const hapusPromo = (id) => {
     if(window.confirm('Hapus paket ini?')) {
        sync({ ...db, promos: db.promos.filter(p => p.id !== id) });
     }
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {/* Form Kiri */}
         <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold mb-6 text-slate-800">1. Draft Data Paket</h2>
            <div className="space-y-4">
               <div><label className="text-[10px] font-bold uppercase text-slate-500 pl-2 mb-1 block">Nama Paket</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-sm" value={form.namaPaket} onChange={e=>setForm({...form, namaPaket: e.target.value})} placeholder="Cth: Umrah Plus Dubai" /></div>
               <div className="grid grid-cols-2 gap-4">
                 <div><label className="text-[10px] font-bold uppercase text-slate-500 pl-2 mb-1 block">Harga Jual</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold text-emerald-600 text-sm" value={form.harga} onChange={e=>setForm({...form, harga: handleRupiahInput(e.target.value)})} placeholder="Rp 0" /></div>
                 <div><label className="text-[10px] font-bold uppercase text-slate-500 pl-2 mb-1 block">Jadwal Fix</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-sm" value={form.jadwal} onChange={e=>setForm({...form, jadwal: e.target.value})} placeholder="Tgl/Bulan" /></div>
               </div>
               <div><label className="text-[10px] font-bold uppercase text-slate-500 pl-2 mb-1 block">Fitur Utama (Koma)</label><textarea className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium text-sm h-20" value={form.fitur} onChange={e=>setForm({...form, fitur: e.target.value})} placeholder="Cth: Kereta Cepat, Hotel Bintang 5..." /></div>
               
               <div className="border-2 border-dashed border-slate-200 p-6 rounded-xl text-center bg-slate-50 hover:bg-slate-100 transition-colors">
                  {previewFiles.length > 0 ? (
                     <div className="flex flex-col items-center">
                       <p className="text-xs font-bold text-emerald-600 mb-2">✅ {previewFiles.length} Gambar Disiapkan</p>
                       <button onClick={() => setPreviewFiles([])} className="text-xs text-red-500 font-bold border px-3 py-1 rounded hover:bg-red-50">Hapus & Ganti</button>
                     </div>
                  ) : (
                    <label className="cursor-pointer block">
                       <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Upload Banner Ke Drive</span>
                       <span className="bg-white border border-slate-200 px-4 py-2 rounded-lg text-xs font-bold text-slate-600 inline-block shadow-sm hover:bg-slate-50">Pilih Gambar</span>
                       <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                  )}
               </div>

               <button onClick={askAI} disabled={isAI} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-sm flex justify-center items-center gap-2 hover:bg-slate-800 transition-colors mt-2">
                  <IconSpark className={isAI ? 'animate-spin text-emerald-400' : 'text-yellow-400'}/> {isAI ? 'Gemini Sedang Berpikir...' : 'Susun Teks Promosi via AI'}
               </button>
            </div>
         </div>

         {/* Panel Kanan AI */}
         <div className="bg-white p-8 rounded-3xl shadow-sm border border-emerald-200 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full"></div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-emerald-900 relative z-10"><IconSpark className="text-emerald-500"/> 2. Review Hasil AI & Simpan</h2>
            {aiResult ? (
              <div className="flex-1 flex flex-col relative z-10 animate-[fadeIn_0.3s_ease-out]">
                 <label className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest pl-2 mb-2">Headline Iklan (Bisa Diedit)</label>
                 <input type="text" className="w-full p-4 bg-white rounded-xl font-bold text-slate-800 mb-4 outline-none border border-emerald-200 shadow-sm" value={aiResult.h} onChange={e=>setAiResult({...aiResult, h: e.target.value})} />
                 
                 <label className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest pl-2 mb-2">Deskripsi Penawaran (Bisa Diedit)</label>
                 <textarea className="text-slate-600 font-medium text-sm leading-relaxed flex-1 outline-none bg-emerald-50/50 p-5 rounded-xl border border-emerald-100 mb-6 shadow-inner" value={aiResult.d} onChange={e=>setAiResult({...aiResult, d: e.target.value})} />
                 
                 <button onClick={publish} className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-emerald-700 transition-colors">SIMPAN KE SPREADSHEET & WEB</button>
              </div>
            ) : <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 text-xs font-bold uppercase tracking-widest">Area Review AI</div>}
         </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
         <h2 className="text-xl font-bold mb-6 text-slate-800">Daftar Paket Aktif di Website</h2>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {db.promos.length===0 && <p className="text-slate-400 text-sm font-medium col-span-full">Belum ada paket yang ditayangkan.</p>}
            {db.promos.map((p, idx) => (
              <div key={idx} className="border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow bg-slate-50 flex flex-col">
                 {p.images && p.images[0] && <img src={p.images[0]} className="h-32 w-full object-cover rounded-xl mb-4" />}
                 <h4 className="font-bold text-slate-800 mb-1">{p.namaPaket}</h4>
                 <p className="text-xs text-slate-500 mb-3 font-bold">{p.jadwal}</p>
                 <p className="font-bold text-emerald-600 text-lg mb-5">{p.harga}</p>
                 <button onClick={()=>hapusPromo(p.id)} className="mt-auto py-2.5 bg-white text-red-500 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-50 flex justify-center items-center gap-2"><TrashIcon/> Hapus Paket Ini</button>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}

// --- ADMIN TAB: KONTEN TEKS & AI ---
function AdminTabKonten({ db, sync, callAPI }) {
  const [h, setH] = useState(db.hero);
  const [i, setI] = useState(db.intros);
  const [target, setTarget] = useState('paket');
  const [prompt, setPrompt] = useState('');
  const [draft, setDraft] = useState({title:'', desc:''});
  const [isAI, setIsAI] = useState(false);

  const saveHero = () => {
    sync({ ...db, hero: h, intros: i });
  };

  const askAI = async () => {
    setIsAI(true);
    if(GAS_URL) {
      const res = await callAPI("ask_gemini", { prompt: `Buatkan judul dan paragraf pengantar untuk halaman web travel umrah bagian ${target}. Arahan: ${prompt}` });
      if(res && res.status === 'success') {
        setDraft({ title: res.data.headline || "Headline AI", desc: res.data.deskripsi || "Deskripsi AI" });
      }
    } else {
      setTimeout(() => {
        setDraft({ title: "Draft AI Lokal", desc: "Silakan hubungkan VITE_GAS_URL agar Gemini AI berfungsi penuh." });
      }, 1000);
    }
    setIsAI(false);
  };

  const publishDraft = () => {
    const newIntros = { ...i, [target]: { title: draft.title, desc: draft.desc } };
    setI(newIntros);
    sync({ ...db, intros: newIntros });
    setDraft({title:'', desc:''});
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
       <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-6 text-slate-800">Teks Banner Utama (Beranda)</h2>
          <div className="space-y-5">
             <div><label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 pl-2">Badge Atas</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-none focus:border-emerald-500 text-sm" value={h.badge} onChange={e=>setH({...h, badge: e.target.value})} /></div>
             <div><label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 pl-2">Judul Besar</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-lg outline-none focus:border-emerald-500" value={h.title} onChange={e=>setH({...h, title: e.target.value})} /></div>
             <div><label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 pl-2">Paragraf Deskripsi</label><textarea className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-600 outline-none h-24 text-sm" value={h.desc} onChange={e=>setH({...h, desc: e.target.value})} /></div>
             <button onClick={saveHero} className="px-8 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-sm hover:bg-emerald-700 transition-colors">SIMPAN HERO</button>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-5">
             <h2 className="text-xl font-bold mb-2 text-slate-800">Generator Pengantar Halaman</h2>
             <select value={target} onChange={e=>setTarget(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl border outline-none font-bold text-sm">
                <option value="paket">Halaman Paket</option>
                <option value="jadwal">Halaman Jadwal</option>
             </select>
             <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl border outline-none h-24 text-sm font-medium" placeholder="Beri instruksi ke AI..."></textarea>
             <button onClick={askAI} disabled={isAI} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors"><IconSpark className="inline mr-2"/> {isAI ? 'Memproses...' : 'GENERATE DENGAN AI'}</button>
          </div>
          
          <div className="bg-emerald-50 p-8 rounded-3xl shadow-sm border border-emerald-200 space-y-5">
             <h2 className="text-xl font-bold mb-2 text-emerald-900">Review & Publish</h2>
             <input type="text" value={draft.title} onChange={e=>setDraft({...draft, title: e.target.value})} className="w-full p-4 bg-white rounded-xl border border-emerald-200 outline-none font-bold text-sm" placeholder="Headline AI..." />
             <textarea value={draft.desc} onChange={e=>setDraft({...draft, desc: e.target.value})} className="w-full p-4 bg-white rounded-xl border border-emerald-200 outline-none h-32 text-sm font-medium" placeholder="Deskripsi AI..." />
             <button onClick={publishDraft} className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors">SIMPAN KE HALAMAN</button>
          </div>
       </div>
    </div>
  );
}

// --- ADMIN TAB: NILAI JUAL / KEUNGGULAN ---
function AdminTabKeunggulan({ db, sync }) {
  const [f, setF] = useState({ title:'', desc:'' });

  const add = () => {
    if(!f.title) return;
    const newK = [...db.keunggulan, { id: Date.now(), title: f.title, desc: f.desc }];
    sync({ ...db, keunggulan: newK });
    setF({title:'', desc:''});
  };

  const hapus = (id) => {
    sync({ ...db, keunggulan: db.keunggulan.filter(k => k.id !== id) });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
       <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-6 text-slate-800">Tambah Keunggulan Travel</h2>
          <div className="space-y-4">
             <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Poin Utama</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-sm" value={f.title} onChange={e=>setF({...f, title: e.target.value})} placeholder="Cth: Izin Resmi" /></div>
             <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Penjelasan Singkat</label><textarea className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium text-sm h-24" value={f.desc} onChange={e=>setF({...f, desc: e.target.value})} placeholder="..." /></div>
             <button onClick={add} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-colors">SIMPAN DATA</button>
          </div>
       </div>
       <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-6 text-slate-800">List Ditampilkan di Web</h2>
          <div className="space-y-3">
             {db.keunggulan.length===0 && <p className="text-slate-400 text-sm">Belum ada poin keunggulan.</p>}
             {db.keunggulan.map(k => (
                <div key={k.id} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                   <div className="pr-4">
                      <p className="font-bold text-slate-800 text-sm mb-1">{k.title}</p>
                      <p className="text-xs text-slate-500 line-clamp-2">{k.desc}</p>
                   </div>
                   <button onClick={() => hapus(k.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"><TrashIcon/></button>
                </div>
             ))}
          </div>
       </div>
    </div>
  );
}

// --- ADMIN TAB: BRANDING & BANK ---
function AdminTabSettings({ db, sync }) {
  const [s, setS] = useState(db.settings);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-[fadeIn_0.3s_ease-out]">
       <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-6">
          <h2 className="text-xl font-bold mb-4 text-slate-800">Identitas Brand</h2>
          <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Nama Travel</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold focus:border-slate-800 text-sm" value={s.namaTravel} onChange={e=>setS({...s, namaTravel: e.target.value})} /></div>
          <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Nomor WhatsApp (62...)</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none font-mono font-bold focus:border-slate-800 text-sm" value={s.waAdmin} onChange={e=>setS({...s, waAdmin: e.target.value})} /></div>
          
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center bg-slate-50">
             {s.logoUrl ? (
                <div className="relative">
                   <img src={s.logoUrl} alt="Logo" className="h-16 object-contain" />
                   <button onClick={()=>setS({...s, logoUrl: ""})} className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1"><TrashIcon/></button>
                </div>
             ) : (
                <label className="cursor-pointer flex flex-col items-center w-full">
                   <span className="text-xs font-bold text-slate-500 mb-2">Upload URL Logo PT (PNG)</span>
                   <input type="text" className="w-full p-3 text-xs border rounded-lg outline-none focus:border-emerald-500" value={s.logoUrl} onChange={e=>setS({...s, logoUrl: e.target.value})} placeholder="https://..." />
                </label>
             )}
          </div>
          
          <div className="pt-4">
             <label className="text-[10px] font-bold text-slate-500 uppercase block mb-3 pl-2">Skema Warna Web (Theme)</label>
             <div className="flex gap-4">
               <div className="flex-1"><input type="color" className="w-full h-10 rounded-lg cursor-pointer" value={s.colorPrimary} onChange={e=>setS({...s, colorPrimary: e.target.value})} /><p className="text-[9px] text-center mt-1 text-slate-500 font-bold uppercase">Utama</p></div>
               <div className="flex-1"><input type="color" className="w-full h-10 rounded-lg cursor-pointer" value={s.colorSecondary} onChange={e=>setS({...s, colorSecondary: e.target.value})} /><p className="text-[9px] text-center mt-1 text-slate-500 font-bold uppercase">Gelap</p></div>
               <div className="flex-1"><input type="color" className="w-full h-10 rounded-lg cursor-pointer" value={s.colorAccent} onChange={e=>setS({...s, colorAccent: e.target.value})} /><p className="text-[9px] text-center mt-1 text-slate-500 font-bold uppercase">Aksen</p></div>
             </div>
          </div>
       </div>

       <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col">
          <h2 className="text-xl font-bold mb-6 text-slate-800">Rekening Penerimaan Dana</h2>
          <div className="space-y-4 flex-1">
             <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Nama Bank</label><input type="text" className="w-full p-4 bg-emerald-50 border border-emerald-100 rounded-xl outline-none font-semibold text-sm" value={s.bankName} onChange={e=>setS({...s, bankName: e.target.value})} /></div>
             <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Nomor Rekening</label><input type="text" className="w-full p-4 bg-emerald-50 border border-emerald-100 rounded-xl outline-none font-mono font-bold text-emerald-700 text-lg tracking-widest" value={s.bankRek} onChange={e=>setS({...s, bankRek: e.target.value})} /></div>
             <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Atas Nama</label><input type="text" className="w-full p-4 bg-emerald-50 border border-emerald-100 rounded-xl outline-none font-semibold text-sm" value={s.bankOwner} onChange={e=>setS({...s, bankOwner: e.target.value})} /></div>
          </div>
          <button onClick={()=>sync({ ...db, settings: s })} className="w-full py-4 mt-6 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-emerald-700 transition-colors">TERAPKAN KONFIGURASI WEB</button>
       </div>
    </div>
  );
}

// --- ADMIN TAB: SECURITY ---
function AdminTabSecurity({ auth, setAuth }) {
  const [f, setF] = useState({ user: auth.user, pass: auth.pass });
  return (
    <div className="max-w-md mx-auto bg-white p-10 rounded-3xl shadow-sm border border-slate-200 text-center animate-[fadeIn_0.3s_ease-out]">
       <h2 className="text-xl font-bold mb-8 text-slate-800">Ubah Keamanan Sistem</h2>
       <div className="space-y-5 text-left">
          <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Username Baru</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-none text-sm" value={f.user} onChange={e=>setF({...f, user: e.target.value})} /></div>
          <div><label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 pl-2">Password Baru</label><input type="password" placeholder="••••••••" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-none text-sm" value={f.pass} onChange={e=>setF({...f, pass: e.target.value})} /></div>
          <button onClick={()=>{ setAuth(f); alert('Keamanan Diperbarui!'); }} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-colors mt-4">SIMPAN KREDENSIAL</button>
       </div>
    </div>
  );
}

/* * Tambahkan CSS ini ke src/index.css proyek Anda untuk efek animasi & scrollbar yang rapi:
 * * @tailwind base;
 * @tailwind components;
 * @tailwind utilities;
 * * @keyframes fadeIn {
 * from { opacity: 0; transform: translateY(10px); }
 * to { opacity: 1; transform: translateY(0); }
 * }
 * * .hide-scrollbar::-webkit-scrollbar { display: none; }
 * .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
 */
