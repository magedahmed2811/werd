
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HashRouter, Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { FilterRules, AnalysisResult } from './types';
import { analyzePostFromUrl } from './services/geminiService';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer 
} from 'recharts';

/** 
 * رابط شعار الشركة المعتمد (الورداني)
 */
const LOGO_URL = "https://i.ibb.co/Zwdwvz1/dcd0db03-0f50-4d60-b396-cdaf4f1b9a28.jpg"; 

const CompanyLogo = () => (
  <div className="w-28 h-28 md:w-40 md:h-40 bg-white rounded-3xl flex items-center justify-center shadow-2xl border-b-4 border-red-600 animate-float overflow-hidden p-2 transition-transform hover:scale-105">
    <img 
      src={LOGO_URL} 
      alt="شعار الورداني"
      className="max-w-full max-h-full object-contain"
      onError={(e) => {
        e.currentTarget.style.display = 'none';
        const parent = e.currentTarget.parentElement;
        if (parent) {
          parent.innerHTML = `
            <div class="flex flex-col items-center">
              <span class="text-red-600 font-black text-3xl">EFC</span>
              <span class="text-[8px] text-slate-400 font-bold mt-1">Logo Error</span>
            </div>
          `;
        }
      }}
    />
  </div>
);

const App: React.FC = () => {
  const [postUrl, setPostUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [sources, setSources] = useState<any[]>([]);
  const [rules, setRules] = useState<FilterRules>({
    matchPrediction: '',
    mentionsCount: 3,
    mustLike: true,
    keywords: []
  });

  return (
    <HashRouter>
      <div className="min-h-screen bg-[#fcfcfc] text-slate-900 pb-10">
        <header className="bg-gradient-to-br from-[#000000] via-[#4a0404] to-[#b91c1c] text-white pt-10 pb-24 px-4 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl -mr-48 -mt-48 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-900/20 rounded-full blur-3xl -ml-32 -mb-32"></div>
          
          <div className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center">
            <CompanyLogo />
            <h1 className="text-2xl md:text-5xl font-black mt-8 mb-3 tracking-tight leading-tight px-4 drop-shadow-md">
              أداة فرز وسحب الفائزين
            </h1>
            <div className="h-2 w-32 bg-red-600 rounded-full mb-4 shadow-lg shadow-red-500/50"></div>
            <p className="text-red-100 text-sm md:text-xl font-medium opacity-95 max-w-[300px] md:max-w-none mx-auto leading-relaxed italic">
              الشركة المصرية الفرنسية للكابلات (الورداني)
            </p>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 -mt-16 relative z-20">
          <Routes>
            <Route path="/" element={
              <SetupView 
                postUrl={postUrl} setPostUrl={setPostUrl} 
                rules={rules} setRules={setRules}
                setIsProcessing={setIsProcessing}
                setResults={setResults}
                setSources={setSources}
              />
            } />
            <Route path="/processing" element={
              isProcessing ? <LoadingView /> : <Navigate to="/" />
            } />
            <Route path="/results" element={
              results.length > 0 ? (
                <ResultsView 
                  results={results} 
                  sources={sources} 
                  rules={rules}
                  originalPostUrl={postUrl}
                />
              ) : <Navigate to="/" />
            } />
          </Routes>
        </main>

        <footer className="mt-16 py-12 text-center border-t border-slate-200 bg-white">
          <div className="max-w-md mx-auto px-6">
            <div className="flex justify-center mb-6 grayscale opacity-40 hover:opacity-100 hover:grayscale-0 transition-all cursor-pointer">
               <img src={LOGO_URL} alt="Footer Logo" className="h-10 w-auto object-contain" />
            </div>
            <p className="font-black text-[#b91c1c] text-base mb-1">الشركة المصرية الفرنسية للكابلات (الورداني)</p>
            <p className="text-slate-400 text-xs mb-6">فخر الصناعة المصرية - جودة عالمية</p>
            <div className="flex justify-center gap-6">
               <span className="px-4 py-1 bg-slate-50 border border-slate-100 rounded-full text-[10px] font-bold text-slate-500">ISO 9001</span>
               <span className="px-4 py-1 bg-slate-50 border border-slate-100 rounded-full text-[10px] font-bold text-slate-500">CE Certified</span>
            </div>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
};

const SetupView = ({ postUrl, setPostUrl, rules, setRules, setIsProcessing, setResults, setSources }: any) => {
  const navigate = useNavigate();
  const [localError, setLocalError] = useState('');

  const handleStart = async () => {
    if (!postUrl.trim() || !postUrl.includes('facebook.com')) {
      setLocalError('يرجى إدخال رابط فيسبوك صحيح للمنشور');
      return;
    }
    if (!rules.matchPrediction.trim()) {
      setLocalError('يرجى كتابة التوقع المطلوب للمباراة');
      return;
    }
    
    setLocalError('');
    setIsProcessing(true);
    navigate('/processing');

    try {
      const response = await analyzePostFromUrl(postUrl, rules);
      setResults(response.results);
      setSources(response.sources);
      setIsProcessing(false);
      navigate('/results');
    } catch (error: any) {
      setIsProcessing(false);
      setLocalError('حدث خطأ أثناء الفحص، يرجى التأكد من أن المنشور عام (Public)');
      navigate('/');
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-2xl p-6 md:p-12 border border-slate-50 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col gap-8">
        <div className="space-y-3">
          <label className="text-base font-black text-slate-800 flex items-center gap-2">
            <span className="bg-red-600 p-2 rounded-xl text-white shadow-lg shadow-red-200">🔗</span> رابط منشور المسابقة
          </label>
          <input 
            type="text"
            value={postUrl}
            onChange={(e) => setPostUrl(e.target.value)}
            placeholder="ضع رابط المنشور هنا..."
            className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-red-600 focus:bg-white transition-all outline-none font-bold text-red-600 text-sm shadow-inner"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">التوقع الصحيح للمباراة</label>
            <input 
              type="text"
              value={rules.matchPrediction}
              onChange={(e) => setRules({...rules, matchPrediction: e.target.value})}
              placeholder="مثال: 2 - 1 لصالح مصر"
              className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-200 focus:border-red-500 outline-none font-black text-sm"
            />
          </div>
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 flex justify-between uppercase tracking-widest">
              <span>عدد المنشن المطلوب</span>
              <span className="text-red-600 font-black">{rules.mentionsCount}</span>
            </label>
            <input 
              type="range" min="0" max="10"
              value={rules.mentionsCount}
              onChange={(e) => setRules({...rules, mentionsCount: parseInt(e.target.value)})}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-600 mt-4"
            />
          </div>
        </div>

        <label className="p-6 bg-slate-50/50 rounded-2xl border border-slate-200 flex items-center gap-5 cursor-pointer hover:bg-red-50/50 transition-all group">
          <input 
            type="checkbox" 
            checked={rules.mustLike} 
            onChange={(e) => setRules({...rules, mustLike: e.target.checked})} 
            className="w-7 h-7 rounded-lg accent-red-600 cursor-pointer shadow-sm"
          />
          <div className="flex flex-col">
            <span className="text-base font-black text-slate-800 group-hover:text-red-700 transition-colors">تفعيل فلتر المتفاعلين</span>
            <span className="text-xs font-medium text-slate-400 mt-0.5">سيتم استبعاد الحسابات غير المتفاعلة (لايك وشير)</span>
          </div>
        </label>

        {localError && (
          <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-center font-black text-xs animate-pulse">
            ⚠️ {localError}
          </div>
        )}

        <button 
          onClick={handleStart}
          className="w-full py-6 bg-[#b91c1c] hover:bg-black text-white rounded-2xl md:rounded-3xl font-black text-xl md:text-2xl shadow-2xl shadow-red-200 transition-all active:scale-95 flex items-center justify-center gap-4 group"
        >
          <span className="group-hover:rotate-12 transition-transform">🎯</span> ابدأ الفحص الذكي للتعليقات
        </button>
      </div>
    </div>
  );
};

const LoadingView = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = ["جاري الاتصال بفيسبوك...", "استخراج التعليقات...", "تحليل التوقعات بالذكاء الاصطناعي...", "التحقق من صحة المنشن...", "تجهيز قائمة الشرف..."];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep(s => (s < steps.length - 1 ? s + 1 : s));
    }, 600); 
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white p-16 md:p-24 rounded-[3rem] shadow-2xl text-center border border-red-50 animate-in fade-in zoom-in duration-500">
      <div className="flex justify-center mb-12">
        <div className="relative">
          <div className="w-28 h-28 border-[10px] border-slate-100 border-t-red-600 rounded-full animate-spin shadow-inner"></div>
          <div className="absolute inset-0 flex items-center justify-center font-black text-red-600 text-2xl tracking-tighter">EFC</div>
        </div>
      </div>
      <h3 className="text-2xl md:text-4xl font-black mb-5 text-slate-800 tracking-tight">{steps[currentStep]}</h3>
      <p className="text-slate-400 text-sm md:text-xl font-medium max-w-md mx-auto leading-relaxed">تتم عملية الفرز باستخدام محرك بحث جوجل لضمان الشفافية الكاملة.</p>
    </div>
  );
};

