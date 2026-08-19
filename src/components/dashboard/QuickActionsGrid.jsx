import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  BookOpen,
  Calendar,
  BarChart2,
  Target,
  FileText,
  User,
  Settings,
  X,
  Plus,
  CheckCircle2,
  Trash2,
  Save,
  Clock,
  Search,
  Tag,
  Edit3,
  ChevronLeft,
  Compass,
} from 'lucide-react';
import toast from 'react-hot-toast';

const STORAGE_KEY_GOALS = 'trade_journal_quick_goals';
const STORAGE_KEY_NOTES = 'trade_journal_quick_notes_v2';

const defaultGoals = [
  { id: 1, text: 'Maintain > 60% Win Rate this month', done: true, tag: 'Monthly' },
  { id: 2, text: 'Keep maximum risk per trade under 2%', done: false, tag: 'Risk' },
  { id: 3, text: 'Log 20 high-probability setups', done: false, tag: 'Volume' },
];

const defaultNotes = [
  {
    id: 'note-1',
    title: 'Market Execution Rules',
    content: '1. Watch breakout above resistance before entry\n2. Ensure stop loss is strictly set before order submission\n3. Focus on quality setups over trade frequency.',
    category: 'Strategy',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'note-2',
    title: 'Risk Management Checklist',
    content: '- Never risk more than 1.5% per trade\n- Max 3 trades per day\n- Cut losses immediately if setup invalidates.',
    category: 'Risk',
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

const QuickActionsGrid = () => {
  const navigate = useNavigate();

  // State for Goals Modal & Notes Modal
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [mobileNoteView, setMobileNoteView] = useState('list'); // 'list' | 'editor'

  // Goals State (Persisted in localStorage)
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_GOALS);
      return saved ? JSON.parse(saved) : defaultGoals;
    } catch (e) {
      return defaultGoals;
    }
  });
  const [newGoalText, setNewGoalText] = useState('');

  // Multi-Notes State (Persisted in localStorage)
  const [notesList, setNotesList] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_NOTES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return defaultNotes;
    } catch (e) {
      return defaultNotes;
    }
  });

  const [activeNoteId, setActiveNoteId] = useState(notesList[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');

  // Active note details
  const activeNote = notesList.find((n) => n.id === activeNoteId) || {
    id: '',
    title: '',
    content: '',
    category: 'General',
  };

  const [editingTitle, setEditingTitle] = useState(activeNote.title);
  const [editingContent, setEditingContent] = useState(activeNote.content);
  const [editingCategory, setEditingCategory] = useState(activeNote.category || 'General');

  // Sync editor fields when active note changes
  const handleSelectNote = (note) => {
    setActiveNoteId(note.id);
    setEditingTitle(note.title);
    setEditingContent(note.content);
    setEditingCategory(note.category || 'General');
  };

  const handleCreateNewNote = () => {
    const newNote = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      content: '',
      category: 'General',
      updatedAt: new Date().toISOString(),
    };
    const updated = [newNote, ...notesList];
    setNotesList(updated);
    try {
      localStorage.setItem(STORAGE_KEY_NOTES, JSON.stringify(updated));
    } catch (e) {}
    handleSelectNote(newNote);
    toast.success('New note created!');
  };

  const handleSaveCurrentNote = () => {
    if (!activeNoteId) return;

    const updated = notesList.map((n) => {
      if (n.id === activeNoteId) {
        return {
          ...n,
          title: editingTitle.trim() || 'Untitled Note',
          content: editingContent,
          category: editingCategory,
          updatedAt: new Date().toISOString(),
        };
      }
      return n;
    });

    setNotesList(updated);
    try {
      localStorage.setItem(STORAGE_KEY_NOTES, JSON.stringify(updated));
      toast.success('Note saved permanently!');
    } catch (e) {
      toast.error('Failed to save note');
    }
  };

  const handleDeleteNote = (id, e) => {
    if (e) e.stopPropagation();
    const updated = notesList.filter((n) => n.id !== id);
    setNotesList(updated);
    try {
      localStorage.setItem(STORAGE_KEY_NOTES, JSON.stringify(updated));
    } catch (e) {}
    toast.success('Note deleted');

    if (activeNoteId === id) {
      if (updated.length > 0) {
        handleSelectNote(updated[0]);
      } else {
        setActiveNoteId(null);
        setEditingTitle('');
        setEditingContent('');
      }
    }
  };

  // Goals Handlers
  const handleAddGoal = (e) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    const updated = [
      ...goals,
      { id: Date.now(), text: newGoalText.trim(), done: false, tag: 'Custom' },
    ];
    setGoals(updated);
    try {
      localStorage.setItem(STORAGE_KEY_GOALS, JSON.stringify(updated));
    } catch (err) {}
    setNewGoalText('');
    toast.success('Goal added!');
  };

  const toggleGoal = (id) => {
    const updated = goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g));
    setGoals(updated);
    try {
      localStorage.setItem(STORAGE_KEY_GOALS, JSON.stringify(updated));
    } catch (err) {}
  };

  const deleteGoal = (id) => {
    const updated = goals.filter((g) => g.id !== id);
    setGoals(updated);
    try {
      localStorage.setItem(STORAGE_KEY_GOALS, JSON.stringify(updated));
    } catch (err) {}
    toast.success('Goal removed');
  };

  const filteredNotes = notesList.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.category && n.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const actions = [
    {
      id: 'add-trade',
      label: 'Add Trade',
      icon: PlusCircle,
      link: '/journal/add',
      color: 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm shadow-emerald-200',
      iconBg: 'bg-white/20 text-white',
    },
    {
      id: 'strategy',
      label: 'Strategy Builder',
      icon: Compass,
      link: '/journal/strategies',
      color: 'bg-white dark:bg-[#0D1B15] text-slate-800 dark:text-[#F8FAFC] hover:bg-slate-50/80 dark:hover:bg-[#12231C] border border-slate-200/80 dark:border-[#1F3A2E] shadow-2xs hover:shadow-md',
      iconBg: 'bg-teal-50 dark:bg-[#12231C] text-teal-600 dark:text-teal-400',
    },
    {
      id: 'journal',
      label: 'Trade Journal',
      icon: BookOpen,
      link: '/journal/history',
      color: 'bg-white dark:bg-[#0D1B15] text-slate-800 dark:text-[#F8FAFC] hover:bg-slate-50/80 dark:hover:bg-[#12231C] border border-slate-200/80 dark:border-[#1F3A2E] shadow-2xs hover:shadow-md',
      iconBg: 'bg-blue-50 dark:bg-[#12231C] text-blue-600 dark:text-blue-400',
    },
    {
      id: 'calendar',
      label: 'P&L Calendar',
      icon: Calendar,
      link: '/calendar',
      color: 'bg-white dark:bg-[#0D1B15] text-slate-800 dark:text-[#F8FAFC] hover:bg-slate-50/80 dark:hover:bg-[#12231C] border border-slate-200/80 dark:border-[#1F3A2E] shadow-2xs hover:shadow-md',
      iconBg: 'bg-purple-50 dark:bg-[#12231C] text-purple-600 dark:text-[#94A3B8]',
    },
    {
      id: 'goals',
      label: 'Goals',
      icon: Target,
      onClick: () => setShowGoalsModal(true),
      color: 'bg-white dark:bg-[#0D1B15] text-slate-800 dark:text-[#F8FAFC] hover:bg-slate-50/80 dark:hover:bg-[#12231C] border border-slate-200/80 dark:border-[#1F3A2E] shadow-2xs hover:shadow-md',
      iconBg: 'bg-amber-50 dark:bg-[#12231C] text-amber-600 dark:text-amber-400',
    },
    {
      id: 'notes',
      label: 'Notes',
      icon: FileText,
      onClick: () => {
        setShowNotesModal(true);
        setMobileNoteView('list');
        if (notesList.length > 0 && (!activeNoteId || !notesList.find((n) => n.id === activeNoteId))) {
          handleSelectNote(notesList[0]);
        }
      },
      color: 'bg-white dark:bg-[#0D1B15] text-slate-800 dark:text-[#F8FAFC] hover:bg-slate-50/80 dark:hover:bg-[#12231C] border border-slate-200/80 dark:border-[#1F3A2E] shadow-2xs hover:shadow-md',
      iconBg: 'bg-indigo-50 dark:bg-[#12231C] text-indigo-600 dark:text-indigo-400',
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      link: '/profile',
      color: 'bg-white dark:bg-[#0D1B15] text-slate-800 dark:text-[#F8FAFC] hover:bg-slate-50/80 dark:hover:bg-[#12231C] border border-slate-200/80 dark:border-[#1F3A2E] shadow-2xs hover:shadow-md',
      iconBg: 'bg-rose-50 dark:bg-[#12231C] text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs sm:text-lg md:text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">Quick Actions</h2>
        <span className="hidden sm:inline-block text-xs md:text-sm text-[#64748B] dark:text-[#94A3B8] font-bold px-3 py-1 bg-slate-100 dark:bg-[#12231C] border border-[#E2E8F0] dark:border-[#1F3A2E] rounded-full">Fast navigation</span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2 sm:gap-3 w-full">
        {actions.map((action) => {
          const Icon = action.icon;
          const content = (
            <div className="flex flex-col items-center justify-center text-center gap-1 sm:gap-2.5">
              <div className={`p-1.5 sm:p-3 rounded-lg sm:rounded-2xl transition-transform group-hover:scale-110 ${action.iconBg}`}>
                <Icon className="w-3.5 h-3.5 sm:w-5.5 sm:h-5.5" />
              </div>
              <span className={`text-[10px] sm:text-xs md:text-sm font-extrabold tracking-tight truncate max-w-full ${action.textColor || (action.id === 'add-trade' ? 'text-white' : 'text-[#0F172A] dark:text-[#F8FAFC]')}`}>
                {action.label}
              </span>
            </div>
          );

          if (action.link) {
            return (
              <Link
                key={action.id}
                to={action.link}
                className={`p-2 sm:p-4 md:p-5 rounded-xl sm:rounded-3xl transition-all duration-200 group cursor-pointer ${action.color}`}
              >
                {content}
              </Link>
            );
          }

          return (
            <button
              key={action.id}
              onClick={action.onClick}
              className={`p-2 sm:p-4 md:p-5 rounded-xl sm:rounded-3xl transition-all duration-200 group cursor-pointer ${action.color}`}
            >
              {content}
            </button>
          );
        })}
      </div>

      {/* Goals Modal */}
      {showGoalsModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-[#0D1B15] rounded-2xl sm:rounded-3xl max-w-md w-full p-4 sm:p-6 shadow-2xl border border-[#E2E8F0] dark:border-[#1F3A2E] flex flex-col gap-3.5 sm:gap-4 overflow-hidden">
            <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-[#E2E8F0] dark:border-[#1F3A2E]">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="p-2 sm:p-2.5 rounded-xl bg-amber-50 dark:bg-[#12231C] text-amber-600 dark:text-amber-400 shrink-0">
                  <Target className="w-4.5 h-4.5 sm:w-5.5 sm:h-5.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-[#0F172A] dark:text-[#F8FAFC] text-sm sm:text-base md:text-lg truncate">Trading Goals</h3>
                  <p className="text-[10px] sm:text-xs text-[#64748B] dark:text-[#94A3B8] font-semibold truncate">Track and achieve key milestones</p>
                </div>
              </div>
              <button
                onClick={() => setShowGoalsModal(false)}
                className="p-1 sm:p-1.5 rounded-xl text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-[#12231C] transition-colors shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Goals List */}
            <div className="flex flex-col gap-2 max-h-56 sm:max-h-60 overflow-y-auto pr-0.5">
              {goals.map((g) => (
                <div
                  key={g.id}
                  className={`p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                    g.done ? 'bg-emerald-50/50 dark:bg-[#12231C]/60 border-emerald-100 dark:border-[#1F3A2E] text-slate-500' : 'bg-slate-50 dark:bg-[#12231C] border-[#E2E8F0] dark:border-[#1F3A2E] text-[#0F172A] dark:text-[#F8FAFC]'
                  }`}
                >
                  <button
                    onClick={() => toggleGoal(g.id)}
                    className="flex items-center gap-2 sm:gap-3 text-left cursor-pointer flex-1 min-w-0"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${g.done ? 'text-emerald-500' : 'text-slate-300 dark:text-[#1F3A2E]'}`}
                    />
                    <span className={`text-[11px] sm:text-sm font-bold truncate ${g.done ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                      {g.text}
                    </span>
                  </button>

                  <button
                    onClick={() => deleteGoal(g.id)}
                    className="text-slate-300 dark:text-slate-600 hover:text-rose-500 transition-colors p-1 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Goal Form */}
            <form onSubmit={handleAddGoal} className="flex items-center gap-1.5 sm:gap-2 pt-2.5 sm:pt-3 border-t border-[#E2E8F0] dark:border-[#1F3A2E] w-full min-w-0">
              <input
                type="text"
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                placeholder="Enter new trading goal..."
                className="flex-1 min-w-0 text-[11px] sm:text-sm font-medium px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-white dark:bg-[#12231C] border border-[#E2E8F0] dark:border-[#1F3A2E] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8]"
              />
              <button
                type="submit"
                className="shrink-0 px-3 sm:px-4 py-2 sm:py-3 bg-emerald-500 text-white rounded-xl sm:rounded-2xl text-[11px] sm:text-sm font-extrabold hover:bg-emerald-600 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" /> <span>Add</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Multi-Notes Notepad Modal */}
      {showNotesModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-[#0D1B15] rounded-2xl sm:rounded-3xl max-w-4xl w-full h-[90vh] sm:h-[85vh] max-h-[650px] shadow-2xl border border-[#E2E8F0] dark:border-[#1F3A2E] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-3.5 sm:px-6 py-2.5 sm:py-4 border-b border-[#E2E8F0] dark:border-[#1F3A2E] bg-slate-50/50 dark:bg-[#12231C]/60 shrink-0">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <div className="p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-emerald-500 text-white shadow-2xs shrink-0">
                  <FileText className="w-4 h-4 sm:w-5.5 sm:h-5.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-[#0F172A] dark:text-[#F8FAFC] text-xs sm:text-lg tracking-tight truncate">Trading Notepad</h3>
                  <p className="text-[9.5px] sm:text-xs text-[#64748B] dark:text-[#94A3B8] font-semibold truncate">Create, search and manage all your trading notes</p>
                </div>
              </div>
              <button
                onClick={() => setShowNotesModal(false)}
                className="p-1 sm:p-2 rounded-full text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-slate-200/60 dark:hover:bg-[#12231C] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Modal Body: Left Notes List + Right Editor */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              {/* Left Column: Notes Saved List */}
              <div className={`md:col-span-5 border-r border-[#E2E8F0] dark:border-[#1F3A2E] bg-slate-50/30 dark:bg-[#07110D] flex-col h-full overflow-hidden ${
                mobileNoteView === 'editor' ? 'hidden md:flex' : 'flex'
              }`}>
                {/* Search & Create New Bar */}
                <div className="p-2.5 sm:p-3.5 border-b border-[#E2E8F0] dark:border-[#1F3A2E] flex flex-col gap-2 sm:gap-2.5 shrink-0">
                  <button
                    onClick={() => {
                      handleCreateNewNote();
                      setMobileNoteView('editor');
                    }}
                    className="w-full py-2 sm:py-3 px-3 sm:px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl sm:rounded-2xl text-[11px] sm:text-sm font-extrabold shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" /> Create New Note
                  </button>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search notes..."
                      className="w-full pl-8 pr-3 py-1.5 sm:py-2.5 bg-white dark:bg-[#12231C] rounded-xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#1F3A2E] text-[11px] sm:text-sm font-semibold focus:outline-none focus:border-emerald-500 text-[#0F172A] dark:text-[#F8FAFC]"
                    />
                  </div>
                </div>

                {/* Notes List Scroll Area */}
                <div className="flex-1 overflow-y-auto p-2 sm:p-3 flex flex-col gap-2">
                  {filteredNotes.length === 0 ? (
                    <div className="py-8 text-center text-[#64748B] dark:text-[#94A3B8] text-xs flex flex-col items-center gap-1.5">
                      <FileText className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                      <span>No notes found</span>
                    </div>
                  ) : (
                    filteredNotes.map((note) => {
                      const isSelected = note.id === activeNoteId;
                      const dateStr = note.updatedAt
                        ? new Date(note.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                        : '';

                      return (
                        <div
                          key={note.id}
                          onClick={() => {
                            handleSelectNote(note);
                            setMobileNoteView('editor');
                          }}
                          className={`p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 group relative ${
                            isSelected
                              ? 'bg-emerald-50/50 border-emerald-500 dark:bg-[#12231C] dark:border-[#10B981] shadow-2xs'
                              : 'bg-white border-[#E2E8F0] dark:bg-[#0D1B15] dark:border-[#1F3A2E] hover:border-slate-300 dark:hover:border-[#1F3A2E]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <h4
                              className={`text-[11px] sm:text-sm font-extrabold truncate pr-6 ${
                                isSelected ? 'text-emerald-800 dark:text-[#10B981]' : 'text-[#0F172A] dark:text-[#F8FAFC]'
                              }`}
                            >
                              {note.title || 'Untitled Note'}
                            </h4>
                            <button
                              onClick={(e) => handleDeleteNote(note.id, e)}
                              className="md:opacity-0 group-hover:opacity-100 text-slate-300 dark:text-slate-600 hover:text-rose-500 transition-opacity p-1 absolute right-2 top-2"
                              title="Delete Note"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-[10px] sm:text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-2 leading-relaxed font-sans font-medium">
                            {note.content || 'Empty note...'}
                          </p>

                          <div className="flex items-center justify-between mt-0.5 pt-1.5 border-t border-[#E2E8F0] dark:border-[#1F3A2E] text-[9px] sm:text-xs text-slate-400 font-semibold">
                            <span className={`px-2 py-0.5 rounded-md font-extrabold ${
                              isSelected
                                ? 'bg-emerald-100/60 text-emerald-800 dark:bg-[#12231C] dark:text-[#10B981] dark:border dark:border-emerald-500/30'
                                : 'bg-slate-100 text-slate-700 dark:bg-[#12231C] dark:text-[#94A3B8]'
                            }`}>
                              {note.category || 'General'}
                            </span>
                            <span>{dateStr}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Column: Note Editor */}
              <div className={`md:col-span-7 flex-col h-full bg-white dark:bg-[#0D1B15] p-3 sm:p-6 overflow-hidden ${
                mobileNoteView === 'list' ? 'hidden md:flex' : 'flex'
              }`}>
                {activeNoteId ? (
                  <div className="flex flex-col h-full gap-2.5 sm:gap-4 overflow-hidden">
                    {/* Back button for mobile view */}
                    <div className="md:hidden flex items-center justify-between pb-2 border-b border-[#E2E8F0] dark:border-[#1F3A2E] shrink-0">
                      <button
                        onClick={() => setMobileNoteView('list')}
                        className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 dark:bg-[#12231C] dark:text-[#10B981] border border-emerald-200/80 dark:border-[#1F3A2E] px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Back to Notes List</span>
                      </button>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Editing Note</span>
                    </div>

                    {/* Note Title & Category Header */}
                    <div className="flex flex-col gap-2 sm:gap-3 pb-2 border-b border-[#E2E8F0] dark:border-[#1F3A2E] shrink-0">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        placeholder="Note Title..."
                        className="text-sm sm:text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none placeholder:text-slate-300 dark:placeholder:text-slate-600 bg-transparent"
                      />

                      <div className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8]" />
                        <select
                          value={editingCategory}
                          onChange={(e) => setEditingCategory(e.target.value)}
                          className="text-[10px] sm:text-xs font-bold bg-slate-100 dark:bg-[#12231C] border-none rounded-lg sm:rounded-xl px-2.5 py-1 text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none cursor-pointer"
                        >
                          <option value="General">General</option>
                          <option value="Strategy">Strategy</option>
                          <option value="Risk">Risk</option>
                          <option value="Psychology">Psychology</option>
                          <option value="Setup">Setup</option>
                        </select>
                      </div>
                    </div>

                    {/* Content Textarea */}
                    <textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      placeholder="Start typing your trade notes, setup rules, or key observations here..."
                      className="flex-1 w-full text-[11px] sm:text-sm font-mono p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#1F3A2E] bg-slate-50/50 dark:bg-[#12231C] focus:bg-white dark:focus:bg-[#12231C] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-[#0F172A] dark:text-[#F8FAFC] resize-none leading-relaxed font-semibold"
                    />

                    {/* Bottom Action Footer */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] dark:border-[#1F3A2E] shrink-0">
                      <span className="text-[9px] sm:text-xs text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1 font-semibold truncate">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span className="truncate">Auto-saved</span>
                      </span>

                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <button
                          onClick={() => {
                            handleDeleteNote(activeNoteId);
                            setMobileNoteView('list');
                          }}
                          className="px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> <span>Delete</span>
                        </button>

                        <button
                          onClick={() => {
                            handleSaveCurrentNote();
                            setMobileNoteView('list');
                          }}
                          className="px-3 sm:px-5 py-1.5 sm:py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl sm:rounded-2xl text-[11px] sm:text-sm font-extrabold shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" /> <span>Save Note</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-[#64748B] dark:text-[#94A3B8] gap-2">
                    <Edit3 className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                    <p className="text-[11px] sm:text-sm font-semibold">Select a note from the left list or create a new one.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickActionsGrid;
