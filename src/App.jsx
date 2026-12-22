import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar, BookOpen, Languages, Sparkles, Heart, Droplets,
  NotebookPen, Target, BarChart3, Settings, Plus, CheckCircle2,
  Circle, Play, Pause, RotateCcw, Download, Upload, Moon, Sun,
  Trash2, Mic, MicOff, Award, Flame, Clock, ChevronRight, ChevronLeft
} from 'lucide-react';

const START_DATE = '2026-12-22';
const DB_NAME = 'KhatwatiPlannerDB';
const STORE_NAME = 'planner_state';
const STORAGE_KEY = 'khatwati_planner_backup_v1';

const DEFAULT_STATE = {
  mode: 'exams', // 'exams' | 'daily'
  darkMode: false,
  selectedDate: '2026-12-22',
  points: 120,
  badges: ['بداية واعدة 🌸', 'خطوة أولى في الامتحانات 📚'],
  days: {
    '2026-12-22': {
      priorities: ['مراجعة الفصل الأول', 'أذكار الصباح والمساء', 'شرب 8 أكواب ماء'],
      habits: { walk: false, sleepGood: false, studySession: true, skincare: false },
      waterCups: 3,
      sleepHours: 7.5,
      wakeTime: '07:00',
      studyPlan: [
        { id: 1, subject: 'الكيمياء العضوية', topic: 'التفاعلات الأساسية', duration: '45 دقيقة', done: false, notes: 'التركيز على الأمثلة' },
        { id: 2, subject: 'الصيدلة الإكلينيكية', topic: 'مراجعة المحاضرة 3', duration: '30 دقيقة', done: true, notes: '' }
      ],
      worship: {
        prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: false },
        adhkar: { morning: true, evening: false, afterPrayer: true },
        quranPages: 4,
        quranSurah: 'البقرة',
        quranGoal: 5,
        nafl: { witr: false, qiyam: false },
        extra: { istighfar: 100, salawat: 100 }
      },
      skincare: {
        morning: { wash: true, moisturize: true, sunscreen: false },
        evening: { cleanse: false, treatments: false, moisturize: false },
        notes: 'بشرة هادئة اليوم',
        rating: 4
      },
      journal: {
        mood: 'متفائلة 🌸',
        freeText: 'بدأت تنظيم جدولي من الليلة استعداداً للامتحانات.',
        gratitude: ['الصحة والستر', 'دعم الأسرة', 'القدرة على الاستمرار'],
        bestThing: 'ترتيب خطة المذاكرة بهدوء',
        hardestThing: 'ضغط الوقت قبل الامتحانات',
        learned: 'التقسيم الصغير يقلل التوتر',
        tomorrowPlan: 'إكمال مراجعة الفصل الثاني'
      }
    }
  },
  subjects: [
    { id: 1, name: 'الكيمياء العضوية', examDate: '2027-01-10', totalChapters: 8, completedChapters: 5, remainingPages: 42, needsReview: true, topicsLeft: ['الألكينات', 'التفاعلات الحلقية'] },
    { id: 2, name: 'الصيدلة الإكلينيكية', examDate: '2027-01-15', totalChapters: 6, completedChapters: 4, remainingPages: 28, needsReview: false, topicsLeft: ['الحالات السريرية'] }
  ],
  pomodoro: { workMinutes: 25, breakMinutes: 5, sessionsCompleted: 2, lastLog: 'مراجعة ملخص المحاضرة الثانية' },
  english: {
    weeklyGoalMinutes: 120,
    loggedMinutes: 45,
    wordOfDay: { word: 'Resilience', meaning: 'المرونة والقدرة على التعافي', example: 'She showed great resilience during exam week.' },
    vocab: [
      { id: 1, word: 'Consistency', meaning: 'الاستمرارية والثبات', reviewCount: 2 },
      { id: 2, word: 'Prioritize', meaning: 'ترتيب الأولويات', reviewCount: 1 }
    ],
    practice: { reading: true, listening: true, speaking: false, grammar: false }
  },
  skincareProducts: ['غسول لطيف يومي', 'مرطب خفيف', 'واقي شمس SPF 50'],
  goals: [
    { id: 1, title: 'تجاوز فترة الامتحانات بتفوق', category: 'دراسي', deadline: '2027-01-25', progress: 65, steps: ['إنهاء المراجعة', 'حل نماذج سابقة'] },
    { id: 2, title: 'ختم القرآن الكريم', category: 'ديني', deadline: '2027-03-30', progress: 40, steps: ['الالتزام بالورد اليومي'] }
  ],
  weeklyReview: {
    bestAchievement: 'الالتزام بخطة المذاكرة دون إرهاق',
    improveNextWeek: 'زيادة ساعات النوم إلى 8 ساعات'
  }
};

