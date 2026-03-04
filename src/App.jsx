import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Lock, 
  User, 
  Plus, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  LogOut, 
  Menu,
  AlertCircle,
  Loader2,
  Pencil,
  Save,
  X,
  Star,
  History,
  AlertTriangle,
  ChevronLeft,
  Calendar,
  FolderOpen,
  BookOpen,
  GraduationCap,
  Library,
  RefreshCw,
  ShieldAlert,
  Eye,
  ArrowLeft,
  Mail,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Send,
  FileQuestion,
  Trophy,
  Download,
  FileText,
  Settings,
  Unlock,
  ToggleLeft,
  ToggleRight,
  Filter,
  ArrowDown01,
  ArrowUpAZ,
  RotateCcw,
  Image as ImageIcon,
  Camera,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  List
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  serverTimestamp,
  getDoc,
  setDoc,
  increment,
  arrayUnion,
  arrayRemove,
  getDocs,
  where,
  enableIndexedDbPersistence
} from 'firebase/firestore';

// --- Helper Functions ---
const getWeekLabel = (weekNum) => {
  if (String(weekNum) === '8') return 'Provas Anteriores';
  if (weekNum === 'Sem Semana Definida') return 'Extra';
  return `Semana ${weekNum}`;
};

const ALL_WEEKS = [1, 2, 3, 4, 5, 6, 7, 8];

// --- Error Boundary ---
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("UI Error Detectado:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 text-center">
          <AlertTriangle size={48} className="text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Ops! Algo deu errado.</h2>
          <p className="text-slate-600 mb-6 max-w-md">
            Ocorreu um erro inesperado na exibição. Isso pode acontecer devido a uma falha temporária de conexão ou dados.
          </p>
          <button 
            onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
            }}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-md"
          >
            Recarregar Aplicação
          </button>
        </div>
      );
    }
    return this.props.children; 
  }
}

const safeRandomID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    try {
      return crypto.randomUUID();
    } catch(e) {}
  }
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const safeLocalStorageGet = (key) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    console.warn('LocalStorage access blocked', e);
    return null;
  }
};

// --- Configuração do Firebase (Lógica de Seleção de Ambiente) ---
let firebaseConfig;
let appId;

// Verifica se estamos no ambiente de Preview do Chat (tem a variável __firebase_config)
if (typeof __firebase_config !== 'undefined') {
  firebaseConfig = JSON.parse(__firebase_config);
  appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
} else {
  // Ambiente de Produção / Hospedagem (Suas chaves reais)
  // IMPORTANTE: Quando hospedar o projeto "Negócios", substitua estas chaves pelas novas
firebaseConfig = {
  apiKey: "AIzaSyCS6EJRhH1qJ9WawmJ4wXue-7jL_y8R6wc",
  authDomain: "sistema-negocios-app.firebaseapp.com",
  projectId: "sistema-negocios-app",
  storageBucket: "sistema-negocios-app.firebasestorage.app",
  messagingSenderId: "763576519313",
  appId: "1:763576519313:web:392cf540e3a490203c0d30"
};
  // ID fixo para produção para garantir que os dados não se percam
  appId = 'producao-v1'; 
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Ativar persistência offline (Cache Local)
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
      console.warn("Múltiplas abas abertas. Cache offline ativado apenas na aba principal.");
  } else if (err.code === 'unimplemented') {
      console.warn("Navegador atual não suporta cache offline do Firebase.");
  }
});

// --- UI Components ---
const Card = ({ children, className = "", onClick }) => (
  <div onClick={onClick} className={`bg-white rounded-xl shadow-sm border border-slate-100 p-6 ${className}`}>
    {children}
  </div>
);

const Button = ({ onClick, children, variant = "primary", className = "", disabled = false, type = "button" }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95";
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-indigo-300 shadow-sm hover:shadow",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-100",
    success: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-100",
    outline: "border border-slate-300 text-slate-600 hover:bg-slate-50",
    ghost: "text-slate-500 hover:bg-slate-100"
  };
    
  return (
    <button 
      type={type}
      onClick={onClick} 
      className={`${baseStyle} ${variants[variant]} ${className}`}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>}
    <input 
      className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:bg-slate-50 text-slate-800 placeholder-slate-400"
      {...props}
    />
  </div>
);

// Componente para Upload de Imagem com compressão
const ImageInput = ({ label, value, onChange }) => {
  const [compressing, setCompressing] = useState(false);

  const processFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setCompressing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_DIM = 800; // Limite para economizar espaço
        
        if (width > height) {
          if (width > MAX_DIM) {
            height *= MAX_DIM / width;
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width *= MAX_DIM / height;
            height = MAX_DIM;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.6); // Compressão agressiva para evitar estourar db
        onChange(dataUrl);
        setCompressing(false);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">{label}</label>
      <div className="flex flex-col gap-2">
        {!value ? (
            <label className="flex items-center gap-3 px-4 py-3 bg-white border border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600 text-slate-500 transition-all w-full justify-center shadow-sm group">
                <div className="p-2 bg-slate-100 rounded-full group-hover:bg-white transition-colors">
                  <Camera size={20} />
                </div>
                <span className="font-medium text-sm">Tirar Foto ou Anexar</span>
                <input type="file" accept="image/*" capture="environment" onChange={processFile} className="hidden" />
            </label>
        ) : (
            <div className="relative group w-fit">
                <img src={value} alt="Preview" className="h-32 w-auto object-cover rounded-lg border border-slate-200 shadow-sm" />
                <button 
                    onClick={() => onChange('')} 
                    className="absolute -top-2 -right-2 p-1.5 bg-white text-red-500 border border-red-100 rounded-full shadow-md hover:bg-red-50 transition-colors" 
                    title="Remover imagem"
                    type="button"
                >
                    <X size={14} />
                </button>
            </div>
        )}
      </div>
      {compressing && <span className="text-xs text-indigo-600 mt-2 flex items-center gap-1 font-medium"><Loader2 className="animate-spin" size={12} /> Processando imagem...</span>}
    </div>
  );
};

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-2xl transform transition-all scale-100 border-t-4 border-red-500">
        <div className="flex items-center gap-3 mb-4 text-red-600">
          <div className="p-2 bg-red-50 rounded-full">
            <AlertTriangle size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        </div>
        <p className="text-slate-600 mb-6 leading-relaxed text-sm">{message}</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Sim, Excluir
          </Button>
        </div>
      </div>
    </div>
  );
};

const Watermark = ({ text }) => {
  const safeText = text || 'DER Systems';
  const repeats = Array.from({ length: 12 });
  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden flex flex-wrap content-between justify-between select-none p-8" aria-hidden="true">
      {repeats.map((_, i) => (
        <div 
          key={i} 
          className="w-1/3 h-1/4 flex items-center justify-center transform -rotate-12 opacity-5 hover:opacity-10 transition-opacity"
        >
          <span className="text-lg sm:text-2xl font-black text-slate-900 whitespace-nowrap uppercase tracking-widest">
            {safeText}
          </span>
        </div>
      ))}
    </div>
  );
};

