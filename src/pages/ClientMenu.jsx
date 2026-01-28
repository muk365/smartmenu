import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, setDoc, increment } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, AlertCircle, Search, SlidersHorizontal, X, Key, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const ALLERGENS_ICONS = { "Gluten": "🌾", "Lactose": "🥛", "Poisson": "🐟", "Nuts": "🥜", "Œufs": "🥚", "Soja": "🫘" };

const ClientMenu = () => {
  const [items, setItems] = useState([]);
  const [activeCat, setActiveCat] = useState('Tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [dietFilter, setDietFilter] = useState({ vegan: false, vegetarian: false });
  const [allergenBlacklist, setAllergenBlacklist] = useState([]);

  useEffect(() => {
    const hasVisited = sessionStorage.getItem('hasVisited');
    if (!hasVisited) {
      const statsRef = doc(db, "stats", "global");
      setDoc(statsRef, { views: increment(1) }, { merge: true })
        .then(() => sessionStorage.setItem('hasVisited', 'true'))
        .catch(err => console.error("Stats Error:", err));
    }

    const q = query(collection(db, "menu_items"), orderBy("category"));
    return onSnapshot(q, (snapshot) => setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
  }, []);

  const categories = ['Tous', ...new Set(items.map(i => i.category))];

  const filteredItems = items.filter(item => {
    const matchesCat = activeCat === 'Tous' || item.category === activeCat;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVegan = dietFilter.vegan ? item.vegan : true;
    const matchesVégé = dietFilter.vegetarian ? (item.vegetarian || item.vegan) : true;
    const matchesAllergens = !item.allergens?.some(a => allergenBlacklist.includes(a));
    return matchesCat && matchesSearch && matchesVegan && matchesVégé && matchesAllergens;
  });

  return (
    <div className="min-h-screen bg-[#faf9f6] pb-44 font-sans selection:bg-amber-100">
      
      {/* HEADER PREMIUM */}
      <header className="relative h-72 bg-black overflow-hidden shadow-2xl">
        <img src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=1200" className="absolute w-full h-full object-cover opacity-60 scale-105" alt="L'Écrin" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6">
          <motion.h1 initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} className="font-serif text-6xl tracking-tighter mb-2 italic">L'Écrin</motion.h1>
          <div className="h-px w-16 bg-amber-500 mb-2 shadow-[0_0_10px_#f59e0b]"></div>
          <p className="text-[10px] uppercase tracking-[0.4em] font-black text-amber-500">Gastronomie Urbaine</p>
        </div>
      </header>

      {/* SEARCH & FILTERS */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-stone-100 p-4 shadow-sm">
        <div className="max-w-xl mx-auto flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input type="text" placeholder="Rechercher un plat..." className="w-full bg-stone-100 rounded-2xl py-4 pl-12 pr-4 outline-none text-sm font-medium transition-all" onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <button onClick={() => setShowFilters(true)} className={`p-4 rounded-2xl transition-all shadow-lg ${allergenBlacklist.length > 0 || dietFilter.vegan || dietFilter.vegetarian ? 'bg-amber-500 text-black' : 'bg-black text-white'}`}><SlidersHorizontal size={20} /></button>
        </div>
        <nav className="max-w-xl mx-auto flex gap-3 overflow-x-auto no-scrollbar mt-4 py-2">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCat(cat)} className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeCat === cat ? 'bg-stone-900 text-white shadow-xl scale-105' : 'bg-white text-stone-400 border border-stone-100'}`}>{cat}</button>
          ))}
        </nav>
      </div>

      {/* MENU LIST */}
      <main className="max-w-xl mx-auto p-6 space-y-10 mt-6">
        <AnimatePresence mode='popLayout'>
          {filteredItems.map((item) => {
            const isSoldOut = !item.available || item.stock <= 0;
            return (
              <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} key={item.id} className={`bg-white rounded-[3rem] overflow-hidden shadow-sm border border-stone-100 transition-all duration-500 ${isSoldOut && 'opacity-40 grayscale pointer-events-none'}`}>
                <div className="relative h-64 overflow-hidden">
                  <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                  {isSoldOut && <div className="absolute inset-0 bg-black/40 flex items-center justify-center font-black text-white text-xs uppercase tracking-[0.3em] backdrop-blur-[2px]">Épuisé</div>}
                  {item.stock > 0 && item.stock <= 5 && !isSoldOut && <div className="absolute top-6 right-6 bg-amber-500 text-black text-[9px] font-black px-4 py-1.5 rounded-full shadow-2xl animate-pulse">STOCK LIMITÉ</div>}
                </div>
                <div className="p-10">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-serif text-3xl font-bold text-stone-800 tracking-tight">{item.name}</h3>
                    <span className="text-amber-700 font-black text-2xl">{item.price.toFixed(2)}€</span>
                  </div>
                  <p className="text-stone-400 text-sm italic leading-relaxed mb-8">{item.description}</p>
                  <div className="flex flex-wrap gap-3 pt-6 border-t border-stone-50">
                    {item.vegan && <span className="text-[9px] font-black uppercase tracking-widest bg-green-50 text-green-700 px-3 py-1.5 rounded-lg flex items-center gap-2"><Leaf size={12}/> Vegan</span>}
                    {item.vegetarian && <span className="text-[9px] font-black uppercase tracking-widest bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg flex items-center gap-2">Végétarien</span>}
                    {item.allergens?.map(a => <span key={a} className="text-sm bg-stone-50 p-2 rounded-xl border border-stone-100" title={a}>{ALLERGENS_ICONS[a] || "⚠️"}</span>)}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </main>

      {/* ENCART DÉMO FIXE */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-lg z-100">
        <div className="bg-black/95 backdrop-blur-2xl border border-white/10 p-5 rounded-[2.5rem] shadow-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-amber-500 p-3 rounded-2xl text-black animate-pulse"><Key size={20}/></div>
            <div className="text-left">
              <p className="text-white font-serif italic text-sm">Accès Démo Admin</p>
              <p className="text-[10px] text-stone-500 font-black uppercase tracking-widest mt-0.5">Testez le temps réel</p>
            </div>
          </div>
          <Link to="/login" className="bg-white text-black px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all hover:bg-amber-500 active:scale-95">
            Se connecter <ExternalLink size={14}/>
          </Link>
        </div>
      </div>

      {/* FILTRES OVERLAY */}
      <AnimatePresence>
        {showFilters && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowFilters(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="fixed bottom-0 inset-x-0 bg-white rounded-t-[4rem] z-50 p-12 shadow-2xl border-t border-stone-200">
              <div className="flex justify-between items-center mb-10"><h2 className="text-3xl font-serif font-bold text-stone-900">Préférences</h2><button onClick={() => setShowFilters(false)} className="p-3 bg-stone-100 rounded-full"><X size={24}/></button></div>
              <div className="space-y-10">
                <div><p className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-5">Régimes</p>
                  <div className="flex gap-4">
                    <button onClick={() => setDietFilter(prev => ({...prev, vegan: !prev.vegan}))} className={`px-8 py-4 rounded-2xl text-xs font-bold transition-all shadow-md ${dietFilter.vegan ? 'bg-green-600 text-white' : 'bg-stone-50 text-stone-400'}`}>Vegan</button>
                    <button onClick={() => setDietFilter(prev => ({...prev, vegetarian: !prev.vegetarian}))} className={`px-8 py-4 rounded-2xl text-xs font-bold transition-all shadow-md ${dietFilter.vegetarian ? 'bg-blue-600 text-white' : 'bg-stone-50 text-stone-400'}`}>Végé</button>
                  </div>
                </div>
                <div><p className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-5">Allergènes</p>
                  <div className="flex flex-wrap gap-3">
                    {Object.keys(ALLERGENS_ICONS).map(a => (
                      <button key={a} onClick={() => setAllergenBlacklist(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])}
                        className={`px-5 py-3 rounded-2xl text-[10px] font-bold border transition-all ${allergenBlacklist.includes(a) ? 'border-red-500 bg-red-50 text-red-600' : 'border-stone-200 text-stone-400'}`}>{ALLERGENS_ICONS[a]} {a}</button>
                    ))}
                  </div>
                </div>
                <button onClick={() => setShowFilters(false)} className="w-full bg-stone-900 text-white font-black py-6 rounded-[2.5rem] uppercase tracking-widest text-xs shadow-2xl">Appliquer</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
export default ClientMenu;