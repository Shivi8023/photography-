import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

function App() {
  // Session Global States
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [currentRole, setCurrentRole] = useState(JSON.parse(localStorage.getItem('user'))?.role || 'guest');
  const [currentView, setCurrentView] = useState('home');

  // Form States Binding
  const [modalType, setModalType] = useState(null); 
  const [authForm, setAuthForm] = useState({ name: '', phone: '', username: '', password: '' });
  const [inquiryForm, setInquiryForm] = useState({ eventType: '', eventDate: '', location: '', budget: '', requirements: '' });
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  
  // Database Live Tables Array
  const [myInquiries, setMyInquiries] = useState([]);
  const [myQuotations, setMyQuotations] = useState([]);
  const [myGalleryFolders, setMyGalleryFolders] = useState([]); 
  const [activeFolderIndex, setActiveFolderIndex] = useState(0); 
  const [allInquiries, setAllInquiries] = useState([]);
  const [feedbackForm, setFeedbackForm] = useState({
  rating: 5,
  message: ""
});
const [allFeedbacks, setAllFeedbacks] = useState([]);
  // Admin Quote Specs
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [quotationServices, setQuotationServices] = useState([{ serviceName: '', cost: '' }]);
  const [adminNotes, setAdminNotes] = useState('');

  // Admin Multiple Files Upload Inputs
  const [adminFolderName, setAdminFolderName] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);

  // 🔥 PERMANENT SAFE STATIC IMAGE ASSETS LINK
  const servicesList = [
    { name: "Wedding Shoot", desc: "Grand royal wedding coverage with absolute cinematic perfection.", img: "https://images.unsplash.com/photo-1519741497674-611481863552?w=600" },
    { name: "Pre-Wedding Shoot", desc: "Luxury story-driven pre-wedding concepts and designer outfit setups.", img: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600" },
    { name: "Post-Wedding Shoot", desc: "Beautiful candid memories and portrait frames captured post your big day.", img: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600" },
    { name: "Maternity Shoot", desc: "Graceful and elegant fine-art portraits celebrating motherhood beautifully.", img: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600" }, // 👈 Fixed Stable Motherhood/Family Link
    { name: "Product Shoot", desc: "Commercial high-end commercial advertising assets for brands and apparel.", img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600" },
    { name: "Cinematic All Type Photography", desc: "Ultra HD slow-motions, artistic candid shots, and elite video logs.", img: "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600" }
  ];

  const pricingPackages = [
    { name: "Silver Package", price: "₹30,000", details: "Standard Coverage. 1 Traditional Photographer + 1 Videographer. Digital Copy Delivered." },
    { name: "Gold Premium", price: "₹60,000", details: "Cinematic Master Setup. 2 Photographers + 1 Professional Editor, Premium Matte Bound Album." },
    { name: "Platinum Royal", price: "₹1,10,000", details: "Full Premium Crew, Free Pre-Wedding Outfits/Shoot, Drone 4K Ultra HD Raw Output." }
  ];

  const getAuthHeader = () => {
    return { headers: { 'x-auth-token': localStorage.getItem('token') } };
  };

  //download 
  

  //new
  const downloadImage = async (imgUrl) => {
  try {
    const response = await fetch(imgUrl);
    const blob = await response.blob();

    const blobUrl = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = imgUrl.split('/').pop() || 'photo.jpg';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    window.open(imgUrl, '_blank');
  }
};

  const fetchClientDashboard = useCallback(async () => {
    const currentToken = localStorage.getItem('token');
    if (!currentToken || currentRole !== 'client') return;
    try {
      const inqRes = await axios.get('http://localhost:5000/api/studio/my-inquiries', { headers: { 'x-auth-token': currentToken } });
      const quotRes = await axios.get('http://localhost:5000/api/studio/my-quotations', { headers: { 'x-auth-token': currentToken } });
      const galRes = await axios.get('http://localhost:5000/api/studio/my-gallery', { headers: { 'x-auth-token': currentToken } });
      
      if (inqRes.data.success) setMyInquiries(inqRes.data.inquiries);
      if (quotRes.data.success) setMyQuotations(quotRes.data.quotations);
      if (galRes.data.success) setMyGalleryFolders(galRes.data.galleries);
    } catch (err) { console.error(err); }
  }, [currentRole]);

  const fetchAdminDashboard = useCallback(async () => {
  const currentToken = localStorage.getItem("token");

  if (!currentToken || currentRole !== "admin") return;

  try {
    // Fetch Inquiries
    const inqRes = await axios.get(
      "http://localhost:5000/api/studio/admin/inquiries",
      {
        headers: {
          "x-auth-token": currentToken,
        },
      }
    );

    if (inqRes.data.success) {
      setAllInquiries(inqRes.data.inquiries);
    }

    // Fetch Feedbacks
    const feedbackRes = await axios.get(
      "http://localhost:5000/api/studio/admin/feedbacks",
      {
        headers: {
          "x-auth-token": currentToken,
        },
      }
    );

    if (feedbackRes.data.success) {
      setAllFeedbacks(feedbackRes.data.feedbacks);
    }

  } catch (err) {
    console.error(err);
  }
}, [currentRole]);
  useEffect(() => {
    if (currentRole === 'admin') { setCurrentView('admin'); fetchAdminDashboard(); }
    else if (currentRole === 'client') { setCurrentView('dashboard'); fetchClientDashboard(); }
    else { setCurrentView('home'); }
  }, [currentRole, fetchClientDashboard, fetchAdminDashboard]);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on('adminAlert', () => {
      if (currentRole === 'admin') fetchAdminDashboard();
      if (currentRole === 'client') fetchClientDashboard();
    });
    return () => { socket.disconnect(); };
  }, [currentRole, fetchAdminDashboard, fetchClientDashboard]); 

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const endpoint = modalType === 'signup' ? 'signup' : 'login';
    try {
      const res = await axios.post(`http://localhost:5000/api/auth/${endpoint}`, authForm);
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setToken(res.data.token);
        setUser(res.data.user);
        setCurrentRole(res.data.user.role);
        setModalType(null);
        setAuthForm({ name: '', phone: '', username: '', password: '' });
        alert(res.data.message || "Success!");
      }
    } catch (err) { alert(err.response?.data?.message || "Auth Fail"); }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/studio/inquiry', inquiryForm, getAuthHeader());
      if (res.data.success) {
        alert("Inquiry Filed Successfully!");
        setModalType(null);
        setInquiryForm({ eventType: '', eventDate: '', location: '', budget: '', requirements: '' });
        fetchClientDashboard();
      }
    } catch (err) { alert(err.response?.data?.message || "Inquiry failed"); }
  };

  const handleBulkUploadSubmit = async (e, userId) => {
    e.preventDefault();
    if (!adminFolderName || selectedFiles.length === 0) {
      alert("Please specify folder name and select files!");
      return;
    }

    const formData = new FormData();
    formData.append('userId', userId);
    formData.append('folderName', adminFolderName);
    for (let i = 0; i < selectedFiles.length; i++) {
      formData.append('photos', selectedFiles[i]);
    }

    try {
      const res = await axios.post('http://localhost:5000/api/studio/admin/upload-bulk', formData, {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.success) {
        alert(res.data.message);
        setAdminFolderName('');
        setSelectedFiles([]);
        fetchAdminDashboard();
      }
    } catch (err) { alert(err.response?.data?.message || "Upload failed"); }
  };

  const handleQuotationSubmit = async (e) => {
    e.preventDefault();
    const total = quotationServices.reduce((sum, s) => sum + Number(s.cost || 0), 0);
    const payload = { inquiryId: selectedInquiry._id, userId: selectedInquiry.user._id, services: quotationServices, totalAmount: total, adminNotes };
    try {
      const res = await axios.post('http://localhost:5000/api/studio/admin/quotation', payload, getAuthHeader());
      if (res.data.success) {
        alert("Quotation Shared successfully!");
        setModalType(null);
        setSelectedInquiry(null);
        setQuotationServices([{ serviceName: '', cost: '' }]);
        setAdminNotes('');
        fetchAdminDashboard();
      }
    } catch (err) { alert("Quotation failure"); }
  };

  const handleQuotationAction = async (id, action) => {
    try {
      const res = await axios.post(`http://localhost:5000/api/studio/quotation-action/${id}`, { action }, getAuthHeader());
      if (res.data.success) { alert(`Quotation successfully marked as ${action}!`); fetchClientDashboard(); }
    } catch (err) { console.error(err); }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/studio/contact', contactForm);
      if (res.data.success) {
        alert("Thank you! Message saved securely into studio operations log.");
        setContactForm({ name: '', email: '', message: '' });
      }
    } catch (err) { alert("Message delivery failed."); }
  };