// Componente Expansível para Questões (User View)
const ExpandableQuestionCard = ({ item, handleVote, votedQuestions }) => {
  const [expanded, setExpanded] = useState(false);
  const questionPreview = item.question.length > 50 ? item.question.substring(0, 50) + "..." : item.question;
  
  return (
    <Card 
        onClick={() => setExpanded(!expanded)} 
        className={`relative group transition-all duration-300 cursor-pointer hover:shadow-md border border-slate-100 ${expanded ? 'ring-2 ring-indigo-500/20 bg-indigo-50/10' : ''}`}
    >
      <div className="flex justify-between items-start gap-3">
         <div className="flex-1">
             <h3 className={`text-base font-semibold text-slate-800 flex items-start gap-2 leading-relaxed ${expanded ? 'whitespace-pre-line' : ''}`}>
                <span className="text-indigo-600 select-none font-bold whitespace-nowrap bg-indigo-50 px-2 py-0.5 rounded text-xs mt-0.5">P:</span> 
                {expanded ? item.question : questionPreview}
             </h3>
             {!expanded && (
                <p className="text-xs text-slate-400 mt-2 ml-8 flex items-center gap-1 font-medium group-hover:text-indigo-500 transition-colors">
                   Ver resposta completa <ChevronDown size={12} />
                </p>
             )}
         </div>
         <div className="text-slate-300 group-hover:text-indigo-400 transition-colors">
             {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
         </div>
      </div>

      {expanded && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300 mt-5 pt-4 border-t border-slate-100">
              {item.questionImage && (
                  <div className="mb-4">
                     <img src={item.questionImage} alt="Imagem da pergunta" className="max-h-64 rounded-lg border border-slate-200 object-contain mx-auto" />
                  </div>
              )}

              {item.alternatives && (
                  <div className="mb-4 text-slate-700 text-sm leading-relaxed whitespace-pre-line pl-8 border-l-2 border-slate-200">
                      {item.alternatives}
                  </div>
              )}
              
              <div className="text-slate-700 text-base leading-relaxed pl-4 border-l-4 border-indigo-500 bg-indigo-50/40 p-4 rounded-r-lg whitespace-pre-line">
                  <span className="font-bold text-indigo-900 block mb-2 text-sm uppercase tracking-wide">Resposta:</span>
                  {item.answer}
                  {item.answerImage && (
                      <div className="mt-4">
                        <img src={item.answerImage} alt="Imagem da resposta" className="max-h-64 rounded-lg border border-slate-200 bg-white p-1 object-contain" />
                      </div>
                  )}
              </div>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3" onClick={(e) => e.stopPropagation()}>
                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 uppercase tracking-wide"><MessageCircle size={14} /> O conteúdo ajudou?</span>
                  {votedQuestions[item.id] ? (
                      <div className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 flex items-center gap-1">
                          <CheckCircle size={12} /> Feedback enviado
                      </div>
                  ) : (
                     <div className="flex gap-2">
                         <button onClick={(e) => { e.stopPropagation(); handleVote(item.id, 'yes'); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-all text-xs font-bold shadow-sm active:scale-95">
                            <ThumbsUp size={14} /> Sim ({item.votes_positive || 0})
                         </button>
                         <button onClick={(e) => { e.stopPropagation(); handleVote(item.id, 'no'); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-all text-xs font-bold shadow-sm active:scale-95">
                            <ThumbsDown size={14} /> Não ({item.votes_negative || 0})
                         </button>
                     </div>
                  )}
              </div>
          </div>
      )}
    </Card>
  );
};

// Componente de Quiz para Semana 8
const QuizCard = ({ item, onVote, votedState }) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [expanded, setExpanded] = useState(false);

  const questionPreview = item.question.length > 50 ? item.question.substring(0, 50) + "..." : item.question;

  return (
    <Card 
        onClick={() => setExpanded(!expanded)} 
        className={`mb-4 relative border shadow-md cursor-pointer transition-all duration-300 ${expanded ? 'ring-2 ring-purple-500/20 bg-purple-50/10 border-purple-100' : 'border-slate-100'}`}
    >
       <div className="absolute top-0 right-0 p-3 opacity-5 text-purple-600">
          <FileQuestion size={64} />
       </div>
      
      <div className="flex justify-between items-start gap-3 relative z-10">
         <div className="flex-1">
             <h3 className={`text-base font-semibold text-slate-800 flex items-start gap-2 leading-relaxed ${expanded ? 'whitespace-pre-line' : ''}`}>
                <span className="text-purple-600 select-none font-bold whitespace-nowrap bg-purple-100 px-2 py-0.5 rounded text-xs mt-0.5">Quiz:</span> 
                {expanded ? item.question : questionPreview}
             </h3>
             {!expanded && (
                <p className="text-xs text-purple-400 mt-2 ml-10 flex items-center gap-1 font-medium group-hover:text-purple-600 transition-colors">
                   Toque para responder <ChevronDown size={12} />
                </p>
             )}
         </div>
         <div className="text-slate-300 group-hover:text-purple-400">
             {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
         </div>
      </div>

      {expanded && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-300 mt-5 pt-4 border-t border-dashed border-purple-100" onClick={(e) => e.stopPropagation()}>
              {item.questionImage && (
                  <div className="mb-4">
                     <img src={item.questionImage} alt="Imagem da pergunta" className="max-h-64 rounded-lg border border-purple-100 object-contain mx-auto" />
                  </div>
              )}

              {item.alternatives && (
                  <div className="mb-4 text-slate-700 text-sm leading-relaxed whitespace-pre-line pl-8 border-l-2 border-purple-200">
                      {item.alternatives}
                  </div>
              )}
              
              {!showAnswer ? (
                <div className="space-y-4 mt-4">
                    <textarea 
                        className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:outline-none resize-none bg-slate-50 text-slate-800 text-sm transition-all"
                        rows="3"
                        placeholder="Digite sua resposta aqui para conferir..."
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                    />
                    <Button 
                        onClick={(e) => { e.stopPropagation(); setShowAnswer(true); }} 
                        className="w-full py-3 text-base shadow-md hover:shadow-lg transform transition-all active:scale-95 bg-purple-600 hover:bg-purple-700 text-white border-none"
                    >
                        <Lightbulb size={18} /> Conferir Resposta
                    </Button>
                </div>
              ) : (
                <div className="mt-4 animate-in fade-in slide-in-from-top-4 duration-500">
                    {userAnswer && (
                        <div className="mb-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Sua Resposta:</span>
                            <p className="text-slate-800 font-medium whitespace-pre-line italic">"{userAnswer}"</p>
                        </div>
                    )}
                    
                    <div className="mt-4 text-slate-800 text-base leading-relaxed pl-4 border-l-4 border-emerald-500 bg-emerald-50/50 p-4 rounded-r-xl shadow-sm whitespace-pre-line">
                        <span className="font-bold text-emerald-800 block mb-2 flex items-center gap-2 text-sm uppercase tracking-wide"><CheckCircle size={16} /> Resposta Correta:</span>
                        {item.answer}
                        {item.answerImage && (
                            <div className="mt-4">
                                <img src={item.answerImage} alt="Imagem da resposta" className="max-h-64 rounded-lg border border-slate-200 bg-white p-1 object-contain" />
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-purple-50 rounded-xl border border-purple-100">
                        <span className="text-sm font-semibold text-purple-800 flex items-center gap-2">Você acertou?</span>
                        {votedState[item.id] ? (
                            <div className="text-xs font-bold text-purple-700 bg-white px-3 py-1.5 rounded-full border border-purple-200 shadow-sm flex items-center gap-1">
                                <CheckCircle size={14} /> Resposta registrada!
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <button onClick={() => onVote(item.id, 'yes')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-emerald-600 border border-emerald-200 hover:bg-emerald-50 transition-all text-xs font-bold shadow-sm active:scale-95">
                                <ThumbsUp size={16} /> Sim ({item.quiz_yes || 0})
                                </button>
                                <button onClick={() => onVote(item.id, 'no')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-red-500 border border-red-200 hover:bg-red-50 transition-all text-xs font-bold shadow-sm active:scale-95">
                                <ThumbsDown size={16} /> Não ({item.quiz_no || 0})
                                </button>
                            </div>
                        )}
                    </div>
                    
                    <button onClick={(e) => { e.stopPropagation(); setShowAnswer(false); setUserAnswer(''); }} className="mt-6 mx-auto text-xs font-bold text-slate-500 hover:text-purple-600 uppercase tracking-wide flex items-center gap-1 transition-colors">
                        <RotateCcw size={14} /> Tentar novamente
                    </button>
                </div>
              )}
          </div>
      )}
    </Card>
  );
};

// --- Principal ---
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing');
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
    
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.async = true;
    document.head.appendChild(script);

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          if (!auth.currentUser) {
             await signInAnonymously(auth);
          }
        }
      } catch (error) {
        console.error("Erro na autenticação:", error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      
      if (u && !u.isAnonymous) {
        setIsAdmin(true);
        setView('admin-dashboard');
      } else {
        setIsAdmin(false);
        if (view === 'admin-dashboard') setView('landing');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 's' || e.key === 'P' || e.key === 'S')) {
        e.preventDefault();
      }
      if (e.key === 'PrintScreen') {
         if (navigator.clipboard && navigator.clipboard.writeText) {
             navigator.clipboard.writeText('Conteúdo Protegido').catch(() => {});
         }
         document.body.style.opacity = '0';
         setTimeout(() => { document.body.style.opacity = '1'; }, 300);
         alert("A captura de tela não é permitida neste aplicativo.");
      }
    };
    
    const style = document.createElement('style');
    style.innerHTML = `
      @media print {
        body * { display: none !important; }
        body:after {
          content: "Conteúdo Protegido - Cópia Não Autorizada";
          display: block !important; position: fixed; top: 50%; left: 50%;
          transform: translate(-50%, -50%); font-size: 24px; color: red; font-weight: bold;
        }
      }
    `;
    document.head.appendChild(style);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyDown);
      document.head.removeChild(style);
    };
  }, []);

  const goHome = async () => {
    if (isAdmin) {
      if(confirm("Deseja realmente sair do modo administrador?")) {
        setAuthLoading(true);
        try {
          await signOut(auth);
          await signInAnonymously(auth);
          setView('landing');
        } catch (error) {
          console.error("Erro ao sair", error);
        } finally {
          setAuthLoading(false);
        }
      }
    } else {
      setView('landing');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
        <p className="text-slate-500 font-medium">Carregando sistema seguro...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 select-none relative">
      <ErrorBoundary>
        <header className="bg-white shadow-sm sticky top-0 z-20 print:hidden border-b border-slate-100">
          <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => !isAdmin && setView('landing')}>
              <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform">
                  <Search className="text-white" size={20} />
              </div>
              <h1 className="text-xl font-extrabold text-slate-800 tracking-tight group-hover:text-indigo-700 transition-colors">DER Systems</h1>
            </div>
            
            <div className="flex items-center gap-4">
              {view === 'landing' && !isAdmin && (
                <button 
                  onClick={() => setView('admin-login')}
                  className="text-xs font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-2 transition-colors px-3 py-2 rounded-lg hover:bg-slate-50"
                >
                  <Lock size={14} /> Área Administrativa
                </button>
              )}

              {isAdmin && (
                <div className="flex items-center gap-2 mr-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold border border-indigo-100">
                    <ShieldAlert size={14} /> Modo Admin Ativo
                </div>
              )}

              {view !== 'landing' && (
                <Button variant="outline" onClick={goHome} className="text-xs py-1.5 h-9">
                  <LogOut size={14} /> {isAdmin ? 'Sair' : 'Voltar'}
                </Button>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 py-8 print:hidden relative z-0">
          {view === 'landing' && <LandingPage setView={setView} />}
          {view === 'user-portal' && <UserPortal user={user} />}
          {view === 'admin-login' && <AdminLogin setView={setView} />}
          {view === 'admin-dashboard' && isAdmin && <AdminDashboard />}
        </main>
      </ErrorBoundary>
    </div>
  );
}

// --- Landing Page ---
function LandingPage({ setView }) {
  return (
    <div className="flex flex-col items-center justify-center space-y-12 mt-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center space-y-4 max-w-2xl">
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-tight">
          DER <span className="text-indigo-600">Systems</span>
        </h2>
        <p className="text-lg text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
          Sua plataforma centralizada para estudos, questões e revisões inteligentes.
        </p>
      </div>

      <div className="w-full max-w-sm">
        <Card 
            className="hover:shadow-2xl hover:shadow-indigo-200/50 transition-all duration-300 cursor-pointer border-t-8 border-t-indigo-600 transform hover:-translate-y-2 group"
            onClick={() => setView('user-portal')}
        >
          <div className="flex flex-col items-center text-center space-y-8 py-4">
            <div className="bg-indigo-50 p-6 rounded-full group-hover:bg-indigo-100 transition-colors">
              <User size={40} className="text-indigo-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-slate-800">Acesso do Estudante</h3>
              <p className="text-slate-500 text-sm px-4">Identifique-se para acessar as questões e materiais de estudo.</p>
            </div>
            <Button className="w-full text-base py-3 shadow-lg shadow-indigo-200">
                Acessar Plataforma <ArrowLeft className="rotate-180" size={18} />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

// --- Admin Login ---
function AdminLogin({ setView }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await signOut(auth);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.error(err);
      let msg = "Falha ao entrar.";
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        msg = "E-mail ou senha incorretos.";
      } else if (err.code === 'auth/too-many-requests') {
        msg = "Muitas tentativas falhas. Tente novamente mais tarde.";
      }
      setError(msg);
      await signInAnonymously(auth);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <Card>
        <div className="text-center mb-8">
          <div className="bg-indigo-100 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600 rotate-3">
            <Lock size={28} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Acesso Administrativo</h2>
          <p className="text-sm text-slate-500 mt-2">Área restrita para gestão do sistema</p>
        </div>
          
        <form onSubmit={handleLogin} className="space-y-5">
          <Input 
            type="email" 
            label="E-mail Corporativo" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@dersystems.com"
            required
            autoComplete="email"
          />
          <Input 
            type="password" 
            label="Senha de Acesso" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />
           
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm flex items-start gap-3 border border-red-100">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}
           
          <Button type="submit" className="w-full py-3 text-base" disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : 'Acessar Painel'}
          </Button>
           
          <div className="text-center pt-4">
             <button 
               type="button" 
               onClick={() => setView('landing')}
               className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors"
             >
               ← Voltar para tela inicial
             </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

// --- Admin Dashboard ---
function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('questions');

  const TabButton = ({ id, label, icon: Icon, badge }) => (
    <button 
        onClick={() => setActiveTab(id)} 
        className={`
            px-4 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2
            ${activeTab === id 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-600 hover:bg-slate-100'}
        `}
    >
        {Icon && <Icon size={16} />}
        {label}
        {badge && <span className="bg-orange-500 text-white text-[10px] px-1.5 rounded-full">{badge}</span>}
    </button>
  );

  return (
    <div className="space-y-8 relative">
      <div className="sticky top-[60px] sm:top-[72px] z-10 bg-slate-50/95 backdrop-blur-md pt-2 pb-4 border-b border-slate-200/60 mb-6 -mx-4 px-4 md:mx-0 md:px-0">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
              <h2 className="text-2xl font-bold text-slate-800">Painel de Controle</h2>
              <p className="text-sm text-slate-500">Gerencie todo o conteúdo do aplicativo</p>
          </div>
          
          <div className="flex bg-white rounded-xl p-1.5 shadow-sm border border-slate-200 overflow-x-auto max-w-full">
            <TabButton id="questions" label="Questões" icon={FileQuestion} />
            <TabButton id="subjects" label="Matérias" icon={BookOpen} />
            <TabButton id="users" label="Usuários" icon={User} />
            <TabButton id="weeks" label="Semanas" icon={Calendar} />
            <TabButton id="suggestions" label="Sugestões" icon={Lightbulb} badge="Novo" />
          </div>
        </div>
      </div>

      <div className="animate-in fade-in duration-300">
        {activeTab === 'questions' && <ManageQuestions />}
        {activeTab === 'subjects' && <ManageSubjects />}
        {activeTab === 'users' && <ManageUsers />}
        {activeTab === 'weeks' && <ManageWeeks />}
        {activeTab === 'suggestions' && <ManageSuggestions />}
      </div>
    </div>
  );
}

// --- Manage Weeks (New) ---
function ManageWeeks() {
  const [weekSettings, setWeekSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'week_config');
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        setWeekSettings(snap.data());
      } else {
        const defaultSettings = {};
        ALL_WEEKS.forEach(w => defaultSettings[`week_${w}_locked`] = false);
        setWeekSettings(defaultSettings);
      }
      setLoading(false);
    }, (error) => {
        console.error("Erro ao carregar configurações de semanas:", error);
        setLoading(false);
    });
    return () => unsub();
  }, []);

  const toggleWeek = async (weekNum) => {
    const key = `week_${weekNum}_locked`;
    const newVal = !weekSettings[key];
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'week_config');
    
    try {
      await setDoc(docRef, { [key]: newVal }, { merge: true });
    } catch (e) {
      console.error("Error toggling week", e);
      alert("Erro ao salvar configuração.");
    }
  };

  if (loading) return <div className="text-center py-12"><Loader2 className="animate-spin mx-auto text-indigo-600" /> Carregando configurações...</div>;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100">
           <div className="bg-purple-100 text-purple-600 p-3 rounded-xl">
             <Settings size={28} />
           </div>
           <div>
             <h3 className="text-xl font-bold text-slate-800">Controle de Visibilidade</h3>
             <p className="text-sm text-slate-500">Defina quais semanas estarão acessíveis para os estudantes.</p>
           </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {ALL_WEEKS.map(weekNum => {
            const isLocked = weekSettings[`week_${weekNum}_locked`];
            return (
              <div 
                key={weekNum} 
                onClick={() => toggleWeek(weekNum)}
                className={`
                  relative p-5 rounded-2xl border-2 transition-all cursor-pointer select-none group flex flex-col items-center justify-center gap-4
                  ${isLocked 
                    ? 'border-red-100 bg-red-50/50 hover:bg-red-50' 
                    : 'border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50'}
                `}
              >
                <div className={`
                   p-3.5 rounded-full transition-colors shadow-sm
                   ${isLocked ? 'bg-white text-red-500' : 'bg-white text-emerald-600'}
                `}>
                  {isLocked ? <Lock size={24} /> : <Unlock size={24} />}
                </div>
                
                <div className="text-center">
                  <span className="block font-bold text-slate-800 text-lg">
                    {getWeekLabel(weekNum)}
                  </span>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${isLocked ? 'text-red-500' : 'text-emerald-600'}`}>
                    {isLocked ? 'Bloqueado' : 'Liberado'}
                  </span>
                </div>

                <div className="absolute top-4 right-4">
                    {isLocked 
                        ? <ToggleLeft size={24} className="text-red-300" /> 
                        : <ToggleRight size={24} className="text-emerald-500" />
                    }
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// --- Manage Suggestions ---
function ManageSuggestions() {
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    // Otimização: Não usar array na order, o JS ordena localmente para evitar erro de índice
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'pending_questions'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      docs.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
      setSuggestions(docs);
    }, (err) => console.error("Erro ao ler sugestões", err));
    return () => unsubscribe();
  }, []);

  const handleApprove = async (item) => {
    if (!confirm("Tem certeza que deseja aprovar esta questão?")) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'questions'), {
        question: item.question,
        answer: item.answer,
        alternatives: item.alternatives || '',
        subject: item.subject,
        week: item.week,
        questionImage: item.questionImage || '',
        answerImage: item.answerImage || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        votes_positive: 0,
        votes_negative: 0
      });

      if (item.submittedBy) {
        try {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', item.submittedBy), { 
              score: increment(1) 
          });
        } catch(e) {
            console.warn("Could not update user score", e);
        }
      }

      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'pending_questions', item.id));
    } catch (e) {
      console.error("Erro ao aprovar:", e);
      alert("Erro ao aprovar a questão.");
    }
  };

  const handleReject = async (id) => {
    if (!confirm("Tem certeza que deseja rejeitar e excluir esta sugestão?")) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'pending_questions', id));
    } catch (e) {
      console.error("Erro ao rejeitar:", e);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-orange-600">
          <FileQuestion size={20} /> Sugestões de Questões ({suggestions.length})
        </h3>
        
        {suggestions.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-lg border border-dashed border-slate-200">
            <CheckCircle size={48} className="mx-auto text-emerald-200 mb-2" />
            <p className="text-slate-500">Tudo limpo! Nenhuma sugestão pendente.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {suggestions.map((item) => (
              <div key={item.id} className="bg-white border border-orange-100 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow relative">
                <div className="absolute top-4 right-4 flex gap-2">
                  <button onClick={() => handleApprove(item)} className="flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-md hover:bg-emerald-100 text-xs font-bold transition-colors border border-emerald-100">
                    <CheckCircle size={14} /> Aprovar
                  </button>
                  <button onClick={() => handleReject(item.id)} className="flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 rounded-md hover:bg-red-100 text-xs font-bold transition-colors border border-red-100">
                    <XCircle size={14} /> Rejeitar
                  </button>
                </div>
                <div className="flex gap-2 mb-2 mt-1">
                  <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-bold uppercase">{item.subject}</span>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs font-bold uppercase flex items-center gap-1"><Calendar size={10} /> {getWeekLabel(item.week)}</span>
                </div>
                <h4 className="font-bold text-slate-800 mb-3 pr-40 text-base whitespace-pre-line">{item.question}</h4>
                {item.questionImage && (
                    <img src={item.questionImage} alt="Imagem da pergunta" className="max-h-32 rounded-lg border border-gray-200 mb-2 object-contain" />
                )}
                {item.alternatives && (
                    <div className="mb-3 text-slate-700 text-sm whitespace-pre-line pl-4 border-l-2 border-slate-200">
                        {item.alternatives}
                    </div>
                )}
                <div className="bg-orange-50/50 p-4 rounded-lg border-l-4 border-orange-300 text-slate-700 text-sm whitespace-pre-line">
                  <span className="font-bold text-orange-800 block mb-2 uppercase tracking-wide text-xs">Resposta Sugerida:</span>
                  {item.answer}
                  {item.answerImage && (
                      <img src={item.answerImage} alt="Imagem da resposta" className="max-h-32 rounded-lg border border-gray-200 mt-2 object-contain block bg-white" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// --- Manage Subjects ---
function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [newSubject, setNewSubject] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [viewingSubject, setViewingSubject] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'subjects'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      docs.sort((a,b) => (a.name || '').localeCompare(b.name || ''));
      setSubjects(docs);
    }, (err) => console.error("Erro ao ler matérias", err));
    return () => unsubscribe();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newSubject.trim()) return;
    setIsSubmitting(true);
    try {
      const exists = subjects.some(s => s.name.toLowerCase() === newSubject.trim().toLowerCase());
      if (exists) {
        alert("Esta matéria já está cadastrada.");
        setIsSubmitting(false);
        return;
      }
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'subjects'), {
        name: newSubject.trim(),
        createdAt: serverTimestamp()
      });
      setNewSubject('');
    } catch (error) {
      console.error("Erro ao salvar matéria", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Tem certeza? Isso não apagará as perguntas, apenas removerá a matéria da lista de sugestões.')) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'subjects', id));
    }
  };

  const importFromQuestions = async () => {
    setIsSubmitting(true);
    try {
      const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'questions'));
      const snapshot = await getDocs(q);
      const allSubjects = snapshot.docs.map(d => d.data().subject).filter(Boolean);
      const uniqueSubjects = [...new Set(allSubjects)];
       
      const currentSubjectNames = subjects.map(s => s.name.toLowerCase());
       
      let count = 0;
      for (const subj of uniqueSubjects) {
        if (!currentSubjectNames.includes(subj.toLowerCase())) {
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'subjects'), {
            name: subj,
            createdAt: serverTimestamp()
          });
          count++;
        }
      }
      alert(`${count} novas matérias importadas com sucesso!`);
    } catch (e) {
      console.error(e);
      alert("Erro ao importar.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (viewingSubject) {
    return <SubjectDetailView subject={viewingSubject} onBack={() => setViewingSubject(null)} />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
          <Plus size={20} className="text-indigo-600" /> Cadastrar Matéria
        </h3>
        <form onSubmit={handleAdd} className="space-y-4">
          <Input 
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Ex: Direito Constitucional, Matemática..."
            required
          />
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Salvando...' : 'Adicionar Matéria'}
          </Button>
        </form>
        <div className="mt-8 pt-6 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Ações em Lote</h4>
            <Button variant="outline" onClick={importFromQuestions} disabled={isSubmitting} className="w-full text-xs">
              <RefreshCw size={14} /> Importar das Perguntas Existentes
            </Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
          <Library size={20} className="text-indigo-600" /> Matérias Ativas ({subjects.length})
        </h3>
        <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
          {subjects.length === 0 ? (
            <p className="text-slate-400 italic text-center py-8">Nenhuma matéria cadastrada.</p>
          ) : (
            subjects.map(s => (
              <div 
                key={s.id} 
                onClick={() => setViewingSubject(s.name)}
                className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-100 group hover:bg-indigo-50 hover:border-indigo-100 transition-colors cursor-pointer"
              >
                <span className="font-semibold text-slate-700 group-hover:text-indigo-700 flex-1">{s.name}</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }}
                  className="text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

// --- Subject Detail View (Admin) ---
function SubjectDetailView({ subject, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ q: '', alts: '', a: '', w: '1', qImg: '', aImg: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [weekSettings, setWeekSettings] = useState({});

  useEffect(() => {
    // Optimization for Admin: only fetch questions for this specific subject
    const q = query(
        collection(db, 'artifacts', appId, 'public', 'data', 'questions'),
        where("subject", "==", subject)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const all = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      all.sort((a,b) => (a.question || '').localeCompare(b.question || ''));
      setQuestions(all);
    }, (err) => console.error("Erro ao ler questions detalhe", err));
    return () => unsubscribe();
  }, [subject]);

  useEffect(() => {
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'week_config');
    const unsub = onSnapshot(docRef, (snap) => {
      if(snap.exists()) setWeekSettings(snap.data());
    }, (err) => console.error("Erro config semanas detalhe", err));
    return () => unsub();
  }, []);

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setEditForm({ 
        q: item.question, 
        alts: item.alternatives || '',
        a: item.answer, 
        w: item.week || '1',
        qImg: item.questionImage || '',
        aImg: item.answerImage || ''
    });
  };

  const handleSaveEdit = async () => {
    if (!editForm.q.trim() || !editForm.a.trim()) return;
    setIsSaving(true);
    try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'questions', editingId), {
            question: editForm.q,
            alternatives: editForm.alts,
            answer: editForm.a,
            week: editForm.w,
            questionImage: editForm.qImg,
            answerImage: editForm.aImg,
            updatedAt: serverTimestamp(),
            votes_negative: 0 // Resolve alertas
        });
        setEditingId(null);
    } catch(e) {
        console.error("Error updating", e);
        alert("Erro ao salvar.");
    } finally {
        setIsSaving(false);
    }
  };

  const handleDeleteQ = async (id) => {
      if(!confirm("Excluir esta pergunta permanentemente?")) return;
      try {
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'questions', id));
      } catch(e) {
          console.error(e);
      }
  };

  const handleDownloadPDF = (weekNum, pdfType) => {
    const weekLabel = getWeekLabel(weekNum);
    const filteredQs = questionsByWeek[weekNum] || [];

    if (!window.jspdf) {
        alert("Aguarde o carregamento do motor de PDF e tente novamente.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const bottomMargin = 20;
    let currentY = 55;

    const checkPageBreak = (heightNeeded) => {
        if (currentY + heightNeeded > pageHeight - bottomMargin) {
            doc.addPage();
            addWatermark(doc);
            currentY = margin;
        }
    };

    
    const addWatermark = (pdfDoc) => {
        pdfDoc.saveGraphicsState();
        pdfDoc.setGState(new pdfDoc.GState({ opacity: 0.08 }));
        pdfDoc.setFontSize(40);
        pdfDoc.setTextColor(150, 150, 150);
        
        const watermarkText = "DER SYSTEMS";
        for (let i = 1; i <= 3; i++) {
            for (let j = 1; j <= 3; j++) {
                pdfDoc.text(watermarkText, (pageWidth / 3) * i - (pageWidth / 4), (pageHeight / 3) * j - (pageHeight / 6), {
                    angle: 45,
                    align: 'center'
                });
            }
        }
        pdfDoc.restoreGraphicsState();
    };

    addWatermark(doc);

    doc.setFontSize(22);
    doc.setTextColor(0, 0, 0);
    doc.text(`DER Systems - ${pdfType === 'completo' ? 'Versão Completa' : 'Versão Resumida'}`, pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text(`Matéria: ${subject}`, 20, 35);
    doc.text(`${weekLabel}`, 20, 42);
    
    doc.setLineWidth(0.5);
    doc.line(20, 45, pageWidth - 20, 45);

    filteredQs.forEach((q, index) => {
        // 1. Pergunta Text
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        const qLines = doc.splitTextToSize(`${index + 1}. Pergunta: ${q.question}`, pageWidth - 40);
        
        checkPageBreak(qLines.length * 7);
        doc.text(qLines, margin, currentY);
        currentY += (qLines.length * 7) + 2;

        // 2. Pergunta Image
        if (q.questionImage) {
            try {
                const props = doc.getImageProperties(q.questionImage);
                const ratio = props.width / props.height;
                let w = 120;
                let h = w / ratio;
                if (h > 80) { h = 80; w = h * ratio; }
                checkPageBreak(h + 5);
                doc.addImage(q.questionImage, props.fileType, margin, currentY, w, h);
                currentY += h + 5;
            } catch(e) { console.warn(e) }
        }

        // 3. Alternativas (Somente se for PDF Completo e tiver texto de alternativas)
        if (pdfType === 'completo' && q.alternatives) {
            doc.setFont("helvetica", "italic");
            doc.setFontSize(11);
            doc.setTextColor(80, 80, 80);
            const altLines = doc.splitTextToSize(`Alternativas:\n${q.alternatives}`, pageWidth - 40);
            checkPageBreak(altLines.length * 6);
            doc.text(altLines, margin, currentY);
            currentY += (altLines.length * 6) + 3;
        }

        // 4. Resposta Correta Label (Destaque)
        checkPageBreak(15);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(22, 163, 74); // Tailwind Emerald 600
        doc.text("[ RESPOSTA CORRETA ]", margin, currentY);
        currentY += 6;

        // 5. Resposta Text
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        const aLines = doc.splitTextToSize(q.answer, pageWidth - 40);
        checkPageBreak(aLines.length * 6);
        doc.text(aLines, margin, currentY);
        currentY += (aLines.length * 6) + 3;

        // 6. Resposta Image
        if (q.answerImage) {
            try {
                const props = doc.getImageProperties(q.answerImage);
                const ratio = props.width / props.height;
                let w = 120;
                let h = w / ratio;
                if (h > 80) { h = 80; w = h * ratio; }
                checkPageBreak(h + 5);
                doc.addImage(q.answerImage, props.fileType, margin, currentY, w, h);
                currentY += h + 5;
            } catch(e) {}
        }

        currentY += 8; // Spacing between questions
        checkPageBreak(5);
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, currentY, pageWidth - margin, currentY);
        currentY += 8;
    });

    const fileName = `${subject.replace(/\s+/g, '_')}_${weekLabel.replace(/\s+/g, '_')}_${pdfType}.pdf`;
    doc.save(fileName);
  };

  const questionsByWeek = questions.reduce((acc, q) => {
      const w = q.week || 'Sem Semana Definida';
      if (!acc[w]) acc[w] = [];
      acc[w].push(q);
      return acc;
  }, {});

  const sortedWeeks = Object.keys(questionsByWeek).sort((a, b) => {
      if (a === 'Sem Semana Definida') return 1;
      if (b === 'Sem Semana Definida') return -1;
      return Number(a) - Number(b);
  });

  const handleBackNavigation = () => {
      if (selectedWeek) {
          setSelectedWeek(null);
      } else {
          onBack();
      }
  };

  return (
    <div className="space-y-6">
        <div className="flex items-center gap-4">
            <Button variant="outline" onClick={handleBackNavigation} className="shadow-sm">
                <ArrowLeft size={16} /> {selectedWeek ? 'Voltar para Semanas' : 'Voltar para Matérias'}
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <GraduationCap className="text-indigo-600" />
                {subject}
                {selectedWeek && <span className="text-slate-400 text-xl">/ {getWeekLabel(selectedWeek)}</span>}
              </h2>
              <p className="text-slate-500 text-sm">
                  {selectedWeek 
                    ? `Gerenciando questões`
                    : `Gerenciando ${questions.length} questões cadastradas`
                  }
              </p>
            </div>
        </div>
        
        {questions.length === 0 ? (
            <Card className="text-center py-12 text-slate-500 bg-slate-50 border-2 border-dashed border-slate-200">
                <FolderOpen size={48} className="mx-auto text-slate-300 mb-4" />
                <p className="font-medium">Nenhuma pergunta encontrada para esta matéria.</p>
            </Card>
        ) : (
            <>
                {!selectedWeek && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                         {sortedWeeks.map(week => {
                            const isLocked = weekSettings[`week_${week}_locked`];
                            return (
                              <button
                                  key={week}
                                  onClick={() => setSelectedWeek(week)}
                                  className={`
                                    p-6 rounded-2xl border transition-all text-left flex flex-col gap-4 group relative
                                    ${isLocked ? 'bg-red-50/50 border-red-100 hover:bg-red-50' : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:-translate-y-1'}
                                  `}
                              >
                                  <div className="flex justify-between items-start">
                                      <div className={`
                                        p-3.5 rounded-xl transition-colors shadow-sm
                                        ${isLocked ? 'bg-white text-red-500' : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white'}
                                      `}>
                                          <Calendar size={24} />
                                      </div>
                                      <span className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1 text-slate-400">
                                          {isLocked && <Lock size={12} className="text-red-400" />}
                                          {getWeekLabel(week)}
                                      </span>
                                  </div>
                                  <div>
                                      <span className="font-bold text-lg text-slate-800 group-hover:text-indigo-700 block">
                                          Acessar Questões
                                      </span>
                                      <span className="text-sm font-medium text-slate-500">
                                          {questionsByWeek[week].length} questões
                                      </span>
                                  </div>
                              </button>
                            );
                         })}
                    </div>
                )}

                {selectedWeek && (
                    <div className="animate-in fade-in duration-300">
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-200 pb-4">
                            <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2">
                                <Calendar size={18} className="text-indigo-600" /> 
                                {getWeekLabel(selectedWeek)}
                            </h3>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => handleDownloadPDF(selectedWeek, 'resumido')}
                                    className="flex items-center gap-1.5 px-4 py-2 bg-white text-slate-700 rounded-lg hover:bg-slate-50 hover:text-indigo-600 transition-colors text-sm font-bold shadow-sm border border-slate-200"
                                >
                                    <FileText size={14} /> PDF Resumido
                                </button>
                                <button 
                                    onClick={() => handleDownloadPDF(selectedWeek, 'completo')}
                                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-bold shadow-sm border border-indigo-100"
                                >
                                    <List size={14} /> PDF Completo
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4">
                             {questionsByWeek[selectedWeek]?.map(q => (
                                 <Card key={q.id} className={`relative transition-all ${editingId === q.id ? 'ring-2 ring-indigo-400 bg-indigo-50/20' : ''}`}>
                                     {editingId === q.id ? (
                                         <div className="space-y-4">
                                             <textarea value={editForm.q} onChange={e => setEditForm({...editForm, q: e.target.value})} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500" rows={2} />
                                             <ImageInput label="Imagem (Pergunta)" value={editForm.qImg} onChange={(val) => setEditForm({...editForm, qImg: val})} />
                                             
                                             <div>
                                                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Alternativas (Opcional)</label>
                                                <textarea value={editForm.alts} onChange={e => setEditForm({...editForm, alts: e.target.value})} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500" rows={3} placeholder="Ex: A) ... B) ... C) ..." />
                                             </div>

                                             <textarea value={editForm.a} onChange={e => setEditForm({...editForm, a: e.target.value})} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500" rows={4} />
                                             <ImageInput label="Imagem (Resposta)" value={editForm.aImg} onChange={(val) => setEditForm({...editForm, aImg: val})} />

                                             <select value={editForm.w} onChange={e => setEditForm({...editForm, w: e.target.value})} className="w-full p-3 border border-slate-300 rounded-lg">
                                                 {ALL_WEEKS.map(n => <option key={n} value={n}>{getWeekLabel(n)}</option>)}
                                             </select>
                                             <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                                                 <Button variant="ghost" onClick={() => setEditingId(null)}>Cancelar</Button>
                                                 <Button variant="success" onClick={handleSaveEdit} disabled={isSaving}>Salvar Alterações</Button>
                                             </div>
                                         </div>
                                     ) : (
                                         <>
                                             <div className="absolute top-4 right-4 flex gap-2">
                                                 <button onClick={() => handleEditClick(q)} className="text-indigo-500 hover:text-indigo-700 bg-indigo-50 p-2 rounded-lg transition-colors"><Pencil size={16} /></button>
                                                 <button onClick={() => handleDeleteQ(q.id)} className="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                             </div>
                                             <div className="pr-20">
                                                 <h4 className="font-semibold text-slate-800 mb-3 whitespace-pre-line leading-relaxed">{q.question}</h4>
                                                 {q.questionImage && (
                                                     <img src={q.questionImage} alt="Imagem da pergunta" className="max-h-48 rounded-lg border border-slate-200 mb-4 object-contain" />
                                                 )}
                                                 {q.alternatives && (
                                                     <div className="mb-4 text-slate-600 text-sm whitespace-pre-line pl-4 border-l-2 border-slate-200">
                                                         {q.alternatives}
                                                     </div>
                                                 )}
                                                 <div className="text-slate-600 text-sm whitespace-pre-line pl-4 border-l-4 border-indigo-200 bg-slate-50 p-3 rounded-r-lg leading-relaxed">
                                                     <span className="font-bold text-indigo-900 block mb-1">Resposta Correta:</span>
                                                     {q.answer}
                                                 </div>
                                                 {q.answerImage && (
                                                     <img src={q.answerImage} alt="Imagem da resposta" className="max-h-48 rounded-lg border border-slate-200 mt-3 ml-4 object-contain block bg-white" />
                                                 )}
                                             </div>
                                         </>
                                     )}
                                 </Card>
                             ))}
                        </div>
                    </div>
                )}
            </>
        )}
    </div>
  );
}

// --- Manage Questions ---
function ManageQuestions() {
  const [questions, setQuestions] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [newQ, setNewQ] = useState('');
  const [newAlts, setNewAlts] = useState('');
  const [newA, setNewA] = useState('');
  const [newQImage, setNewQImage] = useState('');
  const [newAImage, setNewAImage] = useState('');
  const [subject, setSubject] = useState('');
  const [week, setWeek] = useState('1'); 
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingQuestion, setDeletingQuestion] = useState(null);
  const [viewMode, setViewMode] = useState('add');

  useEffect(() => {
    // Using a simpler query, sorting in memory to respect limits
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'questions'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      fetched.sort((a, b) => (a.question || '').localeCompare(b.question || ''));
      setQuestions(fetched);
    }, (err) => console.error("Erro ao ler questões", err));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'subjects'));
    const unsub = onSnapshot(q, (snap) => {
      const fetched = snap.docs.map(d => d.data().name);
      fetched.sort((a,b) => a.localeCompare(b));
      setAvailableSubjects(fetched);
    }, (err) => console.error("Erro ao ler subjects", err));
    return () => unsub();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!newQ.trim() || !newA.trim() || !subject.trim()) return;
    setIsSubmitting(true);
    try {
      const payload = {
        question: newQ,
        alternatives: newAlts,
        answer: newA,
        questionImage: newQImage,
        answerImage: newAImage,
        subject: subject,
        week: week,
        updatedAt: serverTimestamp()
      };
      if (editingId) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'questions', editingId), {
            ...payload,
            votes_negative: 0
        });
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'questions'), {
          ...payload,
          createdAt: serverTimestamp()
        });
      }
      resetForm();
    } catch (error) {
      console.error("Erro ao salvar", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setNewQ(item.question);
    setNewAlts(item.alternatives || '');
    setNewA(item.answer);
    setNewQImage(item.questionImage || '');
    setNewAImage(item.answerImage || '');
    setSubject(item.subject || '');
    setWeek(item.week || '1');
    setViewMode('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setNewQ('');
    setNewAlts('');
    setNewA('');
    setNewQImage('');
    setNewAImage('');
    setSubject('');
    setWeek('1');
  };

  const resolveAlert = async (item) => {
      if(!confirm("Deseja marcar este alerta como resolvido? Os votos negativos serão zerados.")) return;
      try {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'questions', item.id), {
              votes_negative: 0
          });
      } catch(e) { console.error(e); }
  };

  const confirmDelete = async () => {
    if (!deletingQuestion) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'questions', deletingQuestion.id));
      if (editingId === deletingQuestion.id) resetForm();
      setDeletingQuestion(null);
    } catch (error) {
      console.error("Erro ao deletar", error);
    }
  };

  const reportedQuestions = useMemo(() => {
      return questions.filter(q => (q.votes_negative || 0) > 0).sort((a,b) => (b.votes_negative || 0) - (a.votes_negative || 0));
  }, [questions]);

  return (
    <div className="space-y-6">
      <ConfirmationModal 
        isOpen={!!deletingQuestion}
        onClose={() => setDeletingQuestion(null)}
        onConfirm={confirmDelete}
        title="Excluir Pergunta?"
        message="Tem certeza que deseja excluir esta pergunta?"
      />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
         <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FileQuestion className="text-indigo-600" size={20} />
            Gestão de Questões
         </h3>
         <div className="flex gap-2 w-full sm:w-auto">
            <Button 
                variant={viewMode === 'add' ? 'primary' : 'outline'} 
                onClick={() => setViewMode('add')}
                className="flex-1 sm:flex-none text-sm"
            >
                <Plus size={16} /> {editingId ? 'Editando Questão' : 'Nova Questão'}
            </Button>
            <Button 
                variant={viewMode === 'reported' ? 'danger' : 'outline'} 
                onClick={() => setViewMode('reported')}
                className="flex-1 sm:flex-none text-sm relative"
            >
                <AlertCircle size={16} /> Reportadas
                {reportedQuestions.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-bounce">
                        {reportedQuestions.length}
                    </span>
                )}
            </Button>
         </div>
      </div>

      {viewMode === 'add' && (
          <Card className="border-t-4 border-indigo-600 animate-in fade-in zoom-in-95 duration-300">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                {editingId ? 'Editar Pergunta Selecionada' : 'Cadastrar Nova Pergunta'}
            </h3>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <Input 
                      label="Matéria / Assunto"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Selecione ou digite nova..."
                      required
                      list="subjects-options"
                    />
                    <datalist id="subjects-options">
                      {availableSubjects.map(sub => <option key={sub} value={sub} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Semana</label>
                    <select value={week} onChange={(e) => setWeek(e.target.value)} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white">
                      {ALL_WEEKS.map(num => <option key={num} value={num}>{getWeekLabel(num)}</option>)}
                    </select>
                  </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Pergunta</label>
                <textarea className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" rows="3" value={newQ} onChange={(e) => setNewQ(e.target.value)} required />
                <div className="mt-2"><ImageInput label="Imagem (Pergunta)" value={newQImage} onChange={setNewQImage} /></div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Alternativas (Opcional - Útil para PDF Completo)</label>
                <textarea className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" rows="3" value={newAlts} onChange={(e) => setNewAlts(e.target.value)} placeholder="A) Opção 1&#10;B) Opção 2&#10;C) Opção 3" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Resposta</label>
                <textarea className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" rows="5" value={newA} onChange={(e) => setNewA(e.target.value)} required />
                <div className="mt-2"><ImageInput label="Imagem (Resposta)" value={newAImage} onChange={setNewAImage} /></div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                 {editingId && <Button onClick={resetForm} variant="secondary" className="px-8">Cancelar Edição</Button>}
                <Button type="submit" className="flex-1 py-3 text-base" disabled={isSubmitting}>{isSubmitting ? 'Salvando...' : (editingId ? 'Salvar Edição' : 'Cadastrar Pergunta')}</Button>
              </div>
            </form>
          </Card>
      )}

      {viewMode === 'reported' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {reportedQuestions.length === 0 ? (
              <p className="text-slate-500 italic text-center py-12 bg-white rounded-xl border border-slate-100 shadow-sm">Oba! Nenhuma pergunta reportada com erro.</p>
            ) : (
              reportedQuestions.map((item) => (
                <Card key={item.id} className="relative group transition-all duration-300 border-l-4 border-l-red-500">
                  <div className="absolute top-4 right-4 flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={() => startEdit(item)} className="p-2 text-indigo-600 hover:bg-indigo-100 bg-indigo-50 rounded-lg shadow-sm transition-colors" title="Editar para Corrigir"><Pencil size={16} /></button>
                     <button onClick={() => resolveAlert(item)} className="p-2 text-emerald-600 hover:bg-emerald-100 bg-emerald-50 rounded-lg shadow-sm transition-colors" title="Ignorar Alerta (Falso Positivo)"><CheckCircle size={16} /></button>
                     <button onClick={() => setDeletingQuestion(item)} className="p-2 text-red-600 hover:bg-red-100 bg-red-50 rounded-lg shadow-sm transition-colors" title="Excluir Questão"><Trash2 size={16} /></button>
                  </div>
                  
                  <div className="flex gap-2 mb-3 items-center flex-wrap pr-24">
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-black tracking-widest bg-red-100 text-red-700 animate-pulse uppercase">
                        <AlertCircle size={12} /> {item.votes_negative} Reportes
                    </span>
                    <span className="inline-block px-2.5 py-1 rounded text-[10px] font-black tracking-widest bg-indigo-100 text-indigo-700 uppercase">{item.subject || 'Geral'}</span>
                    <span className="inline-block px-2.5 py-1 rounded text-[10px] font-black tracking-widest bg-slate-100 text-slate-600 uppercase flex items-center gap-1">{getWeekLabel(item.week || 1)}</span>
                  </div>

                  <h4 className="font-semibold text-slate-800 mb-3 whitespace-pre-line leading-relaxed">{item.question}</h4>
                  {item.questionImage && (
                      <img src={item.questionImage} alt="Imagem da pergunta" className="max-h-48 rounded-lg border border-slate-200 mb-4 object-contain" />
                  )}
                  {item.alternatives && (
                      <div className="mb-4 text-slate-600 text-sm whitespace-pre-line pl-4 border-l-2 border-slate-200">
                          {item.alternatives}
                      </div>
                  )}
                  <div className="text-slate-600 whitespace-pre-line text-sm bg-slate-50 p-4 rounded-lg border border-slate-100 leading-relaxed">
                      {item.answer}
                      {item.answerImage && (
                          <img src={item.answerImage} alt="Imagem da resposta" className="max-h-48 rounded-lg border border-slate-200 mt-4 object-contain block bg-white" />
                      )}
                  </div>
                </Card>
              ))
            )}
          </div>
      )}
    </div>
  );
}

// --- Manage Users ---
function ManageUsers() {
  const [appUsers, setAppUsers] = useState([]);
  const [deletingUser, setDeletingUser] = useState(null);
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'app_users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedUsers = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setAppUsers(fetchedUsers);
    }, (err) => console.error("Erro ao ler usuários", err));
    return () => unsubscribe();
  }, []);

  const sortedUsers = useMemo(() => {
    if (!Array.isArray(appUsers)) return [];
    const users = [...appUsers];
    try {
        if (sortBy === 'score_desc') {
            return users.sort((a, b) => {
                const scoreA = Number(a.score) || 0;
                const scoreB = Number(b.score) || 0;
                if (scoreA !== scoreB) return scoreB - scoreA;
                return String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR');
            });
        }
        if (sortBy === 'name_asc') {
            return users.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR'));
        }
        return users.sort((a, b) => {
            const weightA = a.status === 'approved' ? 1 : 0;
            const weightB = b.status === 'approved' ? 1 : 0;
            
            if (weightA !== weightB) {
                return weightA - weightB;
            }
            return String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR');
        });
    } catch (e) {
        console.error("Erro na ordenação:", e);
        return users; 
    }
  }, [appUsers, sortBy]);

  const toggleStatus = async (user) => {
    const newStatus = user.status === 'approved' ? 'pending' : 'approved';
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', user.id), { status: newStatus });
    } catch (err) { console.error("Erro", err); }
  };

  const confirmDelete = async () => {
    if (!deletingUser) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', deletingUser.id));
      setDeletingUser(null);
    } catch (err) { console.error("Erro", err); }
  };

  return (
    <Card>
      <ConfirmationModal isOpen={!!deletingUser} onClose={() => setDeletingUser(null)} onConfirm={confirmDelete} title="Remover Usuário?" message="Tem certeza?" />
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          Controle de Acesso e Monitoramento
          <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full">
            {appUsers.length}
          </span>
        </h3>
        <div className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-lg border border-slate-200 shadow-inner">
            <span className="text-[10px] font-black text-slate-400 px-2 flex items-center gap-1 uppercase tracking-widest"><Filter size={12} /> Ordenar:</span>
            <button 
                onClick={() => setSortBy('default')}
                className={`px-3 py-1.5 text-xs font-bold rounded transition-colors ${sortBy === 'default' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
                Status
            </button>
            <button 
                onClick={() => setSortBy('name_asc')}
                className={`px-3 py-1.5 text-xs font-bold rounded transition-colors flex items-center gap-1.5 ${sortBy === 'name_asc' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
                <ArrowUpAZ size={14} /> Nome
            </button>
            <button 
                onClick={() => setSortBy('score_desc')}
                className={`px-3 py-1.5 text-xs font-bold rounded transition-colors flex items-center gap-1.5 ${sortBy === 'score_desc' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
                <ArrowDown01 size={14} /> Pontuação
            </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
              <th className="py-4 px-4">Usuário</th>
              <th className="py-4 px-4">Matérias</th>
              <th className="py-4 px-4 text-center">Score</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {sortedUsers.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                <td className="py-3 px-4"><div className="font-semibold text-slate-800">{u.name}</div></td>
                <td className="py-3 px-4 text-sm text-slate-600">{u.requestedSubjects?.length || 0} selecionadas</td>
                <td className="py-3 px-4 text-center"><span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-orange-100 text-orange-700 font-bold text-xs"><Trophy size={12}/> {u.score || 0}</span></td>
                <td className="py-3 px-4"><span className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${u.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>{u.status === 'approved' ? 'Aprovado' : 'Pendente'}</span></td>
                <td className="py-3 px-4 text-right">
                    <button onClick={() => toggleStatus(u)} className={`p-2 rounded-lg mr-2 transition-colors ${u.status === 'approved' ? 'text-red-500 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'}`}>{u.status === 'approved' ? <XCircle size={18} /> : <CheckCircle size={18} />}</button>
                    <button onClick={() => setDeletingUser(u)} className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
            {sortedUsers.length === 0 && (
                <tr>
                    <td colSpan="5" className="text-center py-8 text-slate-400 italic">Nenhum usuário encontrado.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// --- User Portal ---
function UserPortal() {
  const [localIdentity, setLocalIdentity] = useState(safeLocalStorageGet('kb_user_identity'));
  const [registrationName, setRegistrationName] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [status, setStatus] = useState(null); 
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [currentIdentityData, setCurrentIdentityData] = useState(null);

  useEffect(() => {
    const fetchSubs = async () => {
       try {
         const subjectsRef = collection(db, 'artifacts', appId, 'public', 'data', 'subjects');
         const snap = await getDocs(subjectsRef);
         const manualSubjects = snap.docs.map(d => d.data().name);
         const combined = [...new Set(manualSubjects)]
          .filter(s => s && s.trim().length > 0)
          .sort((a, b) => a.localeCompare(b));
         setAvailableSubjects(combined);
       } catch (err) {
         console.error("Erro auth portal subjects fetch:", err);
       }
    };
    fetchSubs();
  }, []);

  useEffect(() => {
    if (!localIdentity || !localIdentity.id) {
      setStatus('not_found');
      return;
    }
    setStatus('checking');
    const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', localIdentity.id), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCurrentIdentityData(data);
        setStatus(data.status);
      } else {
        localStorage.removeItem('kb_user_identity');
        setLocalIdentity(null);
        setStatus('not_found');
      }
    }, (err) => {
       console.error("Erro auth portal:", err);
       setStatus('not_found');
    });
    return () => unsub();
  }, [localIdentity]);

  useEffect(() => {
    if (status === 'approved' && localIdentity?.id) {
      updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', localIdentity.id), {
        lastSeen: serverTimestamp(),
        lastDevice: navigator.userAgent,
        visitCount: increment(1)
      }).catch(e => console.error(e));
    }
  }, [status, localIdentity]);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!registrationName.trim() || selectedSubjects.length === 0) {
      alert("Selecione ao menos uma matéria.");
      return;
    }
    try {
      const newIdentity = { name: registrationName, id: safeRandomID(), createdAt: Date.now() };
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', newIdentity.id), {
        name: newIdentity.name,
        requestedSubjects: selectedSubjects,
        status: 'pending',
        createdAt: serverTimestamp(),
        visitCount: 0,
        score: 0
      });
      localStorage.setItem('kb_user_identity', JSON.stringify(newIdentity));
      setLocalIdentity(newIdentity);
    } catch (err) { console.error("Erro ao registrar", err); }
  };

  const handleSubjectToggle = (subj) => {
      setSelectedSubjects(prev => prev.includes(subj) ? prev.filter(s => s !== subj) : [...prev, subj]);
  };

  if (status === 'checking') return <div className="text-center py-20"><Loader2 className="animate-spin mx-auto text-indigo-600 mb-4" size={40} /><span className="text-slate-500 font-medium">Verificando acesso...</span></div>;

  if (status === 'not_found') {
    return (
      <div className="max-w-xl mx-auto mt-10">
        <Card className="shadow-xl shadow-indigo-100 border-none">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-slate-800">Matrícula</h2>
            <p className="text-slate-500 mt-2">Preencha seus dados e escolha as matérias que deseja estudar.</p>
          </div>
          <form onSubmit={handleRegister} className="space-y-6">
            <Input label="Nome Completo" value={registrationName} onChange={(e) => setRegistrationName(e.target.value)} required placeholder="Digite seu nome completo..." />
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">Matérias de Interesse</label>
              <div className="border border-slate-200 rounded-xl p-4 max-h-64 overflow-y-auto space-y-2 bg-slate-50 shadow-inner">
                  {availableSubjects.map(subj => (
                    <label key={subj} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-100 cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/50 transition-all shadow-sm">
                      <input type="checkbox" checked={selectedSubjects.includes(subj)} onChange={() => handleSubjectToggle(subj)} className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 border-slate-300" />
                      <span className="text-slate-700 font-semibold">{subj}</span>
                    </label>
                  ))}
                  {availableSubjects.length === 0 && <p className="text-sm text-slate-400 italic text-center py-4">Nenhuma matéria disponível no momento.</p>}
              </div>
            </div>
            <Button type="submit" className="w-full text-lg py-4 mt-4 shadow-lg shadow-indigo-200">Solicitar Acesso</Button>
          </form>
        </Card>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="max-w-md mx-auto mt-16 animate-in zoom-in-95 duration-500">
        <Card className="text-center py-12 shadow-xl shadow-yellow-100 border-none">
          <div className="bg-yellow-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
             <AlertCircle size={40} className="text-yellow-500" />
          </div>
          <h2 className="text-3xl font-black text-slate-800 mb-3">Em Análise</h2>
          <p className="text-slate-500 px-4">Sua solicitação foi enviada e está aguardando a liberação do administrador.</p>
          <div className="bg-yellow-50 text-yellow-800 text-sm font-semibold p-4 rounded-lg mt-8 border border-yellow-200">
             Por favor, retorne mais tarde.
          </div>
        </Card>
      </div>
    );
  }

  if (status === 'approved') {
    return <SearchInterface 
      userName={localIdentity.name} 
      userId={localIdentity.id} 
      allowedSubjects={currentIdentityData?.requestedSubjects || []} 
      userScore={currentIdentityData?.score || 0}
    />;
  }
  return null;
}

// --- Search Interface ---
function SearchInterface({ userName, userId, allowedSubjects, userScore }) {
  const [questionsCache, setQuestionsCache] = useState({});
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);
  const [weekSettings, setWeekSettings] = useState({});
   
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [queryText, setQueryText] = useState('');
   
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestionForm, setSuggestionForm] = useState({ question: '', alternatives: '', answer: '', qImg: '', aImg: '' });
  const [isSendingSuggestion, setIsSendingSuggestion] = useState(false);
  const [votedQuestions, setVotedQuestions] = useState({});

  const safeUserId = (userId && typeof userId === 'string') ? userId : '????';
  const safeUserName = userName || 'Visitante';
  const watermarkText = `${safeUserName} - ${safeUserId.slice(0, 8)}`;

  const currentQuestions = useMemo(() => {
      return questionsCache[selectedSubject] || [];
  }, [questionsCache, selectedSubject]);

  const handleBack = () => {
    if (selectedWeek) {
        setSelectedWeek(null);
    } else if (selectedSubject) {
        setSelectedSubject(null);
        setQueryText('');
    }
  };

  useEffect(() => {
    if (selectedSubject && !questionsCache[selectedSubject] && !isLoadingQuestions) {
        setIsLoadingQuestions(true);
        const fetchQuestions = async () => {
            try {
                const q = query(
                    collection(db, 'artifacts', appId, 'public', 'data', 'questions'),
                    where("subject", "==", selectedSubject)
                );
                const querySnapshot = await getDocs(q);
                const data = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
                data.sort((a, b) => (a.question || '').localeCompare(b.question || ''));
                
                setQuestionsCache(prev => ({ ...prev, [selectedSubject]: data }));
            } catch (e) {
                console.error("Erro ao buscar questões", e);
            } finally {
                setIsLoadingQuestions(false);
            }
        };
        fetchQuestions();
    }
  }, [selectedSubject, questionsCache, isLoadingQuestions]);

  useEffect(() => {
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'week_config');
    const unsub = onSnapshot(docRef, (snap) => {
      if(snap.exists()) setWeekSettings(snap.data());
    }, (err) => console.error("Erro week config:", err));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!userId) return; 
    const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', userId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setFavorites(data.favorites || []);
      }
    }, (err) => console.error("Erro favoritos:", err));
    return () => unsub();
  }, [userId]);

  useEffect(() => {
    const storedHistory = safeLocalStorageGet('kb_search_history') || [];
    setHistory(Array.isArray(storedHistory) ? storedHistory : []);
  }, []);

  const uniqueSubjects = useMemo(() => {
    const safeAllowed = Array.isArray(allowedSubjects) ? allowedSubjects : [];
    return [...safeAllowed].filter(s => s && typeof s === 'string').sort();
  }, [allowedSubjects]);

  const filteredSubjects = useMemo(() => {
    if (!queryText.trim()) return uniqueSubjects; 
    const lower = queryText.toLowerCase();
    return uniqueSubjects.filter(sub => {
       if (!sub) return false;
       return sub.toLowerCase().includes(lower);
    });
  }, [queryText, uniqueSubjects]);

  const addToHistory = (subject) => {
    if (!subject) return;
    const cleanSubject = subject.trim();
    const safeHistory = Array.isArray(history) ? history : [];
    const newHistory = [cleanSubject, ...safeHistory.filter(h => h !== cleanSubject)].slice(0, 8);
    setHistory(newHistory);
    try { localStorage.setItem('kb_search_history', JSON.stringify(newHistory)); } catch (e) {}
  };

  const toggleFavorite = async (subject, e) => {
    e.stopPropagation();
    if (!subject || !userId) return;
    const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'app_users', userId);
    if (favorites.includes(subject)) {
      await updateDoc(userRef, { favorites: arrayRemove(subject) });
    } else {
      await updateDoc(userRef, { favorites: arrayUnion(subject) });
    }
  };

  const handleSubjectClick = (subject) => {
    if (!subject) return;
    setSelectedSubject(subject);
    setSelectedWeek(null);
    addToHistory(subject);
    setQueryText(''); 
    
    try {
      window.history.pushState({ page: 'subject-detail' }, '');
    } catch(e) {}
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
   
  const handleVote = async (questionId, type) => {
    if (votedQuestions[questionId]) return;
    setVotedQuestions(prev => ({...prev, [questionId]: true}));
    try {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'questions', questionId);
        const field = type === 'yes' ? 'votes_positive' : 'votes_negative';
        await updateDoc(docRef, { [field]: increment(1) });
        
        setQuestionsCache(prev => {
            const subjectQs = prev[selectedSubject] || [];
            const updatedQs = subjectQs.map(q => q.id === questionId ? { ...q, [field]: (q[field] || 0) + 1 } : q);
            return { ...prev, [selectedSubject]: updatedQs };
        });
    } catch (e) {
        setVotedQuestions(prev => ({...prev, [questionId]: false}));
    }
  };

  const handleQuizVote = async (questionId, type) => {
    if (votedQuestions[questionId]) return;
    setVotedQuestions(prev => ({...prev, [questionId]: true}));
    try {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'questions', questionId);
        const field = type === 'yes' ? 'quiz_yes' : 'quiz_no';
        await updateDoc(docRef, { [field]: increment(1) });
        setQuestions(prev => prev.map(q => q.id === questionId ? { ...q, [field]: (q[field] || 0) + 1 } : q));
    } catch (e) {
        console.error("Erro ao votar no quiz:", e);
        setVotedQuestions(prev => ({...prev, [questionId]: false}));
    }
  };

  const handleSuggest = async (e) => {
    e.preventDefault();
    if (!suggestionForm.question.trim() || !suggestionForm.answer.trim()) return;
    setIsSendingSuggestion(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'pending_questions'), {
        subject: selectedSubject,
        week: selectedWeek,
        question: suggestionForm.question,
        alternatives: suggestionForm.alternatives,
        answer: suggestionForm.answer,
        questionImage: '', 
        answerImage: '', 
        submittedBy: userId,
        createdAt: serverTimestamp(),
        status: 'pending'
      });
      
      alert("Questão enviada para análise! Se aprovada, você ganhará pontos.");
      setIsSuggesting(false);
      setSuggestionForm({ question: '', alternatives: '', answer: '', qImg: '', aImg: '' });
    } catch (error) { alert("Erro ao enviar."); } finally { setIsSendingSuggestion(false); }
  };

  if (!selectedSubject) {
    return (
      <div className="space-y-8 max-w-3xl mx-auto relative z-10">
        <Watermark text={watermarkText} />
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
          <div>
            <h2 className="text-3xl font-black text-slate-800 flex items-center gap-3">
               Olá, {safeUserName}
               <span className="text-sm bg-orange-100 text-orange-700 px-3 py-1.5 rounded-full flex items-center gap-1 shadow-sm border border-orange-200 uppercase tracking-widest">
                 <Trophy size={14} className="fill-orange-500 text-orange-600" />
                 <span className="font-bold">{userScore || 0}</span> <span className="hidden sm:inline">Pontos</span>
               </span>
            </h2>
            <p className="text-slate-500 mt-2 font-medium">
              {queryText.trim() ? "Resultados:" : "Selecione uma matéria liberada para estudar:"}
            </p>
          </div>
        </div>

        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
             <Search className="text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={22} />
          </div>
          <input 
            type="text"
            className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 text-lg transition-all bg-white"
            placeholder="Pesquise nas suas matérias..."
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
          />
        </div>

        {!queryText.trim() && history.length > 0 && (
          <div className="space-y-4 animate-in fade-in">
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <History size={14} /> Acessados Recentemente
                </h3>
                <div className="flex flex-wrap gap-2">
                  {history.map((hist, idx) => (
                    uniqueSubjects.includes(hist) && (
                      <button key={idx} onClick={() => handleSubjectClick(hist)} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 font-semibold rounded-full hover:border-indigo-300 hover:text-indigo-600 transition-all text-sm shadow-sm hover:shadow active:scale-95">
                        {hist}
                      </button>
                    )
                  ))}
                </div>
              </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSubjects.map((subject, idx) => (
            <div 
              key={idx}
              onClick={() => handleSubjectClick(subject)}
              className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-indigo-100 hover:border-indigo-200 cursor-pointer transition-all duration-300 flex justify-between items-center group select-none relative z-10 transform hover:-translate-y-1"
            >
              <div className="flex items-center gap-4">
                <div className="bg-indigo-50 p-3.5 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300 shadow-inner">
                  <GraduationCap size={24} />
                </div>
                <h3 className="font-bold text-lg text-slate-800 group-hover:text-indigo-900 transition-colors">{subject}</h3>
              </div>
              <button onClick={(e) => toggleFavorite(subject, e)} className="text-slate-200 hover:text-yellow-400 transition-colors p-2 active:scale-75">
                <Star size={24} className={favorites.includes(subject) ? "text-yellow-400 fill-yellow-400" : ""} />
              </button>
            </div>
          ))}
          {filteredSubjects.length === 0 && (
            <div className="col-span-full text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 relative z-10">
               <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
               <p className="text-slate-500 font-medium max-w-sm mx-auto">Nenhuma matéria encontrada ou liberada.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (selectedSubject && !selectedWeek) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 relative z-10 animate-in slide-in-from-right-8 duration-300">
        <Watermark text={watermarkText} />
        
        <div className="flex justify-between items-center mb-6">
            <button onClick={handleBack} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200">
                <ChevronLeft size={18} /> Voltar
            </button>
            <div className="text-xs bg-orange-100 text-orange-700 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm border border-orange-200 font-black uppercase tracking-wider">
                 <Trophy size={14} className="fill-orange-500" />
                 Score: {userScore || 0}
            </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white p-8 rounded-2xl shadow-xl shadow-indigo-200 mb-8 relative overflow-hidden">
           <div className="relative z-10">
             <h2 className="text-3xl font-black mb-2 tracking-tight">{selectedSubject}</h2>
             <p className="opacity-80 font-medium">Selecione uma semana abaixo para visualizar o conteúdo de estudos.</p>
           </div>
           <div className="absolute -top-10 -right-10 opacity-10 text-white transform rotate-12 scale-150 select-none pointer-events-none">
             <BookOpen size={200} />
           </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {ALL_WEEKS.map(week => {
             const isLocked = weekSettings[`week_${week}_locked`];
             
             if (isLocked) return null;

             return (
               <button
                 key={week}
                 onClick={() => {
                     setSelectedWeek(String(week));
                     try {
                       window.history.pushState({ page: 'questions-list' }, '');
                     } catch(e) {}
                     window.scrollTo({ top: 0, behavior: 'smooth' });
                 }}
                 className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-100/50 transition-all duration-300 text-left flex flex-col gap-5 group relative z-10 transform hover:-translate-y-1"
               >
                 <div className="flex justify-between items-start">
                   <div className="bg-slate-50 p-3 rounded-xl text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300 shadow-inner">
                     <Calendar size={24} />
                   </div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{getWeekLabel(week)}</span>
                 </div>
                 <span className="font-bold text-lg text-slate-800 group-hover:text-indigo-700 transition-colors">Acessar Conteúdo</span>
               </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (selectedSubject && selectedWeek) {
    const weekQuestions = currentQuestions.filter(q => 
      String(q.week || '1') === String(selectedWeek)
    );

    return (
      <div className="max-w-3xl mx-auto space-y-6 relative z-10 animate-in slide-in-from-bottom-8 duration-500">
        <Watermark text={watermarkText} />

        {isSuggesting && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <Card className="max-w-lg w-full relative shadow-2xl">
              <button onClick={() => setIsSuggesting(false)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={20} /></button>
              <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><Plus size={20} /></div> Adicionar Questão
              </h3>
              <form onSubmit={handleSuggest} className="space-y-5">
                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 text-sm text-indigo-800 mb-2 font-semibold flex items-center gap-2">
                    <BookOpen size={16} className="text-indigo-500" /> {selectedSubject} - {getWeekLabel(selectedWeek)}
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sua Pergunta</label>
                    <textarea className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 text-slate-800" rows="3" value={suggestionForm.question} onChange={(e) => setSuggestionForm({...suggestionForm, question: e.target.value})} required placeholder="Digite a pergunta de forma clara..." />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Alternativas (Opcional)</label>
                    <textarea className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 text-slate-800" rows="3" value={suggestionForm.alternatives} onChange={(e) => setSuggestionForm({...suggestionForm, alternatives: e.target.value})} placeholder="Ex: A) ... B) ... C) ..." />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Resposta Correta</label>
                    <textarea className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 text-slate-800" rows="4" value={suggestionForm.answer} onChange={(e) => setSuggestionForm({...suggestionForm, answer: e.target.value})} required placeholder="Forneça a explicação detalhada da resposta..." />
                </div>
                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <Button variant="secondary" onClick={() => setIsSuggesting(false)} className="flex-1 py-3">Cancelar</Button>
                  <Button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700" disabled={isSendingSuggestion}>{isSendingSuggestion ? <Loader2 className="animate-spin" /> : <><Send size={18} /> Enviar Sugestão</>}</Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                    <button onClick={handleBack} className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-wider bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200">
                        <ChevronLeft size={16} /> Voltar
                    </button>
                    <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
                    <span className="text-slate-500 font-semibold text-sm truncate max-w-[150px] sm:max-w-[200px]">{selectedSubject}</span>
                    <span className="text-slate-300">/</span>
                    <span className="font-black text-indigo-600 text-sm uppercase tracking-wide">{getWeekLabel(selectedWeek)}</span>
                </div>
                <div className="text-xs bg-orange-100 text-orange-700 px-3 py-1.5 rounded-full flex items-center gap-1.5 font-black uppercase tracking-wider w-fit">
                    <Trophy size={14} className="fill-orange-500" />
                    Score: {userScore || 0}
                </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
                <Button onClick={() => setIsSuggesting(true)} className="shadow-lg shadow-indigo-200 bg-indigo-600 text-white hover:bg-indigo-700 text-sm py-2.5 px-5 rounded-xl border-none font-bold">
                    <Plus size={18} /> Adicionar Nova Questão
                </Button>
                <span className="text-[11px] font-semibold text-slate-400">Apareceu uma questão nova? Adicione clicando no botão acima</span>
            </div>
        </div>

        {isLoadingQuestions ? (
           <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
             <Loader2 className="animate-spin mx-auto text-indigo-600 mb-4" size={40} />
             <p className="text-slate-500 font-medium">Buscando questões...</p>
           </div>
        ) : weekQuestions.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200 shadow-sm relative z-10">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
               <FolderOpen size={40} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">Sem Conteúdo</h3>
            <p className="text-slate-500 mb-6 max-w-sm mx-auto">Nenhuma pergunta foi cadastrada no sistema para esta semana ainda.</p>
            <Button onClick={() => setIsSuggesting(true)} variant="outline" className="mx-auto border-indigo-200 text-indigo-600 hover:bg-indigo-50">Seja o primeiro a adicionar!</Button>
          </div>
        ) : (
          <div className="space-y-4 pb-12">
             {weekQuestions.map(item => (
                selectedWeek === '8' ? (
                  <QuizCard key={item.id} item={item} onVote={handleQuizVote} votedState={votedQuestions} />
                ) : (
                  <ExpandableQuestionCard 
                     key={item.id}
                     item={item}
                     handleVote={handleVote}
                     votedQuestions={votedQuestions}
                  />
                )
             ))}
          </div>
        )}
      </div>
    );
  }

  return null;
}