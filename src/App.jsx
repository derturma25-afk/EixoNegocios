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
  FileText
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
  orderBy,
  serverTimestamp,
  getDoc,
  setDoc,
  increment,
  arrayUnion,
  arrayRemove,
  getDocs
} from 'firebase/firestore';

// --- Error Boundary (Proteção contra Tela Branca) ---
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
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 text-center">
          <AlertTriangle size={48} className="text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Ops! Algo deu errado.</h2>
          <p className="text-gray-600 mb-6 max-w-md">
            Ocorreu um erro inesperado na exibição. Isso pode acontecer devido a uma falha temporária de conexão ou dados.
          </p>
          <button 
            onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
            }}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-md"
          >
            Recarregar Aplicação
          </button>
        </div>
      );
    }
    return this.props.children; 
  }
}

// --- Funções Auxiliares de Segurança ---
// Gera ID compatível com iOS antigo e novos navegadores
const safeRandomID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    try {
      return crypto.randomUUID();
    } catch(e) {
      // Falback se crypto falhar
    }
  }
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Lê localStorage sem quebrar em modo privado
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

// --- UI Components ---
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
    {children}
  </div>
);

const Button = ({ onClick, children, variant = "primary", className = "", disabled = false, type = "button" }) => {
  const baseStyle = "px-4 py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
    secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200",
    danger: "bg-red-500 text-white hover:bg-red-600",
    success: "bg-green-500 text-white hover:bg-green-600",
    outline: "border border-gray-300 text-gray-600 hover:bg-gray-50",
    ghost: "text-gray-500 hover:bg-gray-100"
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
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <input 
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
      {...props}
    />
  </div>
);

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-xl transform transition-all scale-100 border-t-4 border-red-500">
        <div className="flex items-center gap-3 mb-4 text-red-600">
          <AlertTriangle size={24} />
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        </div>
        <p className="text-gray-600 mb-6 leading-relaxed">{message}</p>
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
  const safeText = text || 'Computação';
  const repeats = Array.from({ length: 12 });
  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden flex flex-wrap content-between justify-between select-none p-8" aria-hidden="true">
      {repeats.map((_, i) => (
        <div 
          key={i} 
          className="w-1/3 h-1/4 flex items-center justify-center transform -rotate-12 opacity-5 hover:opacity-10 transition-opacity"
        >
          <span className="text-lg sm:text-2xl font-black text-gray-900 whitespace-nowrap uppercase tracking-widest">
            {safeText}
          </span>
        </div>
      ))}
    </div>
  );
};

