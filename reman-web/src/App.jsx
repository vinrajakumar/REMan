import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Invoices from './pages/Invoices';
import NewProject from './pages/NewProject';
import ProjectDetails from './pages/ProjectDetails';
import ProjectOnboarding from './pages/ProjectOnboarding';
import Login from './pages/Login';
import Team from './pages/Team';

import Clients from './pages/Clients';
import Contractors from './pages/Contractors';

export default function App() {
  const { user, loading } = useAuth();
  const [metrics, setMetrics] = useState({ projects: 0, tasks: 0 });

  useEffect(() => {
    if (user) {
      fetch('http://localhost:8000/api/metrics', {
        headers: { 'Authorization': `Bearer ${user.token}` }
      })
        .then(res => res.json())
        .then(data => setMetrics(data))
        .catch(err => console.error("Could not load metrics", err));
    }
  }, [user]);

  if (loading) return null; // Or a nice spinner
  if (!user) return <Login />;

  return (
    <div className="app-shell">
      <Sidebar metrics={metrics} />
      <div className="main">
        <Topbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/team" element={<Team />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/contractors" element={<Contractors />} />
          <Route path="/new-project" element={<NewProject />} />
          <Route path="/onboarding" element={<ProjectOnboarding />} />
        </Routes>
      </div>
    </div>
  );
}
