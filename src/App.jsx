import React, { useState, useEffect } from 'react';

// ==========================================
// 1. API & HELPER UTILITIES
// ==========================================
const GAS_URL = "https://script.google.com/macros/s/AKfycbwFSOtw06l2P-21BpQSybxUlg84i-tWApdtboPFg9WpMv7_X1QSX00vaODR44FEn1Zy/exec"; // Kosongkan untuk mode Demo Lokal. Isi dengan URL Web App GAS Anda untuk live database.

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
// 2. ICON COMPONENTS (PREMIUM SOLID / FA STYLE)
// ==========================================
const IconWA = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>;
const IconSpark = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"></path></svg>;
const IconSettings = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.56-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.73 8.87a.49.49 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .43-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.49-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"></path></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"></path></svg>;
const CopyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"></path></svg>;
const CheckIcon = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path></svg>;
const ShieldIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="text-emerald-500 drop-shadow-md"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"></path></svg>;
const UploadIcon = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"></path></svg>;

// Solid Icons for Features
const HotelIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3zm-2 10H8v-2h2v2zm4 0h-2v-2h2v2z"></path></svg>;
const PlaneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"></path></svg>;
const FoodIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.88 3.75 3.99V22h2.5v-9.01C11.34 12.88 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"></path></svg>;
const BusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"></path></svg>;
const StarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path></svg>;

const getFeatureIcon = (type) => {
  switch(type?.toLowerCase()) {
    case 'hotel': return <HotelIcon />;
    case 'plane': return <PlaneIcon />;
    case 'food': return <FoodIcon />;
    case 'bus': return <BusIcon />;
    default: return <StarIcon />;
  }
};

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
  const [isProcessing, setIsProcessing] = useState(false); 
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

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

  // --- MOCK / FETCH DATA ---
  useEffect(() => {
    if (!GAS_URL) {
      setDb({
        settings: {
          namaTravel: "Al-Hijrah Travel", logoUrl: "", waAdmin: "6281234567890",
          bankName: "BSI", bankRek: "7123456789", bankOwner: "PT Al-Hijrah",
          colorPrimary: "#047857", colorSecondary: "#022c22", colorAccent: "#10b981"
        },
        hero: { badge: "Amanah & Berpengalaman", title: "Ibadah Khusyuk Sesuai Sunnah", desc: "Wujudkan rindu ke Baitullah bersama kami. Pelayanan VIP, Hotel Bintang 5, dan Bimbingan muthawwif berpengalaman." },
        intros: { paket: { title: "Pilihan Paket Ibadah", desc: "Kenyamanan dan kekhusyukan Anda adalah prioritas kami." }, jadwal: { title: "Jadwal Keberangkatan", desc: "Amankan seat Anda segera." } },
        promos: [
          { id: 1, namaPaket: "Umrah Spesial Ramadhan", jadwal: "15 Maret 2026", harga: "Rp 42.500.000", headline: "Keberkahan Maksimal di Bulan Suci", deskripsi: "Nikmati kekhusyukan ibadah di bulan Ramadhan dengan fasilitas premium hotel tepat di depan Masjidil Haram.", 
            fitur: [{icon: 'hotel', text: 'Hotel Dar Al Tawhid'}, {icon: 'plane', text: 'Saudia Airlines'}, {icon: 'bus', text: 'Kereta Cepat Haramain'}], 
            images: ["https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80"] }
        ],
        keunggulan: [
          { id: 1, title: "Legalitas Terjamin", desc: "Berizin resmi Kemenag RI, aman dan terpercaya." },
          { id: 2, title: "Muthawwif Sunnah", desc: "Bimbingan ibadah intensif sesuai syariat." },
          { id: 3, title: "Akomodasi VIP", desc: "Hotel premium sangat dekat dengan pelataran." }
        ],
        registrations: []
      });
      setIsDataLoaded(true);
      return;
    }

    fetch(GAS_URL + "?action=get_data")
      .then(res => res.json())
      .then(result => {
        if(result.status === 'success') { setDb(result.data); setIsDataLoaded(true); }
      }).catch(err => { console.error(err); showToast("Gagal memuat Database Server.", "error"); setIsDataLoaded(true); });
  }, []);

  const callAPI = async (action, payload) => {
    if (!GAS_URL) {
      showToast("Tersimpan Sementara (Mode Demo Lokal)", "success");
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
      showToast("Koneksi Server Error!", "error");
      return null;
    }
  };

  useEffect(() => {
    if (db.settings.logoUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.getElementsByTagName('head')[0].appendChild(link); }
      link.href = db.settings.logoUrl;
    }
  }, [db.settings.logoUrl]);

  if (!isDataLoaded) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 flex-col gap-6">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-emerald-200 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin shadow-lg shadow-emerald-500/20"></div>
      </div>
      <p className="text-emerald-700 font-black tracking-widest text-xs uppercase animate-pulse">Menyiapkan Pengalaman...</p>
    </div>
  );

  const themeStyles = { "--p": db.settings.colorPrimary, "--s": db.settings.colorSecondary, "--a": db.settings.colorAccent };

  return (
    <div style={themeStyles} className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* GLOBAL TOAST NOTIFICATION (ULTRA MODERN GLASS) */}
      {toast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[9999] animate-[fadeIn_0.3s_ease-out] pointer-events-none">
          <div className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-sm tracking-wide backdrop-blur-xl border ${toast.type==='error' ? 'bg-red-600/90 border-red-500/50 text-white shadow-red-500/30' : 'bg-slate-900/90 border-slate-700 text-white shadow-emerald-500/20'}`}>
             {toast.type === 'success' ? <CheckIcon className="w-5 h-5 text-emerald-400 drop-shadow-md"/> : "⚠️"}
             {toast.msg}
          </div>
        </div>
      )}

      {isProcessing && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[999] flex flex-col items-center justify-center animate-[fadeIn_0.2s_ease-out]">
           <div className="w-16 h-16 border-[5px] border-white/20 border-t-white rounded-full animate-spin mb-4 shadow-2xl"></div>
           <p className="font-black tracking-[0.2em] uppercase text-xs text-white drop-shadow-md">Memproses Data...</p>
        </div>
      )}

      {/* --- NAVBAR UTAMA GLOSSY --- */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${view === 'admin' ? 'bg-white border-b border-slate-100 shadow-[0_4px_30px_rgba(0,0,0,0.03)]' : 'bg-white/70 backdrop-blur-2xl border-b border-white/50 shadow-[0_4px_30px_rgba(0,0,0,0.05)]'}`}>
        <div className="max-w-7xl mx-auto px-4 lg:px-8 flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => { setView('jamaah'); setActivePage('beranda'); window.scrollTo(0,0); }}>
              {db?.settings?.logoUrl ? (
                <img src={db.settings.logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded-xl shadow-md group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-b from-[var(--p)] to-[var(--s)] text-white flex items-center justify-center font-black text-xl shadow-lg shadow-[var(--p)]/30 group-hover:scale-105 transition-transform duration-300 border-t border-white/30">
                  {db?.settings?.namaTravel?.charAt(0) || 'U'}
                </div>
              )}
              <span className={`font-black text-xl tracking-tight leading-none ${view === 'admin' ? 'text-slate-800' : 'text-slate-800 group-hover:text-[var(--p)] transition-colors'}`}>
                {db?.settings?.namaTravel} <br/>
                <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[var(--p)] opacity-80">Official Agent</span>
              </span>
            </div>

            {/* Menu Jamaah Desktop */}
            {view === 'jamaah' && (
              <div className="hidden md:flex items-center bg-white/50 p-1.5 rounded-full border border-slate-200/60 shadow-sm backdrop-blur-md">
                {['Beranda', 'Paket', 'Jadwal'].map(m => (
                  <button key={m} onClick={() => { setActivePage(m.toLowerCase()); window.scrollTo({top:0, behavior:'smooth'}); }} 
                    className={`px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${activePage === m.toLowerCase() ? 'bg-[var(--p)] text-white shadow-md shadow-[var(--p)]/30 scale-105' : 'text-slate-500 hover:text-[var(--p)] hover:bg-white'}`}>
                    {m}
                  </button>
                ))}
              </div>
            )}

            {/* Toggle Admin */}
            <button 
              onClick={() => { if (view === 'jamaah') setView('admin'); else { setView('jamaah'); setActivePage('beranda'); window.scrollTo(0,0); } }}
              className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 shadow-md active:scale-95 flex items-center gap-2 ${view === 'admin' ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100' : 'bg-gradient-to-b from-slate-800 to-slate-900 text-white hover:shadow-xl hover:shadow-slate-900/20 border-t border-slate-700'}`}
            >
              {view === 'jamaah' ? <><IconSettings /> <span className="hidden sm:inline">PANEL ADMIN</span></> : <span>KELUAR SISTEM</span>}
            </button>
        </div>

        {/* Mobile Menu Jamaah */}
        {view === 'jamaah' && (
          <div className="md:hidden w-full bg-white/80 backdrop-blur-xl border-t border-slate-100 flex overflow-x-auto hide-scrollbar px-4 py-3 gap-2 shadow-sm">
             {['Beranda', 'Paket', 'Jadwal'].map(m => (
               <button key={m} onClick={() => { setActivePage(m.toLowerCase()); window.scrollTo(0,0); }} className={`flex-1 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activePage === m.toLowerCase() ? 'bg-[var(--p)] text-white shadow-md shadow-[var(--p)]/30' : 'bg-slate-100 text-slate-500'}`}>
                 {m}
               </button>
             ))}
          </div>
        )}
      </nav>

      {/* --- CONTENT ROUTER --- */}
      <main className={`${view === 'jamaah' ? 'pt-32 md:pt-24' : 'pt-24'}`}>
        {view === 'jamaah' ? (
          <JamaahView page={activePage} setActivePage={setActivePage} db={db} callAPI={callAPI} showToast={showToast} />
        ) : (
          <AdminView isLoggedIn={isAdminLoggedIn} setLogin={setIsAdminLoggedIn} auth={adminAuth} setAuth={setAdminAuth} db={db} setDb={setDb} callAPI={callAPI} showToast={showToast} />
        )}
      </main>

      {/* --- WHATSAPP FLOATING --- */}
      {view === 'jamaah' && (
        <a href={`https://wa.me/${db?.settings?.waAdmin}?text=Assalamu'alaikum%20Admin%20${db?.settings?.namaTravel},%20saya%20ingin%20tanya%20paket%20Umrah.`} 
           target="_blank" rel="noreferrer"
           className="fixed bottom-6 right-6 z-40 bg-gradient-to-br from-[#25D366] to-[#1DA851] text-white p-4 rounded-full shadow-2xl shadow-[#25D366]/40 hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center animate-bounce border border-white/40 backdrop-blur-sm">
           <IconWA />
        </a>
      )}
    </div>
  );
}