function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return resolve(null);
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadSavedState() {
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const val = await new Promise((res) => {
        const r = store.get('state');
        r.onsuccess = () => res(r.result);
        r.onerror = () => res(null);
      });
      if (val) return val;
    }
  } catch {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return DEFAULT_STATE;
}

async function saveStateToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, 'state');
    }
  } catch {}
}

function getDayData(state, dateStr) {
  if (state.days[dateStr]) return state.days[dateStr];
  return {
    priorities: ['', '', ''],
    habits: { walk: false, sleepGood: false, studySession: false, skincare: false },
    waterCups: 0,
    sleepHours: 7,
    wakeTime: '07:30',
    studyPlan: [],
    worship: {
      prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
      adhkar: { morning: false, evening: false, afterPrayer: false },
      quranPages: 0,
      quranSurah: '',
      quranGoal: 5,
      nafl: { witr: false, qiyam: false },
      extra: { istighfar: 0, salawat: 0 }
    },
    skincare: {
      morning: { wash: false, moisturize: false, sunscreen: false },
      evening: { cleanse: false, treatments: false, moisturize: false },
      notes: '',
      rating: 3
    },
    journal: {
      mood: 'هادئة 🌸',
      freeText: '',
      gratitude: ['', '', ''],
      bestThing: '',
      hardestThing: '',
      learned: '',
      tomorrowPlan: ''
    }
  };
}

function shiftDate(dateStr, deltaDays) {
  const base = new Date(dateStr + 'T12:00:00');
  base.setDate(base.getDate() + deltaDays);
  const iso = base.toISOString().slice(0, 10);
  return iso < START_DATE ? START_DATE : iso;
}

