import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Info, CopyCheck } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsError(false);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/admin');
    } catch (err) { 
      setIsError(true);
    }
  };

  const fillDemo = () => {
    setEmail('admin@test.com');
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-[#0f1115] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 text-slate-500 hover:text-white mb-8 transition-colors text-[10px] font-black uppercase tracking-[0.3em]">
          <ChevronLeft size={16}/> Retour au menu client
        </Link>
        
        <form onSubmit={handleLogin} className="bg-[#161920] p-12 rounded-[4rem] border border-slate-800 shadow-2xl text-center relative overflow-hidden">
          <div className="w-20 h-20 bg-amber-500 rounded-3xl flex items-center justify-center text-black text-4xl font-serif mx-auto mb-8 shadow-xl shadow-amber-500/20">É</div>
          <h2 className="text-white text-3xl font-serif mb-2 tracking-tighter italic">Espace Gestion</h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-10">Console d'administration</p>
          
          <div className="space-y-4 mb-8">
            <input 
              type="email" placeholder="Email" value={email}
              onChange={(e)=>setEmail(e.target.value)} 
              className={`w-full bg-slate-900 border ${isError ? 'border-red-500' : 'border-slate-800'} rounded-2xl p-5 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all`} 
            />
            <input 
              type="password" placeholder="Mot de passe" value={password}
              onChange={(e)=>setPassword(e.target.value)} 
              className={`w-full bg-slate-900 border ${isError ? 'border-red-500' : 'border-slate-800'} rounded-2xl p-5 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all`} 
            />
          </div>

          <button className="w-full bg-amber-500 text-black font-black py-6 rounded-2xl hover:bg-amber-400 transition-all uppercase tracking-[0.3em] text-xs shadow-2xl active:scale-[0.98]">
            Lancer le service
          </button>

          {/* BOX INFOS DÉMO */}
          <div className="mt-10 pt-8 border-t border-slate-800/50 text-left">
            <div className="flex items-center gap-3 text-amber-500/80 mb-4">
              <Info size={16}/>
              <p className="text-[10px] font-black uppercase tracking-widest">Accès Démo Public</p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex justify-between items-center group">
              <div className="text-[10px] font-mono space-y-1">
                <p className="text-slate-400 italic">Email: <span className="text-white">admin@test.com</span></p>
                <p className="text-slate-400 italic">Pass: <span className="text-white">password123</span></p>
              </div>
              <button 
                type="button" onClick={fillDemo}
                className="text-[9px] font-black uppercase bg-slate-800 text-amber-500 px-3 py-2 rounded-xl hover:bg-amber-500 hover:text-black transition-all flex items-center gap-2"
              >
                Remplir <CopyCheck size={12}/>
              </button>
            </div>
          </div>
        </form>
        
        <p className="text-center text-slate-700 text-[10px] mt-8 font-medium uppercase tracking-widest">© 2026 L'Écrin Management System</p>
      </div>
    </div>
  );
};
export default Login;