// ==========================================
// 4. JAMAAH VIEW (Frontend Web Ultra Modern)
// ==========================================
function JamaahView({ page, setActivePage, db, callAPI, showToast }) {
  const [selectedPromo, setSelectedPromo] = useState(null);

  if (selectedPromo) {
    return <RegistrationForm promo={selectedPromo} settings={db.settings} onBack={() => setSelectedPromo(null)} callAPI={callAPI} showToast={showToast} />;
  }

  if (page === 'beranda') {
    return (
      <div className="animate-[fadeIn_0.5s_ease-out]">
        {/* HERO MODERN GLOSSY */}
        <header className="relative min-h-[85vh] flex items-center justify-center px-4 sm:px-6 overflow-hidden bg-slate-900 rounded-b-[4rem] sm:rounded-b-[6rem] shadow-2xl shadow-slate-900/20 mb-8 mx-2 sm:mx-4">
           {/* Abstract Gradients */}
           <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-[var(--p)] rounded-full mix-blend-screen filter blur-[120px] opacity-70 animate-pulse"></div>
           <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-[var(--s)] rounded-full mix-blend-screen filter blur-[150px] opacity-90"></div>
           <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/50"></div>
           
           <div className="max-w-5xl mx-auto text-center relative z-10 flex flex-col items-center">
              <span className="bg-white/10 backdrop-blur-xl text-emerald-50 text-[10px] font-black uppercase tracking-[0.3em] px-6 py-3 rounded-full border border-white/20 mb-8 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
                {db?.hero?.badge || "Amanah & Terpercaya"}
              </span>
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-white leading-[1.05] mb-8 tracking-tighter drop-shadow-2xl">
                {db?.hero?.title || "Perjalanan Suci Anda"}
              </h1>
              <p className="text-slate-300 text-lg md:text-2xl font-medium max-w-2xl mx-auto mb-14 leading-relaxed drop-shadow-md">
                {db?.hero?.desc || "Bersama kami menuju Baitullah."}
              </p>
              <button onClick={() => { setActivePage('paket'); window.scrollTo({top:0, behavior:'smooth'}); }} className="group relative px-12 py-5 bg-white/10 backdrop-blur-md border border-white/30 text-white rounded-full font-black text-sm tracking-widest uppercase overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:bg-white hover:text-slate-900 hover:scale-105 transition-all duration-500 active:scale-95">
                 <span className="relative z-10 transition-colors">Eksplorasi Paket</span>
              </button>
           </div>
        </header>

        {/* KEUNGGULAN MODERN CARDS */}
        {db?.keunggulan?.length > 0 && (
          <section className="py-24 relative z-20">
             <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-20">
                   <h2 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">Mengapa Kami?</h2>
                   <div className="w-12 h-2 bg-[var(--p)] mx-auto mt-6 rounded-full"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   {db.keunggulan.map((k, i) => (
                     <div key={i} className="bg-white/80 backdrop-blur-xl p-12 rounded-[3rem] border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(4,120,87,0.1)] hover:-translate-y-2 transition-all duration-500 group">
                        <div className="w-20 h-20 bg-gradient-to-br from-slate-50 to-slate-100 rounded-[2rem] shadow-inner mb-8 flex items-center justify-center border border-slate-200/50 text-slate-400 group-hover:text-white group-hover:from-[var(--p)] group-hover:to-[var(--s)] group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                          <ShieldIcon />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-4 tracking-tight group-hover:text-[var(--p)] transition-colors">{k.title}</h3>
                        <p className="text-slate-500 leading-relaxed font-medium">{k.desc}</p>
                     </div>
                   ))}
                </div>
             </div>
          </section>
        )}
      </div>
    );
  }

  const isPaket = page === 'paket';
  const introData = isPaket ? db?.intros?.paket : db?.intros?.jadwal;

  return (
    <div className="animate-[fadeIn_0.4s_ease-out] pb-32 px-4 sm:px-6 min-h-screen">
       <div className="max-w-4xl mx-auto pt-12 pb-16 text-center">
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 tracking-tighter drop-shadow-sm">{introData?.title || 'Daftar Paket Ibadah'}</h1>
          <p className="text-slate-500 text-lg md:text-xl font-medium">{introData?.desc || 'Temukan paket terbaik untuk Anda.'}</p>
       </div>

       <div className={`max-w-7xl mx-auto ${isPaket ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10' : 'space-y-6'}`}>
          {!db?.promos || db.promos.length === 0 ? (
             <div className="col-span-full p-20 bg-white/60 backdrop-blur-xl rounded-[3rem] border border-white shadow-xl text-center">
                <span className="text-6xl block mb-6 opacity-50 drop-shadow-md">🕋</span>
                <p className="text-slate-800 font-black text-xl">Belum ada promo yang tersedia saat ini.</p>
                <p className="text-slate-500 font-medium mt-2">Silakan kunjungi kami kembali nanti.</p>
             </div>
          ) : db.promos.map((p, idx) => isPaket ? (
            /* CARD PAKET ULTRA MODERN GLOSSY */
            <div key={idx} className="bg-white/80 backdrop-blur-xl rounded-[3rem] p-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white overflow-hidden flex flex-col group hover:shadow-[0_20px_50px_rgba(4,120,87,0.15)] hover:-translate-y-2 transition-all duration-500">
               <div className="h-64 relative overflow-hidden rounded-[2.5rem] shadow-inner">
                 <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80'} alt={p.namaPaket} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent"></div>
                 <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest shadow-lg">
                    Seat Tersedia
                 </div>
                 <div className="absolute bottom-6 left-6 pr-6">
                   <h3 className="text-2xl font-black text-white leading-tight drop-shadow-lg tracking-tight">{p.namaPaket}</h3>
                 </div>
               </div>
               <div className="p-8 flex-1 flex flex-col">
                  <p className="text-slate-500 text-sm mb-6 leading-relaxed font-medium line-clamp-3">{p.deskripsi}</p>
                  
                  {/* Dynamic Icons Features */}
                  <div className="flex flex-wrap gap-2 mb-8">
                     {p.fitur && p.fitur.map((f, i) => {
                       const iconType = typeof f === 'object' ? f.icon : 'star';
                       const text = typeof f === 'object' ? f.text : f;
                       return (
                         <div key={i} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-white shadow-sm px-4 py-2.5 rounded-xl border border-slate-100">
                           <span className="text-[var(--p)]">{getFeatureIcon(iconType)}</span> {text}
                         </div>
                       )
                     })}
                  </div>
                  
                  <div className="pt-6 border-t border-slate-100/50 mt-auto flex flex-col gap-5">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Total Biaya</p>
                      <div className="flex items-end gap-3">
                         <p className="text-3xl font-black text-slate-900 tracking-tighter drop-shadow-sm">{p.harga}</p>
                         {p.hargaCoret && <p className="text-sm text-slate-400 line-through font-bold mb-1">{p.hargaCoret}</p>}
                      </div>
                    </div>
                    <button onClick={() => setSelectedPromo(p)} className="w-full bg-gradient-to-b from-[var(--p)] to-[var(--s)] text-white py-5 rounded-2xl font-black text-sm tracking-widest uppercase shadow-[0_4px_20px_rgba(4,120,87,0.3)] hover:shadow-[0_8px_30px_rgba(4,120,87,0.4)] border-t border-emerald-400/50 hover:scale-[1.02] active:scale-95 transition-all">DAFTAR SEKARANG</button>
                  </div>
               </div>
            </div>
          ) : (
            /* LIST JADWAL ULTRA MODERN GLOSSY */
            <div key={idx} className="bg-white/80 backdrop-blur-xl p-4 rounded-[3rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white flex flex-col md:flex-row items-center gap-6 group hover:shadow-[0_20px_40px_rgba(4,120,87,0.1)] hover:-translate-y-1 transition-all duration-300">
               <div className="bg-gradient-to-br from-slate-50 to-slate-100 py-10 px-8 rounded-[2.5rem] text-center min-w-[220px] group-hover:from-[var(--p)] group-hover:to-[var(--s)] transition-all duration-500 w-full md:w-auto shadow-inner border border-slate-200/50 group-hover:border-[var(--p)]">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 group-hover:text-emerald-200 transition-colors">Jadwal Fix</p>
                  <p className="text-2xl font-black text-slate-800 group-hover:text-white leading-tight transition-colors drop-shadow-sm">{p.jadwal}</p>
               </div>
               <div className="flex-1 text-center md:text-left px-4">
                  <h3 className="text-2xl font-black text-slate-800 mb-3 tracking-tight group-hover:text-[var(--p)] transition-colors">{p.namaPaket}</h3>
                  <p className="text-slate-500 font-medium text-sm line-clamp-2 leading-relaxed">{p.headline}</p>
               </div>
               <div className="text-center md:text-right px-6 w-full md:w-auto border-t md:border-t-0 border-slate-100 pt-6 md:pt-0">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Mulai Dari</p>
                  <p className="text-3xl font-black text-slate-900 tracking-tighter mb-6 drop-shadow-sm">{p.harga}</p>
                  <button onClick={() => setSelectedPromo(p)} className="w-full md:w-auto px-12 py-5 bg-gradient-to-b from-slate-800 to-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-[0_4px_15px_rgba(0,0,0,0.2)] hover:shadow-[0_8px_25px_rgba(4,120,87,0.3)] hover:from-[var(--p)] hover:to-[var(--s)] border-t border-slate-700 hover:border-emerald-400/50 active:scale-95 transition-all duration-300">BOOKING</button>
               </div>
            </div>
          ))}
       </div>
    </div>
  );
}

