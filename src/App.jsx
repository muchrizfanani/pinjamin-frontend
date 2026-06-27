import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search, MapPin, MessageSquare, PlusCircle, User, CheckCircle,
  Shield, Clock, ArrowLeft, Send, Star, Upload, X, ChevronRight,
  Sparkles, AlertCircle, LogOut, Package, Bell, Inbox, Eye, EyeOff,
  RefreshCw, Image as ImageIcon, Loader, Camera
} from 'lucide-react';
import './App.css';
const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const CATEGORIES = ['Semua', 'Elektronik', 'Camping & Outdoor', 'Akademik & Buku', 'Pakaian & Event'];

const STATUS_LABEL = {
  PENDING_APPROVAL: { text: 'Menunggu Persetujuan', color: 'var(--warning)', bg: '#fffbeb' },
  WAITING_HANDOVER: { text: 'Menunggu Serah Terima', color: '#2563eb', bg: '#eff6ff' },
  ACTIVE_RENTING: { text: 'Sedang Disewa', color: 'var(--success)', bg: 'var(--success-light)' },
  RETURNED_SAFE: { text: 'Telah Dikembalikan', color: '#0d9488', bg: '#f0fdfa' },
  COMPLETED: { text: 'Selesai', color: 'var(--text-secondary)', bg: 'var(--background)' },
  REJECTED: { text: 'Ditolak', color: 'var(--danger)', bg: '#fef2f2' },
};