export default function App() {
  const [state, setState] = useState(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState('today');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [celebrateWalk, setCelebrateWalk] = useState(false);
  const [habitSuggestion, setHabitSuggestion] = useState(null);
  const [listening, setListening] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newSubject, setNewSubject] = useState({ name: '', examDate: '2027-01-20', totalChapters: 5, remainingPages: 30 });
  const [newWord, setNewWord] = useState({ word: '', meaning: '' });
  const [quizIndex, setQuizIndex] = useState(0);
  const [showQuizAnswer, setShowQuizAnswer] = useState(false);
  const recognitionRef = useRef(null);
  const importInputRef = useRef(null);

  useEffect(() => {
    loadSavedState().then((loaded) => {
      setState((prev) => ({ ...prev, ...loaded }));
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated) saveStateToStorage(state);
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', !!state.darkMode);
  }, [state.darkMode]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setIsRunning(false);
        if (!isBreak) {
          setState((s) => ({
            ...s,
            points: s.points + 15,
            pomodoro: { ...s.pomodoro, sessionsCompleted: s.pomodoro.sessionsCompleted + 1 }
          }));
          setIsBreak(true);
          return state.pomodoro.breakMinutes * 60;
        } else {
          setIsBreak(false);
          return state.pomodoro.workMinutes * 60;
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, isBreak, state.pomodoro.breakMinutes, state.pomodoro.workMinutes]);

  const dayData = getDayData(state, state.selectedDate);

  const updateDay = (updater) => {
    setState((prev) => {
      const current = getDayData(prev, prev.selectedDate);
      const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      return {
        ...prev,
        days: { ...prev.days, [prev.selectedDate]: next }
      };
    });
  };

  const awardPoints = (pts, badgeName) => {
    setState((prev) => {
      const badges = badgeName && !prev.badges.includes(badgeName)
        ? [...prev.badges, badgeName]
        : prev.badges;
      return { ...prev, points: prev.points + pts, badges };
    });
  };

  // Compute today's progress
  const prayersDone = Object.values(dayData.worship.prayers).filter(Boolean).length;
  const habitsDone = Object.values(dayData.habits).filter(Boolean).length;
  const studyDone = dayData.studyPlan.filter((i) => i.done).length;
  const totalItems = 5 + 4 + Math.max(1, dayData.studyPlan.length) + 1;
  const completedItems = prayersDone + habitsDone + studyDone + (dayData.waterCups >= 8 ? 1 : 0);
  const progressPct = Math.min(100, Math.round((completedItems / totalItems) * 100));

  const toggleHabit = (key) => {
    const nextVal = !dayData.habits[key];
    updateDay((d) => ({ ...d, habits: { ...d.habits, [key]: nextVal } }));
    if (nextVal) {
      awardPoints(10);
      if (key === 'walk') {
        setCelebrateWalk(true);
        setTimeout(() => setCelebrateWalk(false), 3000);
      }
    }
  };

  const handleJournalChange = (field, value) => {
    updateDay((d) => ({ ...d, journal: { ...d.journal, [field]: value } }));
    const text = String(value);
    if ((text.includes('مشيت') || text.includes('مشي')) && !dayData.habits.walk) {
      setHabitSuggestion({ key: 'walk', label: 'تحديد عادة «المشي» كمكتملة؟' });
    } else if (text.includes('ماء') && dayData.waterCups < 8) {
      setHabitSuggestion({ key: 'water', label: 'زيادة عداد الماء كوباً إضافياً؟' });
    }
  };

  const acceptHabitSuggestion = () => {
    if (!habitSuggestion) return;
    if (habitSuggestion.key === 'water') {
      updateDay((d) => ({ ...d, waterCups: Math.min(8, d.waterCups + 1) }));
    } else {
      toggleHabit(habitSuggestion.key);
    }
    awardPoints(5);
    setHabitSuggestion(null);
  };

  const toggleVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'ar-EG';
    rec.continuous = false;
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      handleJournalChange('freeText', (dayData.journal.freeText + ' ' + transcript).trim());
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khatwati-backup-${state.selectedDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setState((prev) => ({ ...prev, ...parsed }));
      } catch {}
    };
    reader.readAsText(file);
  };

  const navItems = [
    { id: 'today', label: 'يومي', icon: Calendar },
    { id: 'study', label: 'الدراسة', icon: BookOpen },
    { id: 'english', label: 'الإنجليزية', icon: Languages },
    { id: 'skincare', label: 'البشرة', icon: Sparkles },
    { id: 'worship', label: 'العبادات', icon: Heart },
    { id: 'health', label: 'الصحة', icon: Droplets },
    { id: 'journal', label: 'اليوميات', icon: NotebookPen },
    { id: 'goals', label: 'الأهداف', icon: Target },
    { id: 'review', label: 'المراجعة', icon: BarChart3 },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  const primaryNav = navItems.slice(0, 5);

  const formatDateAr = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const daysUntilExam = (examDate) => {
    const diff = Math.ceil((new Date(examDate + 'T12:00:00') - new Date(state.selectedDate + 'T12:00:00')) / 86400000);
    return diff >= 0 ? `متبقي ${diff} يوم` : 'انتهى الموعد';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-rose-50 to-purple-100 dark:from-[#160b1d] dark:via-[#23102e] dark:to-[#120b24] text-slate-800 dark:text-pink-50 pb-24 md:pb-10">
      {/* Top Header */}
      <header className="sticky top-0 z-30 glass-card border-b border-pink-200/60 dark:border-pink-900/40 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="text-lg md:text-xl font-extrabold bg-gradient-to-l from-pink-600 to-purple-600 bg-clip-text text-transparent">
              My Planner 🌸 | خطوتي
            </h1>
            <p className="text-xs text-slate-500 dark:text-pink-200/70">
              {state.mode === 'exams' ? 'وضع الامتحانات 📚' : 'وضع الحياة اليومية ✨'} • {state.points} نقطة
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setState((s) => ({ ...s, selectedDate: shiftDate(s.selectedDate, -1) }))}
              className="p-2 rounded-xl bg-white/70 dark:bg-white/10 hover:bg-pink-100 transition"
              aria-label="اليوم السابق"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <input
              type="date"
              min={START_DATE}
              max="2027-12-31"
              value={state.selectedDate}
              onChange={(e) => {
                const v = e.target.value;
                if (v >= START_DATE) setState((s) => ({ ...s, selectedDate: v }));
              }}
              className="text-xs md:text-sm px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200 dark:border-pink-800"
            />
            <button
              onClick={() => setState((s) => ({ ...s, selectedDate: shiftDate(s.selectedDate, 1) }))}
              className="p-2 rounded-xl bg-white/70 dark:bg-white/10 hover:bg-pink-100 transition"
              aria-label="اليوم التالي"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setState((s) => ({ ...s, darkMode: !s.darkMode }))}
              className="p-2 rounded-xl bg-pink-500/15 text-pink-600 dark:text-pink-300"
              aria-label="تبديل الوضع الليلي"
            >
              {state.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 pt-4 grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex md:col-span-3 flex-col gap-1.5 glass-card rounded-3xl p-3 h-fit sticky top-20">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition ${
                  active
                    ? 'bg-gradient-to-l from-pink-500 to-purple-500 text-white shadow-md shadow-pink-500/25'
                    : 'hover:bg-pink-100/70 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main className="md:col-span-9 space-y-4">
          {celebrateWalk && (
            <div className="glass-card rounded-2xl p-3 bg-gradient-to-r from-pink-500/20 to-purple-500/20 border-pink-400 text-center font-bold animate-pulse">
              🎉 أحسنتِ! أتممتِ هدف المشي لليوم (+10 نقاط)
            </div>
          )}

          {tab === 'today' && (
            <div className="space-y-4">
              <section className="glass-card rounded-3xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-pink-600 dark:text-pink-300 font-bold">{formatDateAr(state.selectedDate)}</p>
                    <h2 className="text-xl font-extrabold mt-0.5">خطوة صغيرة كل يوم تصنع فرقاً كبيراً 🌸</h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-pink-500/15 text-pink-700 dark:text-pink-200 text-sm font-bold">
                    إنجاز اليوم: {progressPct}%
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-pink-100 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-pink-500 to-purple-500 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="إضافة مهمة مذاكرة سريعة لليوم..."
                    className="flex-1 px-3.5 py-2 rounded-2xl bg-white/80 dark:bg-white/10 border border-pink-200 dark:border-pink-800 text-sm"
                  />
                  <button
                    onClick={() => {
                      if (!newTaskTitle.trim()) return;
                      updateDay((d) => ({
                        ...d,
                        studyPlan: [...d.studyPlan, { id: Date.now(), subject: 'مذاكرة', topic: newTaskTitle.trim(), duration: '30 دقيقة', done: false, notes: '' }]
                      }));
                      setNewTaskTitle('');
                    }}
                    className="px-4 py-2 rounded-2xl bg-pink-500 text-white font-bold text-sm flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> إضافة
                  </button>
                </div>
              </section>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <section className="glass-card rounded-3xl p-4 space-y-2.5">
                  <h3 className="font-bold text-pink-700 dark:text-pink-300">أهم 3 أولويات لليوم</h3>
                  {[0, 1, 2].map((idx) => (
                    <input
                      key={idx}
                      value={dayData.priorities[idx] || ''}
                      onChange={(e) => {
                        const next = [...dayData.priorities];
                        next[idx] = e.target.value;
                        updateDay({ priorities: next });
                      }}
                      placeholder={`أولوية ${idx + 1}`}
                      className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-white/10 border border-pink-200/70 dark:border-pink-800/60 text-sm"
                    />
                  ))}
                </section>

                <section className="glass-card rounded-3xl p-4 space-y-2.5">
                  <h3 className="font-bold text-purple-700 dark:text-purple-300">العادات اليومية</h3>
                  {[
                    ['walk', 'المشي اليومي'],
                    ['sleepGood', 'نوم مريح'],
                    ['studySession', 'جلسة مذاكرة'],
                    ['skincare', 'روتين العناية بالبشرة']
                  ].map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() => toggleHabit(k)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/70 dark:bg-white/10 text-sm"
                    >
                      <span>{label}</span>
                      {dayData.habits[k] ? <CheckCircle2 className="w-5 h-5 text-pink-500" /> : <Circle className="w-5 h-5 text-slate-400" />}
                    </button>
                  ))}
                </section>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="glass-card rounded-2xl p-4">
                  <p className="text-xs text-slate-500 dark:text-pink-200/70">مهام الدراسة</p>
                  <p className="text-2xl font-extrabold mt-1">{studyDone} / {dayData.studyPlan.length}</p>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <p className="text-xs text-slate-500 dark:text-pink-200/70">ملخص العبادات</p>
                  <p className="text-2xl font-extrabold mt-1">{prayersDone} / 5 صلوات</p>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <p className="text-xs text-slate-500 dark:text-pink-200/70">الماء والنوم</p>
                  <p className="text-2xl font-extrabold mt-1">{dayData.waterCups}/8 • {dayData.sleepHours}س</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'study' && (
            <div className="space-y-4">
              {/* Pomodoro */}
              <section className="glass-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-pink-600 dark:text-pink-300">
                    {isBreak ? 'وقت راحة لطيف ☕' : 'مؤقت Pomodoro ⏱️'}
                  </p>
                  <p className="text-4xl font-extrabold tracking-wider mt-1">
                    {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:{String(secondsLeft % 60).padStart(2, '0')}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">الجلسات المكتملة: {state.pomodoro.sessionsCompleted}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsRunning((r) => !r)}
                    className="px-4 py-2.5 rounded-2xl bg-pink-500 text-white font-bold flex items-center gap-1.5"
                  >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {isRunning ? 'إيقاف' : 'ابدئي'}
                  </button>
                  <button
                    onClick={() => {
                      setIsRunning(false);
                      setIsBreak(false);
                      setSecondsLeft(state.pomodoro.workMinutes * 60);
                    }}
                    className="p-2.5 rounded-2xl bg-white/70 dark:bg-white/10"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </section>

              {/* Today's Study Plan */}
              <section className="glass-card rounded-3xl p-5 space-y-3">
                <h3 className="text-lg font-extrabold">خطة مذاكرة اليوم</h3>
                <div className="space-y-2">
                  {dayData.studyPlan.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/75 dark:bg-white/10">
                      <button
                        onClick={() =>
                          updateDay((d) => ({
                            ...d,
                            studyPlan: d.studyPlan.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x))
                          }))
                        }
                        className="flex items-center gap-2.5 text-right flex-1"
                      >
                        {item.done ? <CheckCircle2 className="w-5 h-5 text-pink-500 shrink-0" /> : <Circle className="w-5 h-5 text-slate-400 shrink-0" />}
                        <div>
                          <p className={`font-bold text-sm ${item.done ? 'line-through opacity-60' : ''}`}>
                            {item.subject} — {item.topic}
                          </p>
                          <p className="text-xs text-slate-500">{item.duration} {item.notes ? `• ${item.notes}` : ''}</p>
                        </div>
                      </button>
                      <button
                        onClick={() =>
                          updateDay((d) => ({ ...d, studyPlan: d.studyPlan.filter((x) => x.id !== item.id) }))
                        }
                        className="text-rose-500 p-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Subjects & Countdowns */}
              <section className="glass-card rounded-3xl p-5 space-y-3">
                <h3 className="text-lg font-extrabold">المواد الدراسية والعد التنازلي</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {state.subjects.map((sub) => {
                    const pct = Math.round((sub.completedChapters / Math.max(1, sub.totalChapters)) * 100);
                    return (
                      <div key={sub.id} className="p-4 rounded-2xl bg-white/75 dark:bg-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{sub.name}</span>
                          <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-200 font-bold">
                            {daysUntilExam(sub.examDate)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          الفصول: {sub.completedChapters}/{sub.totalChapters} • متبقي {sub.remainingPages} صفحة
                        </p>
                        <div className="w-full h-2 rounded-full bg-pink-100 overflow-hidden">
                          <div className="h-full bg-pink-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <input
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    placeholder="اسم مادة جديدة"
                    className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200 text-sm"
                  />
                  <input
                    type="date"
                    value={newSubject.examDate}
                    onChange={(e) => setNewSubject({ ...newSubject, examDate: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200 text-sm"
                  />
                  <button
                    onClick={() => {
                      if (!newSubject.name.trim()) return;
                      setState((s) => ({
                        ...s,
                        subjects: [...s.subjects, { id: Date.now(), ...newSubject, completedChapters: 0, needsReview: false, topicsLeft: [] }]
                      }));
                      setNewSubject({ name: '', examDate: '2027-01-20', totalChapters: 5, remainingPages: 30 });
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-sm"
                  >
                    إضافة مادة
                  </button>
                </div>
              </section>
            </div>
          )}

          {tab === 'english' && (
            <div className="space-y-4">
              <section className="glass-card rounded-3xl p-5 space-y-2">
                <span className="text-xs font-bold text-pink-600">كلمة اليوم 🇬🇧</span>
                <h3 className="text-2xl font-extrabold">{state.english.wordOfDay.word}</h3>
                <p className="font-semibold text-purple-700 dark:text-purple-300">{state.english.wordOfDay.meaning}</p>
                <p className="text-sm text-slate-600 dark:text-pink-100/80 italic">{state.english.wordOfDay.example}</p>
              </section>
              <section className="glass-card rounded-3xl p-5 space-y-3">
                <h4 className="font-bold">اختبار سريع للمفردات</h4>
                {state.english.vocab.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white/75 dark:bg-white/10 space-y-2">
                    <p className="text-lg font-extrabold">{state.english.vocab[quizIndex % state.english.vocab.length].word}</p>
                    {showQuizAnswer && (
                      <p className="text-pink-600 font-bold">{state.english.vocab[quizIndex % state.english.vocab.length].meaning}</p>
                    )}
                    <div className="flex gap-2">
                      <button onClick={() => setShowQuizAnswer((v) => !v)} className="px-3 py-1.5 rounded-xl bg-pink-500 text-white text-xs font-bold">
                        {showQuizAnswer ? 'إخفاء المعنى' : 'إظهار المعنى'}
                      </button>
                      <button
                        onClick={() => {
                          setShowQuizAnswer(false);
                          setQuizIndex((i) => (i + 1) % state.english.vocab.length);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-white/10 text-xs font-bold"
                      >
                        الكلمة التالية
                      </button>
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <input value={newWord.word} onChange={(e) => setNewWord({ ...newWord, word: e.target.value })} placeholder="Word" className="flex-1 px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 text-sm" />
                  <input value={newWord.meaning} onChange={(e) => setNewWord({ ...newWord, meaning: e.target.value })} placeholder="المعنى" className="flex-1 px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 text-sm" />
                  <button
                    onClick={() => {
                      if (!newWord.word.trim() || !newWord.meaning.trim()) return;
                      setState((s) => ({
                        ...s,
                        english: { ...s.english, vocab: [...s.english.vocab, { id: Date.now(), ...newWord, reviewCount: 0 }] }
                      }));
                      setNewWord({ word: '', meaning: '' });
                    }}
                    className="px-4 py-2 rounded-xl bg-pink-500 text-white text-sm font-bold"
                  >
                    حفظ
                  </button>
                </div>
              </section>
            </div>
          )}

          {tab === 'skincare' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['morning', 'evening'].map((period) => (
                <section key={period} className="glass-card rounded-3xl p-5 space-y-2.5">
                  <h3 className="font-extrabold">{period === 'morning' ? 'الروتين الصباحي ☀️' : 'الروتين المسائي 🌙'}</h3>
                  {Object.keys(dayData.skincare[period]).map((step) => {
                    const labels = { wash: 'غسل الوجه', moisturize: 'ترطيب البشرة', sunscreen: 'واقي الشمس', cleanse: 'تنظيف الوجه', treatments: 'منتجات العناية المحددة' };
                    return (
                      <button
                        key={step}
                        onClick={() =>
                          updateDay((d) => ({
                            ...d,
                            skincare: {
                              ...d.skincare,
                              [period]: { ...d.skincare[period], [step]: !d.skincare[period][step] }
                            }
                          }))
                        }
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/75 dark:bg-white/10 text-sm"
                      >
                        <span>{labels[step] || step}</span>
                        {dayData.skincare[period][step] ? <CheckCircle2 className="w-5 h-5 text-pink-500" /> : <Circle className="w-5 h-5 text-slate-400" />}
                      </button>
                    );
                  })}
                </section>
              ))}
              <section className="glass-card rounded-3xl p-5 sm:col-span-2 space-y-2">
                <h4 className="font-bold">ملاحظات البشرة اليومية</h4>
                <textarea
                  value={dayData.skincare.notes}
                  onChange={(e) => updateDay((d) => ({ ...d, skincare: { ...d.skincare, notes: e.target.value } }))}
                  rows={3}
                  className="w-full p-3 rounded-2xl bg-white/80 dark:bg-white/10 border border-pink-200 text-sm"
                />
              </section>
            </div>
          )}

          {tab === 'worship' && (
            <div className="space-y-4">
              <section className="glass-card rounded-3xl p-5 space-y-3">
                <h3 className="font-extrabold">الصلوات الخمس 🤍</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']].map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() =>
                        updateDay((d) => ({
                          ...d,
                          worship: { ...d.worship, prayers: { ...d.worship.prayers, [k]: !d.worship.prayers[k] } }
                        }))
                      }
                      className={`p-3 rounded-2xl font-bold text-sm border ${
                        dayData.worship.prayers[k]
                          ? 'bg-pink-500 text-white border-pink-500'
                          : 'bg-white/70 dark:bg-white/10 border-pink-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </section>
              <section className="glass-card rounded-3xl p-5 space-y-3">
                <h3 className="font-extrabold">الأذكار والقرآن</h3>
                <div className="flex flex-wrap gap-2">
                  {[['morning', 'أذكار الصباح'], ['evening', 'أذكار المساء'], ['afterPrayer', 'أذكار بعد الصلاة']].map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() =>
                        updateDay((d) => ({
                          ...d,
                          worship: { ...d.worship, adhkar: { ...d.worship.adhkar, [k]: !d.worship.adhkar[k] } }
                        }))
                      }
                      className={`px-4 py-2 rounded-2xl text-sm font-bold ${
                        dayData.worship.adhkar[k] ? 'bg-purple-600 text-white' : 'bg-white/75 dark:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <label className="text-sm space-y-1">
                    <span>عدد صفحات الورد اليومي</span>
                    <input
                      type="number"
                      min="0"
                      value={dayData.worship.quranPages}
                      onChange={(e) => updateDay((d) => ({ ...d, worship: { ...d.worship, quranPages: Number(e.target.value) } }))}
                      className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200"
                    />
                  </label>
                  <label className="text-sm space-y-1">
                    <span>السورة المقروءة</span>
                    <input
                      value={dayData.worship.quranSurah}
                      onChange={(e) => updateDay((d) => ({ ...d, worship: { ...d.worship, quranSurah: e.target.value } }))}
                      className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200"
                    />
                  </label>
                </div>
              </section>
            </div>
          )}

          {tab === 'health' && (
            <div className="space-y-4">
              <section className="glass-card rounded-3xl p-5 space-y-3">
                <h3 className="font-extrabold">أكواب الماء التفاعلية (8 أكواب) 💧</h3>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {Array.from({ length: 8 }, (_, idx) => {
                    const filled = idx < dayData.waterCups;
                    return (
                      <button
                        key={idx}
                        onClick={() => updateDay((d) => ({ ...d, waterCups: filled ? idx : idx + 1 }))}
                        className={`h-16 rounded-2xl border font-bold text-xs flex flex-col items-center justify-center transition ${
                          filled
                            ? 'bg-gradient-to-t from-sky-500 to-pink-400 text-white border-sky-400'
                            : 'bg-white/70 dark:bg-white/10 border-pink-200'
                        }`}
                      >
                        <Droplets className="w-4 h-4 mb-1" />
                        <span>{idx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
              <section className="glass-card rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-sm space-y-1">
                  <span>ساعات النوم</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="16"
                    value={dayData.sleepHours}
                    onChange={(e) => updateDay({ sleepHours: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200"
                  />
                </label>
                <label className="text-sm space-y-1">
                  <span>وقت الاستيقاظ</span>
                  <input
                    type="time"
                    value={dayData.wakeTime}
                    onChange={(e) => updateDay({ wakeTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200"
                  />
                </label>
              </section>
            </div>
          )}

          {tab === 'journal' && (
            <section className="glass-card rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold">اليوميات والمزاج ✨</h3>
                <button
                  onClick={toggleVoice}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                    listening ? 'bg-rose-500 text-white' : 'bg-pink-500/15 text-pink-700 dark:text-pink-200'
                  }`}
                >
                  {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {listening ? 'إيقاف الصوت' : 'الكتابة بالصوت'}
                </button>
              </div>
              {habitSuggestion && (
                <div className="p-3 rounded-2xl bg-purple-500/15 border border-purple-400/40 flex items-center justify-between gap-2 text-sm">
                  <span>{habitSuggestion.label}</span>
                  <button onClick={acceptHabitSuggestion} className="px-3 py-1 rounded-xl bg-purple-600 text-white font-bold text-xs">
                    تأكيد
                  </button>
                </div>
              )}
              <textarea
                value={dayData.journal.freeText}
                onChange={(e) => handleJournalChange('freeText', e.target.value)}
                rows={4}
                placeholder="اكتبي ما تشعرين به اليوم بحرية..."
                className="w-full p-3 rounded-2xl bg-white/80 dark:bg-white/10 border border-pink-200 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={dayData.journal.bestThing}
                  onChange={(e) => handleJournalChange('bestThing', e.target.value)}
                  placeholder="أجمل شيء حدث اليوم"
                  className="px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200 text-sm"
                />
                <input
                  value={dayData.journal.tomorrowPlan}
                  onChange={(e) => handleJournalChange('tomorrowPlan', e.target.value)}
                  placeholder="خطة الغد"
                  className="px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200 text-sm"
                />
              </div>
            </section>
          )}

          {tab === 'goals' && (
            <div className="space-y-4">
              <section className="glass-card rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold">الأهداف والمكافآت 🏆</h3>
                  <span className="text-sm font-bold text-pink-600">{state.points} نقطة</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {state.badges.map((b) => (
                    <span key={b} className="px-3 py-1 rounded-full bg-pink-500/15 text-pink-700 dark:text-pink-200 text-xs font-bold flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> {b}
                    </span>
                  ))}
                </div>
                {state.goals.map((g) => (
                  <div key={g.id} className="p-4 rounded-2xl bg-white/75 dark:bg-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{g.title} ({g.category})</span>
                      <span className="text-xs font-bold">{g.progress}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={g.progress}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          goals: s.goals.map((item) => (item.id === g.id ? { ...item, progress: Number(e.target.value) } : item))
                        }))
                      }
                      className="w-full accent-pink-500"
                    />
                  </div>
                ))}
              </section>
            </div>
          )}

          {tab === 'review' && (
            <section className="glass-card rounded-3xl p-5 space-y-3">
              <h3 className="font-extrabold">المراجعة الأسبوعية والشهرية 📊</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/75 dark:bg-white/10">
                  <p className="text-xs text-slate-500">جلسات Pomodoro</p>
                  <p className="text-xl font-extrabold">{state.pomodoro.sessionsCompleted}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/75 dark:bg-white/10">
                  <p className="text-xs text-slate-500">ممارسة الإنجليزية</p>
                  <p className="text-xl font-extrabold">{state.english.loggedMinutes} د</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/75 dark:bg-white/10">
                  <p className="text-xs text-slate-500">متوسط النوم</p>
                  <p className="text-xl font-extrabold">{dayData.sleepHours} س</p>
                </div>
              </div>
              <input
                value={state.weeklyReview.bestAchievement}
                onChange={(e) => setState((s) => ({ ...s, weeklyReview: { ...s.weeklyReview, bestAchievement: e.target.value } }))}
                placeholder="أفضل إنجاز هذا الأسبوع"
                className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200 text-sm"
              />
              <input
                value={state.weeklyReview.improveNextWeek}
                onChange={(e) => setState((s) => ({ ...s, weeklyReview: { ...s.weeklyReview, improveNextWeek: e.target.value } }))}
                placeholder="ما أريد تحسينه الأسبوع القادم"
                className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-white/10 border border-pink-200 text-sm"
              />
            </section>
          )}

          {tab === 'settings' && (
            <section className="glass-card rounded-3xl p-5 space-y-4">
              <h3 className="font-extrabold">الإعدادات والنسخ الاحتياطي ⚙️</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setState((s) => ({ ...s, mode: 'exams' }))}
                  className={`px-4 py-2 rounded-2xl text-sm font-bold ${state.mode === 'exams' ? 'bg-pink-500 text-white' : 'bg-white/75 dark:bg-white/10'}`}
                >
                  وضع الامتحانات 📚
                </button>
                <button
                  onClick={() => setState((s) => ({ ...s, mode: 'daily' }))}
                  className={`px-4 py-2 rounded-2xl text-sm font-bold ${state.mode === 'daily' ? 'bg-purple-600 text-white' : 'bg-white/75 dark:bg-white/10'}`}
                >
                  وضع الحياة اليومية ✨
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-pink-200/80">
                البيانات تُحفظ تلقائياً على جهازك عبر IndexedDB و localStorage دون مزامنة سحابية تلقائية. استخدمي التصدير والاستيراد للانتقال بين الأجهزة.
              </p>
              <div className="flex flex-wrap gap-2">
                <button onClick={exportBackup} className="px-4 py-2.5 rounded-2xl bg-pink-500 text-white font-bold text-sm flex items-center gap-1.5">
                  <Download className="w-4 h-4" /> تصدير نسخة احتياطية
                </button>
                <button onClick={() => importInputRef.current?.click()} className="px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-white/10 border border-pink-200 font-bold text-sm flex items-center gap-1.5">
                  <Upload className="w-4 h-4" /> استيراد البيانات
                </button>
                <input ref={importInputRef} type="file" accept="application/json" onChange={importBackup} className="hidden" />
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 glass-card border-t border-pink-200/70 dark:border-pink-900/50 px-2 py-1.5 flex items-center justify-around">
        {primaryNav.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center px-2.5 py-1 rounded-2xl text-[11px] font-bold ${
                active ? 'text-pink-600 dark:text-pink-300 bg-pink-500/15' : 'text-slate-500 dark:text-pink-200/60'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => setTab('settings')}
          className={`flex flex-col items-center px-2.5 py-1 rounded-2xl text-[11px] font-bold ${
            tab === 'settings' ? 'text-pink-600 dark:text-pink-300 bg-pink-500/15' : 'text-slate-500 dark:text-pink-200/60'
          }`}
        >
          <Settings className="w-5 h-5 mb-0.5" />
          <span>المزيد</span>
        </button>
      </nav>
    </div>
  );
}