// ==========================================
// 5. REGISTRATION FORM (Modern Glass Modal)
// ==========================================
function RegistrationForm({ promo, settings, onBack, callAPI, showToast }) {
  const [form, setForm] = useState({ nama: '', wa: '', nominal: '', kamar: 'Quad', buktiFile: null, buktiPreview: null });
  const [isDone, setIsDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.buktiFile) return showToast("Mohon lampirkan foto bukti transfer.", "error");
    setIsSubmitting(true);
    
    if (!GAS_URL) {
      setTimeout(() => {
         setIsSubmitting(false);
         showToast("Pendaftaran Mockup Berhasil!", "success");
         setIsDone(true);
         window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 1500);
      return;
    }

    const base64Data = await convertToBase64(form.buktiFile);
    const payload = {
      id: Date.now(),
      tanggal: new Date().toLocaleString('id-ID', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit'}),
      nama: form.nama, phone: form.wa, paket: promo.namaPaket, kamar: form.kamar,
      tagihan: parseHarga(promo.harga), dibayar: parseHarga(form.nominal),
      buktiFile: base64Data, keterangan: "Daftar Web"
    };

    const res = await callAPI("register", payload);
    setIsSubmitting(false);
    if(res && res.status === 'success') {
       setIsDone(true);
       window.scrollTo({ top: 0, behavior: 'smooth' });
       showToast("Pendaftaran Berhasil Terekam!", "success");
    }
  };

  const copyRekening = () => {
    try {
        const t = document.createElement("textarea"); t.value = settings?.bankRek || "";
        document.body.appendChild(t); t.select(); document.execCommand("copy"); document.body.removeChild(t);
        showToast("Nomor rekening disalin!", "success");
    } catch(e) {}
  };

  if (isDone) return (
    <div className="max-w-2xl mx-auto p-12 sm:p-24 bg-white/80 backdrop-blur-xl rounded-[4rem] shadow-[0_40px_100px_rgba(0,0,0,0.08)] border border-white mt-12 text-center animate-[fadeIn_0.5s_ease-out]">
       <div className="w-32 h-32 bg-gradient-to-br from-emerald-100 to-emerald-50 text-[var(--p)] rounded-full flex items-center justify-center mx-auto mb-10 shadow-inner border border-emerald-100"><CheckIcon className="w-16 h-16 drop-shadow-md" /></div>
       <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-6 tracking-tighter">Pendaftaran Sukses!</h2>
       <p className="text-slate-500 text-lg mb-12 font-medium leading-relaxed">Tim kami akan segera memvalidasi pembayaran Anda dan menghubungi nomor WhatsApp yang terdaftar.</p>
       <button onClick={() => window.location.reload()} className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-slate-900/20 hover:bg-[var(--p)] hover:shadow-[var(--p)]/30 transition-all">SELESAI & KEMBALI</button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 animate-[fadeIn_0.3s_ease-out]">
       <button onClick={onBack} className="mb-8 font-black text-slate-400 hover:text-slate-800 flex items-center gap-3 text-[10px] uppercase tracking-widest transition-colors bg-white/80 backdrop-blur-md px-6 py-3 rounded-full shadow-sm border border-white w-fit">← Batal & Kembali</button>
       
       <div className="bg-white/80 backdrop-blur-xl rounded-[3rem] shadow-[0_20px_60px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col md:flex-row border border-white">
          <div className="bg-slate-900 p-10 sm:p-16 text-white md:w-2/5 flex flex-col relative overflow-hidden">
             <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-[var(--p)] rounded-full mix-blend-screen filter blur-[90px] opacity-60"></div>
             
             <div className="relative z-10">
               <h2 className="text-4xl font-black mb-6 leading-tight tracking-tighter drop-shadow-md">{promo?.namaPaket}</h2>
               <p className="text-emerald-300 mb-12 font-medium leading-relaxed opacity-90">{promo?.headline}</p>
             </div>

             <div className="bg-white/10 backdrop-blur-xl p-8 rounded-[2rem] border border-white/20 mt-auto relative z-10 shadow-2xl">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400 mb-6 drop-shadow-sm">Rekening Pembayaran</p>
                <p className="text-sm font-bold text-white mb-2">{settings?.bankName}</p>
                <p className="text-3xl font-black tracking-widest text-white mb-4 font-mono drop-shadow-md">{settings?.bankRek}</p>
                <div className="flex justify-between items-center mt-6 pt-6 border-t border-white/10">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">A/N {settings?.bankOwner}</p>
                  <button type="button" onClick={copyRekening} className="text-[10px] uppercase tracking-widest font-black bg-white/20 hover:bg-white text-white hover:text-slate-900 px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 backdrop-blur-sm"><CopyIcon/> Salin</button>
                </div>
             </div>
          </div>
          
          <form onSubmit={handleSubmit} className="p-10 sm:p-16 flex-1 space-y-8 bg-white/50">
             <div className="space-y-6">
               <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-4 block mb-3">Nama Sesuai Paspor</label>
                  <input type="text" required placeholder="Cth: Ahmad Fulan" className="w-full p-5 bg-white border border-slate-100 shadow-sm rounded-2xl outline-none font-bold text-slate-800 focus:ring-2 focus:ring-[var(--p)] focus:border-transparent transition-all" value={form.nama} onChange={e=>setForm({...form, nama: e.target.value})} />
               </div>
               <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-4 block mb-3">Nomor WhatsApp Aktif</label>
                  <input type="tel" required placeholder="Cth: 0812345..." className="w-full p-5 bg-white border border-slate-100 shadow-sm rounded-2xl outline-none font-bold text-slate-800 focus:ring-2 focus:ring-[var(--p)] focus:border-transparent transition-all" value={form.wa} onChange={e=>setForm({...form, wa: e.target.value})} />
               </div>

               <div>
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-4 block mb-3">Tipe Kamar Pilihan</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {['Quad', 'Triple', 'Double'].map(k => (
                    <label key={k} className="flex items-center justify-center p-5 border border-slate-100 bg-white shadow-sm rounded-2xl cursor-pointer has-[:checked]:bg-[var(--p)] has-[:checked]:text-white has-[:checked]:border-[var(--p)] hover:border-[var(--p)] transition-all group">
                       <input type="radio" name="kamar" value={k} checked={form.kamar===k} onChange={e=>setForm({...form, kamar: e.target.value})} className="sr-only"/>
                       <span className="text-sm font-black group-has-[:checked]:text-white text-slate-700 transition-colors">{k}</span>
                    </label>
                  ))}
                </div>
               </div>

               <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--p)] pl-4 block mb-3">Nominal Ditransfer (Rp)</label>
                  <input type="text" required placeholder="Rp 0" className="w-full p-5 bg-emerald-50/50 border border-emerald-100 rounded-2xl outline-none font-black text-[var(--p)] text-2xl shadow-inner focus:ring-2 focus:ring-emerald-400 transition-all" value={form.nominal} onChange={e=>setForm({...form, nominal: handleRupiahInput(e.target.value)})} />
               </div>
             </div>
             
             {/* Upload Modern Area */}
             <div className="border-2 border-dashed border-slate-200 p-10 rounded-[2.5rem] text-center bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 transition-all group">
                {form.buktiPreview ? (
                  <div className="relative inline-block">
                    <img src={form.buktiPreview} className="h-48 rounded-2xl border border-slate-200 shadow-lg object-cover" alt="Bukti Transfer" />
                    <button type="button" onClick={() => setForm({...form, buktiFile: null, buktiPreview: null})} className="absolute -top-4 -right-4 bg-red-500 text-white p-2.5 rounded-full shadow-xl hover:bg-red-600 hover:scale-110 transition-all"><TrashIcon/></button>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                     <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 w-20 h-20 flex items-center justify-center mx-auto mb-5 group-hover:scale-110 group-hover:bg-[var(--p)] group-hover:text-white transition-all text-slate-400"><UploadIcon className="w-10 h-10"/></div>
                     <span className="text-xs font-black text-slate-800 uppercase tracking-widest block mb-2">Upload Bukti Transfer</span>
                     <span className="text-xs font-medium text-slate-500">Format gambar harus jelas (Maks 5MB)</span>
                     <input type="file" required className="hidden" accept="image/*" onChange={(e) => {const file = e.target.files[0]; if(file) setForm({...form, buktiFile: file, buktiPreview: URL.createObjectURL(file)});}} />
                  </label>
                )}
             </div>

             <button type="submit" disabled={isSubmitting} className="w-full py-6 bg-gradient-to-b from-[var(--p)] to-[var(--s)] text-white rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-[0_8px_30px_rgba(4,120,87,0.3)] hover:shadow-[0_8px_40px_rgba(4,120,87,0.4)] border-t border-emerald-400/50 hover:scale-[1.02] active:scale-[0.98] transition-all mt-4 disabled:opacity-70">
                {isSubmitting ? 'MENGIRIM DATA...' : 'KONFIRMASI & KIRIM'}
             </button>
          </form>
       </div>
    </div>
  );
}