// --- Principal ---
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing');
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
    
  useEffect(() => {
    // Carregar jsPDF para geração de arquivos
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
        <p className="text-gray-500 font-medium">Carregando sistema seguro...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 select-none relative">
      <ErrorBoundary>
        <header className="bg-white shadow-sm sticky top-0 z-10 print:hidden">
          <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => !isAdmin && setView('landing')}>
              <Search className="text-blue-600" size={24} />
              <h1 className="text-xl font-bold text-gray-800">Computação Bimestre Ímpar</h1>
            </div>
            
            <div className="flex items-center gap-4">
              {view === 'landing' && !isAdmin && (
                <button 
                  onClick={() => setView('admin-login')}
                  className="text-sm font-medium text-gray-500 hover:text-blue-600 flex items-center gap-2 transition-colors px-3 py-2 rounded-md hover:bg-gray-50"
                >
                  <Lock size={16} /> Área Administrativa
                </button>
              )}

              {isAdmin && (
                <div className="flex items-center gap-2 mr-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-100">
                    <ShieldAlert size={14} /> Modo Admin Ativo
                </div>
              )}

              {view !== 'landing' && (
                <Button variant="outline" onClick={goHome} className="text-sm">
                  <LogOut size={16} /> {isAdmin ? 'Sair do Admin' : 'Voltar'}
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
    <div className="flex flex-col items-center justify-center space-y-10 mt-12">
      <div className="text-center space-y-4 max-w-2xl">
        <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Negócios Bimestre Ímpar</h2>
        <p className="text-lg text-gray-600">
          Pesquise respostas e tire suas dúvidas de forma rápida e simples.
        </p>
      </div>

      <div className="w-full max-w-md">
        <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer border-t-4 border-blue-600 transform hover:-translate-y-1">
          <div className="flex flex-col items-center text-center space-y-6 py-6" onClick={() => setView('user-portal')}>
            <div className="bg-blue-50 p-6 rounded-full">
              <User size={48} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Acesso do Usuário</h3>
              <p className="text-gray-500">Clique aqui para se identificar e acessar as perguntas disponíveis.</p>
            </div>
            <Button className="w-full text-lg py-3">Acessar Sistema</Button>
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
        <div className="text-center mb-6">
          <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600">
            <Lock size={24} />
          </div>
          <h2 className="text-2xl font-bold">Acesso Administrativo</h2>
          <p className="text-sm text-gray-500 mt-1">Insira suas credenciais do Firebase</p>
        </div>
          
        <form onSubmit={handleLogin} className="space-y-4">
          <Input 
            type="email" 
            label="E-mail" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@exemplo.com"
            required
            autoComplete="email"
          />
          <Input 
            type="password" 
            label="Senha" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Sua senha segura"
            required
            autoComplete="current-password"
          />
           
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm flex items-center gap-2">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
           
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : 'Entrar no Painel'}
          </Button>
           
          <div className="text-center pt-2">
             <button 
               type="button" 
               onClick={() => setView('landing')}
               className="text-sm text-gray-500 hover:text-gray-700 underline"
             >
               Voltar para tela inicial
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Painel Administrativo</h2>
        <div className="flex bg-white rounded-lg p-1 shadow-sm border overflow-x-auto">
          <button onClick={() => setActiveTab('questions')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'questions' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>Questões</button>
           <button onClick={() => setActiveTab('subjects')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'subjects' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>Matérias</button>
          <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'users' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>Usuários</button>
          <button onClick={() => setActiveTab('suggestions')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${activeTab === 'suggestions' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>Sugestões <span className="text-xs bg-orange-100 text-orange-700 px-1 rounded-full border border-orange-200">Novo</span></button>
        </div>
      </div>

      {activeTab === 'questions' && <ManageQuestions />}
      {activeTab === 'subjects' && <ManageSubjects />}
      {activeTab === 'users' && <ManageUsers />}
      {activeTab === 'suggestions' && <ManageSuggestions />}
    </div>
  );
}

// --- Manage Suggestions ---
function ManageSuggestions() {
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'pending_questions'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSuggestions(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => console.error("Erro ao ler sugestões", err));
    return () => unsubscribe();
  }, []);

  const handleApprove = async (item) => {
    if (!confirm("Tem certeza que deseja aprovar esta questão?")) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'questions'), {
        question: item.question,
        answer: item.answer,
        subject: item.subject,
        week: item.week,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        votes_positive: 0,
        votes_negative: 0
      });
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
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
            <CheckCircle size={48} className="mx-auto text-green-200 mb-2" />
            <p className="text-gray-500">Tudo limpo! Nenhuma sugestão pendente.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {suggestions.map((item) => (
              <div key={item.id} className="bg-white border border-orange-100 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow relative">
                <div className="absolute top-4 right-4 flex gap-2">
                  <button onClick={() => handleApprove(item)} className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 text-xs font-bold transition-colors">
                    <CheckCircle size={14} /> Aprovar
                  </button>
                  <button onClick={() => handleReject(item.id)} className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200 text-xs font-bold transition-colors">
                    <XCircle size={14} /> Rejeitar
                  </button>
                </div>
                <div className="flex gap-2 mb-2 mt-1">
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs font-bold uppercase">{item.subject}</span>
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-bold uppercase flex items-center gap-1"><Calendar size={10} /> Semana {item.week}</span>
                </div>
                <h4 className="font-bold text-gray-800 mb-2 pr-40 text-lg">{item.question}</h4>
                <div className="bg-orange-50/50 p-3 rounded border-l-4 border-orange-200 text-gray-700 text-sm whitespace-pre-line">
                  <span className="font-bold text-orange-800 block mb-1">Resposta Sugerida:</span>
                  {item.answer}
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
    const q = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'subjects'),
      orderBy('name')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubjects(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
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
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Plus size={20} /> Cadastrar Matéria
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
        <div className="mt-8 pt-4 border-t">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Ferramentas</h4>
            <Button variant="outline" onClick={importFromQuestions} disabled={isSubmitting} className="w-full text-xs">
              <RefreshCw size={14} /> Importar das Perguntas Existentes
            </Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Library size={20} /> Matérias Ativas ({subjects.length})
        </h3>
        <div className="max-h-[400px] overflow-y-auto space-y-2">
          {subjects.length === 0 ? (
            <p className="text-gray-400 italic text-center py-8">Nenhuma matéria cadastrada.</p>
          ) : (
            subjects.map(s => (
              <div 
                key={s.id} 
                onClick={() => setViewingSubject(s.name)}
                className="flex justify-between items-center p-3 bg-gray-50 rounded border border-gray-100 group hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <span className="font-medium text-gray-800 flex-1">{s.name}</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }}
                  className="text-gray-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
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
  const [editForm, setEditForm] = useState({ q: '', a: '', w: '1' });
  const [isSaving, setIsSaving] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'questions'),
      orderBy('question', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const all = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setQuestions(all.filter(item => item.subject === subject));
    }, (err) => console.error(err));
    return () => unsubscribe();
  }, [subject]);

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setEditForm({ q: item.question, a: item.answer, w: item.week || '1' });
  };

  const handleSaveEdit = async () => {
    if (!editForm.q.trim() || !editForm.a.trim()) return;
    setIsSaving(true);
    try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'questions', editingId), {
            question: editForm.q,
            answer: editForm.a,
            week: editForm.w,
            updatedAt: serverTimestamp()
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

  // Função para gerar o PDF
  const handleDownloadPDF = (weekNum) => {
    const weekLabel = weekNum === 'Sem Semana Definida' ? weekNum : `Semana ${weekNum}`;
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

    // Adicionar Marca D'água
    const addWatermark = (pdfDoc) => {
        pdfDoc.saveGraphicsState();
        pdfDoc.setGState(new pdfDoc.GState({ opacity: 0.08 }));
        pdfDoc.setFontSize(40);
        pdfDoc.setTextColor(150, 150, 150);
        
        const watermarkText = "COMPUTAÇÃO";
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

    // Título do PDF
    doc.setFontSize(22);
    doc.setTextColor(0, 0, 0);
    doc.text("Computação Bimestre Ímpar", pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text(`Matéria: ${subject}`, 20, 35);
    doc.text(`${weekLabel}`, 20, 42);
    
    doc.setLineWidth(0.5);
    doc.line(20, 45, pageWidth - 20, 45);

    let currentY = 55;

    filteredQs.forEach((q, index) => {
        // Calcular alturas necessárias
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        const questionLines = doc.splitTextToSize(`${index + 1}. Pergunta: ${q.question}`, pageWidth - 40);
        const qLineHeight = 7;
        const qTotalHeight = questionLines.length * qLineHeight;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        const answerLines = doc.splitTextToSize(`Resposta: ${q.answer}`, pageWidth - 50);
        const aLineHeight = 6;
        const aTotalHeight = answerLines.length * aLineHeight;
        
        const spacing = 10;
        const totalBlockHeight = qTotalHeight + aTotalHeight + spacing;

        // Lógica de Paginação Inteligente
        if (totalBlockHeight < (pageHeight - margin - bottomMargin)) {
             if (currentY + totalBlockHeight > pageHeight - bottomMargin) {
                 doc.addPage();
                 addWatermark(doc);
                 currentY = margin;
             }
        }

        // Imprimir Pergunta (Linha a Linha para segurança)
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        
        questionLines.forEach(line => {
            if (currentY + qLineHeight > pageHeight - bottomMargin) {
                doc.addPage();
                addWatermark(doc);
                currentY = margin;
            }
            doc.text(line, margin, currentY);
            currentY += qLineHeight;
        });

        currentY += 2; // Pequeno espaço entre P e R

        // Imprimir Resposta (Linha a Linha)
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);

        answerLines.forEach(line => {
            if (currentY + aLineHeight > pageHeight - bottomMargin) {
                doc.addPage();
                addWatermark(doc);
                currentY = margin;
            }
            doc.text(line, margin + 5, currentY);
            currentY += aLineHeight;
        });

        currentY += spacing;
    });

    const fileName = `${subject.replace(/\s+/g, '_')}_${weekLabel.replace(/\s+/g, '_')}.pdf`;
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
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <GraduationCap className="text-blue-600" />
                {subject}
                {selectedWeek && <span className="text-gray-400 text-xl">/ Semana {selectedWeek}</span>}
              </h2>
              <p className="text-gray-500 text-sm">
                  {selectedWeek 
                    ? `Gerenciando questões da Semana ${selectedWeek}`
                    : `Gerenciando ${questions.length} questões cadastradas`
                  }
              </p>
            </div>
        </div>
        
        {questions.length === 0 ? (
            <Card className="text-center py-12 text-gray-500 bg-gray-50 border-2 border-dashed border-gray-200">
                <FolderOpen size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="font-medium">Nenhuma pergunta encontrada para esta matéria.</p>
            </Card>
        ) : (
            <>
                {/* Seleção de Semanas */}
                {!selectedWeek && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                         {sortedWeeks.map(week => (
                            <button
                                key={week}
                                onClick={() => setSelectedWeek(week)}
                                className="bg-white p-6 rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-lg transition-all text-left flex flex-col gap-4 group relative"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="bg-gray-50 p-3 rounded-lg text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                        <Calendar size={24} />
                                    </div>
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                        {week === 'Sem Semana Definida' ? 'Extra' : `Semana ${week}`}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-bold text-lg text-gray-800 group-hover:text-blue-700 block">
                                        Acessar Questões
                                    </span>
                                    <span className="text-sm text-gray-500">
                                        {questionsByWeek[week].length} questões
                                    </span>
                                </div>
                            </button>
                         ))}
                    </div>
                )}

                {/* Lista de Questões da Semana Selecionada */}
                {selectedWeek && (
                    <div className="animate-in fade-in duration-300">
                         <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-2">
                            <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                                <Calendar size={18} /> 
                                {selectedWeek === 'Sem Semana Definida' ? selectedWeek : `Semana ${selectedWeek}`}
                            </h3>
                            <button 
                                onClick={() => handleDownloadPDF(selectedWeek)}
                                title="Baixar PDF da Semana"
                                className="flex items-center gap-1 px-3 py-1 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors text-xs font-bold border border-red-100"
                            >
                                <FileText size={14} /> Gerar PDF
                            </button>
                        </div>

                        <div className="space-y-4">
                             {questionsByWeek[selectedWeek]?.map(q => (
                                 <Card key={q.id} className={`relative transition-all ${editingId === q.id ? 'ring-2 ring-blue-400 bg-blue-50/50' : ''}`}>
                                     {editingId === q.id ? (
                                         <div className="space-y-4">
                                             <textarea value={editForm.q} onChange={e => setEditForm({...editForm, q: e.target.value})} className="w-full border p-2 rounded" rows={2} />
                                             <textarea value={editForm.a} onChange={e => setEditForm({...editForm, a: e.target.value})} className="w-full border p-2 rounded" rows={4} />
                                             <select value={editForm.w} onChange={e => setEditForm({...editForm, w: e.target.value})} className="w-full border p-2 rounded">
                                                 {[1,2,3,4,5,6,7].map(n => <option key={n} value={n}>Semana {n}</option>)}
                                             </select>
                                             <div className="flex gap-2 justify-end pt-2">
                                                 <Button variant="secondary" onClick={() => setEditingId(null)}>Cancelar</Button>
                                                 <Button variant="success" onClick={handleSaveEdit} disabled={isSaving}>Salvar</Button>
                                             </div>
                                         </div>
                                     ) : (
                                         <>
                                             <div className="absolute top-4 right-4 flex gap-2">
                                                 <button onClick={() => handleEditClick(q)} className="text-blue-500 p-2"><Pencil size={18} /></button>
                                                 <button onClick={() => handleDeleteQ(q.id)} className="text-red-500 p-2"><Trash2 size={18} /></button>
                                             </div>
                                             <div className="pr-20">
                                                 <h4 className="font-bold text-gray-900 mb-2">{q.question}</h4>
                                                 <div className="text-gray-600 text-sm whitespace-pre-line pl-4 border-l-4 border-gray-200 bg-gray-50/50 p-2 rounded-r">{q.answer}</div>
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
  const [newA, setNewA] = useState('');
  const [subject, setSubject] = useState('');
  const [week, setWeek] = useState('1'); 
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingQuestion, setDeletingQuestion] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'questions'),
      orderBy('question', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setQuestions(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => console.error("Erro ao ler questões", err));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'subjects'), orderBy('name'));
    const unsub = onSnapshot(q, (snap) => {
      setAvailableSubjects(snap.docs.map(d => d.data().name));
    });
    return () => unsub();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!newQ.trim() || !newA.trim() || !subject.trim()) return;
    setIsSubmitting(true);
    try {
      const payload = {
        question: newQ,
        answer: newA,
        subject: subject,
        week: week,
        updatedAt: serverTimestamp()
      };
      if (editingId) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'questions', editingId), payload);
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
    setNewA(item.answer);
    setSubject(item.subject || '');
    setWeek(item.week || '1');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setNewQ('');
    setNewA('');
    setSubject('');
    setWeek('1');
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <ConfirmationModal 
        isOpen={!!deletingQuestion}
        onClose={() => setDeletingQuestion(null)}
        onConfirm={confirmDelete}
        title="Excluir Pergunta?"
        message="Tem certeza que deseja excluir esta pergunta?"
      />

      <Card className="lg:col-span-1 h-fit sticky top-24 border-t-4 border-blue-600">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">{editingId ? 'Editar Pergunta' : 'Nova Pergunta'}</h3>
        <form onSubmit={handleSave} className="space-y-4">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Semana</label>
            <select value={week} onChange={(e) => setWeek(e.target.value)} className="w-full px-3 py-2 border rounded-md">
              {[1, 2, 3, 4, 5, 6, 7].map(num => <option key={num} value={num}>Semana {num}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pergunta</label>
            <textarea className="w-full px-3 py-2 border rounded-md" rows="3" value={newQ} onChange={(e) => setNewQ(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resposta</label>
            <textarea className="w-full px-3 py-2 border rounded-md" rows="5" value={newA} onChange={(e) => setNewA(e.target.value)} required />
          </div>
          <div className="flex gap-2">
             {editingId && <Button onClick={resetForm} variant="secondary" className="flex-1">Cancelar</Button>}
            <Button type="submit" className="flex-1" disabled={isSubmitting}>{isSubmitting ? 'Salvando...' : (editingId ? 'Salvar' : 'Cadastrar')}</Button>
          </div>
        </form>
      </Card>

      <div className="lg:col-span-2 space-y-4">
        <h3 className="text-lg font-bold mb-2">Perguntas Cadastradas ({questions.length})</h3>
        {questions.length === 0 ? (
          <p className="text-gray-500 italic">Nenhuma pergunta cadastrada.</p>
        ) : (
          questions.map((item) => (
            <Card key={item.id} className={`relative group transition-all ${editingId === item.id ? 'ring-2 ring-orange-400 bg-orange-50' : ''}`}>
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => startEdit(item)} className="p-1 text-gray-400 hover:text-blue-600 bg-white rounded-md shadow-sm border border-gray-100"><Pencil size={18} /></button>
                <button onClick={() => setDeletingQuestion(item)} className="p-1 text-gray-400 hover:text-red-500 bg-white rounded-md shadow-sm border border-gray-100"><Trash2 size={18} /></button>
              </div>
              <div className="flex gap-2 mb-2">
                <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 uppercase">{item.subject || 'Geral'}</span>
                <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-600 uppercase flex items-center gap-1">Semana {item.week || 1}</span>
              </div>
              <h4 className="font-semibold text-blue-800 mb-2 pr-16">{item.question}</h4>
              <p className="text-gray-600 whitespace-pre-line text-sm bg-white/50 p-3 rounded">{item.answer}</p>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// --- Manage Users ---
function ManageUsers() {
  const [appUsers, setAppUsers] = useState([]);
  const [deletingUser, setDeletingUser] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'app_users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedUsers = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      const sortedUsers = fetchedUsers.sort((a, b) => {
        const isPendingA = a.status === 'pending';
        const isPendingB = b.status === 'pending';
        if (isPendingA && !isPendingB) return -1;
        if (!isPendingA && isPendingB) return 1;
        const nameA = a.name || '';
        const nameB = b.name || '';
        return nameA.localeCompare(nameB, 'pt-BR', { sensitivity: 'base' });
      });
      setAppUsers(sortedUsers);
    }, (err) => console.error("Erro ao ler usuários", err));
    return () => unsubscribe();
  }, []);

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
      <h3 className="text-lg font-bold mb-6">Controle de Acesso e Monitoramento</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b text-gray-500 text-sm">
              <th className="py-3 px-2">Usuário</th>
              <th className="py-3 px-2">Matérias</th>
              <th className="py-3 px-2 text-center">Score</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {appUsers.map((u) => (
              <tr key={u.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-2"><div className="font-medium text-gray-900">{u.name}</div></td>
                <td className="py-3 px-2 text-sm text-gray-700">{u.requestedSubjects?.length || 0} selecionadas</td>
                <td className="py-3 px-2 text-center"><span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-yellow-100 text-yellow-800 font-bold text-xs">{u.score || 0}</span></td>
                <td className="py-3 px-2"><span className={`px-2 py-1 rounded-full text-xs font-bold ${u.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{u.status === 'approved' ? 'Aprovado' : 'Pendente'}</span></td>
                <td className="py-3 px-2 text-right">
                    <button onClick={() => toggleStatus(u)} className={`p-2 rounded mr-2 ${u.status === 'approved' ? 'text-red-600' : 'text-green-600'}`}>{u.status === 'approved' ? <XCircle size={20} /> : <CheckCircle size={20} />}</button>
                    <button onClick={() => setDeletingUser(u)} className="p-2 rounded text-red-400 hover:text-red-600"><Trash2 size={20} /></button>
                </td>
              </tr>
            ))}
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
    const subjectsRef = collection(db, 'artifacts', appId, 'public', 'data', 'subjects');
    const questionsRef = collection(db, 'artifacts', appId, 'public', 'data', 'questions');
    let manualSubjects = [];
    let questionSubjects = [];

    const updateList = () => {
      const combined = [...new Set([...manualSubjects, ...questionSubjects])]
        .filter(s => s && s.trim().length > 0)
        .sort((a, b) => a.localeCompare(b));
      setAvailableSubjects(combined);
    };
    const unsub1 = onSnapshot(query(subjectsRef, orderBy('name')), (snap) => {
      manualSubjects = snap.docs.map(d => d.data().name);
      updateList();
    });
    const unsub2 = onSnapshot(questionsRef, (snap) => {
      questionSubjects = snap.docs.map(d => d.data().subject);
      updateList();
    });
    return () => { unsub1(); unsub2(); };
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

  if (status === 'checking') return <div className="text-center py-10"><Loader2 className="animate-spin mx-auto text-blue-600" /> Verificando acesso...</div>;

  if (status === 'not_found') {
    return (
      <div className="max-w-xl mx-auto mt-10">
        <Card>
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold">Matrícula</h2>
            <p className="text-gray-500 text-sm">Preencha seus dados e escolha as matérias.</p>
          </div>
          <form onSubmit={handleRegister} className="space-y-6">
            <Input label="Nome Completo" value={registrationName} onChange={(e) => setRegistrationName(e.target.value)} required />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Matérias</label>
              <div className="border rounded-md p-4 max-h-60 overflow-y-auto space-y-2 bg-gray-50">
                  {availableSubjects.map(subj => (
                    <label key={subj} className="flex items-center gap-3 p-2 bg-white rounded border border-gray-100 cursor-pointer">
                      <input type="checkbox" checked={selectedSubjects.includes(subj)} onChange={() => handleSubjectToggle(subj)} className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-700 font-medium">{subj}</span>
                    </label>
                  ))}
              </div>
            </div>
            <Button type="submit" className="w-full text-lg py-3">Solicitar Matrícula</Button>
          </form>
        </Card>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="max-w-md mx-auto mt-10">
        <Card className="text-center py-10">
          <AlertCircle size={48} className="mx-auto text-yellow-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Matrícula em Análise</h2>
          <div className="bg-yellow-50 text-yellow-800 text-sm p-4 rounded-md mt-4">Aguarde a liberação do administrador.</div>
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
  const [questions, setQuestions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);
   
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [queryText, setQueryText] = useState('');
   
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestionForm, setSuggestionForm] = useState({ question: '', answer: '' });
  const [isSendingSuggestion, setIsSendingSuggestion] = useState(false);
  const [votedQuestions, setVotedQuestions] = useState({});

  const safeUserId = (userId && typeof userId === 'string') ? userId : '????';
  const safeUserName = userName || 'Visitante';
  const watermarkText = `${safeUserName} - ${safeUserId.slice(0, 8)}`;

  const handleBack = () => {
    if (selectedWeek) {
        setSelectedWeek(null);
    } else if (selectedSubject) {
        setSelectedSubject(null);
        setQueryText('');
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'questions'), orderBy('question', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setQuestions(data);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!userId) return; 
    const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', userId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setFavorites(data.favorites || []);
      }
    });
    return () => unsub();
  }, [userId]);

  useEffect(() => {
    const storedHistory = safeLocalStorageGet('kb_search_history') || [];
    setHistory(Array.isArray(storedHistory) ? storedHistory : []);
  }, []);

  const uniqueSubjects = useMemo(() => {
    const safeAllowed = Array.isArray(allowedSubjects) ? allowedSubjects : [];
    if (safeAllowed.length > 0) return [...safeAllowed].filter(s => s && typeof s === 'string').sort();
    const allSubjectsInQuestions = questions.map(q => q.subject).filter(Boolean);
    return [...new Set(allSubjectsInQuestions)].sort();
  }, [questions, allowedSubjects]);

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
    } catch (e) {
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
        answer: suggestionForm.answer,
        submittedBy: userId,
        createdAt: serverTimestamp(),
        status: 'pending'
      });
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', userId), { score: increment(1) });
      alert("Questão enviada! Você ganhou +1 ponto.");
      setIsSuggesting(false);
      setSuggestionForm({ question: '', answer: '' });
    } catch (error) { alert("Erro ao enviar."); } finally { setIsSendingSuggestion(false); }
  };

  if (!selectedSubject) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto relative z-10">
        <Watermark text={watermarkText} />
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
               Olá, {safeUserName}
               <span className="text-sm bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm border border-yellow-200">
                 <Trophy size={14} className="fill-yellow-600 text-yellow-700" />
                 <span className="font-bold">{userScore || 0}</span> <span className="hidden sm:inline">Pontos</span>
               </span>
            </h2>
            <p className="text-gray-500 mt-1">
              {queryText.trim() ? "Resultados:" : "Matérias liberadas para você:"}
            </p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={24} />
          <input 
            type="text"
            className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
            placeholder="Pesquise nas suas matérias..."
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
          />
        </div>

        {!queryText.trim() && history.length > 0 && (
          <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <History size={16} /> Recentes
                </h3>
                <div className="flex flex-wrap gap-2">
                  {history.map((hist, idx) => (
                    uniqueSubjects.includes(hist) && (
                      <button key={idx} onClick={() => handleSubjectClick(hist)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors text-sm">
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
              className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 cursor-pointer transition-all flex justify-between items-center group select-none relative z-10"
            >
              <div className="flex items-center gap-3">
                <div className="bg-blue-50 p-3 rounded-lg text-blue-600 group-hover:bg-blue-100 transition-colors">
                  <GraduationCap size={24} />
                </div>
                <h3 className="font-semibold text-lg text-gray-800">{subject}</h3>
              </div>
              <button onClick={(e) => toggleFavorite(subject, e)} className="text-gray-300 hover:text-yellow-500 transition-colors p-2">
                <Star size={24} className={favorites.includes(subject) ? "text-yellow-500 fill-yellow-500" : ""} />
              </button>
            </div>
          ))}
          {filteredSubjects.length === 0 && (
            <div className="col-span-full text-center py-16 bg-white rounded-xl border border-dashed border-gray-200 relative z-10">
               <p className="text-gray-500 max-w-sm mx-auto">Nenhuma matéria encontrada ou liberada.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (selectedSubject && !selectedWeek) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 relative z-10">
        <Watermark text={watermarkText} />
        
        <div className="flex justify-between items-center mb-4">
            <button onClick={handleBack} className="flex items-center text-gray-500 hover:text-blue-600 transition-colors">
                <ChevronLeft size={20} /> Voltar para Matérias
            </button>
            <div className="text-sm bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm border border-yellow-200">
                 <Trophy size={14} className="fill-yellow-600 text-yellow-700" />
                 <span className="font-bold">{userScore || 0}</span>
            </div>
        </div>

        <div className="bg-blue-600 text-white p-8 rounded-xl shadow-lg mb-8 relative overflow-hidden">
           <div className="relative z-10">
             <h2 className="text-3xl font-bold mb-2">{selectedSubject}</h2>
             <p className="opacity-90">Selecione a semana para visualizar o conteúdo.</p>
           </div>
           <div className="absolute top-0 right-0 p-4 opacity-10 text-white font-bold text-4xl transform rotate-12 select-none pointer-events-none">
             {safeUserId.slice(0,4)}
           </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6, 7].map(week => (
             <button
               key={week}
               onClick={() => {
                   setSelectedWeek(String(week));
                   try {
                     window.history.pushState({ page: 'questions-list' }, '');
                   } catch(e) {}
                   window.scrollTo({ top: 0, behavior: 'smooth' });
               }}
               className="bg-white p-6 rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-lg transition-all text-left flex flex-col gap-4 group relative z-10"
             >
               <div className="flex justify-between items-start">
                 <div className="bg-gray-50 p-3 rounded-lg text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                   <Calendar size={24} />
                 </div>
                 <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Semana {week}</span>
               </div>
               <span className="font-bold text-lg text-gray-800 group-hover:text-blue-700">Acessar Conteúdo</span>
             </button>
          ))}
        </div>
      </div>
    );
  }

  if (selectedSubject && selectedWeek) {
    const weekQuestions = questions.filter(q => 
      q.subject === selectedSubject && String(q.week || '1') === String(selectedWeek)
    );

    return (
      <div className="max-w-3xl mx-auto space-y-6 relative z-10">
        <Watermark text={watermarkText} />

        {isSuggesting && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <Card className="max-w-lg w-full relative">
              <button onClick={() => setIsSuggesting(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={24} /></button>
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><FileQuestion className="text-blue-600" /> Nova Questão</h3>
              <form onSubmit={handleSuggest} className="space-y-4">
                <div className="bg-gray-50 p-3 rounded border border-gray-200 text-sm text-gray-600 mb-2"><strong>Contexto:</strong> {selectedSubject} - Semana {selectedWeek}</div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Pergunta</label><textarea className="w-full px-3 py-2 border rounded-md" rows="3" value={suggestionForm.question} onChange={(e) => setSuggestionForm({...suggestionForm, question: e.target.value})} required /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Resposta</label><textarea className="w-full px-3 py-2 border rounded-md" rows="4" value={suggestionForm.answer} onChange={(e) => setSuggestionForm({...suggestionForm, answer: e.target.value})} required /></div>
                <div className="flex gap-2 pt-2">
                  <Button variant="secondary" onClick={() => setIsSuggesting(false)} className="flex-1">Cancelar</Button>
                  <Button type="submit" className="flex-1" disabled={isSendingSuggestion}>{isSendingSuggestion ? <Loader2 className="animate-spin" /> : <><Send size={16} /> Enviar</>}</Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-4">
                    <button onClick={handleBack} className="flex items-center text-gray-500 hover:text-blue-600 transition-colors">
                        <ChevronLeft size={20} /> Voltar
                    </button>
                    <div className="h-6 w-px bg-gray-300"></div>
                    <span className="text-gray-500 font-medium">{selectedSubject}</span>
                    <span className="text-gray-300">/</span>
                    <span className="font-bold text-blue-600">Semana {selectedWeek}</span>
                </div>
                <div className="text-sm bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm border border-yellow-200">
                    <Trophy size={14} className="fill-yellow-600 text-yellow-700" />
                    <span className="font-bold">{userScore || 0}</span>
                </div>
            </div>

            <div className="flex justify-end">
                <Button onClick={() => setIsSuggesting(true)} className="shadow-md bg-blue-600 text-white hover:bg-blue-700 text-sm py-1.5 border-none"><Plus size={16} /> Contribuir com Questão</Button>
            </div>
        </div>

        {weekQuestions.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm relative z-10">
            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400"><FolderOpen size={32} /></div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Sem Conteúdo</h3>
            <p className="text-gray-500">Nenhuma pergunta cadastrada para esta semana.</p>
            <p className="text-sm text-blue-500 mt-2 cursor-pointer hover:underline" onClick={() => setIsSuggesting(true)}>Seja o primeiro a adicionar uma questão!</p>
          </div>
        ) : (
          <div className="space-y-4">
             {weekQuestions.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow select-none print:hidden relative overflow-hidden" onContextMenu={(e) => {e.preventDefault();}}>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-start gap-2 relative z-10"><span className="text-blue-500 select-none font-bold">P:</span> {item.question}</h3>
                  <div className="mt-3 text-gray-800 text-lg leading-relaxed pl-4 border-l-4 border-blue-500 bg-blue-50/30 p-4 rounded-r relative z-10"><span className="font-bold text-blue-900 block mb-1">Resposta:</span>{item.answer}</div>
                  <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
                      <span className="text-sm text-gray-500 font-medium flex items-center gap-2"><MessageCircle size={16} /> A resposta está correta?</span>
                      {votedQuestions[item.id] ? (
                          <div className="text-sm text-green-600 font-bold bg-green-50 px-3 py-1 rounded-full animate-in fade-in">Obrigado pelo seu feedback!</div>
                      ) : (
                         <div className="flex gap-2">
                             <button onClick={() => handleVote(item.id, 'yes')} className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition-all text-sm font-medium"><ThumbsUp size={14} /> Sim</button>
                             <button onClick={() => handleVote(item.id, 'no')} className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-all text-sm font-medium"><ThumbsDown size={14} /> Não</button>
                         </div>
                      )}
                  </div>
                </div>
             ))}
          </div>
        )}
      </div>
    );
  }

  return null;
}