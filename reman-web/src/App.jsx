import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Invoices from './pages/Invoices';
import NewProject from './pages/NewProject';
import ProjectOnboarding from './pages/ProjectOnboarding';
import Login from './pages/Login';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return null; // Or a nice spinner
  if (!user) return <Login />;

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main">
        <Topbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/team" element={<div className="content">Team Content</div>} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/clients" element={<div className="content">Clients Content</div>} />
          <Route path="/new-project" element={<NewProject />} />
          <Route path="/onboarding" element={<ProjectOnboarding />} />
        </Routes>
      </div>
    </div>
  );
}