// ==========================================
// 6. ADMIN SYSTEM (Full API & Editable AI)
// ==========================================
function AdminView({ isLoggedIn, setLogin, auth, setAuth, db, setDb, callAPI, showToast }) {
  const [loginForm, setLoginForm] = useState({ u: '', p: '' });
  const [activeTab, setActiveTab] = useState('pendaftar');

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.u === auth.user && loginForm.p === auth.pass) {
      setLogin(true); showToast("Akses Diberikan", "success");
    } else showToast("Akses Ditolak! Kredensial tidak valid.", "error");
  };

  if (!isLoggedIn) return (
    <div className="flex items-center justify-center p-6 min-h-[85vh]">
       <form onSubmit={handleLogin} className="bg-white/80 backdrop-blur-xl p-12 sm:p-16 rounded-[4rem] shadow-[0_40px_100px_rgba(0,0,0,0.05)] border border-white w-full max-w-md animate-[fadeIn_0.5s_ease-out]">
          <div className="w-24 h-24 bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-slate-900/30 border-t border-slate-700"><IconSettings /></div>
          <h2 className="text-3xl font-black text-slate-800 mb-12 text-center tracking-tighter">Sistem Kendali</h2>
          <div className="space-y-6">
             <input type="text" placeholder="Username" className="w-full p-5 bg-white border border-slate-100 rounded-2xl outline-none font-bold text-center focus:border-slate-800 focus:ring-2 focus:ring-slate-100 transition-all shadow-sm" value={loginForm.u} onChange={e=>setLoginForm({...loginForm, u: e.target.value})} />
             <input type="password" placeholder="Password" className="w-full p-5 bg-white border border-slate-100 rounded-2xl outline-none font-bold text-center focus:border-slate-800 focus:ring-2 focus:ring-slate-100 transition-all shadow-sm" value={loginForm.p} onChange={e=>setLoginForm({...loginForm, p: e.target.value})} />
             <button className="w-full py-5 bg-[var(--p)] text-white rounded-2xl font-black shadow-xl shadow-[var(--p)]/30 hover:scale-[1.02] active:scale-95 transition-all mt-4 text-[10px] uppercase tracking-[0.3em]">MASUK DASHBOARD</button>
          </div>
       </form>
    </div>
  );

  const syncData = async (newDbState) => {
    if (!GAS_URL) {
      setDb(newDbState); showToast("Tersimpan (Mode Lokal)", "success"); return;
    }
    const payload = { settings: newDbState.settings, hero: newDbState.hero, intros: newDbState.intros, promos: newDbState.promos, keunggulan: newDbState.keunggulan };
    const res = await callAPI("update_web_data", payload);
    if(res && res.status === 'success') { setDb(newDbState); showToast("Sinkronisasi Cloud Berhasil!", "success"); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 pt-8 animate-[fadeIn_0.3s_ease-out]">
       {/* Admin Modern Sidebar / Topbar */}
       <div className="flex overflow-x-auto bg-white/80 backdrop-blur-md p-3 rounded-[2.5rem] mb-12 shadow-[0_8px_30px_rgba(0,0,0,0.03)] border border-white hide-scrollbar gap-2">
         {[
           {id: 'pendaftar', label: 'Kasir Jamaah'},
           {id: 'paket', label: 'Kelola Promo AI'},
           {id: 'konten', label: 'Teks Website'},
           {id: 'keunggulan', label: 'Fasilitas'},
           {id: 'settings', label: 'Brand & Bank'},
           {id: 'security', label: 'Akses'}
         ].map(t => (
           <button key={t.id} onClick={() => setActiveTab(t.id)} className={`whitespace-nowrap px-8 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all flex-1 md:flex-none text-center ${activeTab === t.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-white hover:text-slate-800'}`}>
             {t.label}
           </button>
         ))}
       </div>

       {activeTab === 'pendaftar' && <AdminTabPendaftar db={db} setDb={setDb} callAPI={callAPI} showToast={showToast} />}
       {activeTab === 'paket' && <AdminTabPaket db={db} sync={syncData} callAPI={callAPI} showToast={showToast} />}
       {activeTab === 'konten' && <AdminTabKonten db={db} sync={syncData} callAPI={callAPI} showToast={showToast} />}
       {activeTab === 'keunggulan' && <AdminTabKeunggulan db={db} sync={syncData} showToast={showToast} />}
       {activeTab === 'settings' && <AdminTabSettings db={db} sync={syncData} showToast={showToast} />}
       {activeTab === 'security' && <AdminTabSecurity auth={auth} setAuth={setAuth} showToast={showToast} />}
    </div>
  );
}

