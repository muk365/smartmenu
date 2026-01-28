import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, onSnapshot, updateDoc, doc, addDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, Power, Edit3, Trash2, X, ChevronUp, ChevronDown, BarChart3, UtensilsCrossed, AlertCircle, CheckCircle2 } from 'lucide-react';

const AdminDashboard = () => {
  const [items, setItems] = useState([]);
  const [viewCount, setViewCount] = useState(0); // RÉEL
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', price: '', category: 'Plats', description: '', image: '', available: true, stock: 10, vegan: false, vegetarian: false, allergens: [] });

  useEffect(() => {
    // 1. ÉCOUTE DES VUES EN TEMPS RÉEL
    const unsubStats = onSnapshot(doc(db, "stats", "global"), (doc) => {
      if (doc.exists()) setViewCount(doc.data().views);
    });

    // 2. ÉCOUTE DU MENU
    const q = query(collection(db, "menu_items"), orderBy("category"));
    const unsubMenu = onSnapshot(q, (snapshot) => setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));

    return () => { unsubStats(); unsubMenu(); };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { ...formData, price: Number(formData.price), stock: Number(formData.stock), available: Number(formData.stock) > 0 };
    if (editingItem) await updateDoc(doc(db, "menu_items", editingItem.id), data);
    else await addDoc(collection(db, "menu_items"), data);
    setIsModalOpen(false);
  };

  const adjustStock = async (id, current, amount) => {
    const val = Math.max(0, current + amount);
    await updateDoc(doc(db, "menu_items", id), { stock: val, available: val > 0 });
  };

  return (
    <div className="flex h-screen bg-[#0f1115] text-slate-300 font-sans overflow-hidden">
      <aside className="w-20 lg:w-64 bg-[#161920] border-r border-slate-800 p-6 flex flex-col items-center lg:items-start shrink-0">
        <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-black font-black text-2xl mb-12">É</div>
        <nav className="flex-1 space-y-4 w-full">
          <div className="flex items-center gap-4 p-4 bg-slate-800 text-white rounded-2xl font-bold"><BarChart3 size={20}/> <span className="hidden lg:block">Dashboard</span></div>
          <button onClick={() => signOut(auth)} className="flex items-center gap-4 p-4 text-slate-600 hover:text-red-500 w-full transition-colors"><Power size={20}/> <span className="hidden lg:block">Quitter</span></button>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-10 bg-[#0f1115]">
        {/* STATS RÉELLES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-[#161920] p-6 rounded-4xl border border-slate-800 flex items-center gap-5 shadow-lg shadow-black">
            <div className="w-14 h-14 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center"><UtensilsCrossed size={24}/></div>
            <div><p className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Plats</p><p className="text-3xl font-mono font-black text-white">{items.length}</p></div>
          </div>
          <div className="bg-[#161920] p-6 rounded-4xl border border-slate-800 flex items-center gap-5 shadow-lg shadow-black">
            <div className="w-14 h-14 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center"><AlertCircle size={24}/></div>
            <div><p className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Ruptures</p><p className="text-3xl font-mono font-black text-white">{items.filter(i=>i.stock <= 0).length}</p></div>
          </div>
          {/* LE COMPTEUR DE VUES RÉEL */}
          <div className="bg-[#161920] p-6 rounded-4xl border border-slate-800 flex items-center gap-5 shadow-lg shadow-black relative overflow-hidden">
            <div className="w-14 h-14 bg-green-500/10 text-green-500 rounded-2xl flex items-center justify-center"><CheckCircle2 size={24}/></div>
            <div><p className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Vues Menu</p><p className="text-3xl font-mono font-black text-white">{viewCount}</p></div>
            <div className="absolute top-0 right-0 p-2"><div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div></div>
          </div>
        </div>

        <div className="flex justify-between items-end mb-8">
          <div><h2 className="text-4xl font-serif text-white tracking-tighter">Carte Digitale</h2><p className="text-slate-500 italic mt-1">Gestion des stocks et allergènes</p></div>
          <button onClick={() => {setEditingItem(null); setFormData({name:'', price:'', category:'Plats', description:'', image:'', available:true, stock:10, vegan:false, vegetarian:false, allergens:[]}); setIsModalOpen(true);}} 
            className="bg-amber-500 hover:bg-amber-400 text-black font-black px-8 py-4 rounded-2xl flex items-center gap-2 transition-all shadow-xl shadow-amber-500/20 active:scale-95">
            <Plus size={20}/> Nouveau Plat
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          <div className="xl:col-span-3 space-y-4">
            {items.map(item => (
              <div key={item.id} className="bg-[#161920] border border-slate-800 p-5 rounded-[2.5rem] flex items-center gap-6 group hover:border-slate-500 transition-all shadow-xl shadow-black">
                <img src={item.image} className="w-20 h-20 rounded-2xl object-cover shadow-2xl" />
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="text-lg font-bold text-white tracking-tight">{item.name}</h4>
                    {item.vegan && <span className="text-[8px] bg-green-900/50 text-green-400 px-2 py-0.5 rounded font-black uppercase tracking-tighter">Vegan</span>}
                  </div>
                  <p className="text-amber-500 font-black font-mono text-xl">{item.price}€</p>
                </div>
                <div className="flex items-center gap-4 bg-slate-900 px-4 py-2 rounded-2xl border border-slate-800">
                  <div className="flex flex-col"><button onClick={()=>adjustStock(item.id, item.stock, 1)} className="hover:text-amber-500 transition-colors"><ChevronUp size={16}/></button><button onClick={()=>adjustStock(item.id, item.stock, -1)} className="hover:text-amber-500 transition-colors"><ChevronDown size={16}/></button></div>
                  <div className="text-center min-width:30px"><span className={`text-2xl font-mono font-black ${item.stock <= 2 ? 'text-red-500' : 'text-white'}`}>{item.stock}</span></div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => {setEditingItem(item); setFormData(item); setIsModalOpen(true);}} className="p-4 bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors shadow-lg shadow-black"><Edit3 size={18}/></button>
                  <button onClick={() => deleteDoc(doc(db, "menu_items", item.id))} className="p-4 bg-slate-800 rounded-xl text-slate-400 hover:text-red-500 transition-colors shadow-lg shadow-black"><Trash2 size={18}/></button>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-amber-500 p-10 rounded-[3rem] text-black text-center shadow-2xl shadow-amber-500/20 h-fit sticky top-10 overflow-hidden">
            <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 opacity-60 italic">Menu Public</p>
              <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl inline-block mx-auto"><QRCodeSVG value={window.location.origin} size={140} /></div>
              <p className="text-[10px] font-bold mt-8 uppercase tracking-widest leading-loose">Scannez pour tester le <br/> temps réel sur mobile</p>
            </div>
          </div>
        </div>
      </main>

      {/* MODAL COMPLET */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-[#161920] border border-slate-800 w-full max-w-2xl rounded-[3.5rem] p-12 shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar">
            <button type="button" onClick={() => setIsModalOpen(false)} className="absolute top-10 right-10 text-slate-500 hover:text-white"><X size={28}/></button>
            <h3 className="text-3xl font-serif text-white mb-10 tracking-tighter">{editingItem ? 'Editer la fiche' : 'Nouveau Chef-d\'œuvre'}</h3>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Nom du plat</label><input required type="text" value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all" /></div>
              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Catégorie</label><select value={formData.category} onChange={e=>setFormData({...formData, category:e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white outline-none appearance-none"><option>Entrées</option><option>Plats</option><option>Desserts</option><option>Boissons</option></select></div>
            </div>
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Prix (€)</label><input required type="number" step="0.01" value={formData.price} onChange={e=>setFormData({...formData, price:e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all" /></div>
              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Stock</label><input required type="number" value={formData.stock} onChange={e=>setFormData({...formData, stock:e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all" /></div>
            </div>
            <div className="space-y-2 mb-8"><label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Image URL (Unsplash)</label><input type="text" value={formData.image} onChange={e=>setFormData({...formData, image:e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white outline-none" placeholder="https://..." /></div>
            <div className="space-y-2 mb-10"><label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Description</label><textarea rows="3" value={formData.description} onChange={e=>setFormData({...formData, description:e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white outline-none resize-none"></textarea></div>
            <div className="flex gap-10 mb-10 p-8 bg-slate-900/50 rounded-3xl border border-slate-800">
              <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={formData.vegan} onChange={e=>setFormData({...formData, vegan:e.target.checked})} className="w-6 h-6 accent-green-500" /><span className="text-[10px] font-black uppercase tracking-[0.2em]">Vegan</span></label>
              <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={formData.vegetarian} onChange={e=>setFormData({...formData, vegetarian:e.target.checked})} className="w-6 h-6 accent-blue-500" /><span className="text-[10px] font-black uppercase tracking-[0.2em]">Végétarien</span></label>
            </div>
            <div className="mb-12">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6 block">Allergènes (Multiple)</label>
              <div className="flex flex-wrap gap-3">
                {["Gluten", "Lactose", "Poisson", "Nuts", "Œufs", "Soja"].map(a => (
                  <button type="button" key={a} onClick={() => setFormData(prev => ({...prev, allergens: prev.allergens.includes(a) ? prev.allergens.filter(x=>x!==a) : [...prev.allergens, a]}))} 
                    className={`px-5 py-3 rounded-2xl text-[10px] font-black transition-all uppercase tracking-widest ${formData.allergens.includes(a) ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'bg-slate-800 text-slate-500'}`}>{a}</button>
                ))}
              </div>
            </div>
            <button type="submit" className="w-full bg-amber-500 text-black font-black py-6 rounded-3xl uppercase tracking-[0.3em] text-xs shadow-2xl hover:bg-amber-400 transition-all active:scale-[0.98]">Mettre à jour la carte</button>
          </form>
        </div>
      )}
    </div>
  );
};
export default AdminDashboard;