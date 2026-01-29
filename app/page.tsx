"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [lang, setLang] = useState<"fr" | "ar">("fr");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [formData, setFormData] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  // YOUR HARDCODED CONFIGURATION
  const WHATSAPP_NUMBER = "212693385830"; 
  const LOGO_URL = "https://iili.io/fSDUxI9.md.png";

  useEffect(() => { setIsClient(true); }, []);

  const t = {
    fr: {
      subtitle: "DIAGNOSTIC DERMATOLOGIQUE",
      headline_1: "Comprendre votre peau",
      headline_2: "Pour mieux la traiter",
      desc: "Une analyse experte pour identifier vos besoins et recevoir votre routine médicale personnalisée.",
      form_title: "VOTRE PROFIL PEAU",
      name: "Nom & Prénom",
      age: "Votre Age",
      phone: "Numéro WhatsApp",
      skin: "Type de Peau",
      problem: "Problème Principal",
      duration: "Depuis quand ?",
      history: "Routine Actuelle",
      btn_analyze: "LANCER MON DIAGNOSTIC",
      btn_loading: "Traitement en cours...",
      result_title: "Bilan pour",
      diagnosis_title: "L'Analyse de l'Expert",
      routine_title: "Protocole de Soin",
      local_tip: "Conseil Ait Melloul",
      cta_title: "Ce diagnostic n'est que la première étape...",
      cta_desc: "L'IA a identifié le problème, mais pour guérir votre peau, Asmae doit valider votre cas. Discutez en privé sur WhatsApp pour recevoir votre traitement médical sur-mesure.",
      cta_btn: "CONTINUER MA CONSULTATION WHATSAPP",
      visit_title: "Expertise en Officine",
      visit_desc: "Besoin de voir un expert ? Passez nous voir.",
      visit_btn: "ITINÉRAIRE GOOGLE MAPS",
      restart: "Refaire une analyse",
      skin_opts: ["Peau Grasse / Acnéique", "Peau Sèche / Déshydratée", "Peau Mixte", "Peau Sensible / Rougeurs", "Peau Normale"],
      is_rtl: false
    },
    ar: {
      subtitle: "تشخيص طبي تجميلي",
      headline_1: "فهمي بشرتك مزيان",
      headline_2: "باش تعالجيها مزيان",
      desc: "تحليل احترافي باش تعرفي المشكل ديالك وتاخدي الدوا والمنتوجات اللي غاتهنيك.",
      form_title: "ملف البشرة",
      name: "الاسم الكامل",
      age: "السن ديالك",
      phone: "رقم الواتساب",
      skin: "نوع البشرة",
      problem: "شنو المشكل بالضبط؟",
      duration: "من إمتى؟",
      history: "شنو كتستعملي دابا؟",
      btn_analyze: "بدء التشخيص",
      btn_loading: "جاري التحليل...",
      result_title: "تقرير لـ",
      diagnosis_title: "تحليل الخبيرة",
      routine_title: "الروتين المقترح",
      local_tip: "نصيحة أيت ملول",
      cta_title: "هاد التشخيص هو غير الخطوة الأولى...",
      cta_desc: "الذكاء الاصطناعي عرف المشكل، ولكن باش تهناي منو بمرة، دوزي عندي للواتساب (Privé) باش نعطيك العلاج والحل النهائي.",
      cta_btn: "كملي الاستشارة ف الواتساب",
      visit_title: "زيارة البارافارماسي",
      visit_desc: "مرحبا بيك عندنا ف أيت ملول.",
      visit_btn: "خريطة الوصول",
      restart: "تشخيص جديد",
      skin_opts: ["بشرة دهنية / فيها الحبوب", "بشرة جافة / كتنشف", "بشرة مختلطة", "بشرة حساسة / كتحمار", "بشرة عادية"],
      is_rtl: true
    }
  };
  const txt = t[lang];

  async function handleSubmit(e: any) {
    e.preventDefault();
    setLoading(true);

    const currentData = {
      name: e.target.pName.value,
      phone: e.target.phone.value,
      skinType: e.target.skinType.value,
      problem: e.target.problem.value,
      duration: e.target.duration.value,
      history: e.target.history.value,
      age: e.target.age.value,
      lang: lang
    };
    setFormData(currentData);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        body: JSON.stringify(currentData),
      });
      const json = await res.json();
      setResult({ ...json, name: currentData.name });
    } catch (error) {
       console.error("Submission Error", error);
    }
    setLoading(false);
  }

  const getWhatsAppLink = () => {
    if (!result || !formData) return `https://wa.me/${WHATSAPP_NUMBER}`;
    
    // STRICT FORMATTING: Ensures the message is clean and readable
    const reportFr = `
📋 *DOSSIER PATIENT - TAWJA*
👤 *Nom:* ${formData.name} (${formData.age} ans)
📱 *Tel:* ${formData.phone}

🔍 *DIAGNOSTIC:*
*Peau:* ${formData.skinType}
*Problème:* ${formData.problem}
*Durée:* ${formData.duration}
*Routine:* ${formData.history}

🤖 *AVIS IA:*
"${result.summary}"

💡 *DEMANDE:*
Bonjour Asmae, j'ai besoin de mon traitement médical complet.`;

    const reportAr = `
📋 *ملف المريضة - TAWJA*
👤 *الاسم:* ${formData.name} (${formData.age} سنة)
📱 *هاتف:* ${formData.phone}

🔍 *التشخيص:*
*البشرة:* ${formData.skinType}
*المشكل:* ${formData.problem}
*المدة:* ${formData.duration}
*الروتين:* ${formData.history}

🤖 *رأي الذكاء الاصطناعي:*
"${result.summary}"

💡 *الطلب:*
سلام أسماء، بغيت نعرف العلاج ديالي والأثمنة.`;

    const finalMsg = lang === 'fr' ? reportFr : reportAr;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(finalMsg.trim())}`;
  };

  if (!isClient) return null;

  return (
    <div className={`min-h-screen bg-gradient-to-b from-rose-50 via-white to-white font-sans text-slate-800`} dir={txt.is_rtl ? 'rtl' : 'ltr'}>
      <header className="bg-slate-900 shadow-md sticky top-0 z-50">
        <div className="max-w-xl mx-auto px-4 py-3 flex justify-between items-center">
          {/* LOGO IMPLEMENTATION */}
          <img src={LOGO_URL} alt="TAWJA" className="h-10 object-contain" />
          
          <div className="flex gap-2">
            <button onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')} className="flex items-center gap-1 bg-white/10 text-white px-3 py-1.5 rounded-full text-xs font-bold hover:bg-white/20 transition border border-white/10">
              🌍 {lang === 'fr' ? 'العربية' : 'FR'}
            </button>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-1.5 rounded-full font-bold text-xs hover:bg-emerald-600 transition shadow-lg shadow-emerald-900/20">
              💬 <span className="hidden sm:inline">{lang === 'ar' ? "أسماء" : "Asmae"}</span>
            </a>
          </div>
        </div>
      </header>
      <main className="max-w-lg mx-auto p-4 md:p-6 pb-20">
        {!result ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center mb-8 mt-4">
              <span className="inline-block py-1 px-3 rounded-full bg-pink-50 text-pink-600 text-[10px] font-bold tracking-widest uppercase mb-3 border border-pink-100">{txt.subtitle}</span>
              <h1 className="text-3xl font-serif text-slate-900 leading-tight">{txt.headline_1} <br/> <span className="text-pink-600 italic">{txt.headline_2}</span></h1>
              <p className="text-slate-500 text-sm mt-3 px-4 leading-relaxed">{txt.desc}</p>
            </div>
            <div className="bg-white rounded-[2rem] shadow-xl shadow-pink-100/50 border border-white overflow-hidden">
              <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-4 text-white text-center font-bold text-sm tracking-wide uppercase">{txt.form_title}</div>
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mx-1">{txt.name}</label><div className="relative"><span className={`absolute top-4 text-slate-300 ${txt.is_rtl ? 'right-4' : 'left-4'}`}>👤</span><input name="pName" className={`w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-pink-500 focus:bg-white outline-none transition-all font-medium text-slate-900 ${txt.is_rtl ? 'pr-12' : 'pl-12'}`} required placeholder="..." /></div></div>
                <div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mx-1">{txt.age}</label><input name="age" type="number" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-pink-500 focus:bg-white outline-none transition-all font-medium text-slate-900" required placeholder="Ex: 26" /></div>
                <div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mx-1">{txt.phone}</label><div className="relative group"><span className={`absolute top-4 ${txt.is_rtl ? 'right-4' : 'left-4'}`}>📞</span><input name="phone" type="tel" className={`w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-green-500 focus:bg-white outline-none transition-all font-medium text-slate-900 ${txt.is_rtl ? 'pr-12' : 'pl-12'}`} required placeholder="06..." /></div></div>
                <div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mx-1">{txt.skin}</label><select name="skinType" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-pink-500 outline-none font-medium text-slate-700 appearance-none cursor-pointer">{txt.skin_opts.map((opt, i) => <option key={i}>{opt}</option>)}</select></div>
                <div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mx-1">{txt.problem}</label><div className="relative"><span className={`absolute top-4 ${txt.is_rtl ? 'right-4' : 'left-4'}`}>🩺</span><input name="problem" className={`w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-pink-500 focus:bg-white outline-none transition-all font-medium text-slate-900 ${txt.is_rtl ? 'pr-12' : 'pl-12'}`} required placeholder="..." /></div></div>
                <div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mx-1">{txt.duration}</label><div className="relative"><span className={`absolute top-4 ${txt.is_rtl ? 'right-4' : 'left-4'}`}>📅</span><input name="duration" className={`w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-pink-500 focus:bg-white outline-none transition-all font-medium text-slate-900 ${txt.is_rtl ? 'pr-12' : 'pl-12'}`} required placeholder="..." /></div></div>
                <div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mx-1">{txt.history}</label><div className="relative"><span className={`absolute top-4 ${txt.is_rtl ? 'right-4' : 'left-4'}`}>🧴</span><textarea name="history" className={`w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-pink-500 focus:bg-white outline-none transition-all font-medium text-slate-900 h-24 ${txt.is_rtl ? 'pr-12' : 'pl-12'}`} required placeholder="..." /></div></div>
                <button type="submit" disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-slate-200 transition-all flex justify-center items-center gap-3 text-base mt-2">{loading ? "⏳ Analyse..." : txt.btn_analyze}</button>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in zoom-in duration-500">
            <div className="text-center"><div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full font-bold text-xs text-slate-600 shadow-sm border border-slate-100">✅ {txt.result_title} <span className="text-pink-600 font-black uppercase">{result.name}</span></div></div>
            <div className="bg-white p-6 rounded-3xl shadow-xl shadow-pink-100/50 border border-white">
                <h3 className="text-lg font-serif font-bold text-slate-900 mb-3 flex items-center gap-2">✨ {txt.diagnosis_title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium">{result.diagnosis}</p>
                <div className="mt-4 pt-4 border-t border-slate-50 flex gap-3 items-start">📍 <div><span className="text-[10px] font-bold text-yellow-600 uppercase tracking-widest">{txt.local_tip}</span><p className="text-sm text-slate-500">{result.local_advice}</p></div></div>
            </div>
            {result.routine_steps && result.routine_steps.length > 0 && (
            <div className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-100/50 border border-white"><h3 className="text-lg font-serif font-bold text-slate-900 mb-4">{txt.routine_title}</h3><div className="space-y-4">{result.routine_steps.map((step: any, i: number) => (<div key={i} className="flex gap-4"><div className="shrink-0 w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-400 text-sm font-serif">{i+1}</div><div><div className="flex items-center gap-2 mb-0.5"><span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded uppercase tracking-wide">{step.time}</span><span className="font-bold text-slate-900 text-sm">{step.step}</span></div><p className="text-pink-600 font-bold text-sm">{step.product}</p><p className="text-xs text-slate-400 mt-0.5 italic">"{step.advice}"</p></div></div>))}</div></div>
            )}
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-8 rounded-3xl text-center shadow-2xl shadow-emerald-200 relative overflow-hidden text-white">
                <h3 className="text-xl font-bold mb-3 relative z-10">{txt.cta_title}</h3>
                <p className="text-emerald-50 mb-8 text-sm opacity-90 leading-relaxed max-w-xs mx-auto relative z-10">{txt.cta_desc}</p>
                <a href={getWhatsAppLink()} target="_blank" className="w-full bg-white text-emerald-800 font-black py-4 rounded-xl flex justify-center items-center gap-2 transition-transform transform hover:scale-105 shadow-lg text-sm md:text-base relative z-10">
                    💬 {txt.cta_btn}
                </a>
                <p className="text-[10px] text-emerald-200 mt-4 opacity-70">{lang === 'ar' ? "محادثة سرية ومباشرة مع الخبيرة" : "Conversation privée et confidentielle"}</p>
            </div>
            <button onClick={() => setResult(null)} className="w-full py-4 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest">{txt.restart}</button>
          </div>
        )}
      </main>
    </div>
  );
}