// --- ADMIN TAB: DATA JAMAAH ---
function AdminTabPendaftar({ db, setDb, callAPI, showToast }) {
  const [editing, setEditing] = useState(null);
  const [inputBayar, setInputBayar] = useState("");
  const [inputKet, setInputKet] = useState("");

  const updateBayar = async () => {
    const val = parseHarga(inputBayar);
    const newDibayar = editing.dibayar + val;
    
    if (GAS_URL) {
      const res = await callAPI("update_registration", { id: editing.id, dibayar: newDibayar, keterangan: inputKet });
      if(res && res.status === 'success') {
        setDb({...db, registrations: db.registrations.map(r => r.id === editing.id ? {...r, dibayar: newDibayar, keterangan: inputKet} : r)});
        showToast("Pembayaran diperbarui di Cloud", "success");
      }
    } else {
      setDb({...db, registrations: db.registrations.map(r => r.id === editing.id ? {...r, dibayar: newDibayar, keterangan: inputKet} : r)});
      showToast("Pembayaran Diperbarui (Lokal)", "success");
    }
    setEditing(null); setInputBayar("");
  };

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white overflow-hidden">
       <div className="p-8 border-b border-slate-100 bg-white/50 flex justify-between items-center">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Database Transaksi</h2>
          <span className="bg-[var(--p)] text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md">{db?.registrations?.length || 0} Data</span>
       </div>
       <div className="overflow-x-auto w-full hide-scrollbar">
          <table className="w-full text-left min-w-[1000px] whitespace-nowrap">
            <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b border-slate-100">
               <tr>
                 <th className="p-8 pl-10">Nama & Kontak</th><th className="p-8">Pilihan Paket</th><th className="p-8 text-right">Tagihan</th><th className="p-8 text-right">Telah Bayar</th><th className="p-8 text-right">Sisa Hutang</th><th className="p-8 text-center">Tindakan</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
               {!db?.registrations || db.registrations.length === 0 ? <tr><td colSpan="6" className="p-24 text-center text-slate-400 font-bold tracking-widest text-xs uppercase">Belum ada transaksi tercatat.</td></tr> : db.registrations.map((r, idx) => {
                 const sisa = r.tagihan - r.dibayar;
                 return (
                   <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                     <td className="p-6 pl-10">
                        <p className="font-black text-slate-800 text-lg mb-1">{r.nama}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">{r.phone} <span className="mx-1 text-slate-300">•</span> {r.tanggal}</p>
                     </td>
                     <td className="p-6"><p className="text-[11px] font-black text-emerald-700 uppercase tracking-wider bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl inline-block shadow-sm">{r.paket}</p></td>
                     <td className="p-6 text-right font-mono font-bold text-slate-400 text-sm">{formatRupiah(r.tagihan)}</td>
                     <td className="p-6 text-right font-mono font-black text-[var(--p)] text-sm">{formatRupiah(r.dibayar)}</td>
                     <td className="p-6 text-right font-mono font-black text-sm">{sisa <= 0 ? <span className="text-emerald-500">LUNAS ✅</span> : <span className="text-red-500">{formatRupiah(sisa)}</span>}</td>
                     <td className="p-6 text-center">
                        <div className="flex items-center justify-center gap-3">
                           <button onClick={()=>{setEditing(r); setInputKet(r.keterangan||"");}} className="bg-slate-900 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[var(--p)] transition-all shadow-md">KASIR</button>
                           <button onClick={()=>{if(window.confirm('Hapus permanen?')) setDb({...db, registrations: db.registrations.filter(x=>x.id!==r.id)})}} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors"><TrashIcon/></button>
                        </div>
                     </td>
                   </tr>
                 );
               })}
            </tbody>
          </table>
       </div>

       {/* KASIR MODAL */}
       {editing && (
         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
            <div className="bg-white p-10 sm:p-12 rounded-[4rem] shadow-2xl w-full max-w-md animate-[fadeIn_0.2s_ease-out] flex flex-col border border-white/50">
               <div className="flex justify-between items-center mb-8">
                 <h3 className="text-3xl font-black text-slate-800 tracking-tight">Proses Kasir</h3>
                 <button onClick={()=>setEditing(null)} className="w-10 h-10 bg-slate-100 text-slate-400 rounded-full font-black hover:bg-red-50 hover:text-red-500 transition-colors">X</button>
               </div>
               
               <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 mb-8 shadow-inner">
                  <p className="text-[10px] font-black text-slate-400 mb-2 uppercase tracking-[0.2em]">Atas Nama</p>
                  <p className="font-black text-xl text-slate-800 mb-6">{editing.nama}</p>
                  <p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-[0.2em]">Bukti Transfer Terlampir</p>
                  {editing.buktiBayar ? (
                    <a href={editing.buktiBayar} target="_blank" rel="noreferrer" className="block w-full h-36 rounded-2xl overflow-hidden border border-slate-200 relative group shadow-sm">
                      <img src={editing.buktiBayar} className="w-full h-full object-cover group-hover:opacity-75 transition-opacity" alt="Bukti"/>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-black tracking-widest bg-black/40 backdrop-blur-sm">PERBESAR</div>
                    </a>
                  ) : <div className="h-24 bg-white border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center text-[10px] font-black tracking-widest uppercase text-slate-300">TIDAK ADA LAMPIRAN</div>}
               </div>

               <label className="text-[10px] font-black text-[var(--p)] uppercase tracking-[0.2em] block mb-3 pl-2">Nominal Tambah Bayar</label>
               <input type="text" className="w-full p-5 bg-emerald-50/50 rounded-2xl border border-emerald-200 outline-none font-black text-emerald-700 text-2xl text-center mb-6 focus:border-emerald-500 focus:bg-white transition-all shadow-inner" value={inputBayar} onChange={e=>setInputBayar(handleRupiahInput(e.target.value))} placeholder="Rp 0" />
               
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 pl-2">Catatan Admin</label>
               <textarea className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-200 outline-none text-sm font-medium mb-8 h-24 focus:border-slate-400 focus:bg-white transition-all" value={inputKet} onChange={e=>setInputKet(e.target.value)} placeholder="..." />

               <button onClick={updateBayar} className="w-full py-6 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:bg-[var(--p)] shadow-xl transition-all active:scale-95">SIMPAN PEMBAYARAN</button>
            </div>
         </div>
       )}
    </div>
  );
}

