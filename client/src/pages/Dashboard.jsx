import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight, Bell, CalendarDays, CheckCircle2, CircleHelp,
  Command, LayoutDashboard, LogOut, MoreHorizontal, Plus,
  Search, Settings2, ShieldCheck, Sparkles, UserRound, X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const starterTasks = [
  { id: 1, title: "Set up your personal workspace", done: true, tag: "Getting started" },
  { id: 2, title: "Add a profile photo and details", done: false, tag: "Personal" },
  { id: 3, title: "Explore your dashboard", done: false, tag: "Explore" }
];

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState(starterTasks);
  const [newTask, setNewTask] = useState("");
  const [showComposer, setShowComposer] = useState(false);
  const [search, setSearch] = useState("");

  const completed = tasks.filter((task) => task.done).length;
  const firstName = user?.name?.split(" ")[0] || "there";
  const visibleTasks = tasks.filter((task) => task.title.toLowerCase().includes(search.toLowerCase()));

  async function logout() {
    try { await signOut(); navigate("/login"); }
    catch { navigate("/login"); }
  }

  function addTask(event) {
    event.preventDefault();
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), title: newTask.trim(), done: false, tag: "Personal" }]);
    setNewTask("");
    setShowComposer(false);
  }

  function toggleTask(id) {
    setTasks(tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a className="brand sidebar-brand" href="/dashboard"><span className="brand-mark">N</span> northstar</a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          <a className="nav-link active" href="/dashboard"><LayoutDashboard size={18} /> Overview</a>
          <a className="nav-link" href="#tasks"><CheckCircle2 size={18} /> My tasks <span className="nav-count">{tasks.length}</span></a>
          <a className="nav-link" href="#profile"><UserRound size={18} /> Profile</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17} /></div><strong>Need a hand?</strong><p>Your workspace is just getting started. Take it one step at a time.</p><a href="#help">Explore tips <ArrowUpRight size={13} /></a></div>
          <div className="sidebar-user">
            <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div className="user-meta"><strong>{user?.name}</strong><span>{user?.email}</span></div>
            <button className="icon-button" onClick={logout} title="Log out"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span>/</span><strong>Overview</strong></div>
          <div className="topbar-actions">
            <div className="search-box"><Search size={16} /><input placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} /><kbd>⌘ K</kbd></div>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="avatar small">{user?.name?.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="welcome-row">
            <div><div className="eyebrow dark"><Sparkles size={13} /> YOUR PERSONAL SPACE</div><h1>Good morning, {firstName}<span className="wave">✳</span></h1><p>Here's what's happening in your workspace today.</p></div>
            <div className="date-chip"><CalendarDays size={16} /> {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</div>
          </div>

          <section className="welcome-banner">
            <div className="banner-orb"><Sparkles size={25} /></div>
            <div className="banner-copy"><span>YOUR NEXT CHAPTER STARTS HERE</span><h2>A little progress each day<br />adds up to big results.</h2><p>Make today count. You've got this.</p></div>
            <div className="banner-art"><div className="art-ring ring-a" /><div className="art-ring ring-b" /><div className="art-star">✳</div></div>
          </section>

          <section className="stat-grid">
            <div className="stat-card"><div className="stat-top"><span>Tasks in your space</span><span className="stat-icon lavender"><Command size={17} /></span></div><strong>{tasks.length.toString().padStart(2, "0")}</strong><small>Keep your priorities close</small></div>
            <div className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon mint"><CheckCircle2 size={17} /></span></div><strong>{completed.toString().padStart(2, "0")}</strong><small>You're building momentum</small></div>
            <div className="stat-card"><div className="stat-top"><span>Profile status</span><span className="stat-icon peach"><ShieldCheck size={17} /></span></div><strong className="status-value">Verified</strong><small>Your email is confirmed</small></div>
          </section>

          <section className="task-section" id="tasks">
            <div className="section-heading"><div><span className="section-kicker">STAY ON TRACK</span><h2>Your tasks</h2><p>A simple list to help you move forward.</p></div><button className="outline-button" onClick={() => setShowComposer(!showComposer)}>{showComposer ? <X size={16} /> : <Plus size={16} />} Add a task</button></div>

            {showComposer && <form className="task-composer" onSubmit={addTask}><input autoFocus placeholder="What would you like to get done?" value={newTask} onChange={(e) => setNewTask(e.target.value)} /><button className="primary-button compact">Add task</button></form>}
            <div className="task-card">
              <div className="task-progress"><div><strong>Getting things done</strong><span>{completed} of {tasks.length} completed</span></div><div className="progress-track"><div style={{ width: `${tasks.length ? completed / tasks.length * 100 : 0}%` }} /></div></div>
              <div className="task-list">
                {visibleTasks.length ? visibleTasks.map((task) => (
                  <label className={`task-row ${task.done ? "task-done" : ""}`} key={task.id}>
                    <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
                    <span className="custom-check"><CheckCircle2 size={18} /></span>
                    <span className="task-title">{task.title}</span>
                    <span className="task-tag">{task.tag}</span>
                    <button type="button" className="task-more" aria-label="More options"><MoreHorizontal size={18} /></button>
                  </label>
                )) : <div className="empty-state">No matching tasks. Try another search.</div>}
              </div>
            </div>
          </section>
          <footer className="dashboard-footer"><span>© 2026 Northstar Workspace</span><span>Made for meaningful progress <Sparkles size={13} /></span></footer>
        </div>
      </main>
    </div>
  );
}