// API helper dengan token
const api = {
  get: (url, token) => fetch(`${API}${url}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  post: (url, body, token) => fetch(`${API}${url}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) }),
  put: (url, bodyOrToken, token) => { const hasBody = token !== undefined; const tok = hasBody ? token : bodyOrToken; const body = hasBody ? bodyOrToken : undefined; return fetch(`${API}${url}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) }); },
  del: (url, token) => fetch(`${API}${url}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  upload: (url, formData, token) => fetch(`${API}${url}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData }),
};

function getToken() { return localStorage.getItem('pinjamin_token'); }
function saveToken(t) { localStorage.setItem('pinjamin_token', t); }
function clearToken() { localStorage.removeItem('pinjamin_token'); localStorage.removeItem('pinjamin_user'); }
function getSavedUser() { try { return JSON.parse(localStorage.getItem('pinjamin_user')); } catch { return null; } }
function saveUser(u) { localStorage.setItem('pinjamin_user', JSON.stringify(u)); }

// ─── TOAST ──────────────────────────────────
function Toast({ message, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, []);
  return (
    <div className="toast-notification animate-slide-up">
      <Sparkles size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />
      <span>{message}</span>
    </div>
  );
}

// ─── AUTH SCREEN ─────────────────────────────
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password, phone: form.phone };
      const res = await api.post(endpoint, body);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan');
      saveToken(data.token);
      saveUser(data.user);
      onAuth(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f0f4ff 0%, #fafafa 100%)', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
          <img src="/Pinjamin.png" alt="Pinjamin Logo" style={{ width: '220px', height: 'auto', objectFit: 'contain' }} />
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Marketplace Sewa Barang Harian Mahasiswa</p>
        </div>

        {/* Card */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', padding: '28px', boxShadow: '0 4px 32px rgba(79,70,229,0.10)', border: '1px solid var(--border)' }}>
          {/* Tab */}
          <div style={{ display: 'flex', gap: '4px', backgroundColor: 'var(--background)', borderRadius: '10px', padding: '4px', marginBottom: '24px' }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(''); }}
                style={{ flex: 1, padding: '8px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', background: mode === m ? 'white' : 'transparent', color: mode === m ? 'var(--primary)' : 'var(--text-secondary)', boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.2s' }}>
                {m === 'login' ? 'Masuk' : 'Daftar'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input className="form-input" type="text" placeholder="Nama sesuai KTM" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email Kampus</label>
              <input className="form-input" type="email" placeholder="nama@student.kampus.ac.id" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">No. WhatsApp</label>
                <input className="form-input" type="tel" placeholder="08xxxxxxxxxx" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type={showPass ? 'text' : 'password'} placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Password Anda'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required style={{ paddingRight: '42px' }} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--danger)', fontSize: '0.8rem', background: '#fef2f2', padding: '10px 12px', borderRadius: '8px', border: '1px solid #fecaca' }}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              {loading ? <><Loader size={16} className="spin" /> Memproses...</> : (mode === 'login' ? 'Masuk ke Pinjamin' : 'Buat Akun Gratis')}
            </button>
          </form>

        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
          Dengan masuk, Anda menyetujui Syarat & Ketentuan Pinjamin
        </p>
      </div>
    </div>
  );
}



// ─── MAIN APP ────────────────────────────────
export default function App() {
  const [token, setToken] = useState(getToken);
  const [currentUser, setCurrentUser] = useState(getSavedUser);
  const [currentTab, setCurrentTab] = useState('explore');
  const [toast, setToast] = useState('');

  // Explore State
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [bookedDates, setBookedDates] = useState([]);

  // Booking
  const [bookingDates, setBookingDates] = useState({ start: '', end: '' });
  const [showCheckout, setShowCheckout] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [pendingRentalId, setPendingRentalId] = useState(null);

  // Chat
  const [chats, setChats] = useState([]);
  const [activeChatRentalId, setActiveChatRentalId] = useState(null);
  const [activeChatInfo, setActiveChatInfo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgInput, setMsgInput] = useState('');
  const [msgLoading, setMsgLoading] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const chatGalleryInputRef = useRef(null);
  const chatCameraInputRef = useRef(null);
  const chatBottomRef = useRef(null);

  // My Rentals (Borrower)
  const [myRentals, setMyRentals] = useState([]);
  const [rentalsLoading, setRentalsLoading] = useState(false);

  // Lender
  const [myListings, setMyListings] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [lenderTab, setLenderTab] = useState('listings');
  const [showAddListing, setShowAddListing] = useState(false);
  const [newListing, setNewListing] = useState({ title: '', category: 'Elektronik', price: '', deposit: '', description: '', images: [], location: '' });
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Profile / Verification
  const [ktmFile, setKtmFile] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [bankForm, setBankForm] = useState({ bankName: '', bankAccountNumber: '', bankAccountName: '' });
  const [bankLoading, setBankLoading] = useState(false);
  const [earnings, setEarnings] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);
  const [walletEditOpen, setWalletEditOpen] = useState(false);
  const [damageInputs, setDamageInputs] = useState({});

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  // ── Auth ──────────────────────────────────
  const handleAuth = async (user, tok) => {
    setToken(tok);
    // Selalu fetch data user fresh dari backend supaya tidak ada field yang stale
    try {
      const res = await fetch(`${API}/users/me`, {
        headers: { Authorization: `Bearer ${tok}` }
      });
      if (res.ok) {
        const data = await res.json();
        saveUser(data.user);
        setCurrentUser(data.user);
        return;
      }
    } catch {}
    // Fallback ke data dari login response
    setCurrentUser(user);
  };

  // Refresh user data dari backend saat app pertama load
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.user) {
          saveUser(data.user);
          setCurrentUser(data.user);
        }
      })
      .catch(() => {});
  }, [token]);

  const handleLogout = () => {
    clearToken();
    setToken(null);
    setCurrentUser(null);
    setCurrentTab('explore');
    setListings([]);
    setChats([]);
    setMyRentals([]);
    setMyListings([]);
    setIncomingRequests([]);
  };

  // ── Fetch Listings ─────────────────────────
  const fetchListings = useCallback(async () => {
    setListingsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'Semua') params.set('category', selectedCategory);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      const res = await api.get(`/listings?${params}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setListings(data.map(item => ({
        id: item.id, title: item.title, category: item.category, price: item.price,
        deposit: item.deposit, location: item.location, description: item.description,
        image: item.images, available: item.available,
        ownerName: item.owner.name, ownerRating: item.owner.rating,
        ownerId: item.owner.id
      })));
    } catch {
      setListings([]);
    } finally {
      setListingsLoading(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  // ── Fetch Chats ────────────────────────────
  const fetchChats = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.get('/chats', token);
      if (!res.ok) return;
      setChats(await res.json());
    } catch {}
  }, [token]);

  // ── Fetch My Rentals ───────────────────────
  const fetchMyRentals = useCallback(async () => {
    if (!token) return;
    setRentalsLoading(true);
    try {
      const res = await api.get('/rentals/my', token);
      if (!res.ok) return;
      setMyRentals(await res.json());
    } catch {} finally { setRentalsLoading(false); }
  }, [token]);

  // ── Fetch Lender Data ──────────────────────
  const fetchLenderData = useCallback(async () => {
    if (!token) return;
    try {
      const [listingsRes, requestsRes] = await Promise.all([
        api.get('/listings/my', token),
        api.get('/rentals/incoming', token)
      ]);
      if (listingsRes.ok) setMyListings(await listingsRes.json());
      if (requestsRes.ok) setIncomingRequests(await requestsRes.json());
    } catch {}
  }, [token]);

  // ── Initial Data Load ──────────────────────
  useEffect(() => {
    if (token) {
      fetchChats();
      fetchMyRentals();
      fetchLenderData();
    }
  }, [token]);

  // ── Poll for chats/rentals every 10s (hanya saat tab aktif) ───────
  useEffect(() => {
    if (!token) return;
    const poll = () => {
      if (document.hidden) return;
      fetchChats();
      if (currentTab === 'borrower') fetchMyRentals();
      if (currentTab === 'lender') fetchLenderData();
    };
    const interval = setInterval(poll, 10000);
    document.addEventListener('visibilitychange', poll);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', poll);
    };
  }, [token, currentTab]);

  // ── Fetch Messages ─────────────────────────
  const fetchMessages = async (rentalId) => {
    if (!token) return;
    try {
      const res = await api.get(`/rentals/${rentalId}/messages`, token);
      if (!res.ok) return;
      setMessages(await res.json());
    } catch {}
  };

  useEffect(() => {
    if (chatBottomRef.current) chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChatRentalId]);

  // ── Poll messages when in active chat ─────
  useEffect(() => {
    if (!activeChatRentalId || !token) return;
    const interval = setInterval(() => {
      if (!document.hidden) fetchMessages(activeChatRentalId);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeChatRentalId, token]);

  // ── Open Chat ──────────────────────────────
  const openChat = async (chat) => {
    setActiveChatRentalId(chat.rentalId);
    setActiveChatInfo(chat);
    setMessages([]);
    await fetchMessages(chat.rentalId);
    fetchChats();
  };

  // ── Send Message ───────────────────────────
  const handleSendMessage = async () => {
    if (!msgInput.trim() || !activeChatRentalId || msgLoading) return;
    setMsgLoading(true);
    const text = msgInput.trim();
    setMsgInput('');
    try {
      const res = await api.post(`/rentals/${activeChatRentalId}/messages`, { messageText: text }, token);
      if (res.ok) {
        await fetchMessages(activeChatRentalId);
        fetchChats();
      }
    } catch {} finally { setMsgLoading(false); }
  };

  // ── Send Image (galeri / kamera) ───────────
  const handleSendImage = async (file) => {
    if (!file || !activeChatRentalId || imgUploading) return;
    if (!file.type.startsWith('image/')) { showToast('❌ File harus berupa gambar.'); return; }
    setImgUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const uploadRes = await api.upload('/upload', formData, token);
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error || 'Gagal mengunggah gambar.');

      const res = await api.post(`/rentals/${activeChatRentalId}/messages`, { imageUrl: uploadData.url }, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim gambar.');

      await fetchMessages(activeChatRentalId);
      fetchChats();
    } catch (err) {
      showToast('❌ ' + err.message);
    } finally {
      setImgUploading(false);
    }
  };

  // ── Booking ────────────────────────────────
  const calcDays = () => {
    if (!bookingDates.start || !bookingDates.end) return 1;
    const diff = Math.ceil((new Date(bookingDates.end) - new Date(bookingDates.start)) / 86400000);
    return diff > 0 ? diff : 1;
  };

  // Ambil tanggal yang sudah dipesan setiap kali sebuah barang dibuka
  useEffect(() => {
    if (!selectedItem) { setBookedDates([]); return; }
    setBookingDates({ start: '', end: '' });
    (async () => {
      try {
        const res = await api.get(`/listings/${selectedItem.id}/booked-dates`);
        if (res.ok) setBookedDates(await res.json());
        else setBookedDates([]);
      } catch { setBookedDates([]); }
    })();
  }, [selectedItem]);

  // Cek apakah rentang [start,end] bentrok dengan tanggal yang sudah dipesan (inklusif)
  const isRangeBooked = (start, end) => {
    if (!start || !end) return false;
    return bookedDates.some(b => start <= b.endDate && b.startDate <= end);
  };

  // "2026-07-01" → "1 Jul 2026"
  const fmtDate = (s) => {
    if (!s) return '';
    const d = new Date(s + 'T00:00:00');
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!token) { showToast('⚠️ Silakan login terlebih dahulu.'); return; }
    if (currentUser.verificationStatus !== 'VERIFIED') {
      showToast('⚠️ Verifikasi KTM Anda terlebih dahulu sebelum menyewa!');
      setCurrentTab('profile');
      setSelectedItem(null);
      return;
    }
    if (!bookingDates.start || !bookingDates.end) { showToast('⚠️ Pilih tanggal sewa terlebih dahulu.'); return; }
    const days = calcDays();
    if (days <= 0) { showToast('⚠️ Tanggal akhir harus setelah tanggal mulai.'); return; }
    if (isRangeBooked(bookingDates.start, bookingDates.end)) { showToast('⚠️ Tanggal yang dipilih sudah dipesan. Pilih tanggal lain.'); return; }
    setShowCheckout(true);
  };

  const confirmPayment = async () => {
    if (!selectedItem || bookingLoading) return;
    setBookingLoading(true);
    try {
      const days = calcDays();
      const rentAmount = selectedItem.price * days;

      // 1. Buat rental dulu
      const rentalRes = await api.post('/rentals', {
        listingId: selectedItem.id, startDate: bookingDates.start, endDate: bookingDates.end,
        rentAmount, depositAmount: selectedItem.deposit
      }, token);
      const rentalData = await rentalRes.json();
      if (!rentalRes.ok) throw new Error(rentalData.error);

      // 2. Minta Snap Token dari backend
      const payRes = await api.post(`/rentals/${rentalData.rental.id}/pay`, {}, token);
      const payData = await payRes.json();
      if (!payRes.ok) throw new Error(payData.error);

      setShowCheckout(false);
      setBookingLoading(false);

      // 3. Buka popup Midtrans Snap
      const createdRentalId = rentalData.rental.id;
      window.snap.pay(payData.snapToken, {
        onSuccess: async (result) => {
          // Konfirmasi pembayaran ke backend (fallback webhook di localhost)
          try {
            await api.post(`/rentals/${createdRentalId}/confirm-payment`, {}, token);
          } catch (e) { console.warn('confirm-payment error:', e); }
          showToast('💰 Pembayaran berhasil! Dana ditahan aman di Escrow Pinjamin.');
          setSelectedItem(null);
          setBookingDates({ start: '', end: '' });
          fetchChats();
          fetchMyRentals();
          fetchListings();
          setCurrentTab('borrower');
        },
        onPending: (result) => {
          showToast('⏳ Pembayaran pending, selesaikan pembayaran kamu.');
          setSelectedItem(null);
        },
        onError: (result) => {
          showToast('❌ Pembayaran gagal, silakan coba lagi.');
        },
        onClose: () => {
          showToast('⚠️ Kamu menutup pembayaran sebelum selesai.');
        },
      });

    } catch (err) {
      showToast('❌ ' + (err.message || 'Gagal memproses pembayaran.'));
      setBookingLoading(false);
    }
  };

  // ── Lender Actions ─────────────────────────
  const handleApprove = async (rentalId) => {
    try {
      const res = await api.put(`/rentals/${rentalId}/approve`, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast('✅ Permintaan sewa disetujui!');
      fetchLenderData();
      fetchChats();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  const handleReject = async (rentalId) => {
    try {
      const res = await api.put(`/rentals/${rentalId}/reject`, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast(data.refunded ? '↩️ Permintaan ditolak. Dana penyewa dikembalikan penuh.' : 'Permintaan sewa ditolak.');
      fetchLenderData();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  const handleDeleteListing = async (listingId) => {
    if (!confirm('Hapus listing ini?')) return;
    try {
      const res = await api.del(`/listings/${listingId}`, token);
      if (!res.ok) throw new Error();
      showToast('🗑️ Listing berhasil dihapus.');
      fetchLenderData();
      fetchListings();
    } catch { showToast('❌ Gagal menghapus listing.'); }
  };

  // ── Borrower Actions ───────────────────────
  const handleHandover = async (rentalId) => {
    try {
      const res = await api.put(`/rentals/${rentalId}/handover`, token);
      if (!res.ok) throw new Error();
      showToast('🤝 Serah terima terkonfirmasi! Masa sewa berjalan.');
      fetchMyRentals();
    } catch { showToast('❌ Gagal konfirmasi.'); }
  };

  const handleReturn = async (rentalId) => {
    try {
      const res = await api.put(`/rentals/${rentalId}/return`, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast('📦 Ditandai dikembalikan. Menunggu konfirmasi pemilik.');
      fetchMyRentals();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  const handleConfirmReturn = async (rentalId, damage) => {
    try {
      const res = await api.put(`/rentals/${rentalId}/confirm-return`, { damageDeduction: Number(damage) || 0 }, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast('✅ Barang diterima! Deposit penyewa dicairkan & payout diproses.');
      setDamageInputs(d => ({ ...d, [rentalId]: '' }));
      fetchLenderData();
      fetchListings();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  // ── Photo Upload ───────────────────────────
  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (newListing.images.length >= 4) { showToast('⚠️ Maksimal 4 foto.'); return; }
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.upload('/upload', formData, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setNewListing(prev => ({ ...prev, images: [...prev.images, data.url] }));
      showToast('📷 Foto berhasil diunggah ke Cloudinary!');
    } catch (err) { showToast('❌ ' + err.message); } finally { setUploadingPhoto(false); }
  };

  const handleKtmUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.upload('/upload', formData, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setKtmFile(data.url);
      showToast('📄 Foto KTM berhasil diunggah!');
    } catch (err) { showToast('❌ ' + err.message); }
  };

  // ── Submit Verification ────────────────────
  const submitVerification = async () => {
    if (!ktmFile) { showToast('⚠️ Harap unggah foto KTM terlebih dahulu.'); return; }
    setVerifyLoading(true);
    try {
      const res = await api.post(`/users/${currentUser.id}/verify-ktm`, { ktmUrl: ktmFile }, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      // Auto-approve: langsung set VERIFIED setelah upload KTM
      const approveRes = await api.put(`/admin/users/${currentUser.id}/approve`, token);
      const approveData = await approveRes.json();
      const updatedUser = { ...currentUser, verificationStatus: 'VERIFIED', ktmUrl: ktmFile };
      setCurrentUser(updatedUser);
      saveUser(updatedUser);
      showToast('✅ KTM diterima! Akun kamu sekarang sudah terverifikasi.');
    } catch (err) { showToast('❌ ' + err.message); } finally { setVerifyLoading(false); }
  };

  // ── Add Listing Submit ─────────────────────
  const handleAddListingSubmit = async (e) => {
    e.preventDefault();
    if (currentUser.verificationStatus !== 'VERIFIED') {
      showToast('⚠️ Verifikasi KTM dulu sebelum menyewakan barang!');
      setCurrentTab('profile');
      return;
    }
    try {
      const res = await api.post('/listings', {
        ...newListing,
        price: Number(newListing.price), deposit: Number(newListing.deposit),
        images: newListing.images[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
      }, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast('🎉 Barang berhasil diposting ke marketplace!');
      setShowAddListing(false);
      setNewListing({ title: '', category: 'Elektronik', price: '', deposit: '', description: '', images: [], location: '' });
      fetchLenderData();
      fetchListings();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  // ── Simulate Admin Approve (for demo) ──────
  const simulateAdminApprove = async () => {
    try {
      const res = await api.put(`/admin/users/${currentUser.id}/approve`, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const updatedUser = { ...currentUser, verificationStatus: 'VERIFIED' };
      setCurrentUser(updatedUser);
      saveUser(updatedUser);
      showToast('✅ [DEMO] Admin menyetujui verifikasi KTM Anda!');
    } catch (err) { showToast('❌ ' + err.message); }
  };

  // Simpan rekening bank lender
  const handleSaveBankAccount = async () => {
    if (!bankForm.bankName || !bankForm.bankAccountNumber || !bankForm.bankAccountName) {
      showToast('⚠️ Lengkapi semua data rekening bank.'); return;
    }
    setBankLoading(true);
    try {
      const res = await api.put('/users/bank-account', bankForm, token);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const updatedUser = { ...currentUser, ...bankForm };
      setCurrentUser(updatedUser);
      saveUser(updatedUser);
      setWalletEditOpen(false);
      showToast('✅ Rekening bank berhasil disimpan!');
    } catch (err) { showToast('❌ ' + err.message); }
    finally { setBankLoading(false); }
  };

  // Ambil riwayat pendapatan lender
  const fetchEarnings = async () => {
    try {
      const res = await api.get('/users/earnings', token);
      const data = await res.json();
      if (res.ok) setEarnings(data);
    } catch (err) { console.error(err); }
  };

  // ─────────── UI: Not Logged In ────────────
  if (!token || !currentUser) return <AuthScreen onAuth={handleAuth} />;

  const unreadCount = chats.filter(c => c.unread).length;
  const pendingIncoming = incomingRequests.filter(r => r.rentalStatus === 'PENDING_APPROVAL').length;

  // ─── EXPLORE VIEW ─────────────────────────
  const renderExplore = () => (
    <div className="animate-fade-in">
      <div className="hero">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-greeting">Halo, {currentUser?.name?.split(' ')[0] || 'teman'} 👋</div>
        <h1 className="hero-title">Mau pinjam apa hari ini?</h1>
        <p className="hero-sub">Sewa barang dari sesama mahasiswa, hemat & aman.</p>
        <div className="hero-search">
          <Search className="hero-search-icon" size={18} />
          <input type="text" className="hero-search-input" placeholder="Cari proyektor, kamera, tenda..."
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchListings()} />
          {searchQuery && <button className="hero-search-clear" onClick={() => setSearchQuery('')}><X size={16} /></button>}
        </div>
        <div className="hero-chips">
          <span className="hero-chip"><Shield size={12} /> Dijamin Escrow</span>
          <span className="hero-chip"><CheckCircle size={12} /> KTM Terverifikasi</span>
          <span className="hero-chip"><Star size={12} fill="currentColor" /> Sesama Mahasiswa</span>
        </div>
      </div>

      <div className="categories-scroll">
        {CATEGORIES.map(cat => (
          <button key={cat} className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}>{cat}</button>
        ))}
      </div>

      <div className="item-feed">
        {listingsLoading ? (
          [0, 1, 2].map(i => (
            <div key={i} className="item-card skeleton-card">
              <div className="skeleton skeleton-image" />
              <div className="card-content">
                <div className="skeleton skeleton-line" style={{ width: '40%', height: '12px' }} />
                <div className="skeleton skeleton-line" style={{ width: '75%', height: '18px' }} />
                <div className="skeleton skeleton-line" style={{ width: '55%', height: '12px' }} />
                <div className="skeleton skeleton-line" style={{ width: '35%', height: '20px', marginTop: '8px' }} />
              </div>
            </div>
          ))
        ) : listings.length > 0 ? listings.map((item, idx) => (
          <div key={item.id} className="item-card item-card-reveal" style={{ animationDelay: `${Math.min(idx, 8) * 60}ms` }} onClick={() => setSelectedItem(item)}>
            <div className="card-image-wrapper">
              <img src={item.image} alt={item.title} className="card-image" loading="lazy" />
              <span className="item-campus-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={12} /> {item.location}
              </span>
              <span className="item-deposit-badge">Jaminan: Rp {item.deposit.toLocaleString('id-ID')}</span>
            </div>
            <div className="card-content">
              <div className="card-category">{item.category}</div>
              <h3 className="card-title">{item.title}</h3>
              <div className="card-owner">
                <span>Oleh {item.ownerName}</span>
                <span className="owner-rating"><Star size={12} fill="currentColor" /> {item.ownerRating?.toFixed(1)}</span>
              </div>
              <div className="card-footer">
                <div>
                  <div className="card-price-label">Biaya Sewa Harian</div>
                  <div className="card-price">Rp {item.price.toLocaleString('id-ID')} <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)' }}>/ hari</span></div>
                </div>
                <span className="badge badge-success"><Shield size={12} /> Verified</span>
              </div>
            </div>
          </div>
        )) : (
          <div className="empty-state">
            <AlertCircle size={40} />
            <div className="empty-state-title">Tidak Ada Barang</div>
            <div className="empty-state-desc">Coba ubah filter kampus atau kategori, atau jadilah yang pertama memposting barang!</div>
          </div>
        )}
      </div>
    </div>
  );

  // ─── CHAT VIEW ─────────────────────────────
  const renderChat = () => {
    if (activeChatRentalId && activeChatInfo) {
      return (
        <div className="chat-window animate-fade-in">
          <div className="chat-header">
            <button className="chat-back-btn" onClick={() => { setActiveChatRentalId(null); setActiveChatInfo(null); fetchChats(); }}>
              <ArrowLeft size={20} />
            </button>
            {activeChatInfo.otherUserPhoto ? (
              <img src={activeChatInfo.otherUserPhoto} alt="" className="chat-header-avatar" />
            ) : (
              <div className="chat-header-avatar-fallback">
                {(activeChatInfo.otherUserName || activeChatInfo.otherParticipantName || '?')[0]}
              </div>
            )}
            <div className="chat-header-info">
              <h4 className="chat-header-name">{activeChatInfo.otherUserName || activeChatInfo.otherParticipantName} <span className="badge badge-success" style={{ padding: '2px 6px', fontSize: '0.6rem' }}>KTM ✓</span></h4>
              <div className="chat-header-item">Sewa: {activeChatInfo.listingTitle || activeChatInfo.itemName}</div>
            </div>
            <div style={{ fontSize: '0.65rem', color: STATUS_LABEL[activeChatInfo.rentalStatus]?.color || 'var(--text-secondary)', fontWeight: 700, background: STATUS_LABEL[activeChatInfo.rentalStatus]?.bg, padding: '4px 8px', borderRadius: '6px', whiteSpace: 'nowrap' }}>
              {STATUS_LABEL[activeChatInfo.rentalStatus]?.text || activeChatInfo.rentalStatus}
            </div>
          </div>

          <div className="chat-messages">
            <div className="escrow-badge-detail" style={{ alignSelf: 'center', margin: '4px 0 12px' }}>
              <Shield size={12} /> Pinjamin Escrow Aktif: Dana sewa & deposit ditahan aman
            </div>
            {messages.map((msg, i) => (
              <div key={msg.id || i} className={`chat-bubble ${msg.senderId === currentUser.id ? 'sent' : 'received'} ${msg.imageUrl ? 'has-image' : ''}`}>
                {msg.imageUrl && (
                  <img
                    src={msg.imageUrl}
                    alt="Gambar terkirim"
                    className="chat-bubble-image"
                    onClick={() => window.open(msg.imageUrl, '_blank')}
                  />
                )}
                {msg.messageText && <div>{msg.messageText}</div>}
                <div className="chat-bubble-time">
                  {new Date(msg.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            {messages.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.8rem', marginTop: '20px' }}>Belum ada pesan. Mulai percakapan!</div>}
            <div ref={chatBottomRef} />
          </div>

          {imgUploading && (
            <div className="chat-uploading-indicator">
              <Loader size={12} className="spin" /> Mengirim gambar...
            </div>
          )}
          <div className="chat-input-bar">
            <input
              type="file"
              accept="image/*"
              ref={chatGalleryInputRef}
              style={{ display: 'none' }}
              onChange={e => { const f = e.target.files[0]; e.target.value = ''; handleSendImage(f); }}
            />
            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={chatCameraInputRef}
              style={{ display: 'none' }}
              onChange={e => { const f = e.target.files[0]; e.target.value = ''; handleSendImage(f); }}
            />
            <button type="button" className="chat-attach-btn" title="Pilih dari galeri" disabled={imgUploading}
              onClick={() => chatGalleryInputRef.current?.click()}>
              <ImageIcon size={19} />
            </button>
            <button type="button" className="chat-attach-btn" title="Ambil foto" disabled={imgUploading}
              onClick={() => chatCameraInputRef.current?.click()}>
              <Camera size={19} />
            </button>
            <input type="text" className="chat-input" placeholder="Tulis pesan..."
              value={msgInput} onChange={e => setMsgInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSendMessage()} />
            <button className="chat-send-btn" onClick={handleSendMessage} disabled={msgLoading || !msgInput.trim()}>
              {msgLoading ? <Loader size={16} className="spin" /> : <Send size={18} />}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="chat-list-container animate-fade-in">
        <div className="dashboard-header">
          <h2 className="dashboard-title">Percakapan</h2>
          <p className="dashboard-subtitle">Chat dengan pemilik barang setelah pembayaran berhasil</p>
        </div>
        {chats.length > 0 ? chats.map(chat => (
          <div key={chat.rentalId} className={`chat-item ${chat.unread ? 'unread' : ''}`} onClick={() => openChat(chat)}>
            <div className="chat-item-avatar">
              {chat.otherUserPhoto ? (
                <img src={chat.otherUserPhoto} alt={chat.otherUserName || ''} className="chat-item-avatar-img" />
              ) : (
                (chat.otherUserName || chat.otherParticipantName || '?').split(' ').map(n => n[0]).join('').substring(0, 2)
              )}
              <div className="chat-item-verified">✓</div>
            </div>
            <div className="chat-item-content">
              <div className="chat-item-header">
                <span className="chat-item-name">{chat.otherUserName || chat.otherParticipantName}</span>
                <span className="chat-item-time">{chat.lastTime ? new Date(chat.lastTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
              </div>
              <div className="chat-item-subtext">{chat.lastMessage}</div>
              <div style={{ display: 'flex', gap: '6px', marginTop: '4px', alignItems: 'center' }}>
                <span className="chat-item-item-name">{chat.listingTitle || chat.itemName}</span>
                <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', background: STATUS_LABEL[chat.rentalStatus]?.bg, color: STATUS_LABEL[chat.rentalStatus]?.color, fontWeight: 700 }}>
                  {STATUS_LABEL[chat.rentalStatus]?.text || chat.rentalStatus}
                </span>
              </div>
            </div>
            {chat.unread && <div className="nav-badge" style={{ position: 'static', width: '8px', height: '8px', flexShrink: 0 }} />}
          </div>
        )) : (
          <div className="empty-state">
            <MessageSquare size={40} />
            <div className="empty-state-title">Belum ada percakapan</div>
            <div className="empty-state-desc">Chat akan muncul otomatis setelah Anda mengajukan sewa barang dan membayar.</div>
          </div>
        )}
      </div>
    );
  };

  // ─── LENDER VIEW ───────────────────────────
  const renderLender = () => (
    <div className="animate-fade-in">
      <div style={{ background: 'linear-gradient(135deg, var(--primary), #7c3aed)', padding: '20px 16px 24px', color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', opacity: 0.85, fontWeight: 500 }}>Dashboard Penyewa Barang</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>Kelola Listing Anda</div>
          </div>
          <button onClick={() => { setShowAddListing(true); }} style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', borderRadius: '10px', padding: '8px 14px', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <PlusCircle size={16} /> Tambah
          </button>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>Listing Aktif</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{myListings.length}</div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>Permintaan Masuk</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{pendingIncoming}</div>
          </div>
        </div>
      </div>

      <div className="dashboard-tabs" style={{ margin: '12px 16px 0' }}>
        {[['listings', `Listing Saya (${myListings.length})`], ['requests', `Request Masuk (${pendingIncoming})`]].map(([k, label]) => (
          <button key={k} className={`dashboard-tab ${lenderTab === k ? 'active' : ''}`} onClick={() => { setLenderTab(k); fetchLenderData(); }}>{label}</button>
        ))}
      </div>

      <div className="transaction-list">
        {lenderTab === 'listings' && (
          myListings.length > 0 ? myListings.map(item => (
            <div key={item.id} className="transaction-card">
              <div className="transaction-body">
                <img src={item.images} alt={item.title} className="transaction-thumb" />
                <div className="transaction-details">
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700 }}>{item.title}</h4>
                  <div className="transaction-info-row"><span className="transaction-info-label">Harga:</span><span className="transaction-info-value">Rp {item.price.toLocaleString('id-ID')}/hari</span></div>
                  <div className="transaction-info-row"><span className="transaction-info-label">Deposit:</span><span className="transaction-info-value" style={{ color: 'var(--success)' }}>Rp {item.deposit.toLocaleString('id-ID')}</span></div>
                  <div className="transaction-info-row"><span className="transaction-info-label">Status:</span><span style={{ fontSize: '0.72rem', fontWeight: 700, color: item.available ? 'var(--success)' : 'var(--warning)' }}>{item.available ? '● Tersedia' : '● Sedang Disewa'}</span></div>
                  {item.rentals?.length > 0 && <div style={{ marginTop: '6px', fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 600 }}>{item.rentals.length} transaksi aktif</div>}
                </div>
              </div>
              <button onClick={() => handleDeleteListing(item.id)} style={{ width: '100%', marginTop: '8px', padding: '8px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}>Hapus Listing</button>
            </div>
          )) : (
            <div className="empty-state"><PlusCircle size={32} /><div className="empty-state-title">Belum ada listing</div><div className="empty-state-desc">Mulai hasilkan uang dengan meminjamkan barang Anda!</div></div>
          )
        )}

        {lenderTab === 'requests' && (
          incomingRequests.length > 0 ? incomingRequests.map(req => (
            <div key={req.id} className="transaction-card">
              <div className="transaction-header">
                <span className="transaction-item-name">{req.listing.title}</span>
                <span style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '6px', fontWeight: 700, background: STATUS_LABEL[req.rentalStatus]?.bg, color: STATUS_LABEL[req.rentalStatus]?.color }}>
                  {STATUS_LABEL[req.rentalStatus]?.text}
                </span>
              </div>
              <div className="transaction-body">
                <img src={req.listing.images} alt={req.listing.title} className="transaction-thumb" />
                <div className="transaction-details">
                  <div className="transaction-info-row"><span className="transaction-info-label">Penyewa:</span><span className="transaction-info-value" style={{ fontWeight: 700 }}>{req.borrower.name}</span></div>
                  <div className="transaction-info-row"><span className="transaction-info-label">Rating:</span><span className="transaction-info-value">⭐ {req.borrower.rating?.toFixed(1)}</span></div>
                  <div className="transaction-info-row"><span className="transaction-info-label">Tanggal:</span><span className="transaction-info-value">{req.startDate} s/d {req.endDate}</span></div>
                  <div className="transaction-info-row"><span className="transaction-info-label">Total:</span><span className="transaction-info-value" style={{ color: 'var(--primary)', fontWeight: 700 }}>Rp {req.totalAmount.toLocaleString('id-ID')}</span></div>
                  {req.borrower.verificationStatus === 'VERIFIED' && <span className="badge badge-success" style={{ marginTop: '4px', display: 'inline-flex' }}><CheckCircle size={10} /> KTM Verified</span>}
                </div>
              </div>
              {req.rentalStatus === 'PENDING_APPROVAL' && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button className="transaction-btn action-primary" style={{ flex: 1 }} onClick={() => handleApprove(req.id)}>✅ Setujui</button>
                  <button className="transaction-btn" style={{ flex: 1, background: '#fef2f2', color: 'var(--danger)', border: '1px solid #fecaca' }} onClick={() => handleReject(req.id)}>❌ Tolak</button>
                </div>
              )}
              {req.rentalStatus === 'WAITING_HANDOVER' && <div style={{ marginTop: '8px', padding: '8px 12px', background: '#eff6ff', borderRadius: '8px', fontSize: '0.75rem', color: '#2563eb', fontWeight: 600 }}>🤝 Tunggu konfirmasi serah terima dari penyewa</div>}
              {req.rentalStatus === 'ACTIVE_RENTING' && <div style={{ marginTop: '8px', padding: '8px 12px', background: 'var(--success-light)', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>✅ Barang sedang dalam masa sewa</div>}
              {req.rentalStatus === 'RETURNED_SAFE' && (
                <div style={{ marginTop: '10px', padding: '12px', background: '#f0fdfa', borderRadius: '10px', border: '1px solid #99f6e4' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0d9488', marginBottom: '8px' }}>📦 Penyewa menandai barang sudah dikembalikan</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Cek kondisi barang. Isi potongan jika ada kerusakan (opsional, maks. Rp {req.depositAmount.toLocaleString('id-ID')}).</div>
                  <input type="number" min="0" max={req.depositAmount} placeholder="Potongan kerusakan (Rp), kosongkan jika tidak ada"
                    value={damageInputs[req.id] ?? ''}
                    onChange={e => setDamageInputs(d => ({ ...d, [req.id]: e.target.value }))}
                    style={{ width: '100%', padding: '9px 11px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.8rem', marginBottom: '8px' }} />
                  <button className="transaction-btn action-primary" style={{ width: '100%' }} onClick={() => handleConfirmReturn(req.id, damageInputs[req.id])}>✅ Konfirmasi Diterima & Cairkan Deposit</button>
                </div>
              )}
              {req.rentalStatus === 'COMPLETED' && <div style={{ marginTop: '8px', padding: '8px 12px', background: 'var(--background)', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>✔️ Transaksi selesai. Payout Rp {(req.lenderPayout || 0).toLocaleString('id-ID')}{req.damageDeduction ? ` + ganti rugi Rp ${req.damageDeduction.toLocaleString('id-ID')}` : ''}.</div>}
            </div>
          )) : (
            <div className="empty-state"><Inbox size={32} /><div className="empty-state-title">Belum ada permintaan</div><div className="empty-state-desc">Permintaan sewa dari mahasiswa lain akan muncul di sini.</div></div>
          )
        )}
      </div>
    </div>
  );

  // ─── BORROWER VIEW ─────────────────────────
  const renderBorrower = () => (
    <div className="animate-fade-in">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Penyewaan Saya</h2>
        <p className="dashboard-subtitle">Pantau status transaksi sewa dan jaminan deposit Anda</p>
      </div>

      <div style={{ margin: '0 16px 12px', padding: '10px 14px', backgroundColor: 'var(--success-light)', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', display: 'flex', gap: '8px', color: 'var(--success)', alignItems: 'flex-start' }}>
        <Shield size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
        <span><strong>Rekening Bersama Pinjamin Aktif:</strong> Deposit Anda dipegang aman selama masa sewa.</span>
      </div>

      <div className="transaction-list">
        {rentalsLoading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            <Loader size={28} className="spin" style={{ margin: '0 auto 12px' }} />
            <div>Memuat data sewa...</div>
          </div>
        ) : myRentals.length > 0 ? myRentals.map(r => (
          <div key={r.id} className="transaction-card">
            <div className="transaction-header">
              <span className="transaction-item-name">{r.listing.title}</span>
              <span style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '6px', fontWeight: 700, background: STATUS_LABEL[r.rentalStatus]?.bg || 'var(--background)', color: STATUS_LABEL[r.rentalStatus]?.color || 'var(--text-secondary)' }}>
                {STATUS_LABEL[r.rentalStatus]?.text || r.rentalStatus}
              </span>
            </div>
            <div className="transaction-body">
              <img src={r.listing.images} alt={r.listing.title} className="transaction-thumb" />
              <div className="transaction-details">
                <div className="transaction-info-row"><span className="transaction-info-label">Pemilik:</span><span className="transaction-info-value">{r.lender.name}</span></div>
                <div className="transaction-info-row"><span className="transaction-info-label">Tanggal:</span><span className="transaction-info-value">{r.startDate} s/d {r.endDate}</span></div>
                <div className="transaction-info-row"><span className="transaction-info-label">Total Bayar:</span><span className="transaction-info-value" style={{ fontWeight: 700 }}>Rp {r.totalAmount.toLocaleString('id-ID')}</span></div>
                <div className="transaction-info-row"><span className="transaction-info-label">Deposit:</span><span className="transaction-info-value" style={{ color: 'var(--success)', fontWeight: 700 }}>Rp {r.depositAmount.toLocaleString('id-ID')} (dijamin)</span></div>
              </div>
            </div>
            {r.rentalStatus === 'WAITING_HANDOVER' && (
              <button className="transaction-btn action-primary" onClick={() => handleHandover(r.id)}>🤝 Konfirmasi Barang Sudah Diterima</button>
            )}
            {r.rentalStatus === 'ACTIVE_RENTING' && (
              <button className="transaction-btn action-secondary" onClick={() => handleReturn(r.id)}>🎒 Tandai Barang Sudah Dikembalikan</button>
            )}
            {r.rentalStatus === 'RETURNED_SAFE' && (
              <div style={{ marginTop: '8px', padding: '8px 12px', background: '#f0fdfa', borderRadius: '8px', fontSize: '0.75rem', color: '#0d9488', fontWeight: 600 }}>⏳ Menunggu pemilik mengonfirmasi barang diterima. Deposit cair setelah dikonfirmasi.</div>
            )}
            {r.rentalStatus === 'PENDING_APPROVAL' && r.paymentStatus === 'UNPAID' && (
              <button className="transaction-btn action-primary" onClick={async () => {
                try {
                  // Minta snap token baru lalu buka popup
                  const res = await api.post(`/rentals/${r.id}/pay`, {}, token);
                  const payData = await res.json();
                  if (!res.ok) throw new Error(payData.error);
                  window.snap.pay(payData.snapToken, {
                    onSuccess: async () => {
                      try { await api.post(`/rentals/${r.id}/confirm-payment`, {}, token); } catch {}
                      showToast('💰 Pembayaran berhasil!');
                      fetchMyRentals();
                      fetchChats();
                    },
                    onPending: () => showToast('⏳ Selesaikan pembayaran kamu.'),
                    onError: () => showToast('❌ Pembayaran gagal.'),
                    onClose: () => showToast('⚠️ Pembayaran dibatalkan.'),
                  });
                } catch (err) { showToast('❌ ' + err.message); }
              }}>💳 Bayar Sekarang</button>
            )}
          </div>
        )) : (
          <div className="empty-state"><Clock size={32} /><div className="empty-state-title">Belum ada sewa aktif</div><div className="empty-state-desc">Barang yang Anda sewa akan muncul di sini.</div></div>
        )}
      </div>
    </div>
  );

  // ─── PROFILE VIEW ──────────────────────────
  const renderProfile = () => (
    <div className="animate-fade-in" style={{ paddingBottom: '20px' }}>
      <div style={{ background: 'white', padding: '24px 16px', borderBottom: '1px solid var(--border)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        <div style={{ position: 'relative', width: '72px', height: '72px' }}>
          {(profilePhoto || currentUser?.selfieUrl) && !photoBroken ? (
            <img src={profilePhoto || currentUser.selfieUrl} alt="Foto Profil" onError={() => setPhotoBroken(true)} style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-light)' }} />
          ) : (
            <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.8rem', fontFamily: 'var(--font-display)' }}>
              {currentUser?.name?.[0] ?? '?'}
            </div>
          )}
          <label style={{ position: 'absolute', bottom: 0, right: 0, width: '22px', height: '22px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px solid white' }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async (e) => {
              const file = e.target.files[0];
              if (!file) return;
              try {
                const formData = new FormData();
                formData.append('image', file);
                const res = await api.upload('/upload', formData, token);
                const data = await res.json();
                if (!res.ok) throw new Error(data.error);
                // Simpan URL foto ke database biar nggak hilang saat login ulang
                await api.put('/users/profile-photo', { selfieUrl: data.url }, token);
                setPhotoBroken(false);
                setProfilePhoto(data.url);
                const updatedUser = { ...currentUser, selfieUrl: data.url };
                setCurrentUser(updatedUser);
                saveUser(updatedUser);
                showToast('✅ Foto profil berhasil diperbarui!');
              } catch (err) { showToast('❌ ' + err.message); }
            }} />
          </label>
        </div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
          {currentUser?.name ?? '-'}
          {currentUser.verificationStatus === 'VERIFIED' && <CheckCircle size={18} style={{ color: 'var(--success)' }} />}
        </h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>{currentUser?.email ?? '-'}</p>
        {currentUser?.phone && <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', margin: 0 }}>{currentUser.phone}</p>}

        {currentUser?.verificationStatus === 'VERIFIED' ? (
          <span className="badge badge-success" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>✓ Verified Student</span>
        ) : currentUser.verificationStatus === 'PENDING' ? (
          <span className="badge badge-warning animate-pulse-soft" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>⏳ Peninjauan KTM</span>
        ) : (
          <span className="badge badge-danger" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>✗ Belum Terverifikasi</span>
        )}
      </div>

      {currentUser?.verificationStatus === 'NOT_VERIFIED' && (
        <div className="verification-card animate-slide-up">
          <div className="verification-header">
            <div className="verification-icon-box"><Shield size={28} /></div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Verifikasi KTM</h3>
            <p className="verification-desc">Unggah foto KTM untuk membuka akses menyewa & menyewakan barang.</p>
          </div>
          <div className="form-group">
            <label className="form-label">Foto KTM</label>
            {ktmFile ? (
              <div style={{ position: 'relative' }}>
                <img src={ktmFile} alt="KTM" className="uploaded-preview" />
                <button className="modal-close" style={{ position: 'absolute', top: '8px', right: '8px' }} onClick={() => setKtmFile(null)}><X size={16} /></button>
              </div>
            ) : (
              <label className="upload-area"><Upload size={22} /><span style={{ fontSize: '0.8rem' }}>Pilih Foto KTM</span><input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleKtmUpload} /></label>
            )}
          </div>
          <button className="btn-primary" onClick={submitVerification} disabled={verifyLoading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            {verifyLoading ? <><Loader size={16} className="spin" />Mengirim...</> : 'Ajukan Verifikasi KTM'}
          </button>
        </div>
      )}

      {currentUser?.verificationStatus === 'PENDING' && (
        <div className="verification-card" style={{ textAlign: 'center', padding: '30px 20px' }}>
          <Clock size={48} className="animate-pulse-soft" style={{ color: 'var(--warning)', margin: '0 auto 12px' }} />
          <h3 style={{ fontWeight: 700 }}>Menunggu Review Admin</h3>
          <p className="verification-desc">Dokumen KTM Anda sedang ditinjau. Biasanya 1x24 jam.</p>
          <button onClick={simulateAdminApprove} style={{ marginTop: '16px', padding: '10px 20px', borderRadius: '10px', border: '1px dashed var(--primary)', color: 'var(--primary)', background: 'var(--primary-light)', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
            ⚡ [Demo] Simulasi Admin Approve
          </button>
        </div>
      )}

      {currentUser?.verificationStatus === 'VERIFIED' && (
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ background: 'white', padding: '14px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Shield size={22} style={{ color: 'var(--success)' }} />
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Escrow Aktif</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Semua transaksi dilindungi jaminan deposit KTM</p>
            </div>
          </div>
          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', overflow: 'hidden' }}>
            {[
              { icon: <PlusCircle size={18} />, label: 'Mulai Menyewakan Barang', action: () => setCurrentTab('lender') },
              { icon: <Clock size={18} />, label: 'Riwayat Penyewaan Saya', action: () => setCurrentTab('borrower') },
              { icon: <RefreshCw size={18} />, label: 'Refresh Data', action: () => { fetchListings(); fetchChats(); fetchMyRentals(); fetchLenderData(); showToast('🔄 Data diperbarui!'); } },
            ].map((item, i) => (
              <div key={i} onClick={item.action} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: i < 2 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-secondary)' }}>
                  {item.icon}
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{item.label}</span>
                </div>
                <ChevronRight size={18} style={{ color: 'var(--text-tertiary)' }} />
              </div>
            ))}
          </div>

          {/* === E-WALLET PENCAIRAN (compact / collapsible) === */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <Package size={18} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>E-Wallet Pencairan</h4>
                  {currentUser?.bankAccountNumber ? (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '1px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {currentUser.bankName === 'dana' ? 'DANA' : currentUser.bankName === 'ovo' ? 'OVO' : currentUser.bankName === 'gopay' ? 'GoPay' : 'ShopeePay'} · {currentUser.bankAccountNumber}
                    </p>
                  ) : (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', margin: '1px 0 0' }}>Belum terdaftar</p>
                  )}
                </div>
              </div>
              <button onClick={() => {
                if (!walletEditOpen) setBankForm({ bankName: currentUser.bankName || '', bankAccountNumber: currentUser.bankAccountNumber || '', bankAccountName: currentUser.bankAccountName || '' });
                setWalletEditOpen(o => !o);
              }} style={{ flexShrink: 0, fontSize: '0.75rem', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: walletEditOpen ? 'var(--background)' : 'var(--primary-light)', color: 'var(--primary)', cursor: 'pointer' }}>
                {walletEditOpen ? 'Tutup' : currentUser?.bankAccountNumber ? 'Ubah' : '+ Tambah'}
              </button>
            </div>

            {walletEditOpen && (
              <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--border)' }}>
                <div style={{ height: '4px' }} />
                <select value={bankForm.bankName} onChange={e => setBankForm(f => ({ ...f, bankName: e.target.value }))} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.85rem', background: 'white' }}>
                  <option value="">-- Pilih E-Wallet --</option>
                  {[{id:'dana',label:'DANA'},{id:'ovo',label:'OVO'},{id:'gopay',label:'GoPay'},{id:'shopeepay',label:'ShopeePay'}].map(w => <option key={w.id} value={w.id}>{w.label}</option>)}
                </select>
                <input placeholder="Nomor HP terdaftar e-wallet (cth: 081234567890)" value={bankForm.bankAccountNumber} onChange={e => setBankForm(f => ({ ...f, bankAccountNumber: e.target.value }))} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.85rem' }} />
                <input placeholder="Nama Pemilik Akun E-Wallet" value={bankForm.bankAccountName} onChange={e => setBankForm(f => ({ ...f, bankAccountName: e.target.value }))} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.85rem' }} />
                <button onClick={handleSaveBankAccount} disabled={bankLoading} className="btn-primary" style={{ fontSize: '0.85rem', padding: '10px' }}>
                  {bankLoading ? 'Menyimpan...' : 'Simpan Rekening'}
                </button>
              </div>
            )}

            <button onClick={() => { fetchEarnings(); showToast('📊 Memuat riwayat pendapatan...'); }} style={{ width: '100%', fontSize: '0.78rem', padding: '11px', border: 'none', borderTop: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <RefreshCw size={14} /> Lihat Riwayat Pendapatan
            </button>
            {earnings && (
              <div style={{ background: 'var(--primary-light)', margin: '0 12px 12px', borderRadius: '8px', padding: '12px', fontSize: '0.82rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '6px', color: 'var(--primary)' }}>Ringkasan Pendapatan</div>
                <div>Total pendapatan kotor: <strong>Rp {((earnings.summary?.totalEarnings ?? 0) + (earnings.summary?.totalFee ?? 0)).toLocaleString('id-ID')}</strong></div>
                <div>Fee Pinjamin (5%): <strong>- Rp {(earnings.summary?.totalFee ?? 0).toLocaleString('id-ID')}</strong></div>
                <div>Total dicairkan ke e-wallet: <strong>Rp {(earnings.summary?.totalEarnings ?? 0).toLocaleString('id-ID')}</strong></div>
                <div>Jumlah transaksi: <strong>{earnings.summary?.count ?? 0}x</strong></div>
              </div>
            )}
          </div>

          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', borderRadius: 'var(--radius-lg)', border: '1px solid #fecaca', background: '#fef2f2', color: 'var(--danger)', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
            <LogOut size={16} /> Keluar dari Pinjamin
          </button>
        </div>
      )}
    </div>
  );

  // ─── MAIN RENDER ─────────────────────────
  return (
    <div className="app-container">
      {toast && <Toast message={toast} onClose={() => setToast('')} />}

      {/* Header */}
      {!(currentTab === 'chat' && activeChatRentalId) && (
        <header className="app-header" style={{ padding: '8px 16px' }}>
          <div className="logo-container" style={{ gap: '8px' }}>
            {logoBroken ? (
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem', color: 'var(--primary)', letterSpacing: '-0.02em' }}>Pinjamin</span>
            ) : (
              <img src="/Pinjamin.png" alt="Pinjamin" onError={() => setLogoBroken(true)} style={{ height: '34px', objectFit: 'contain' }} />
            )}
            <span className="badge badge-primary" style={{ fontSize: '0.6rem', fontWeight: 700 }}>BETA</span>
          </div>
          <div className="header-actions">
            {currentUser.verificationStatus === 'VERIFIED'
              ? <div className="verification-indicator badge-success" onClick={() => setCurrentTab('profile')}><CheckCircle size={12} /><span>Verified</span></div>
              : <div className="verification-indicator badge-danger" onClick={() => setCurrentTab('profile')}><AlertCircle size={12} /><span>Verify KTM</span></div>}
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="app-main">
        {currentTab === 'explore' && renderExplore()}
        {currentTab === 'chat' && renderChat()}
        {currentTab === 'lender' && renderLender()}
        {currentTab === 'borrower' && renderBorrower()}
        {currentTab === 'profile' && renderProfile()}
      </main>

      {/* Bottom Nav */}
      {!(currentTab === 'chat' && activeChatRentalId) && (
        <nav className="app-nav">
          {[
            { id: 'explore', icon: <Search size={20} />, label: 'Eksplorasi' },
            { id: 'chat', icon: <MessageSquare size={20} />, label: 'Chat', badge: unreadCount },
            { id: 'lender', icon: <PlusCircle size={20} />, label: 'Sewakan', badge: pendingIncoming },
            { id: 'borrower', icon: <Clock size={20} />, label: 'Penyewaan' },
            { id: 'profile', icon: <User size={20} />, label: 'Profil' },
          ].map(({ id, icon, label, badge }) => (
            <button key={id} className={`nav-item ${currentTab === id ? 'active' : ''}`}
              onClick={() => { setCurrentTab(id); if (id === 'lender') fetchLenderData(); if (id === 'borrower') fetchMyRentals(); }}>
              {icon}
              <span>{label}</span>
              {badge > 0 && <div className="nav-badge">{badge > 9 ? '9+' : badge}</div>}
            </button>
          ))}
        </nav>
      )}

      {/* ── ITEM DETAIL MODAL ─────────────── */}
      {selectedItem && (
        <div className="modal-overlay" onClick={() => setSelectedItem(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{selectedItem.title}</h3>
              <button className="modal-close" onClick={() => setSelectedItem(null)}><X size={18} /></button>
            </div>
            <div className="detail-image-gallery">
              <img src={selectedItem.image} alt={selectedItem.title} className="detail-image" />
              <span className="item-campus-badge" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={14} /> {selectedItem.location}
              </span>
            </div>
            <div className="detail-owner-profile">
              <div className="owner-info">
                <div className="owner-avatar">{selectedItem.ownerName.split(' ').map(n => n[0]).join('').substring(0, 2)}</div>
                <div className="owner-details">
                  <span className="owner-name">{selectedItem.ownerName} <span className="badge badge-success" style={{ padding: '2px 6px', fontSize: '0.55rem' }}>Verified</span></span>
                  <span className="owner-sub">Pemilik Barang (Lender)</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="owner-rating" style={{ fontSize: '0.9rem' }}><Star size={14} fill="currentColor" /> {selectedItem.ownerRating?.toFixed(1)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '4px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>Deskripsi Barang</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{selectedItem.description}</p>
            </div>

            {selectedItem.ownerId === currentUser.id ? (
              <div style={{ padding: '14px', background: 'var(--primary-light)', borderRadius: '10px', textAlign: 'center', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600 }}>
                📦 Ini adalah barang milik Anda sendiri
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="booking-widget">
                <div className="widget-title">📅 Ajukan Penyewaan Harian</div>
                {bookedDates.length > 0 && (
                  <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '8px 10px', fontSize: '0.72rem', color: '#92400e' }}>
                    <div style={{ fontWeight: 700, marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '5px' }}><Clock size={12} /> Tanggal sudah dipesan</div>
                    {bookedDates.map((b, i) => (
                      <div key={i}>• {fmtDate(b.startDate)} – {fmtDate(b.endDate)}</div>
                    ))}
                  </div>
                )}
                <div className="date-inputs">
                  <div className="date-field">
                    <span className="date-label">Mulai Tanggal</span>
                    <input type="date" className="date-picker" value={bookingDates.start} onChange={e => setBookingDates(prev => ({ ...prev, start: e.target.value }))} min={new Date().toISOString().split('T')[0]} required />
                  </div>
                  <div className="date-field">
                    <span className="date-label">Hingga Tanggal</span>
                    <input type="date" className="date-picker" value={bookingDates.end} onChange={e => setBookingDates(prev => ({ ...prev, end: e.target.value }))} min={bookingDates.start || new Date().toISOString().split('T')[0]} required />
                  </div>
                </div>
                {isRangeBooked(bookingDates.start, bookingDates.end) && (
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.75rem', color: 'var(--danger)', background: '#fef2f2', border: '1px solid #fecaca', padding: '8px 10px', borderRadius: '8px', fontWeight: 600 }}>
                    <AlertCircle size={14} style={{ flexShrink: 0 }} /> Tanggal ini bentrok dengan pesanan lain. Pilih tanggal lain.
                  </div>
                )}
                {bookingDates.start && bookingDates.end && !isRangeBooked(bookingDates.start, bookingDates.end) && (
                  <div className="price-breakdown">
                    <div className="breakdown-row"><span>Sewa ({calcDays()} hari × Rp {selectedItem.price.toLocaleString('id-ID')}):</span><span>Rp {(selectedItem.price * calcDays()).toLocaleString('id-ID')}</span></div>
                    <div className="breakdown-row"><span>Uang Jaminan (Refundable):</span><span style={{ color: 'var(--success)', fontWeight: 'bold' }}>Rp {selectedItem.deposit.toLocaleString('id-ID')}</span></div>
                    <div className="breakdown-row total"><span>Total Bayar Awal:</span><span>Rp {(selectedItem.price * calcDays() + selectedItem.deposit).toLocaleString('id-ID')}</span></div>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '8px', fontSize: '0.72rem', color: 'var(--text-secondary)', background: 'var(--background)', padding: '8px 10px', borderRadius: '8px' }}>
                  <Shield size={15} style={{ flexShrink: 0, color: 'var(--primary)' }} />
                  <span>Deposit otomatis dikembalikan penuh setelah barang diserahkan kembali dengan selamat.</span>
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={isRangeBooked(bookingDates.start, bookingDates.end)}>Ajukan Sewa & Amankan Deposit</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ── CHECKOUT MODAL ─────────────── */}
      {showCheckout && selectedItem && (
        <div className="modal-overlay" style={{ zIndex: 110 }}>
          <div className="modal-content" style={{ maxHeight: '70vh' }}>
            <div className="modal-header">
              <h3 className="modal-title">🔒 Konfirmasi Pembayaran</h3>
              <button className="modal-close" onClick={() => setShowCheckout(false)}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ textAlign: 'center', padding: '20px', background: 'var(--primary-light)', borderRadius: '12px', border: '1px dashed var(--primary)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Dana Escrow Pinjamin</div>
                <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--text-primary)', margin: '6px 0' }}>
                  Rp {(selectedItem.price * calcDays() + selectedItem.deposit).toLocaleString('id-ID')}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                  Sewa Rp {(selectedItem.price * calcDays()).toLocaleString('id-ID')} + Deposit Rp {selectedItem.deposit.toLocaleString('id-ID')}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Metode Pembayaran:</h4>
                <div style={{ padding: '12px 14px', border: '2px solid var(--primary)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--primary-light)', cursor: 'default' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>🏦 QRIS (Gopay / ShopeePay / OVO)</span>
                  <span style={{ color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700 }}>Aktif</span>
                </div>
              </div>

              <div style={{ padding: '12px', background: 'var(--success-light)', borderRadius: '10px', fontSize: '0.75rem', color: 'var(--success)', display: 'flex', gap: '8px' }}>
                <Shield size={15} style={{ flexShrink: 0 }} />
                <span>Dana Anda ditahan aman oleh sistem Rekening Bersama Pinjamin hingga barang kembali.</span>
              </div>

              <button className="btn-primary" onClick={confirmPayment} disabled={bookingLoading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                {bookingLoading ? <><Loader size={16} className="spin" /> Memproses...</> : '✅ Konfirmasi & Bayar Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADD LISTING MODAL ──────────── */}
      {showAddListing && (
        <div className="modal-overlay" onClick={() => setShowAddListing(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxHeight: '88vh' }}>
            <div className="modal-header">
              <h3 className="modal-title">Sewakan Barang Baru</h3>
              <button className="modal-close" onClick={() => setShowAddListing(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddListingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Nama Barang</label>
                <input className="form-input" type="text" placeholder="Kamera DSLR Canon EOS 80D" value={newListing.title} onChange={e => setNewListing(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Kategori</label>
                  <select className="form-select" value={newListing.category} onChange={e => setNewListing(p => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Lokasi Penjemputan (COD)</label>
                <input className="form-input" type="text" placeholder="Misal: Gerbang Utama ITB" value={newListing.location} onChange={e => setNewListing(p => ({ ...p, location: e.target.value }))} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Harga Sewa/Hari (Rp)</label>
                  <input className="form-input" type="number" placeholder="50000" value={newListing.price} onChange={e => setNewListing(p => ({ ...p, price: e.target.value }))} min="1000" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Uang Jaminan (Rp)</label>
                  <input className="form-input" type="number" placeholder="100000" value={newListing.deposit} onChange={e => setNewListing(p => ({ ...p, deposit: e.target.value }))} min="0" required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi & Kelengkapan</label>
                <textarea className="form-textarea" placeholder="Kondisi barang, kelengkapan, aturan sewa..." value={newListing.description} onChange={e => setNewListing(p => ({ ...p, description: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Foto Barang (Maks. 4) — upload ke Cloudinary</label>
                <div className="image-upload-grid">
                  {newListing.images.map((url, i) => (
                    <div key={i} className="image-upload-box" style={{ position: 'relative' }}>
                      <img src={url} alt="" className="uploaded-preview-img" />
                      <button type="button" onClick={() => setNewListing(p => ({ ...p, images: p.images.filter((_, j) => j !== i) }))} style={{ position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', borderRadius: '50%', background: 'var(--danger)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={12} /></button>
                    </div>
                  ))}
                  {newListing.images.length < 4 && (
                    <label className="image-upload-box" style={{ cursor: 'pointer' }}>
                      {uploadingPhoto ? <Loader size={18} className="spin" /> : <><PlusCircle size={20} /><span style={{ fontSize: '0.55rem', marginTop: '2px' }}>Foto</span></>}
                      <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoUpload} disabled={uploadingPhoto} />
                    </label>
                  )}
                </div>
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>🚀 Posting Barang ke Marketplace</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}