// --- ADMIN TAB: KELOLA PAKET AI & EDITABLE DRAFT ---
function AdminTabPaket({ db, sync, callAPI, showToast }) {
  const [form, setForm] = useState({ namaPaket: '', harga: '', jadwal: '' });
  const [isAI, setIsAI] = useState(false);
  const [aiDraft, setAiDraft] = useState(null); 
  const [previewFiles, setPreviewFiles] = useState([]);

  const handleFileChange = (e) => setPreviewFiles(Array.from(e.target.files));

  const askAI = async () => {
    if(!form.namaPaket || !form.harga) return showToast("Nama Paket & Harga wajib diisi", "error");
    setIsAI(true);
    
    const promptText = `Buatkan materi promosi travel umrah. Nama: ${form.namaPaket}. Harga: ${form.harga}. 
      Kembalikan HANYA format JSON valid tanpa markdown seperti ini:
      {"h":"Headline menarik 5 kata","d":"Deskripsi persuasif 2 kalimat","f":[{"icon":"hotel","text":"Hotel Bintang 5"},{"icon":"plane","text":"Pesawat Direct"},{"icon":"bus","text":"Transportasi VIP"}]}`;

    if(GAS_URL) {
      const res = await callAPI("ask_gemini", { prompt: promptText });
      if(res && res.status === 'success' && res.data.h) {
         setAiDraft(res.data);
         setIsAI(false);
         showToast("Draft AI Berhasil Dibuat!", "success");
         return;
      }
    }
    
    // Fallback Lokal (Jika API gagal/kosong)
    setTimeout(() => {
      setAiDraft({ 
        h: `Penawaran Eksklusif: ${form.namaPaket}`, 
        d: `Rasakan pengalaman ibadah yang tenang dan nyaman bersama kami. Fasilitas premium menanti Anda. Daftar segera untuk harga spesial ${form.harga}.`,
        f: [{icon: 'hotel', text: 'Akomodasi Premium'}, {icon: 'plane', text: 'Penerbangan Nyaman'}, {icon: 'star', text: 'Muthawwif Sunnah'}]
      });
      setIsAI(false);
      showToast("Draft Lokal Siap Ditinjau", "success");
    }, 1500);
  };

  const publish = async () => {
    let imagesBase64 = [];
    if (previewFiles.length > 0 && GAS_URL) {
       for(let i=0; i<previewFiles.length; i++) imagesBase64.push(await convertToBase64(previewFiles[i]));
    }

    // Pastikan f adalah array agar tidak crash saat di-map
    const safeFitur = Array.isArray(aiDraft?.f) ? aiDraft.f : [{icon: 'star', text: "Fasilitas Standar"}];

    const promoData = {
      id: Date.now(), namaPaket: form.namaPaket, jadwal: form.jadwal, harga: form.harga,
      headline: aiDraft.h, deskripsi: aiDraft.d, 
      fitur: safeFitur, 
      saran_layout: previewFiles.length >= 2 ? "split_screen" : "hero_only"
    };

    if (GAS_URL) {
      const res = await callAPI("add_promo", { promoData, imagesFile: imagesBase64 });
      if (res && res.status === 'success') {
        showToast("Berhasil Publish ke Server!", "success");
        window.location.reload(); 
      }
    } else {
      promoData.images = previewFiles.length > 0 ? [URL.createObjectURL(previewFiles[0])] : ["https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80"];
      sync({ ...db, promos: [promoData, ...(db.promos||[])] });
      setForm({ namaPaket:'', harga:'', jadwal:'' }); setPreviewFiles([]); setAiDraft(null);
    }
  };

  const updateFeatureText = (idx, val) => {
    const newF = [...(aiDraft.f || [])]; newF[idx].text = val; setAiDraft({...aiDraft, f: newF});
  };
  const updateFeatureIcon = (idx, val) => {
    const newF = [...(aiDraft.f || [])]; newF[idx].icon = val; setAiDraft({...aiDraft, f: newF});
  };
  const addFeature = () => setAiDraft({...aiDraft, f: [...(aiDraft.f||[]), {icon:'star', text:''}]});

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* KOLOM KIRI (INPUT) */}
         <div className="lg:col-span-5 bg-white/80 backdrop-blur-md p-8 sm:p-10 rounded-[3rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white flex flex-col">
            <h2 className="text-2xl font-black mb-8 text-slate-800 tracking-tight">1. Data Mentah Paket</h2>
            <div className="space-y-5 flex-1">
               <div><label className="text-[10px] font-black uppercase text-slate-400 pl-3 mb-2 block tracking-widest">Nama Paket</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-800 focus:bg-white focus:border-[var(--p)] transition-all shadow-sm" value={form.namaPaket} onChange={e=>setForm({...form, namaPaket: e.target.value})} placeholder="Cth: Umrah Spesial Ramadhan" /></div>
               <div className="grid grid-cols-2 gap-4">
                 <div><label className="text-[10px] font-black uppercase text-slate-400 pl-3 mb-2 block tracking-widest">Harga Jual</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-[var(--p)] focus:bg-white focus:border-[var(--p)] transition-all shadow-sm" value={form.harga} onChange={e=>setForm({...form, harga: handleRupiahInput(e.target.value)})} placeholder="Rp 0" /></div>
                 <div><label className="text-[10px] font-black uppercase text-slate-400 pl-3 mb-2 block tracking-widest">Jadwal</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-800 focus:bg-white focus:border-[var(--p)] transition-all shadow-sm" value={form.jadwal} onChange={e=>setForm({...form, jadwal: e.target.value})} placeholder="Tgl/Bulan/Tahun" /></div>
               </div>
               
               <div className="pt-4">
                  <div className="border-2 border-dashed border-slate-200 p-8 rounded-[2.5rem] text-center bg-slate-50 hover:bg-white hover:border-[var(--p)] transition-all cursor-pointer">
                     {previewFiles.length > 0 ? (
                        <div className="flex flex-col items-center">
                          <p className="text-sm font-black text-[var(--p)] mb-4">✅ {previewFiles.length} File Siap</p>
                          <button onClick={() => setPreviewFiles([])} className="text-[10px] font-black uppercase tracking-widest text-red-500 bg-white px-5 py-2.5 rounded-xl shadow-sm border border-red-100 hover:bg-red-50">Ganti Gambar</button>
                        </div>
                     ) : (
                       <label className="cursor-pointer block">
                          <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 text-slate-400 border border-slate-100"><UploadIcon className="w-6 h-6"/></div>
                          <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest block mb-1">Pilih Gambar Banner</span>
                          <span className="text-[10px] font-medium text-slate-500">Resolusi HD Maksimal 5MB</span>
                          <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
                       </label>
                     )}
                  </div>
               </div>
            </div>
            <button onClick={askAI} disabled={isAI} className="w-full py-6 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] flex justify-center items-center gap-3 hover:bg-[var(--p)] transition-all mt-8 shadow-xl shadow-slate-900/20 active:scale-95 disabled:opacity-70">
               <IconSpark className={isAI ? 'animate-spin text-[var(--p)]' : 'text-yellow-400'}/> {isAI ? 'Memproses Kecerdasan Buatan...' : 'Susun Teks Iklan via AI'}
            </button>
         </div>

         {/* KOLOM KANAN (EDITOR AI MEWAH) */}
         <div className="lg:col-span-7 bg-white/80 backdrop-blur-xl p-8 sm:p-12 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-[var(--p)] rounded-full mix-blend-screen filter blur-[100px] opacity-30"></div>
            <h2 className="text-2xl font-black mb-10 flex items-center gap-3 text-slate-800 relative z-10"><IconSpark className="text-[var(--p)] w-8 h-8"/> 2. Review & Kustomisasi Draft AI</h2>
            
            {aiDraft ? (
              <div className="flex-1 flex flex-col relative z-10 animate-[fadeIn_0.5s_ease-out]">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-3 mb-2">Headline Iklan Menarik</label>
                 <input type="text" className="w-full p-5 bg-white rounded-2xl font-black text-xl text-slate-800 mb-6 outline-none border border-slate-100 focus:ring-2 focus:ring-[var(--p)] focus:border-transparent transition-all shadow-sm" value={aiDraft.h} onChange={e=>setAiDraft({...aiDraft, h: e.target.value})} />
                 
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-3 mb-2">Deskripsi Penawaran Persuasif</label>
                 <textarea className="text-slate-600 font-medium leading-relaxed outline-none bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8 shadow-inner focus:ring-2 focus:ring-[var(--p)] focus:border-transparent transition-all h-36" value={aiDraft.d} onChange={e=>setAiDraft({...aiDraft, d: e.target.value})} />
                 
                 <div className="mb-10">
                    <div className="flex justify-between items-center mb-4 pl-3 pr-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Daftar Fasilitas (Visual)</label>
                       <button onClick={addFeature} className="text-[10px] font-black text-[var(--p)] hover:text-[var(--s)] uppercase tracking-widest bg-[var(--p)]/10 px-3 py-1.5 rounded-lg transition-colors">+ Tambah Fasilitas</button>
                    </div>
                    <div className="space-y-3 max-h-[180px] overflow-y-auto hide-scrollbar p-2">
                       {(aiDraft.f || []).map((feat, i) => (
                         <div key={i} className="flex items-center gap-3 bg-white p-2.5 rounded-2xl border border-slate-100 shadow-sm focus-within:ring-2 focus-within:ring-[var(--p)] transition-all">
                            <select value={feat.icon} onChange={e=>updateFeatureIcon(i, e.target.value)} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-slate-500 outline-none text-xs font-bold cursor-pointer">
                              <option value="star">⭐ Star</option><option value="hotel">🏨 Hotel</option><option value="plane">✈️ Pesawat</option><option value="bus">🚌 Bus</option><option value="food">🍽️ Makanan</option>
                            </select>
                            <input type="text" className="flex-1 bg-transparent outline-none font-bold text-sm text-slate-700 px-2" value={feat.text} onChange={e=>updateFeatureText(i, e.target.value)} placeholder="Ketik nama fasilitas..." />
                            <button onClick={()=>setAiDraft({...aiDraft, f: aiDraft.f.filter((_, idx)=>idx!==i)})} className="text-slate-300 hover:text-white hover:bg-red-500 w-10 h-10 rounded-xl flex items-center justify-center transition-all"><TrashIcon/></button>
                         </div>
                       ))}
                    </div>
                 </div>

                 <button onClick={publish} className="mt-auto w-full py-6 bg-gradient-to-br from-[var(--p)] to-[var(--s)] text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] shadow-[0_10px_30px_rgba(4,120,87,0.3)] hover:shadow-[0_15px_40px_rgba(4,120,87,0.4)] hover:-translate-y-1 active:scale-95 transition-all">PUBLISH KE WEBSITE SEKARANG</button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50/50">
                 <IconSpark className="w-16 h-16 mb-5 opacity-20"/>
                 <p className="font-black uppercase tracking-[0.3em] text-[10px]">Papan Draft Masih Kosong</p>
              </div>
            )}
         </div>
      </div>

      {/* DAFTAR PAKET AKTIF */}
      <div className="bg-white/80 backdrop-blur-md p-10 rounded-[3rem] shadow-sm border border-white mt-10">
         <h2 className="text-2xl font-black mb-8 text-slate-800 tracking-tight">Katalog Promo Tayang</h2>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {!db?.promos || db.promos.length===0 ? <p className="text-slate-400 text-sm font-medium col-span-full">Belum ada promo tayang.</p> : db.promos.map((p, idx) => (
              <div key={idx} className="bg-white border border-slate-100 rounded-3xl p-4 shadow-sm flex flex-col group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                 <div className="h-40 w-full rounded-[2rem] overflow-hidden mb-4 relative">
                   <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Cover" />
                 </div>
                 <div className="px-2 flex flex-col flex-1">
                   <h4 className="font-black text-slate-800 mb-1 text-lg leading-tight">{p.namaPaket}</h4>
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">{p.jadwal}</p>
                   <p className="font-black text-[var(--p)] text-2xl mb-6 tracking-tight">{p.harga}</p>
                   <button onClick={()=>{if(window.confirm('Taruh paket ini ke arsip?')) sync({...db, promos: db.promos.filter(x=>x.id!==p.id)})}} className="mt-auto py-3.5 bg-red-50 text-red-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-colors flex justify-center items-center gap-2"><TrashIcon/> HAPUS PAKET</button>
                 </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}

// --- ADMIN TAB: KONTEN TEKS & AI ---
function AdminTabKonten({ db, sync, callAPI, showToast }) {
  const [h, setH] = useState(db.hero);
  const [i, setI] = useState(db.intros);
  const [target, setTarget] = useState('paket');
  const [prompt, setPrompt] = useState('');
  const [draft, setDraft] = useState({title:'', desc:''});
  const [isAI, setIsAI] = useState(false);

  const saveHero = () => { sync({ ...db, hero: h, intros: i }); showToast("Disimpan", "success"); };

  const askAI = async () => {
    setIsAI(true);
    if(GAS_URL) {
      const res = await callAPI("ask_gemini", { prompt: `Buatkan JSON {"h":"Judul web","d":"Deskripsi web"} untuk halaman ${target}. Kriteria: ${prompt}` });
      if(res && res.status === 'success') {
        setDraft({ title: res.data.h || "Headline AI", desc: res.data.d || "Deskripsi AI" });
        showToast("Teks Selesai Dibuat", "success");
      }
    } else {
      setTimeout(() => { setDraft({ title: "Draft AI Lokal", desc: "Isi VITE_GAS_URL untuk AI Nyata." }); showToast("Draft Tersedia", "success"); }, 1000);
    }
    setIsAI(false);
  };

  const publishDraft = () => {
    if(!draft.title) return showToast("Draft kosong!", "error");
    const newIntros = { ...i, [target]: { title: draft.title, desc: draft.desc } };
    setI(newIntros); sync({ ...db, intros: newIntros }); setDraft({title:'', desc:''});
  };

  return (
    <div className="space-y-10 animate-[fadeIn_0.3s_ease-out]">
       <div className="bg-white/90 backdrop-blur-md p-10 sm:p-12 rounded-[3rem] shadow-sm border border-white">
          <h2 className="text-3xl font-black mb-10 text-slate-800 tracking-tight">Teks Banner Utama (Beranda)</h2>
          <div className="space-y-6">
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 pl-2">Badge Promosi Atas</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:border-[var(--p)] transition-all shadow-sm text-sm" value={h.badge} onChange={e=>setH({...h, badge: e.target.value})} /></div>
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 pl-2">Judul Utama Sangat Besar</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-black text-xl outline-none focus:border-[var(--p)] transition-all shadow-sm" value={h.title} onChange={e=>setH({...h, title: e.target.value})} /></div>
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 pl-2">Paragraf Pendukung</label><textarea className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-medium text-slate-600 outline-none h-32 transition-all shadow-sm" value={h.desc} onChange={e=>setH({...h, desc: e.target.value})} /></div>
             <button onClick={saveHero} className="px-12 py-5 bg-slate-900 text-white font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl shadow-xl hover:bg-[var(--p)] hover:-translate-y-1 transition-all mt-4">SIMPAN PERUBAHAN HERO</button>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-white/90 backdrop-blur-md p-10 rounded-[3rem] shadow-sm border border-white space-y-6">
             <h2 className="text-2xl font-black mb-4 text-slate-800 tracking-tight">Generator Halaman AI</h2>
             <select value={target} onChange={e=>setTarget(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 outline-none font-bold shadow-sm">
                <option value="paket">Halaman Paket Umrah</option>
                <option value="jadwal">Halaman Jadwal Fix</option>
             </select>
             <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 outline-none h-32 font-medium shadow-sm" placeholder="Ketikan instruksi khusus ke AI..."></textarea>
             <button onClick={askAI} disabled={isAI} className="w-full py-5 bg-[var(--p)] text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] transition-all"><IconSpark className="inline mr-2 w-5 h-5"/> {isAI ? 'PROSES AI...' : 'BUAT DENGAN AI'}</button>
          </div>
          
          <div className="bg-emerald-50/50 backdrop-blur-md p-10 rounded-[3rem] shadow-inner border border-emerald-100 space-y-6">
             <h2 className="text-2xl font-black mb-4 text-emerald-900 tracking-tight">Review & Terapkan</h2>
             <input type="text" value={draft.title} onChange={e=>setDraft({...draft, title: e.target.value})} className="w-full p-5 bg-white rounded-2xl border border-emerald-200 outline-none font-black shadow-sm text-lg" placeholder="Headline..." />
             <textarea value={draft.desc} onChange={e=>setDraft({...draft, desc: e.target.value})} className="w-full p-5 bg-white rounded-2xl border border-emerald-200 outline-none h-40 font-medium shadow-sm" placeholder="Deskripsi..." />
             <button onClick={publishDraft} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:bg-[var(--p)] transition-all">TERAPKAN KE HALAMAN</button>
          </div>
       </div>
    </div>
  );
}

// --- ADMIN TAB: NILAI JUAL / KEUNGGULAN ---
function AdminTabKeunggulan({ db, sync, showToast }) {
  const [f, setF] = useState({ title:'', desc:'' });
  const add = () => { if(f.title) { sync({ ...db, keunggulan: [...(db.keunggulan||[]), { id: Date.now(), title: f.title, desc: f.desc }] }); setF({title:'', desc:''}); }};

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
       <div className="bg-white/90 backdrop-blur-xl p-10 rounded-[3rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white">
          <h2 className="text-2xl font-black mb-8 text-slate-800 tracking-tight">Tambah Fasilitas Unggulan</h2>
          <div className="space-y-6">
             <input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 shadow-sm rounded-2xl outline-none font-bold focus:border-[var(--p)] transition-colors" value={f.title} onChange={e=>setF({...f, title: e.target.value})} placeholder="Poin Utama (Cth: Izin Resmi)" />
             <textarea className="w-full p-5 bg-slate-50 border border-slate-100 shadow-sm rounded-2xl outline-none font-medium h-32 focus:border-[var(--p)] transition-colors" value={f.desc} onChange={e=>setF({...f, desc: e.target.value})} placeholder="Penjelasan Poin..." />
             <button onClick={add} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-xl hover:bg-[var(--p)] transition-all">SIMPAN FITUR</button>
          </div>
       </div>
       <div className="bg-white/90 backdrop-blur-xl p-10 rounded-[3rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white">
          <h2 className="text-2xl font-black mb-8 text-slate-800 tracking-tight">Daftar Fitur Ditampilkan</h2>
          <div className="space-y-4">
             {!db.keunggulan || db.keunggulan.length===0 ? <p className="text-slate-400 font-medium">Belum ada fitur.</p> : db.keunggulan.map(k => (
                <div key={k.id} className="flex justify-between items-center bg-slate-50 p-5 rounded-2xl border border-slate-100 shadow-sm">
                   <div className="pr-4">
                      <p className="font-black text-slate-800 mb-1">{k.title}</p>
                      <p className="text-xs text-slate-500 font-medium">{k.desc}</p>
                   </div>
                   <button onClick={()=>sync({ ...db, keunggulan: db.keunggulan.filter(x=>x.id!==k.id) })} className="p-3 text-red-400 bg-red-50 hover:bg-red-500 hover:text-white rounded-xl transition-all shrink-0"><TrashIcon/></button>
                </div>
             ))}
          </div>
       </div>
    </div>
  );
}

// --- ADMIN TAB: BRANDING & BANK ---
function AdminTabSettings({ db, sync, showToast }) {
  const [s, setS] = useState(db.settings);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-[fadeIn_0.3s_ease-out]">
       <div className="bg-white/90 backdrop-blur-xl p-10 rounded-[3rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white space-y-8">
          <h2 className="text-3xl font-black mb-4 text-slate-800 tracking-tight">Kustomisasi Web</h2>
          <div className="space-y-6">
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">Nama Travel</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-lg focus:border-[var(--p)] transition-all shadow-sm" value={s.namaTravel} onChange={e=>setS({...s, namaTravel: e.target.value})} /></div>
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">WA Admin (Mulai dgn 62)</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-mono font-bold focus:border-[var(--p)] transition-all shadow-sm" value={s.waAdmin} onChange={e=>setS({...s, waAdmin: e.target.value})} /></div>
             
             <div className="border-2 border-dashed border-slate-200 rounded-3xl p-6 flex flex-col items-center bg-slate-50">
                {s.logoUrl ? (
                   <div className="relative">
                      <img src={s.logoUrl} alt="Logo" className="h-20 object-contain drop-shadow-md" />
                      <button onClick={()=>setS({...s, logoUrl: ""})} className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 shadow-lg hover:scale-110 transition-transform"><TrashIcon/></button>
                   </div>
                ) : (
                   <label className="cursor-pointer flex flex-col items-center w-full">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Upload URL Logo PT (PNG)</span>
                      <input type="text" className="w-full p-4 text-sm border border-slate-200 rounded-xl outline-none focus:border-[var(--p)] text-center font-mono shadow-inner bg-white" value={s.logoUrl} onChange={e=>setS({...s, logoUrl: e.target.value})} placeholder="https://..." />
                   </label>
                )}
             </div>
             
             <div className="pt-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4 pl-2">Tema Warna Utama (3 Gradasi)</label>
                <div className="grid grid-cols-3 gap-4">
                  <div><input type="color" className="w-full h-16 rounded-2xl cursor-pointer shadow-md border-4 border-white" value={s.colorPrimary} onChange={e=>setS({...s, colorPrimary: e.target.value})} /><p className="text-[9px] text-center mt-2 text-slate-400 font-bold uppercase tracking-widest">Utama</p></div>
                  <div><input type="color" className="w-full h-16 rounded-2xl cursor-pointer shadow-md border-4 border-white" value={s.colorSecondary} onChange={e=>setS({...s, colorSecondary: e.target.value})} /><p className="text-[9px] text-center mt-2 text-slate-400 font-bold uppercase tracking-widest">Gelap</p></div>
                  <div><input type="color" className="w-full h-16 rounded-2xl cursor-pointer shadow-md border-4 border-white" value={s.colorAccent} onChange={e=>setS({...s, colorAccent: e.target.value})} /><p className="text-[9px] text-center mt-2 text-slate-400 font-bold uppercase tracking-widest">Aksen</p></div>
                </div>
             </div>
          </div>
       </div>

       <div className="bg-white/90 backdrop-blur-xl p-10 rounded-[3rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white flex flex-col">
          <h2 className="text-3xl font-black mb-8 text-slate-800 tracking-tight">Akun Bank</h2>
          <div className="space-y-6 flex-1">
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">Nama Bank</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 shadow-sm rounded-2xl outline-none font-bold text-lg" value={s.bankName} onChange={e=>setS({...s, bankName: e.target.value})} /></div>
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">Nomor Rekening</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 shadow-sm rounded-2xl outline-none font-mono font-black text-3xl tracking-widest text-[var(--p)]" value={s.bankRek} onChange={e=>setS({...s, bankRek: e.target.value})} /></div>
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">Pemilik Rekening</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 shadow-sm rounded-2xl outline-none font-bold text-lg" value={s.bankOwner} onChange={e=>setS({...s, bankOwner: e.target.value})} /></div>
          </div>
          <button onClick={()=>sync({ ...db, settings: s })} className="w-full py-6 mt-10 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] shadow-xl hover:bg-[var(--p)] transition-all active:scale-95 hover:-translate-y-1">TERAPKAN KONFIGURASI WEB</button>
       </div>
    </div>
  );
}

// --- ADMIN TAB: SECURITY ---
function AdminTabSecurity({ auth, setAuth, showToast }) {
  const [f, setF] = useState({ user: auth.user, pass: auth.pass });
  return (
    <div className="max-w-md mx-auto bg-white/90 backdrop-blur-xl p-12 rounded-[3.5rem] shadow-2xl border border-white text-center animate-[fadeIn_0.3s_ease-out] mt-10">
       <div className="w-24 h-24 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center mx-auto mb-10 shadow-lg border-t border-slate-700"><IconSettings /></div>
       <h2 className="text-3xl font-black mb-10 text-slate-800 tracking-tighter">Ganti Akses Login</h2>
       <div className="space-y-6 text-left">
          <input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 shadow-sm rounded-2xl font-black outline-none focus:border-slate-800 text-center text-lg" value={f.user} onChange={e=>setF({...f, user: e.target.value})} placeholder="Username" />
          <input type="password" placeholder="••••••••" className="w-full p-5 bg-slate-50 border border-slate-100 shadow-sm rounded-2xl font-black outline-none focus:border-slate-800 text-center text-lg" value={f.pass} onChange={e=>setF({...f, pass: e.target.value})} />
          <button onClick={()=>{ setAuth(f); showToast('Kredensial Login Diganti', 'success'); }} className="w-full py-6 bg-[var(--p)] text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-xl mt-6 active:scale-95 transition-all hover:shadow-[0_10px_30px_rgba(4,120,87,0.3)]">SIMPAN AKSES BARU</button>
       </div>
    </div>
  );
}