//new feedback
const handleFeedbackSubmit = async (e) => {
  e.preventDefault();

  try {
    const res = await axios.post(
      "http://localhost:5000/api/studio/feedback",
      feedbackForm,
      getAuthHeader()
    );

    if (res.data.success) {
      alert(res.data.message);

      setFeedbackForm({
        rating: 5,
        message: ""
      });
    }

  } catch (err) {
    alert(err.response?.data?.message || "Feedback Failed");
  }
};







  const handleLogout = () => {
    localStorage.clear(); setToken(''); setUser(null); setCurrentRole('guest'); setCurrentView('home');
    setMyInquiries([]); setMyQuotations([]); setMyGalleryFolders([]);
    alert("Logged out securely.");
  };







  return (
    <div className="bg-gray-950 text-white min-h-screen selection:bg-amber-500 selection:text-black">
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 w-full z-40 bg-gray-950/90 backdrop-blur-md border-b border-gray-900 px-6 py-4 flex items-center justify-between">
        <div onClick={() => setCurrentView('home')} className="text-xl font-black text-amber-500 cursor-pointer uppercase tracking-widest">
          RK FILMS & <span className="text-white">CREATION</span>
        </div>
        <div className="flex gap-4 items-center">
          <button onClick={() => setCurrentView('home')} className="text-xs font-bold hover:text-amber-500 uppercase tracking-wider">Home</button>
          {currentRole !== 'guest' && (
            <button onClick={() => setCurrentView(currentRole === 'admin' ? 'admin' : 'dashboard')} className="text-xs font-bold text-amber-400 hover:underline uppercase tracking-wider">Workspace</button>
          )}
          {currentRole === 'guest' ? (
            <>
              <button onClick={() => setModalType('login')} className="text-xs font-bold border border-gray-800 px-4 py-2 rounded-full hover:bg-white hover:text-black transition-all">LOGIN</button>
              <button onClick={() => setModalType('signup')} className="text-xs bg-amber-500 text-black font-bold px-4 py-2 rounded-full hover:bg-amber-600 transition-all">SIGNUP</button>
            </>
          ) : <button onClick={handleLogout} className="text-xs bg-red-500/10 text-red-400 font-bold px-4 py-2 rounded-full hover:bg-red-500 hover:text-black transition-all">LOGOUT ✕</button>}
        </div>
      </nav>

      {/* CORE ROUTER VIEWPORTS */}
      <div className="pt-16">
        
        {/* PUBLIC HERO HOME VIEW */}
        {currentView === 'home' && (
          <>
            {/* ✨ LUXURY CINEMATIC HERO WALL */}
            <header 
              className="h-[75vh] flex flex-col justify-center items-center text-center px-4 relative bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `linear-gradient(to bottom, rgba(3, 7, 18, 0.4), rgba(3, 7, 18, 0.95)), url('https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1600')` }}
            >
              <div className="relative z-10 max-w-3xl space-y-4">
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">ROYAL WEDDING <span className="text-amber-500">CINEMA</span></h1>
                <p className="text-gray-300 text-xs md:text-sm max-w-xl mx-auto uppercase tracking-widest font-medium leading-relaxed">
                  Freeze your premium lifetime milestones eternally with high-end creative lenses.
                </p>
                {currentRole === 'guest' && (
                  <button onClick={() => setModalType('signup')} className="mt-6 bg-amber-500 text-black font-black px-8 py-3.5 rounded-xl text-xs uppercase tracking-widest hover:scale-105 transition-transform shadow-lg shadow-amber-500/10">
                    Create Client Account
                  </button>
                )}
              </div>
            </header>

            {/* 📸 FULL PRODUCTION STUDIO SERVICES GRID */}
            <section className="py-20 px-6 max-w-7xl mx-auto">
              <h2 className="text-2xl font-black text-center mb-2 uppercase tracking-widest">Our Creative Solutions</h2>
              <p className="text-gray-500 text-center text-xs uppercase tracking-wider mb-12">Cinematic and high-fidelity shoots structured perfectly for you.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {servicesList.map((service, idx) => (
                  <div key={idx} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col group hover:border-gray-700 transition-colors">
                    <div className="h-52 overflow-hidden bg-gray-950 relative">
                      <img src={service.img} alt={service.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60"></div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-2">
                      <h3 className="text-base font-black text-amber-500 uppercase tracking-wide">{service.name}</h3>
                      <p className="text-gray-400 text-xs leading-relaxed">{service.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 💎 PRICING MATRIX PACKAGES */}
            <section className="py-20 bg-gray-900/40 border-y border-gray-900 px-6">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-2xl font-black text-center mb-2 uppercase tracking-widest">Exclusive Studio Packages</h2>
                <p className="text-gray-500 text-center text-xs uppercase tracking-wider mb-12">Simple upfront pricing structures with zero hidden fees.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {pricingPackages.map((pkg, idx) => (
                    <div key={idx} className="bg-gray-900 border-2 border-gray-800 hover:border-amber-500/30 p-6 rounded-2xl flex flex-col justify-between transition-all shadow-xl">
                      <div className="space-y-4">
                        <h3 className="text-base font-bold text-white uppercase tracking-wider">{pkg.name}</h3>
                        <div className="text-3xl font-black text-amber-400 font-mono">{pkg.price}</div>
                        <p className="text-gray-400 text-xs leading-relaxed">{pkg.details}</p>
                      </div>
                      <button onClick={() => currentRole === 'client' ? setCurrentView('dashboard') : setModalType('login')} className="mt-6 w-full bg-gray-950 hover:bg-amber-500 border border-gray-800 hover:border-amber-500 text-white hover:text-black transition-colors font-black text-xs py-3.5 rounded-xl uppercase tracking-wider">
                        {currentRole === 'client' ? 'Book Package' : 'Login To Book'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ✉️ INTERACTIVE CONTACT FORM */}
            <section className="py-20 px-6 max-w-xl mx-auto">
              <h2 className="text-2xl font-black text-center mb-3 uppercase tracking-widest">Get In Touch</h2>
              <p className="text-gray-400 text-center text-xs uppercase tracking-wider mb-8">Drop your queries directly into our master operation dashboard logs.</p>
              <form onSubmit={handleContactSubmit} className="space-y-4 text-black">
                <input type="text" placeholder="Your Full Name" required value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} className="w-full p-3 rounded-xl text-sm bg-gray-900 border border-gray-800 text-white focus:outline-none focus:border-amber-500" />
                <input type="email" placeholder="Your Email Address" required value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} className="w-full p-3 rounded-xl text-sm bg-gray-900 border border-gray-800 text-white focus:outline-none focus:border-amber-500" />
                <textarea placeholder="Write your event requirements or questions here..." rows="4" required value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} className="w-full p-3 rounded-xl text-sm bg-gray-900 border border-gray-800 text-white focus:outline-none focus:border-amber-500"></textarea>
                <button type="submit" className="w-full bg-amber-500 text-black font-black py-3.5 rounded-xl uppercase text-xs tracking-widest shadow-lg hover:bg-amber-600 transition-colors">Send Secure Message 🚀</button>
              </form>
            </section>
          </>
        )}

        {/* CLIENT VAULT DASHBOARD */}
        {currentView === 'dashboard' && (
          <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-black">👤 Welcome to your Studio Vault, {user?.name}!</h2>
                <p className="text-gray-400 text-xs mt-1">Browse final portrait folders uploaded straight by our master crew.</p>
              </div>
              <button onClick={() => setModalType('inquiry')} className="bg-amber-500 text-black font-black text-xs px-5 py-3 rounded-xl uppercase tracking-wider">Create New Inquiry +</button>
            </div>


        {/* CUSTOMER FEEDBACK */}
<div className="bg-gray-900 border border-gray-800 p-6 rounded-xl mt-8">
  <h3 className="text-lg font-bold text-amber-500 mb-4">
    ⭐ Share Your Feedback
  </h3>

  <form onSubmit={handleFeedbackSubmit} className="space-y-4">

    <div>
      <label className="block text-sm mb-2">Rating</label>

      <select
        value={feedbackForm.rating}
        onChange={(e) =>
          setFeedbackForm({
            ...feedbackForm,
            rating: e.target.value,
          })
        }
        className="w-full p-3 rounded-lg bg-gray-950 border border-gray-700 text-white"
      >
        <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
        <option value="4">⭐⭐⭐⭐ Good</option>
        <option value="3">⭐⭐⭐ Average</option>
        <option value="2">⭐⭐ Poor</option>
        <option value="1">⭐ Very Bad</option>
      </select>
    </div>

    <textarea
      rows="4"
      placeholder="Write your feedback..."
      value={feedbackForm.message}
      onChange={(e) =>
        setFeedbackForm({
          ...feedbackForm,
          message: e.target.value,
        })
      }
      className="w-full p-3 rounded-lg bg-gray-950 border border-gray-700 text-white"
    />

    <button
      type="submit"
      className="bg-amber-500 text-black px-6 py-3 rounded-lg font-bold hover:bg-amber-400"
    >
      Submit Feedback
    </button>

  </form>
</div>




{/* PORTRAIT ALBUMS CLASSIFICATION */}
<div className="bg-gray-900 border border-gray-800 p-6 rounded-xl space-y-6">
  <h3 className="text-sm font-bold text-amber-500 uppercase tracking-wider border-b border-gray-800 pb-2">
    🖼️ My Event Portrait Albums
  </h3>

  {myGalleryFolders.length === 0 ? (
    <p className="text-xs text-gray-500 italic">
      No custom studio folders allocated to your profile index yet.
    </p>
  ) : (
    <>
      {/* Folder Buttons */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {myGalleryFolders.map((folder, index) => (
          <button
            key={folder._id}
            onClick={() => setActiveFolderIndex(index)}
            className={`px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wide border transition-all ${
              activeFolderIndex === index
                ? "bg-amber-500 text-black border-amber-500"
                : "bg-gray-950 text-gray-400 border-gray-800 hover:text-white"
            }`}
          >
            📁 {folder.folderName} ({folder.photos?.length || 0})
          </button>
        ))}
      </div>

      
      {/* Photos */}
<div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-950">
  {myGalleryFolders[activeFolderIndex]?.photos?.map((url, imgIdx) => (
    <div
      key={imgIdx}
      className="relative overflow-hidden rounded-xl border border-gray-800 bg-gray-950 aspect-square group"
    >
      <img
        src={url}
        alt="Studio Shoot"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />

      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
        <button
          onClick={() => downloadImage(url)}
          className="bg-amber-500 text-black px-4 py-2 rounded-lg text-xs font-bold"
        >
          ⬇ Download
        </button>
      </div>
    </div>
  ))}
</div>
    </>
  )}
</div>


            
            {/* INQUIRIES & PIPELINES */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
                <h3 className="text-sm font-bold text-amber-500 uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">My Active Shoot Inquiries</h3>
                {myInquiries.length === 0 ? <p className="text-xs text-gray-500 italic">No inquiries filed yet.</p> : (
                  <div className="space-y-4">{myInquiries.map(inq => (
                    <div key={inq._id} className="bg-gray-950 p-4 rounded-xl border border-gray-800 text-xs space-y-2">
                      <div className="flex justify-between items-center"><span className="font-bold text-white text-sm">{inq.eventType}</span> <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-md uppercase font-bold text-[10px]">{inq.status}</span></div>
                      <p className="text-gray-400">📅 Date: {new Date(inq.eventDate).toLocaleDateString()} | 📍 Location: {inq.location}</p>
                      <p className="text-emerald-400 font-bold font-mono">Budget: ₹{inq.budget?.toLocaleString()}</p>
                    </div>
                  ))}</div>
                )}
              </div>

              <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
                <h3 className="text-sm font-bold text-amber-500 uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">Quotations Vault</h3>
                {myQuotations.length === 0 ? <p className="text-xs text-gray-500 italic">No pricing sheets updated yet.</p> : (
                  <div className="space-y-4">{myQuotations.map(quot => (
                    <div key={quot._id} className="bg-gray-950 p-4 rounded-xl border border-gray-800 text-xs space-y-3">
                      <div className="flex justify-between items-center"><span className="font-bold text-white">Pricing Spec Breakdown</span> <span className={`px-2 py-0.5 rounded uppercase font-bold text-[10px] ${quot.status === 'Accepted' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-800 text-gray-400'}`}>{quot.status}</span></div>
                      <ul className="space-y-1 text-gray-400 bg-gray-900/40 p-2 rounded-lg">{quot.services?.map((s, i) => <li key={i}>• {s.serviceName}: <span className="text-white font-mono">₹{s.cost}</span></li>)}</ul>
                      <div className="text-sm font-black text-amber-400 border-t border-gray-800 pt-2 flex justify-between"><span>Final Total:</span> <span>₹{quot.totalAmount?.toLocaleString()}</span></div>
                      {quot.status === 'Pending' && <button onClick={() => handleQuotationAction(quot._id, 'Accept')} className="w-full bg-emerald-500 text-black font-bold py-2 rounded-lg uppercase text-[10px]">Accept Booking</button>}
                    </div>
                  ))}</div>
                )}
              </div>
            </div>
          </div>
        )}


{/* feedback
    <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
  <h3 className="text-sm font-bold text-amber-500 uppercase mb-4">
    ⭐ Share Your Feedback
  </h3>

  <form onSubmit={handleFeedbackSubmit} className="space-y-4">

    <div>
      <label className="text-xs text-gray-400">
        Rating
      </label>

      <select
        value={feedbackForm.rating}
        onChange={(e) =>
          setFeedbackForm({
            ...feedbackForm,
            rating: Number(e.target.value)
          })
        }
        className="w-full mt-2 p-3 rounded-lg bg-gray-950 border border-gray-800"
      >
        <option value={5}>⭐⭐⭐⭐⭐ (5)</option>
        <option value={4}>⭐⭐⭐⭐ (4)</option>
        <option value={3}>⭐⭐⭐ (3)</option>
        <option value={2}>⭐⭐ (2)</option>
        <option value={1}>⭐ (1)</option>
      </select>
    </div>

    <textarea
      rows="4"
      placeholder="Write your feedback..."
      value={feedbackForm.message}
      onChange={(e) =>
        setFeedbackForm({
          ...feedbackForm,
          message: e.target.value
        })
      }
      className="w-full p-3 rounded-lg bg-gray-950 border border-gray-800"
    />

    <button
      type="submit"
      className="bg-amber-500 text-black px-5 py-3 rounded-lg font-bold"
    >
      Submit Feedback
    </button>

  </form>
</div> */}

        {/* ADMIN CONTROL OPERATIONS MATRIX */}
       {/* ADMIN CONTROL OPERATIONS MATRIX */}
{currentRole === "admin" && currentView === "admin" && (
  <div className="p-6 max-w-7xl mx-auto space-y-8">

    {/* Inquiry Table */}
    <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
      <h3 className="text-md font-black text-amber-500 uppercase mb-4 tracking-wide">
        💼 Studio Operations Inquiries Master Pipeline
      </h3>

      <div className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-950">
        <table className="w-full text-left border-collapse text-xs md:text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-amber-400 bg-gray-900/60 font-bold uppercase">
              <th className="p-4">Customer</th>
              <th className="p-4">Event</th>
              <th className="p-4">Budget</th>
              <th className="p-4">Upload Photos</th>
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {allInquiries.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">
                  No inquiries found.
                </td>
              </tr>
            ) : (
              allInquiries.map((inq) => (
                <tr key={inq._id} className="border-b border-gray-900">

                  <td className="p-4">
                    <div className="font-bold text-white">
                      {inq.user?.name}
                    </div>

                    <div className="text-gray-500">
                      {inq.user?.phone}
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="text-amber-400 font-bold">
                      {inq.eventType}
                    </div>

                    <div className="text-gray-400">
                      📍 {inq.location}
                    </div>

                    <div className="text-gray-400">
                      📅 {new Date(inq.eventDate).toLocaleDateString()}
                    </div>
                  </td>

                  <td className="p-4 text-emerald-400 font-bold">
                    ₹{inq.budget?.toLocaleString()}
                  </td>

                  <td className="p-4">
                    <form
                      onSubmit={(e) =>
                        handleBulkUploadSubmit(e, inq.user?._id)
                      }
                      className="space-y-2"
                    >
                      <input
                        type="text"
                        placeholder="Folder Name"
                        required
                        value={adminFolderName}
                        onChange={(e) =>
                          setAdminFolderName(e.target.value)
                        }
                        className="w-full p-2 rounded bg-gray-950 border border-gray-700 text-white"
                      />

                      <input
                        type="file"
                        multiple
                        required
                        onChange={(e) =>
                          setSelectedFiles(e.target.files)
                        }
                        className="text-xs"
                      />

                      <button
                        type="submit"
                        className="bg-amber-500 text-black px-3 py-2 rounded font-bold"
                      >
                        Upload
                      </button>
                    </form>
                  </td>

                  <td className="p-4 text-center">
                    {inq.status === "Inquiry Submitted" ? (
                      <button
                        onClick={() => {
                          setSelectedInquiry(inq);
                          setModalType("quotation");
                        }}
                        className="bg-amber-500 text-black px-4 py-2 rounded font-bold"
                      >
                        Generate Quote
                      </button>
                    ) : (
                      <span className="text-gray-400">
                        {inq.status}
                      </span>
                    )}
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>

    {/* Feedback Inbox */}
    <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
      <h3 className="text-md font-black text-amber-500 uppercase mb-4">
        📥 Customer Feedback Inbox
      </h3>

      {allFeedbacks.length === 0 ? (
        <p className="text-gray-500">
          No feedback available.
        </p>
      ) : (
        <div className="space-y-4">
          {allFeedbacks.map((fb) => (
            <div
              key={fb._id}
              className="bg-gray-950 border border-gray-800 rounded-xl p-4"
            >
              <div className="flex justify-between">
                <div>
                  <h4 className="font-bold text-white">
                    {fb.user?.name}
                  </h4>

                  <p className="text-xs text-gray-500">
                    {fb.user?.phone}
                  </p>
                </div>

                <div className="text-yellow-400">
                  {"⭐".repeat(fb.rating)}
                </div>
              </div>

              <p className="mt-3 text-gray-300">
                {fb.message}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                {new Date(fb.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>

  </div>
)}
      </div>

      {/* POPUP AUTH WINDOW MODALS */}
      {(modalType === 'login' || modalType === 'signup') && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl max-w-sm w-full relative text-white">
            <button onClick={() => setModalType(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white font-bold">✕</button>
            <h3 className="text-lg font-bold text-amber-500 mb-4 uppercase">{modalType === 'signup' ? 'Create Credentials' : 'Studio Login'}</h3>
            <form onSubmit={handleAuthSubmit} className="space-y-4 text-black">
              {modalType === 'signup' && (
                <>
                  <input type="text" placeholder="Full Name" required value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} className="w-full p-2.5 rounded-xl text-sm" />
                  <input type="tel" placeholder="Phone Number" required value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} className="w-full p-2.5 rounded-xl text-sm" />
                </>
              )}
              <input type="text" placeholder="Username" required value={authForm.username} onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })} className="w-full p-2.5 rounded-xl text-sm" />
              <input type="password" placeholder="Password" required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="w-full p-2.5 rounded-xl text-sm" />
              <button type="submit" className="w-full bg-amber-500 text-black font-bold py-2.5 rounded-xl uppercase text-xs">{modalType === 'signup' ? 'Register Account 🚀' : 'Verify & Enter'}</button>
            </form>
          </div>
        </div>
      )}

      {/* INQUIRY APPLICATION MODAL */}
      {modalType === 'inquiry' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl max-w-md w-full relative text-white">
            <button onClick={() => setModalType(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white font-bold">✕</button>
            <h3 className="text-lg font-bold text-amber-500 mb-4 uppercase">File Event Specs</h3>
            <form onSubmit={handleInquirySubmit} className="space-y-4 text-black">
              <input type="text" placeholder="Event Category" required value={inquiryForm.eventType} onChange={(e) => setInquiryForm({ ...inquiryForm, eventType: e.target.value })} className="w-full p-2.5 rounded-xl text-sm" />
              <input type="date" required value={inquiryForm.eventDate} onChange={(e) => setInquiryForm({ ...inquiryForm, eventDate: e.target.value })} className="w-full p-2.5 rounded-xl text-sm" />
              <input type="text" placeholder="Location Address" required value={inquiryForm.location} onChange={(e) => setInquiryForm({ ...inquiryForm, location: e.target.value })} className="w-full p-2.5 rounded-xl text-sm" />
              <input type="number" placeholder="Budget Scope (₹)" required value={inquiryForm.budget} onChange={(e) => setInquiryForm({ ...inquiryForm, budget: e.target.value })} className="w-full p-2.5 rounded-xl text-sm"></input>
              <textarea placeholder="Specific instructions..." rows="2" value={inquiryForm.requirements} onChange={(e) => setInquiryForm({ ...inquiryForm, requirements: e.target.value })} className="w-full p-2.5 rounded-xl text-sm"></textarea>
              <button type="submit" className="w-full bg-amber-500 text-black font-bold py-2.5 rounded-xl uppercase text-xs">Push Spec to Studio Master Registry 🚀</button>
            </form>
          </div>
        </div>
      )}

      {/* ADMINISTRATIVE INVOICE CONFIGURATOR MODAL */}
      {modalType === 'quotation' && selectedInquiry && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl max-w-md w-full relative max-h-[85vh] overflow-y-auto text-white">
            <button onClick={() => { setModalType(null); setSelectedInquiry(null); }} className="absolute top-4 right-4 text-gray-400 hover:text-white font-bold">✕</button>
            <h3 className="text-sm font-black text-amber-500 uppercase mb-4">Formulate Pricing Sheet</h3>
            <form onSubmit={handleQuotationSubmit} className="space-y-3 text-black">
              {quotationServices.map((service, index) => (
                <div key={index} className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="Service Module" required value={service.serviceName} onChange={(e) => {
                    const updated = [...quotationServices]; updated[index].serviceName = e.target.value; setQuotationServices(updated);
                  }} className="p-2 rounded-lg text-xs" />
                  <input type="number" placeholder="Cost (₹)" required value={service.cost} onChange={(e) => {
                    const updated = [...quotationServices]; updated[index].cost = e.target.value; setQuotationServices(updated);
                  }} className="p-2 rounded-lg text-xs" />
                </div>
              ))}
              <button type="button" onClick={() => setQuotationServices([...quotationServices, { serviceName: '', cost: '' }])} className="text-amber-400 text-xs font-bold block mb-2">+ Add Row</button>
              <textarea placeholder="Operational notes..." rows="2" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} className="w-full p-2 rounded-lg text-xs"></textarea>
              <button type="submit" className="w-full bg-amber-500 text-black font-black py-2.5 rounded-xl uppercase text-xs">Sync Total & Send Invoice</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;