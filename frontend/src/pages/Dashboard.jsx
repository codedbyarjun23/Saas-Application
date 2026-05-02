import React, { useEffect, useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import useAppStore from '../store/useAppStore';
import { LogOut, Book, Calendar, Brain, Settings, Plus, CheckCircle, Circle, AlertCircle, X, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, logout } = useAuthStore();
  const { subjects, plans, isLoading, error, fetchSubjects, fetchPlans, createSubject, createTopic, updateTopicStatus, generatePlan, clearError } = useAppStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('subjects'); // subjects, planner, ai

  // Modal States
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [activeSubjectId, setActiveSubjectId] = useState(null);
  const [newTask, setNewTask] = useState({ title: '', priority: 'MEDIUM', deadline: '' });

  const [showAIModal, setShowAIModal] = useState(false);
  const [aiData, setAiData] = useState({ subjects: '', examDate: '', difficulty: 'Beginner' });

  useEffect(() => {
    fetchSubjects();
    fetchPlans();
  }, [fetchSubjects, fetchPlans]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    if (!newSubjectName) return;
    try {
      await createSubject(newSubjectName);
      setNewSubjectName('');
      setShowSubjectModal(false);
    } catch (err) {}
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title || !activeSubjectId) return;
    try {
      await createTopic(activeSubjectId, newTask.title, newTask.priority, newTask.deadline);
      setNewTask({ title: '', priority: 'MEDIUM', deadline: '' });
      setShowTaskModal(false);
    } catch (err) {}
  };

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    if (!aiData.subjects || !aiData.examDate) return;
    try {
      await generatePlan(aiData.subjects.split(','), aiData.examDate, aiData.difficulty);
      setShowAIModal(false);
      setAiData({ subjects: '', examDate: '', difficulty: 'Beginner' });
      setActiveTab('ai');
    } catch (err) {}
  };

  const toggleTaskStatus = (taskId, currentStatus) => {
    const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    updateTopicStatus(taskId, newStatus);
  };

  // Stats
  const totalSubjects = subjects.length;
  const allTopics = subjects.flatMap(s => s.topics || []);
  const completedTopics = allTopics.filter(t => t.status === 'COMPLETED').length;
  const pendingTopics = allTopics.filter(t => t.status !== 'COMPLETED').length;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900 relative">
      {/* Sidebar */}
      <aside className="w-64 glass border-r hidden md:flex flex-col z-10">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
            <Brain className="w-8 h-8" /> SmartStudy
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button onClick={() => setActiveTab('subjects')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'subjects' ? 'bg-primary/10 text-primary' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            <Book className="w-5 h-5" /> My Subjects
          </button>
          <button onClick={() => setActiveTab('ai')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'ai' ? 'bg-primary/10 text-primary' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            <Sparkles className="w-5 h-5" /> AI Plans
          </button>
        </nav>

        <div className="p-4 mt-auto">
          <div className="glass p-4 rounded-xl flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.tier} Plan</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto z-10">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold">Dashboard</h2>
            <p className="text-slate-500 mt-1">Welcome back, let's achieve your goals.</p>
          </div>
          <button onClick={() => setShowAIModal(true)} className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-primary/30 flex items-center gap-2">
            <Brain className="w-5 h-5" /> Generate AI Plan
          </button>
        </header>

        {error && (
          <div className="bg-red-50 text-red-500 p-4 rounded-xl flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
            <button onClick={clearError}><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass p-6 rounded-2xl border-l-4 border-l-primary">
            <p className="text-slate-500 text-sm font-medium mb-1">Active Subjects</p>
            <h3 className="text-3xl font-bold">{totalSubjects}</h3>
          </div>
          <div className="glass p-6 rounded-2xl border-l-4 border-l-secondary">
            <p className="text-slate-500 text-sm font-medium mb-1">Completed Tasks</p>
            <h3 className="text-3xl font-bold">{completedTopics}</h3>
          </div>
          <div className="glass p-6 rounded-2xl border-l-4 border-l-purple-500">
            <p className="text-slate-500 text-sm font-medium mb-1">Pending Tasks</p>
            <h3 className="text-3xl font-bold">{pendingTopics}</h3>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'subjects' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold">Your Subjects</h3>
              <button onClick={() => setShowSubjectModal(true)} className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add Subject
              </button>
            </div>
            
            {subjects.length === 0 ? (
              <div className="glass rounded-2xl p-12 text-center text-slate-500">
                <Book className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No subjects found. Create one to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {subjects.map(subject => (
                  <div key={subject.id} className="glass rounded-2xl p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-xl font-bold text-primary">{subject.name}</h4>
                      <button 
                        onClick={() => { setActiveSubjectId(subject.id); setShowTaskModal(true); }}
                        className="text-sm bg-primary/10 text-primary px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors"
                      >
                        + Add Task
                      </button>
                    </div>
                    
                    <div className="flex-1 space-y-3">
                      {!subject.topics || subject.topics.length === 0 ? (
                        <p className="text-sm text-slate-500 italic">No tasks added yet.</p>
                      ) : (
                        subject.topics.map(topic => (
                          <div key={topic.id} className={`flex items-center gap-3 p-3 rounded-xl border ${topic.status === 'COMPLETED' ? 'border-secondary/30 bg-secondary/5' : 'border-slate-200 dark:border-slate-700'}`}>
                            <button onClick={() => toggleTaskStatus(topic.id, topic.status)} className="text-slate-400 hover:text-secondary transition-colors">
                              {topic.status === 'COMPLETED' ? <CheckCircle className="w-5 h-5 text-secondary" /> : <Circle className="w-5 h-5" />}
                            </button>
                            <div className="flex-1">
                              <p className={`text-sm font-medium ${topic.status === 'COMPLETED' ? 'line-through text-slate-400' : ''}`}>{topic.title}</p>
                              {topic.deadline && <p className="text-xs text-slate-500 mt-0.5">Due: {new Date(topic.deadline).toLocaleDateString()}</p>}
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${topic.priority === 'HIGH' ? 'bg-red-100 text-red-600' : topic.priority === 'MEDIUM' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                              {topic.priority}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'ai' && (
          <div>
            <h3 className="text-2xl font-bold mb-6">AI Study Plans</h3>
            {plans.length === 0 ? (
              <div className="glass rounded-2xl p-12 text-center text-slate-500">
                <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No AI plans generated yet. Click "Generate AI Plan" above!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {plans.map(plan => (
                  <div key={plan.id} className="glass rounded-2xl p-6">
                    <h4 className="text-xl font-bold mb-2 text-primary">{plan.title}</h4>
                    <p className="text-xs text-slate-500 mb-4">Generated on {new Date(plan.createdAt).toLocaleDateString()}</p>
                    <div className="prose prose-sm dark:prose-invert max-w-none bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl whitespace-pre-wrap">
                      {plan.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      {/* 1. Add Subject Modal */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass w-full max-w-md p-6 rounded-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold mb-4">Create New Subject</h3>
            <form onSubmit={handleCreateSubject}>
              <input 
                type="text" 
                value={newSubjectName} 
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="e.g. Advanced Mathematics" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary outline-none mb-4"
                required autoFocus
              />
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowSubjectModal(false)} className="px-4 py-2 rounded-xl font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium transition-colors">Create Subject</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Add Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass w-full max-w-md p-6 rounded-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold mb-4">Add New Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Task Title</label>
                <input 
                  type="text" 
                  value={newTask.title} 
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  placeholder="Read Chapter 4" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary outline-none"
                  required autoFocus
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Priority</label>
                  <select 
                    value={newTask.priority} 
                    onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Deadline</label>
                  <input 
                    type="date" 
                    value={newTask.deadline} 
                    onChange={(e) => setNewTask({...newTask, deadline: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 justify-end mt-6">
                <button type="button" onClick={() => setShowTaskModal(false)} className="px-4 py-2 rounded-xl font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium transition-colors">Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. AI Plan Modal */}
      {showAIModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass w-full max-w-md p-6 rounded-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Sparkles className="text-primary w-5 h-5"/> Generate AI Plan</h3>
            <form onSubmit={handleGeneratePlan} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Subjects (comma separated)</label>
                <input 
                  type="text" 
                  value={aiData.subjects} 
                  onChange={(e) => setAiData({...aiData, subjects: e.target.value})}
                  placeholder="e.g. Physics, Math, CS" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary outline-none"
                  required
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Exam Date</label>
                  <input 
                    type="date" 
                    value={aiData.examDate} 
                    onChange={(e) => setAiData({...aiData, examDate: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 outline-none"
                    required
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Difficulty</label>
                  <select 
                    value={aiData.difficulty} 
                    onChange={(e) => setAiData({...aiData, difficulty: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">Note: Free tier users are limited to 1 AI generation.</p>
              <div className="flex gap-3 justify-end mt-6">
                <button type="button" onClick={() => setShowAIModal(false)} className="px-4 py-2 rounded-xl font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium transition-colors flex items-center justify-center min-w-[120px]">
                  {isLoading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'Generate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
