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
// 2. ICON COMPONENTS (PREMIUM SVG)
// ==========================================
const IconWA = () => <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>;
const IconSpark = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path><path d="M5 3v4"></path><path d="M19 17v4"></path></svg>;
const IconSettings = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>;
const CopyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>;
const CheckIcon = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="20 6 9 17 4 12"></polyline></svg>;
const ShieldIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>;
const UploadIcon = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>;

// Icons for dynamic features
const HotelIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 22v-6.57"/><path d="M14 22v-6.57"/><path d="M14 10.5h.01"/><path d="M14 14.5h.01"/><path d="M10 10.5h.01"/><path d="M10 14.5h.01"/><path d="M18 10.5h.01"/><path d="M18 14.5h.01"/><path d="M6 10.5h.01"/><path d="M6 14.5h.01"/><path d="M21 22V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v18"/></svg>;
const PlaneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 5-3 3-3.2-.8c-.4-.1-.8.2-.9.5L1.5 17l4.5 1 1 4.5.8-.3c.3-.1.6-.5.5-.9L7.5 18l3-3 5 6l1.2-.7c.4-.2.7-.6.6-1.1z"></path></svg>;
const FoodIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>;
const BusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 17h2l.64-2.54c.24-.96.36-1.92.36-2.92v-1a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v1c0 1 .12 1.96.36 2.92L3 17h2"/><path d="M14 17h-4"/><path d="M5 17v4a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-4"/><path d="M15 17v4a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-4"/><path d="M8 6h8"/><path d="M4 11h16"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>;
const StarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>;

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
  const [toast, setToast] = useState(null); // Modern Glassmorphism Toast

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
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
      showToast("Tersimpan Sementara (Mode Demo tanpa Server)", "success");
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
        <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
      <p className="text-emerald-600 font-black tracking-widest text-xs uppercase animate-pulse">Menyiapkan Pengalaman...</p>
    </div>
  );

  const themeStyles = { "--p": db.settings.colorPrimary, "--s": db.settings.colorSecondary, "--a": db.settings.colorAccent };

  return (
    <div style={themeStyles} className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* GLOBAL TOAST NOTIFICATION (MODERN GLASSMORPHISM) */}
      {toast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[1000] animate-[fadeIn_0.3s_ease-out] pointer-events-none">
          <div className={`px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 font-bold text-sm tracking-wide backdrop-blur-md border ${toast.type==='error' ? 'bg-red-600/90 border-red-500/50 text-white' : 'bg-slate-900/90 border-slate-700 text-white'}`}>
             {toast.type === 'success' ? <CheckIcon className="w-5 h-5 text-emerald-400"/> : "⚠️"}
             {toast.msg}
          </div>
        </div>
      )}

      {isProcessing && (
        <div className="fixed inset-0 bg-white/60 backdrop-blur-md z-[999] flex flex-col items-center justify-center">
           <div className="w-16 h-16 border-4 border-slate-200 border-t-[var(--p)] rounded-full animate-spin mb-4 shadow-lg"></div>
           <p className="font-black tracking-[0.2em] uppercase text-xs text-slate-800">Memproses Data...</p>
        </div>
      )}

      {/* --- NAVBAR UTAMA --- */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${view === 'admin' ? 'bg-white border-b border-slate-100 shadow-sm' : 'bg-white/80 backdrop-blur-xl border-b border-white/50 shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 lg:px-8 flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => { setView('jamaah'); setActivePage('beranda'); }}>
              {db?.settings?.logoUrl ? (
                <img src={db.settings.logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded-lg shadow-sm group-hover:scale-105 transition-transform" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--p)] to-[var(--a)] text-white flex items-center justify-center font-black text-xl shadow-lg shadow-[var(--p)]/30 group-hover:scale-105 transition-transform">
                  {db?.settings?.namaTravel?.charAt(0) || 'U'}
                </div>
              )}
              <span className={`font-black text-xl tracking-tight leading-none text-slate-800`}>
                {db?.settings?.namaTravel} <br/>
                <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[var(--p)]">Official Agent</span>
              </span>
            </div>

            {/* Menu Jamaah Desktop */}
            {view === 'jamaah' && (
              <div className="hidden md:flex items-center space-x-2">
                {['Beranda', 'Paket', 'Jadwal'].map(m => (
                  <button key={m} onClick={() => setActivePage(m.toLowerCase())} 
                    className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${activePage === m.toLowerCase() ? 'text-[var(--p)] bg-emerald-50/50' : 'text-slate-400 hover:text-slate-800'}`}>
                    {m}
                  </button>
                ))}
              </div>
            )}

            {/* Toggle Admin */}
            <button 
              onClick={() => { if (view === 'jamaah') setView('admin'); else setView('jamaah'); }}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-md active:scale-95 flex items-center gap-2 ${view === 'admin' ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100' : 'bg-slate-900 text-white hover:bg-[var(--p)]'}`}
            >
              {view === 'jamaah' ? <><IconSettings /> <span className="hidden sm:inline">PANEL ADMIN</span></> : <span>KELUAR SISTEM</span>}
            </button>
        </div>

        {/* Mobile Menu Jamaah */}
        {view === 'jamaah' && (
          <div className="md:hidden w-full bg-white/90 backdrop-blur-md border-t border-slate-100 flex overflow-x-auto hide-scrollbar px-4 py-3 gap-2">
             {['Beranda', 'Paket', 'Jadwal'].map(m => (
               <button key={m} onClick={() => setActivePage(m.toLowerCase())} className={`flex-1 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activePage === m.toLowerCase() ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-100 text-slate-500'}`}>
                 {m}
               </button>
             ))}
          </div>
        )}
      </nav>

      {/* --- CONTENT ROUTER --- */}
      <main className={`${view === 'jamaah' ? 'pt-32 md:pt-20' : 'pt-20'}`}>
        {view === 'jamaah' ? (
          <JamaahView page={activePage} db={db} callAPI={callAPI} showToast={showToast} />
        ) : (
          <AdminView isLoggedIn={isAdminLoggedIn} setLogin={setIsAdminLoggedIn} auth={adminAuth} setAuth={setAdminAuth} db={db} setDb={setDb} callAPI={callAPI} showToast={showToast} />
        )}
      </main>

      {/* --- WHATSAPP FLOATING --- */}
      {view === 'jamaah' && (
        <a href={`https://wa.me/${db?.settings?.waAdmin}?text=Assalamu'alaikum%20Admin%20${db?.settings?.namaTravel},%20saya%20ingin%20tanya%20paket%20Umrah.`} 
           target="_blank" rel="noreferrer"
           className="fixed bottom-6 right-6 z-40 bg-emerald-500 text-white p-4 rounded-full shadow-2xl shadow-emerald-500/40 hover:scale-110 active:scale-95 transition-all flex items-center justify-center border-4 border-white">
           <IconWA />
        </a>
      )}
    </div>
  );
}

// ==========================================
// 4. JAMAAH VIEW (Frontend Web Ultra Modern)
// ==========================================
function JamaahView({ page, db, callAPI, showToast }) {
  const [selectedPromo, setSelectedPromo] = useState(null);

  if (selectedPromo) {
    return <RegistrationForm promo={selectedPromo} settings={db.settings} onBack={() => setSelectedPromo(null)} callAPI={callAPI} showToast={showToast} />;
  }

  if (page === 'beranda') {
    return (
      <div className="animate-[fadeIn_0.5s_ease-out]">
        {/* HERO MODERN */}
        <header className="relative min-h-[85vh] flex items-center justify-center px-6 overflow-hidden bg-slate-900">
           {/* Abstract Gradients */}
           <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-[var(--p)] rounded-full mix-blend-screen filter blur-[120px] opacity-60 animate-pulse"></div>
           <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-[var(--s)] rounded-full mix-blend-screen filter blur-[150px] opacity-80"></div>
           
           <div className="max-w-5xl mx-auto text-center relative z-10 flex flex-col items-center">
              <span className="bg-white/10 backdrop-blur-xl text-emerald-100 text-[10px] font-black uppercase tracking-[0.3em] px-6 py-2.5 rounded-full border border-white/10 mb-8 shadow-2xl">
                {db?.hero?.badge || "Amanah & Terpercaya"}
              </span>
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-white leading-[1.05] mb-8 tracking-tighter drop-shadow-2xl">
                {db?.hero?.title || "Perjalanan Suci Anda"}
              </h1>
              <p className="text-slate-300 text-lg md:text-2xl font-medium max-w-2xl mx-auto mb-12 leading-relaxed">
                {db?.hero?.desc || "Bersama kami menuju Baitullah."}
              </p>
              <button onClick={() => window.scrollTo({top: 800, behavior:'smooth'})} className="group relative px-10 py-5 bg-white text-slate-900 rounded-full font-black text-sm tracking-widest uppercase overflow-hidden shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:scale-105 transition-all active:scale-95">
                 <span className="relative z-10 group-hover:text-[var(--p)] transition-colors">Eksplorasi Paket</span>
              </button>
           </div>
        </header>

        {/* KEUNGGULAN MODERN CARDS */}
        {db?.keunggulan?.length > 0 && (
          <section className="bg-white py-32 relative z-20">
             <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-20">
                   <h2 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">Mengapa Kami?</h2>
                   <div className="w-12 h-2 bg-[var(--p)] mx-auto mt-6 rounded-full"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   {db.keunggulan.map((k, i) => (
                     <div key={i} className="bg-slate-50 p-12 rounded-[2.5rem] border border-slate-100 hover:bg-white hover:shadow-[0_40px_80px_rgba(0,0,0,0.05)] hover:border-emerald-100 transition-all duration-500 group">
                        <div className="w-20 h-20 bg-white rounded-3xl shadow-sm mb-8 flex items-center justify-center border border-slate-100 text-slate-400 group-hover:text-[var(--p)] group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                          <ShieldIcon />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">{k.title}</h3>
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
    <div className="animate-[fadeIn_0.4s_ease-out] pb-32 px-4 sm:px-6 bg-slate-50 min-h-screen">
       <div className="max-w-4xl mx-auto pt-20 pb-16 text-center">
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 tracking-tighter">{introData?.title || 'Daftar Paket Ibadah'}</h1>
          <p className="text-slate-500 text-lg md:text-xl font-medium">{introData?.desc || 'Temukan paket terbaik untuk Anda.'}</p>
       </div>

       <div className={`max-w-7xl mx-auto ${isPaket ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10' : 'space-y-6'}`}>
          {!db?.promos || db.promos.length === 0 ? (
             <div className="col-span-full p-20 bg-white rounded-[3rem] border border-slate-100 text-center shadow-sm">
                <span className="text-6xl block mb-4 opacity-50">🕋</span>
                <p className="text-slate-500 font-bold text-lg">Belum ada promo yang tersedia saat ini.</p>
             </div>
          ) : db.promos.map((p, idx) => isPaket ? (
            /* CARD PAKET ULTRA MODERN */
            <div key={idx} className="bg-white rounded-[2.5rem] p-3 shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden flex flex-col group hover:shadow-[0_40px_80px_rgba(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-500">
               <div className="h-64 relative overflow-hidden rounded-[2rem]">
                 <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80'} alt={p.namaPaket} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent"></div>
                 <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest shadow-lg">
                    Seat Tersedia
                 </div>
                 <div className="absolute bottom-5 left-6 pr-6">
                   <h3 className="text-2xl font-black text-white leading-tight drop-shadow-lg tracking-tight">{p.namaPaket}</h3>
                 </div>
               </div>
               <div className="p-6 flex-1 flex flex-col">
                  <p className="text-slate-500 text-sm mb-6 leading-relaxed font-medium line-clamp-3">{p.deskripsi}</p>
                  
                  {/* Dynamic Icons Features (Safe Map) */}
                  <div className="flex flex-wrap gap-2 mb-8">
                     {p.fitur && p.fitur.map((f, i) => {
                       const iconType = typeof f === 'object' ? f.icon : 'star';
                       const text = typeof f === 'object' ? f.text : f;
                       return (
                         <div key={i} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
                           <span className="text-[var(--p)]">{getFeatureIcon(iconType)}</span> {text}
                         </div>
                       )
                     })}
                  </div>
                  
                  <div className="pt-6 border-t border-slate-100 mt-auto flex flex-col gap-5">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Total Biaya</p>
                      <div className="flex items-end gap-3">
                         <p className="text-3xl font-black text-slate-900 tracking-tighter">{p.harga}</p>
                         {p.hargaCoret && <p className="text-sm text-slate-400 line-through font-bold mb-1">{p.hargaCoret}</p>}
                      </div>
                    </div>
                    <button onClick={() => setSelectedPromo(p)} className="w-full bg-[var(--p)] text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all">DAFTAR SEKARANG</button>
                  </div>
               </div>
            </div>
          ) : (
            /* LIST JADWAL ULTRA MODERN */
            <div key={idx} className="bg-white p-4 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-6 group hover:shadow-xl hover:border-slate-200 transition-all duration-300">
               <div className="bg-slate-50 py-8 px-6 rounded-[2rem] text-center min-w-[200px] group-hover:bg-[var(--p)] transition-colors w-full md:w-auto">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 group-hover:text-emerald-200 transition-colors">Jadwal Fix</p>
                  <p className="text-xl font-black text-slate-800 group-hover:text-white leading-tight transition-colors">{p.jadwal}</p>
               </div>
               <div className="flex-1 text-center md:text-left px-4">
                  <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">{p.namaPaket}</h3>
                  <p className="text-slate-500 font-medium text-sm line-clamp-2 leading-relaxed">{p.headline}</p>
               </div>
               <div className="text-center md:text-right px-6 w-full md:w-auto">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Mulai Dari</p>
                  <p className="text-3xl font-black text-slate-900 tracking-tighter mb-4">{p.harga}</p>
                  <button onClick={() => setSelectedPromo(p)} className="w-full md:w-auto px-10 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-md hover:bg-[var(--p)] active:scale-95 transition-all">BOOKING</button>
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.buktiFile) return showToast("Mohon lampirkan bukti transfer.", "error");
    
    if (!GAS_URL) {
      showToast("Pendaftaran Mockup Berhasil!", "success");
      setIsDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
    <div className="max-w-2xl mx-auto p-12 sm:p-20 bg-white rounded-[3rem] shadow-[0_40px_80px_rgba(0,0,0,0.05)] border border-slate-100 mt-12 text-center animate-[fadeIn_0.5s_ease-out]">
       <div className="w-24 h-24 bg-emerald-50 text-[var(--p)] rounded-full flex items-center justify-center mx-auto mb-10"><CheckIcon className="w-12 h-12" /></div>
       <h2 className="text-4xl font-black text-slate-800 mb-6 tracking-tighter">Pendaftaran Sukses!</h2>
       <p className="text-slate-500 text-lg mb-12 font-medium leading-relaxed">Tim kami akan segera memvalidasi pembayaran Anda dan menghubungi nomor WhatsApp yang terdaftar.</p>
       <button onClick={() => window.location.reload()} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-xl shadow-slate-900/20 hover:bg-[var(--p)] transition-all">SELESAI & KEMBALI</button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 animate-[fadeIn_0.3s_ease-out]">
       <button onClick={onBack} className="mb-8 font-bold text-slate-400 hover:text-slate-800 flex items-center gap-3 text-xs uppercase tracking-widest transition-colors bg-white px-6 py-3 rounded-full shadow-sm border border-slate-100 w-fit">← Batal & Kembali</button>
       
       <div className="bg-white rounded-[3rem] shadow-[0_20px_60px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col md:flex-row border border-slate-100">
          <div className="bg-slate-900 p-10 sm:p-14 text-white md:w-2/5 flex flex-col relative overflow-hidden">
             <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-[var(--p)] rounded-full mix-blend-screen filter blur-[80px] opacity-50"></div>
             
             <div className="relative z-10">
               <h2 className="text-4xl font-black mb-6 leading-tight tracking-tighter">{promo?.namaPaket}</h2>
               <p className="text-emerald-400 mb-12 font-medium leading-relaxed">{promo?.headline}</p>
             </div>

             <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20 mt-auto relative z-10">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400 mb-6">Rekening Pembayaran</p>
                <p className="text-sm font-bold text-white mb-2">{settings?.bankName}</p>
                <p className="text-3xl font-black tracking-widest text-white mb-3 font-mono">{settings?.bankRek}</p>
                <div className="flex justify-between items-center mt-6 pt-6 border-t border-white/10">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">A/N {settings?.bankOwner}</p>
                  <button type="button" onClick={copyRekening} className="text-[10px] uppercase tracking-widest font-black bg-white/20 hover:bg-white text-white hover:text-slate-900 px-4 py-2 rounded-xl transition-all flex items-center gap-2"><CopyIcon/> Salin</button>
                </div>
             </div>
          </div>
          
          <form onSubmit={handleSubmit} className="p-10 sm:p-14 flex-1 space-y-8 bg-white">
             <div className="space-y-6">
               <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-2 block mb-3">Nama Sesuai Paspor</label>
                  <input type="text" required placeholder="Cth: Ahmad Fulan" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-800 focus:border-[var(--p)] transition-all focus:bg-white focus:shadow-md" value={form.nama} onChange={e=>setForm({...form, nama: e.target.value})} />
               </div>
               <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-2 block mb-3">Nomor WhatsApp Aktif</label>
                  <input type="tel" required placeholder="Cth: 0812345..." className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-800 focus:border-[var(--p)] transition-all focus:bg-white focus:shadow-md" value={form.wa} onChange={e=>setForm({...form, wa: e.target.value})} />
               </div>

               <div>
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-2 block mb-3">Tipe Kamar Pilihan</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {['Quad', 'Triple', 'Double'].map(k => (
                    <label key={k} className="flex items-center justify-center p-4 border border-slate-200 rounded-2xl cursor-pointer has-[:checked]:bg-emerald-50 has-[:checked]:border-emerald-500 transition-all hover:bg-slate-50">
                       <input type="radio" name="kamar" value={k} checked={form.kamar===k} onChange={e=>setForm({...form, kamar: e.target.value})} className="sr-only"/>
                       <span className="text-sm font-black text-slate-700">{k}</span>
                    </label>
                  ))}
                </div>
               </div>

               <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--p)] pl-2 block mb-3">Nominal Ditransfer (Rp)</label>
                  <input type="text" required placeholder="Rp 0" className="w-full p-5 bg-emerald-50/50 border border-emerald-200 rounded-2xl outline-none font-black text-[var(--p)] text-2xl focus:border-[var(--p)] focus:bg-white focus:shadow-md transition-all" value={form.nominal} onChange={e=>setForm({...form, nominal: handleRupiahInput(e.target.value)})} />
               </div>
             </div>
             
             {/* Upload Modern Area */}
             <div className="border-2 border-dashed border-slate-300 p-10 rounded-3xl text-center bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 transition-all group">
                {form.buktiPreview ? (
                  <div className="relative inline-block">
                    <img src={form.buktiPreview} className="h-40 rounded-2xl border border-slate-200 shadow-md object-cover" alt="Bukti Transfer" />
                    <button type="button" onClick={() => setForm({...form, buktiFile: null, buktiPreview: null})} className="absolute -top-4 -right-4 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 hover:scale-110 transition-all"><TrashIcon/></button>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                     <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 w-16 h-16 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:text-[var(--p)] group-hover:border-[var(--p)] transition-all text-slate-400"><UploadIcon className="w-8 h-8"/></div>
                     <span className="text-xs font-black text-slate-800 uppercase tracking-widest block mb-2">Upload Bukti Transfer</span>
                     <span className="text-xs font-medium text-slate-500">Format gambar harus jelas (Maks 5MB)</span>
                     <input type="file" required className="hidden" accept="image/*" onChange={(e) => {const file = e.target.files[0]; if(file) setForm({...form, buktiFile: file, buktiPreview: URL.createObjectURL(file)});}} />
                  </label>
                )}
             </div>

             <button type="submit" className="w-full py-6 bg-[var(--p)] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:shadow-2xl active:scale-[0.98] transition-all mt-4">KONFIRMASI & KIRIM</button>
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
      setLogin(true); showToast("Login Berhasil", "success");
    } else showToast("Login Gagal! Username/Password salah.", "error");
  };

  if (!isLoggedIn) return (
    <div className="flex items-center justify-center p-6 min-h-[85vh]">
       <form onSubmit={handleLogin} className="bg-white p-12 sm:p-16 rounded-[3rem] shadow-2xl border border-slate-100 w-full max-w-md animate-[fadeIn_0.5s_ease-out]">
          <div className="w-20 h-20 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg"><IconSettings /></div>
          <h2 className="text-3xl font-black text-slate-800 mb-10 text-center tracking-tighter">Sistem Kendali</h2>
          <div className="space-y-5">
             <input type="text" placeholder="Username" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-center focus:border-slate-800 focus:bg-white transition-colors" value={loginForm.u} onChange={e=>setLoginForm({...loginForm, u: e.target.value})} />
             <input type="password" placeholder="Password" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-center focus:border-slate-800 focus:bg-white transition-colors" value={loginForm.p} onChange={e=>setLoginForm({...loginForm, p: e.target.value})} />
             <button className="w-full py-5 bg-[var(--p)] text-white rounded-2xl font-black shadow-xl shadow-emerald-500/20 hover:scale-[1.02] transition-all mt-4 text-xs uppercase tracking-widest">MASUK DASHBOARD</button>
          </div>
       </form>
    </div>
  );

  const syncData = async (newDbState) => {
    if (!GAS_URL) {
      setDb(newDbState); showToast("Tersimpan Sementara (Mockup Mode)", "success"); return;
    }
    const payload = { settings: newDbState.settings, hero: newDbState.hero, intros: newDbState.intros, promos: newDbState.promos, keunggulan: newDbState.keunggulan };
    const res = await callAPI("update_web_data", payload);
    if(res && res.status === 'success') { setDb(newDbState); showToast("Database Tersinkronisasi!", "success"); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 pt-8 animate-[fadeIn_0.3s_ease-out]">
       {/* Admin Modern Sidebar / Topbar */}
       <div className="flex overflow-x-auto bg-white p-2.5 rounded-[2rem] mb-10 shadow-sm border border-slate-200 hide-scrollbar gap-2">
         {[
           {id: 'pendaftar', label: 'Kasir Jamaah'},
           {id: 'paket', label: 'Kelola Promo AI'},
           {id: 'konten', label: 'Teks Website'},
           {id: 'keunggulan', label: 'Fasilitas'},
           {id: 'settings', label: 'Brand & Bank'},
           {id: 'security', label: 'Akses'}
         ].map(t => (
           <button key={t.id} onClick={() => setActiveTab(t.id)} className={`whitespace-nowrap px-8 py-3.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all flex-1 md:flex-none text-center ${activeTab === t.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-800'}`}>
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
        showToast("Pembayaran diperbarui", "success");
      }
    } else {
      setDb({...db, registrations: db.registrations.map(r => r.id === editing.id ? {...r, dibayar: newDibayar, keterangan: inputKet} : r)});
      showToast("Mockup Updated", "success");
    }
    setEditing(null); setInputBayar("");
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
       <div className="p-8 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Database Transaksi</h2>
          <span className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest">{db?.registrations?.length || 0} Data</span>
       </div>
       <div className="overflow-x-auto w-full hide-scrollbar">
          <table className="w-full text-left min-w-[1000px] whitespace-nowrap">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100">
               <tr>
                 <th className="p-6 pl-8">Nama & Kontak</th><th className="p-6">Pilihan Paket</th><th className="p-6 text-right">Tagihan</th><th className="p-6 text-right">Telah Bayar</th><th className="p-6 text-right">Sisa Hutang</th><th className="p-6 text-center">Tindakan</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
               {!db?.registrations || db.registrations.length === 0 ? <tr><td colSpan="6" className="p-20 text-center text-slate-400 font-bold">Belum ada transaksi tercatat.</td></tr> : db.registrations.map((r, idx) => {
                 const sisa = r.tagihan - r.dibayar;
                 return (
                   <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                     <td className="p-6 pl-8">
                        <p className="font-black text-slate-800 text-lg mb-1">{r.nama}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">{r.phone} <span className="mx-1">•</span> {r.tanggal}</p>
                     </td>
                     <td className="p-6"><p className="text-xs font-bold text-slate-700 bg-white border px-3 py-1.5 rounded-lg inline-block shadow-sm">{r.paket}</p></td>
                     <td className="p-6 text-right font-mono font-bold text-slate-400 text-sm">{formatRupiah(r.tagihan)}</td>
                     <td className="p-6 text-right font-mono font-black text-[var(--p)] text-sm">{formatRupiah(r.dibayar)}</td>
                     <td className="p-6 text-right font-mono font-black text-sm">{sisa <= 0 ? <span className="text-emerald-500">LUNAS ✅</span> : <span className="text-red-500">{formatRupiah(sisa)}</span>}</td>
                     <td className="p-6 text-center">
                        <button onClick={()=>{setEditing(r); setInputKet(r.keterangan||"");}} className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[var(--p)] transition-all shadow-md mr-3">KASIR</button>
                        <button onClick={()=>{if(window.confirm('Hapus permanen?')) setDb({...db, registrations: db.registrations.filter(x=>x.id!==r.id)})}} className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors"><TrashIcon/></button>
                     </td>
                   </tr>
                 );
               })}
            </tbody>
          </table>
       </div>

       {/* KASIR MODAL */}
       {editing && (
         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
            <div className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-md animate-[fadeIn_0.2s_ease-out] flex flex-col border border-white/50">
               <div className="flex justify-between items-center mb-6">
                 <h3 className="text-2xl font-black text-slate-800 tracking-tight">Proses Kasir</h3>
                 <button onClick={()=>setEditing(null)} className="w-8 h-8 bg-slate-100 text-slate-400 rounded-full font-bold hover:bg-red-50 hover:text-red-500 transition-colors">X</button>
               </div>
               
               <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
                  <p className="text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Atas Nama</p>
                  <p className="font-black text-xl text-slate-800 mb-4">{editing.nama}</p>
                  <p className="text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Bukti Transfer</p>
                  {editing.buktiBayar ? (
                    <a href={editing.buktiBayar} target="_blank" rel="noreferrer" className="block w-full h-32 rounded-xl overflow-hidden border border-slate-200 relative group">
                      <img src={editing.buktiBayar} className="w-full h-full object-cover group-hover:opacity-75 transition-opacity" alt="Bukti"/>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-black bg-black/30">LIHAT PENUH</div>
                    </a>
                  ) : <div className="h-20 bg-white border border-slate-200 border-dashed rounded-xl flex items-center justify-center text-xs font-bold text-slate-300">TIDAK ADA LAMPIRAN BUKTI</div>}
               </div>

               <label className="text-[10px] font-black text-[var(--p)] uppercase tracking-widest block mb-2 pl-2">Nominal Tambah Bayar</label>
               <input type="text" className="w-full p-5 bg-emerald-50/50 rounded-2xl border border-emerald-200 outline-none font-black text-emerald-700 text-2xl text-center mb-6 focus:border-emerald-500 focus:bg-white transition-all shadow-inner" value={inputBayar} onChange={e=>setInputBayar(handleRupiahInput(e.target.value))} placeholder="Rp 0" />
               
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">Keterangan Validasi</label>
               <textarea className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-200 outline-none text-sm font-medium mb-8 h-24 focus:border-slate-400 focus:bg-white transition-all" value={inputKet} onChange={e=>setInputKet(e.target.value)} placeholder="Tuliskan catatan pembayaran..." />

               <button onClick={updateBayar} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-[var(--p)] shadow-xl transition-all active:scale-95">UPDATE DATABASE</button>
            </div>
         </div>
       )}
    </div>
  );
}

// --- ADMIN TAB: KELOLA PAKET AI & EDITABLE DRAFT ---
function AdminTabPaket({ db, sync, callAPI, showToast }) {
  const [form, setForm] = useState({ namaPaket: '', harga: '', jadwal: '', fitur: '' });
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
         showToast("AI Berhasil Merangkai!", "success");
         return;
      }
    }
    
    // Fallback Lokal (Jika API gagal/kosong)
    setTimeout(() => {
      // Mapping manual input fitur jika AI tidak jalan
      const defaultFeatures = form.fitur ? form.fitur.split(',').map(f => ({icon: 'star', text: f.trim()})) : [{icon: 'hotel', text: 'Akomodasi Premium'}, {icon: 'plane', text: 'Penerbangan Nyaman'}];
      
      setAiDraft({ 
        h: `Penawaran Eksklusif: ${form.namaPaket}`, 
        d: `Rasakan pengalaman ibadah yang tenang dan nyaman bersama kami. Fasilitas premium menanti Anda. Daftar segera untuk harga spesial ${form.harga}.`,
        f: defaultFeatures
      });
      setIsAI(false);
      showToast("Draft Lokal Siap", "success");
    }, 1500);
  };

  const publish = async () => {
    let imagesBase64 = [];
    if (previewFiles.length > 0 && GAS_URL) {
       for(let i=0; i<previewFiles.length; i++) imagesBase64.push(await convertToBase64(previewFiles[i]));
    }

    const promoData = {
      id: Date.now(), namaPaket: form.namaPaket, jadwal: form.jadwal, harga: form.harga,
      headline: aiDraft.h, deskripsi: aiDraft.d, 
      fitur: Array.isArray(aiDraft.f) ? aiDraft.f : [{icon: 'star', text: "Fasilitas Standar"}], 
      saran_layout: previewFiles.length >= 2 ? "split_screen" : "hero_only"
    };

    if (GAS_URL) {
      const res = await callAPI("add_promo", { promoData, imagesFile: imagesBase64 });
      if (res && res.status === 'success') {
        showToast("Berhasil Publish!", "success");
        window.location.reload(); 
      }
    } else {
      promoData.images = previewFiles.length > 0 ? [URL.createObjectURL(previewFiles[0])] : ["https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80"];
      sync({ ...db, promos: [promoData, ...(db.promos||[])] });
      setForm({ namaPaket:'', harga:'', jadwal:'', fitur:'' }); setPreviewFiles([]); setAiDraft(null);
    }
  };

  const updateFeatureText = (idx, val) => {
    const newF = [...aiDraft.f]; newF[idx].text = val; setAiDraft({...aiDraft, f: newF});
  };
  const updateFeatureIcon = (idx, val) => {
    const newF = [...aiDraft.f]; newF[idx].icon = val; setAiDraft({...aiDraft, f: newF});
  };
  const addFeature = () => setAiDraft({...aiDraft, f: [...(aiDraft.f||[]), {icon:'star', text:''}]});

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* KOLOM KIRI (INPUT) */}
         <div className="lg:col-span-5 bg-white p-8 sm:p-10 rounded-[3rem] shadow-sm border border-slate-200 flex flex-col">
            <h2 className="text-2xl font-black mb-8 text-slate-800 tracking-tight">1. Data Mentah</h2>
            <div className="space-y-5 flex-1">
               <div><label className="text-[10px] font-black uppercase text-slate-400 pl-2 mb-2 block tracking-widest">Nama Paket</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-800 focus:bg-white focus:border-[var(--p)] transition-all" value={form.namaPaket} onChange={e=>setForm({...form, namaPaket: e.target.value})} placeholder="Umrah Akhir Tahun" /></div>
               <div className="grid grid-cols-2 gap-4">
                 <div><label className="text-[10px] font-black uppercase text-slate-400 pl-2 mb-2 block tracking-widest">Harga Jual</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-emerald-600 focus:bg-white focus:border-[var(--p)] transition-all" value={form.harga} onChange={e=>setForm({...form, harga: handleRupiahInput(e.target.value)})} placeholder="Rp 0" /></div>
                 <div><label className="text-[10px] font-bold uppercase text-slate-400 pl-2 mb-2 block tracking-widest">Jadwal</label><input type="text" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-800 focus:bg-white focus:border-[var(--p)] transition-all" value={form.jadwal} onChange={e=>setForm({...form, jadwal: e.target.value})} placeholder="Tgl/Bulan" /></div>
               </div>
               
               <div className="pt-4">
                  <div className="border-2 border-dashed border-slate-200 p-8 rounded-[2rem] text-center bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 transition-all cursor-pointer">
                     {previewFiles.length > 0 ? (
                        <div className="flex flex-col items-center">
                          <p className="text-sm font-black text-emerald-600 mb-3">✅ {previewFiles.length} Gambar Siap</p>
                          <button onClick={() => setPreviewFiles([])} className="text-[10px] font-black uppercase tracking-widest text-red-500 bg-white px-4 py-2 rounded-xl shadow-sm border border-red-100">Ganti Gambar</button>
                        </div>
                     ) : (
                       <label className="cursor-pointer block">
                          <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-3 text-slate-400"><UploadIcon className="w-6 h-6"/></div>
                          <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest block mb-1">Pilih Gambar Iklan</span>
                          <span className="text-[10px] font-medium text-slate-500">Maksimal 5MB/Gambar</span>
                          <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
                       </label>
                     )}
                  </div>
               </div>
            </div>
            <button onClick={askAI} disabled={isAI} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest flex justify-center items-center gap-3 hover:bg-[var(--p)] transition-all mt-6 shadow-xl shadow-slate-900/20 active:scale-95 disabled:opacity-70">
               <IconSpark className={isAI ? 'animate-spin text-emerald-400' : 'text-yellow-400'}/> {isAI ? 'Merangkai Konten...' : 'Buat Iklan via AI'}
            </button>
         </div>

         {/* KOLOM KANAN (EDITOR AI) */}
         <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-[3rem] shadow-sm border border-[var(--a)] flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--p)] rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>
            <h2 className="text-2xl font-black mb-8 flex items-center gap-3 text-slate-800 relative z-10"><IconSpark className="text-[var(--p)]"/> 2. Review & Edit Iklan</h2>
            
            {aiDraft ? (
              <div className="flex-1 flex flex-col relative z-10 animate-[fadeIn_0.4s_ease-out]">
                 <label className="text-[10px] font-black text-[var(--p)] uppercase tracking-[0.2em] pl-2 mb-2">Headline</label>
                 <input type="text" className="w-full p-5 bg-white rounded-2xl font-black text-xl text-slate-800 mb-6 outline-none border border-[var(--p)] focus:ring-2 focus:ring-[var(--p)] transition-all shadow-sm" value={aiDraft.h} onChange={e=>setAiDraft({...aiDraft, h: e.target.value})} />
                 
                 <label className="text-[10px] font-black text-[var(--p)] uppercase tracking-[0.2em] pl-2 mb-2">Deskripsi Persuasif</label>
                 <textarea className="text-slate-600 font-medium leading-relaxed outline-none bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100 mb-6 shadow-inner focus:border-emerald-300 transition-all h-32" value={aiDraft.d} onChange={e=>setAiDraft({...aiDraft, d: e.target.value})} />
                 
                 <div className="mb-8">
                    <div className="flex justify-between items-center mb-3 pl-2 pr-2">
                       <label className="text-[10px] font-black text-[var(--p)] uppercase tracking-[0.2em]">List Fasilitas</label>
                       <button onClick={addFeature} className="text-[10px] font-black text-slate-400 hover:text-emerald-600">+ Tambah Fasilitas</button>
                    </div>
                    <div className="space-y-3 max-h-[150px] overflow-y-auto hide-scrollbar p-2">
                       {aiDraft.f?.map((feat, i) => (
                         <div key={i} className="flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-100 shadow-sm focus-within:border-emerald-300 transition-all">
                            <select value={feat.icon} onChange={e=>updateFeatureIcon(i, e.target.value)} className="bg-slate-50 border border-slate-100 rounded-lg p-2 text-slate-500 outline-none text-xs font-bold cursor-pointer">
                              <option value="star">⭐</option><option value="hotel">🏨</option><option value="plane">✈️</option><option value="bus">🚌</option><option value="food">🍽️</option>
                            </select>
                            <input type="text" className="flex-1 bg-transparent outline-none font-bold text-sm text-slate-700" value={feat.text} onChange={e=>updateFeatureText(i, e.target.value)} placeholder="Teks Fasilitas" />
                            <button onClick={()=>setAiDraft({...aiDraft, f: aiDraft.f.filter((_, idx)=>idx!==i)})} className="text-slate-300 hover:text-red-500 p-2"><TrashIcon/></button>
                         </div>
                       ))}
                    </div>
                 </div>

                 <button onClick={publish} className="mt-auto w-full py-5 bg-[var(--p)] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 transition-all">TAYANGKAN KE WEBSITE</button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50/50">
                 <IconSpark className="w-12 h-12 mb-4 opacity-30"/>
                 <p className="font-black uppercase tracking-[0.3em] text-[10px]">Menunggu Perintah AI</p>
              </div>
            )}
         </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
         <h2 className="text-xl font-bold mb-6 text-slate-800">Daftar Paket Aktif di Website</h2>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {!db?.promos || db.promos.length===0 ? <p className="text-slate-400 text-sm font-medium col-span-full">Belum ada paket yang ditayangkan.</p> : db.promos.map((p, idx) => (
              <div key={idx} className="border border-slate-100 rounded-2xl p-5 shadow-sm bg-slate-50 flex flex-col group">
                 <h4 className="font-bold text-slate-800 mb-1">{p.namaPaket}</h4>
                 <p className="text-xs text-slate-500 mb-3 font-bold">{p.jadwal}</p>
                 <p className="font-black text-[var(--p)] text-xl mb-5">{p.harga}</p>
                 <button onClick={()=>{if(window.confirm('Hapus paket?')) sync({...db, promos: db.promos.filter(x=>x.id!==p.id)})}} className="mt-auto py-3 bg-white text-red-500 border border-red-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition-colors">Hapus Paket</button>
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
    const newIntros = { ...i, [target]: { title: draft.title, desc: draft.desc } };
    setI(newIntros); sync({ ...db, intros: newIntros }); setDraft({title:'', desc:''});
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
       <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200">
          <h2 className="text-2xl font-black mb-8 text-slate-800 tracking-tight">Teks Banner Beranda</h2>
          <div className="space-y-6">
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">Badge Promosi Atas</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:border-slate-800 transition-all" value={h.badge} onChange={e=>setH({...h, badge: e.target.value})} /></div>
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">Judul Utama Sangat Besar</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-black text-xl outline-none focus:border-slate-800 transition-all" value={h.title} onChange={e=>setH({...h, title: e.target.value})} /></div>
             <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 pl-2">Paragraf Pendukung</label><textarea className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-medium text-slate-600 outline-none h-24 transition-all" value={h.desc} onChange={e=>setH({...h, desc: e.target.value})} /></div>
             <button onClick={saveHero} className="px-10 py-4 bg-slate-900 text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl hover:bg-[var(--p)] transition-colors mt-2">SIMPAN PERUBAHAN HERO</button>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200 space-y-6">
             <h2 className="text-xl font-black mb-2 text-slate-800">Generator Halaman AI</h2>
             <select value={target} onChange={e=>setTarget(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 outline-none font-bold">
                <option value="paket">Halaman Paket Umrah</option>
                <option value="jadwal">Halaman Jadwal Fix</option>
             </select>
             <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 outline-none h-24 font-medium" placeholder="Ketikan instruksi ke AI..."></textarea>
             <button onClick={askAI} disabled={isAI} className="w-full py-5 bg-[var(--p)] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl"><IconSpark className="inline mr-2"/> {isAI ? 'Memproses...' : 'TULIS DENGAN AI'}</button>
          </div>
          
          <div className="bg-emerald-50 p-10 rounded-[3rem] shadow-inner border border-emerald-100 space-y-6">
             <h2 className="text-xl font-black mb-2 text-emerald-900">Review & Terapkan</h2>
             <input type="text" value={draft.title} onChange={e=>setDraft({...draft, title: e.target.value})} className="w-full p-5 bg-white rounded-2xl border border-emerald-200 outline-none font-black shadow-sm" placeholder="Headline..." />
             <textarea value={draft.desc} onChange={e=>setDraft({...draft, desc: e.target.value})} className="w-full p-5 bg-white rounded-2xl border border-emerald-200 outline-none h-32 font-medium shadow-sm" placeholder="Deskripsi..." />
             <button onClick={publishDraft} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl hover:bg-emerald-600 transition-colors">TERAPKAN KE HALAMAN</button>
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
       <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200">
          <h2 className="text-xl font-black mb-8 text-slate-800">Tambah Keunggulan Fitur</h2>
          <div className="space-y-6">
             <input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={f.title} onChange={e=>setF({...f, title: e.target.value})} placeholder="Poin Utama (Cth: Izin Resmi)" />
             <textarea className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium h-24" value={f.desc} onChange={e=>setF({...f, desc: e.target.value})} placeholder="Penjelasan Poin..." />
             <button onClick={add} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-[var(--p)] transition-all">SIMPAN FITUR</button>
          </div>
       </div>
       <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200">
          <h2 className="text-xl font-black mb-8 text-slate-800">Daftar Fitur Ditampilkan</h2>
          <div className="space-y-4">
             {!db.keunggulan || db.keunggulan.length===0 ? <p className="text-slate-400 font-medium">Belum ada fitur.</p> : db.keunggulan.map(k => (
                <div key={k.id} className="flex justify-between items-center bg-slate-50 p-5 rounded-2xl border border-slate-100">
                   <div><p className="font-black text-slate-800 mb-1">{k.title}</p><p className="text-xs text-slate-500 font-medium">{k.desc}</p></div>
                   <button onClick={()=>sync({ ...db, keunggulan: db.keunggulan.filter(x=>x.id!==k.id) })} className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all shrink-0"><TrashIcon/></button>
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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-[fadeIn_0.3s_ease-out]">
       <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200 space-y-8">
          <h2 className="text-2xl font-black mb-2 text-slate-800 tracking-tight">Kustomisasi Web</h2>
          <div className="space-y-6">
             <div><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 pl-2">Nama Travel</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-lg" value={s.namaTravel} onChange={e=>setS({...s, namaTravel: e.target.value})} /></div>
             <div><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 pl-2">WA Admin (Mulai dgn 62)</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-mono font-bold" value={s.waAdmin} onChange={e=>setS({...s, waAdmin: e.target.value})} /></div>
             
             <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center bg-slate-50">
                {s.logoUrl ? (
                   <div className="relative">
                      <img src={s.logoUrl} alt="Logo" className="h-16 object-contain" />
                      <button onClick={()=>setS({...s, logoUrl: ""})} className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1 shadow-md hover:scale-110 transition-transform"><TrashIcon/></button>
                   </div>
                ) : (
                   <label className="cursor-pointer flex flex-col items-center w-full">
                      <span className="text-xs font-bold text-slate-500 mb-2">Upload URL Logo PT (PNG)</span>
                      <input type="text" className="w-full p-3 text-xs border rounded-lg outline-none focus:border-emerald-500 text-center font-mono" value={s.logoUrl} onChange={e=>setS({...s, logoUrl: e.target.value})} placeholder="https://..." />
                   </label>
                )}
             </div>
             
             <div className="pt-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3 pl-2">Tema Warna Utama (3 Gradasi)</label>
                <div className="grid grid-cols-3 gap-4">
                  <div><input type="color" className="w-full h-16 rounded-2xl cursor-pointer shadow-sm border border-slate-200" value={s.colorPrimary} onChange={e=>setS({...s, colorPrimary: e.target.value})} /><p className="text-[9px] text-center mt-2 text-slate-400 font-bold uppercase">Utama</p></div>
                  <div><input type="color" className="w-full h-16 rounded-2xl cursor-pointer shadow-sm border border-slate-200" value={s.colorSecondary} onChange={e=>setS({...s, colorSecondary: e.target.value})} /><p className="text-[9px] text-center mt-2 text-slate-400 font-bold uppercase">Gelap</p></div>
                  <div><input type="color" className="w-full h-16 rounded-2xl cursor-pointer shadow-sm border border-slate-200" value={s.colorAccent} onChange={e=>setS({...s, colorAccent: e.target.value})} /><p className="text-[9px] text-center mt-2 text-slate-400 font-bold uppercase">Aksen</p></div>
                </div>
             </div>
          </div>
       </div>

       <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200 flex flex-col">
          <h2 className="text-2xl font-black mb-8 text-slate-800 tracking-tight">Akun Bank</h2>
          <div className="space-y-6 flex-1">
             <div><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 pl-2">Nama Bank</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={s.bankName} onChange={e=>setS({...s, bankName: e.target.value})} /></div>
             <div><label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 pl-2">Nomor Rekening</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-mono font-black text-2xl tracking-widest" value={s.bankRek} onChange={e=>setS({...s, bankRek: e.target.value})} /></div>
             <div><label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 pl-2">Pemilik Rekening</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={s.bankOwner} onChange={e=>setS({...s, bankOwner: e.target.value})} /></div>
          </div>
          <button onClick={()=>sync({ ...db, settings: s })} className="w-full py-5 mt-10 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl hover:bg-[var(--p)] transition-all active:scale-95">TERAPKAN PENGATURAN</button>
       </div>
    </div>
  );
}

// --- ADMIN TAB: SECURITY ---
function AdminTabSecurity({ auth, setAuth, showToast }) {
  const [f, setF] = useState({ user: auth.user, pass: auth.pass });
  return (
    <div className="max-w-md mx-auto bg-white p-12 rounded-[3rem] shadow-sm border border-slate-200 text-center animate-[fadeIn_0.3s_ease-out]">
       <h2 className="text-2xl font-black mb-8 text-slate-800">Ubah Akses Login</h2>
       <div className="space-y-6 text-left">
          <input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-black outline-none focus:border-slate-400 text-center" value={f.user} onChange={e=>setF({...f, user: e.target.value})} placeholder="Username" />
          <input type="password" placeholder="••••••••" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-black outline-none focus:border-slate-400 text-center" value={f.pass} onChange={e=>setF({...f, pass: e.target.value})} />
          <button onClick={()=>{ setAuth(f); showToast('Kredensial Login Diganti', 'success'); }} className="w-full py-5 bg-[var(--p)] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl mt-4 active:scale-95 transition-all">SIMPAN AKSES BARU</button>
       </div>
    </div>
  );
}