const ResultsView = ({ results, sources, rules, originalPostUrl }: any) => {
  const navigate = useNavigate();
  const [numWinnersToDraw, setNumWinnersToDraw] = useState(1);
  const [finalSelectedWinners, setFinalSelectedWinners] = useState<AnalysisResult[]>([]);
  const [showDrawSection, setShowDrawSection] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [shufflingName, setShufflingName] = useState<string>('');
  const drawRef = useRef<HTMLDivElement>(null);

  const eligibleParticipants = useMemo(() => results.filter((r: any) => r.isWinner), [results]);
  const winnersCount = eligibleParticipants.length;

  const handleDraw = () => {
    if (winnersCount === 0 || isDrawing) return;
    setIsDrawing(true);
    setFinalSelectedWinners([]);
    
    let count = 0;
    const maxCycles = 12; 
    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * winnersCount);
      setShufflingName(eligibleParticipants[randomIdx].userName);
      count++;
      
      if (count >= maxCycles) {
        clearInterval(interval);
        const shuffled = [...eligibleParticipants].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, Math.min(numWinnersToDraw, shuffled.length));
        setFinalSelectedWinners(selected);
        setIsDrawing(false);
        setShufflingName('');
        setTimeout(() => drawRef.current?.scrollIntoView({ behavior: 'smooth' }), 300);
      }
    }, 70); 
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-10 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/95 backdrop-blur-xl p-5 md:p-8 rounded-3xl border-b-4 border-red-600 shadow-2xl sticky top-4 z-40 gap-4">
        <div className="flex gap-2 w-full md:w-auto">
          <button onClick={() => navigate('/')} className="flex-1 md:flex-none px-10 py-3 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
            <span>⬅️</span> عودة للرئيسية
          </button>
        </div>
        <div className="px-10 py-3 bg-red-600 text-white rounded-2xl font-black text-base shadow-xl shadow-red-100 flex items-center gap-3">
          <span className="w-3 h-3 bg-white rounded-full animate-ping"></span>
          تم حصر {winnersCount} متأهل للسحب
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-red-50">
            <h3 className="font-black text-xl text-center mb-8 text-slate-800">تحليل المشاركات</h3>
            <div className="h-64 mb-8">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={[
                      { name: 'مطابق', value: winnersCount },
                      { name: 'مستبعد', value: results.length - winnersCount }
                    ]} 
                    innerRadius={65} outerRadius={85} paddingAngle={10} dataKey="value"
                  >
                    <Cell fill="#b91c1c" />
                    <Cell fill="#f1f5f9" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
               <div className="flex justify-between items-center p-5 bg-red-50 rounded-2xl border border-red-100">
                  <span className="text-sm font-black text-red-700">المؤهلين رسمياً</span>
                  <span className="text-2xl font-black text-red-600">{winnersCount}</span>
               </div>
               <div className="flex justify-between items-center p-5 bg-slate-50 rounded-2xl">
                  <span className="text-xs font-bold text-slate-400 uppercase">إجمالي التعليقات</span>
                  <span className="text-xl font-black text-slate-600">{results.length}</span>
               </div>
            </div>
          </div>

          {winnersCount > 0 && !showDrawSection && (
            <button 
              onClick={() => { setShowDrawSection(true); setTimeout(() => drawRef.current?.scrollIntoView({ behavior: 'smooth' }), 100); }}
              className="w-full py-8 bg-[#000000] hover:bg-red-700 text-white rounded-[2.5rem] font-black text-2xl shadow-3xl animate-bounce transition-all transform hover:scale-105"
            >
              🎲 انتقل للسحب النهائي
            </button>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-2xl font-black text-slate-800 px-4 border-r-4 border-red-600">سجل المشاركات المفلترة</h3>
          <div className="grid gap-6">
            {results.map((res: any, i: number) => (
              <div key={i} className={`bg-white p-7 rounded-[2rem] shadow-sm border-r-[10px] transition-all hover:shadow-md relative group ${
                res.isWinner ? 'border-red-600' : 'border-slate-200 opacity-60 grayscale-[0.5]'
              }`}>
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <h4 className="text-lg font-black text-slate-900 group-hover:text-red-700 transition-colors">{res.userName}</h4>
                    <p className="text-slate-500 text-sm italic mt-2 line-clamp-2 leading-relaxed">"{res.commentText}"</p>
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                    res.isWinner ? 'bg-red-100 text-red-700 shadow-sm' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {res.isWinner ? 'مؤهل للسحب' : 'غير مطابق'}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-5 border-t border-slate-50">
                  <div className="text-[10px] font-black text-slate-600 bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">
                    <span className="opacity-50">توقعه:</span> {res.predictionExtracted || 'لا يوجد'}
                  </div>
                  <div className="text-[10px] font-black text-slate-600 bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">
                    <span className="opacity-50">منشن:</span> {res.mentionsDetected} أشخاص
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showDrawSection && (
        <div ref={drawRef} className="bg-gradient-to-br from-[#000000] via-[#450a0a] to-[#1a1a1a] p-12 md:p-20 rounded-[3rem] md:rounded-[4rem] shadow-4xl text-white animate-in zoom-in duration-500 border border-white/5 mt-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full pointer-events-none opacity-10">
            <div className="absolute top-10 left-10 w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
            <div className="absolute bottom-10 right-10 w-4 h-4 bg-red-500 rounded-full animate-ping delay-75"></div>
          </div>

          <div className="flex flex-col items-center text-center gap-10">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-6xl font-black text-red-600 leading-tight">سحب الفائزين العشوائي</h2>
              <p className="text-slate-300 text-base md:text-xl font-medium max-w-lg mx-auto opacity-80 leading-relaxed">
                سيتم اختيار الفائزين من القائمة المؤهلة بكل شفافية ونزاهة.
              </p>
            </div>
            
            <div className="bg-white/5 p-10 rounded-[3rem] border border-white/10 w-full max-w-md backdrop-blur-2xl shadow-inner">
              <div className="mb-10 space-y-4">
                <label className="text-[10px] font-black uppercase opacity-50 tracking-[0.3em]">حدد عدد الفائزين المطلوب</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="number" min="1" max={winnersCount} 
                    value={numWinnersToDraw} 
                    onChange={(e) => setNumWinnersToDraw(parseInt(e.target.value) || 1)} 
                    className="flex-1 p-5 bg-white text-black rounded-2xl font-black text-center text-2xl outline-none focus:ring-4 ring-red-600/50 transition-all shadow-2xl" 
                  />
                  <div className="text-xs font-bold text-red-500 bg-red-500/10 px-4 py-2 rounded-xl">من أصل {winnersCount}</div>
                </div>
              </div>

              <div className="h-32 flex flex-col items-center justify-center bg-black/40 rounded-3xl border border-white/5 mb-10 overflow-hidden relative shadow-inner">
                {isDrawing ? (
                   <div className="flex flex-col items-center">
                      <span className="text-2xl md:text-4xl font-black text-red-500 animate-pulse tracking-tight">{shufflingName}</span>
                      <span className="text-[9px] text-white/30 font-bold mt-2 uppercase tracking-[0.4em]">Randomizing...</span>
                   </div>
                ) : (
                  <span className={`text-xl font-bold ${finalSelectedWinners.length > 0 ? 'text-green-500' : 'text-slate-500 italic'}`}>
                    {finalSelectedWinners.length > 0 ? 'تم اختيار الفائزين بنجاح ✨' : 'اضغط على الزر أدناه للبدء'}
                  </span>
                )}
              </div>

              <button 
                onClick={handleDraw} disabled={isDrawing || winnersCount===0}
                className={`w-full py-6 rounded-3xl font-black text-2xl shadow-2xl transition-all active:scale-95 ${isDrawing ? 'bg-slate-800 text-slate-500' : 'bg-red-600 hover:bg-white hover:text-red-700 shadow-red-500/20'}`}
              >
                {isDrawing ? 'جاري اختيار الأسماء...' : '🎲 إجراء القرعة الآن'}
              </button>
            </div>

            {finalSelectedWinners.length > 0 && !isDrawing && (
              <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 w-full animate-in slide-in-from-bottom-12 duration-1000">
                {finalSelectedWinners.map((winner, i) => (
                  <div key={i} className="bg-white p-10 rounded-[3.5rem] text-center shadow-3xl border-b-[20px] border-red-600 flex flex-col items-center group transition-all hover:-translate-y-4">
                    <div className="text-6xl mb-6 relative">
                      <span className="relative z-10">🏆</span>
                      <div className="absolute inset-0 bg-yellow-400 blur-2xl opacity-20 group-hover:opacity-50 transition-opacity"></div>
                    </div>
                    <h4 className="text-2xl font-black text-slate-900 mb-2 truncate w-full">{winner.userName}</h4>
                    <p className="text-slate-400 text-xs italic mb-8 line-clamp-2 h-10">"{winner.commentText}"</p>
                    
                    <a 
                      href={winner.commentUrl || originalPostUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      className="w-full py-5 bg-[#000000] text-white rounded-2xl font-black text-xs hover:bg-red-700 shadow-xl flex items-center justify-center gap-3 transition-colors group/btn"
                    >
                      <span className="group-hover/btn:scale-125 transition-transform">💬</span> 
                      الرد على تعليق الفائز
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
