import { NavLink } from 'react-router-dom';
import { Home, FolderKanban, CheckSquare, Users, FileText, Contact, Home as HomeIcon } from 'lucide-react';

export default function Sidebar({ metrics }) {
    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="logo-mark">
                    <div className="logo-icon">
                        <HomeIcon size={20} strokeWidth={2.5} />
                    </div>
                    <div>
                        <div className="logo-text">REMan</div>
                        <div className="logo-sub">Construction Management</div>
                    </div>
                </div>
            </div>

            <div className="nav-section">
                <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} end>
                    <Home size={18} />
                    Dashboard
                </NavLink>

                <div className="nav-label">Operations</div>
                <NavLink to="/projects" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                    <FolderKanban size={18} />
                    Projects
                    {metrics?.projects > 0 && <span className="nav-badge">{metrics.projects}</span>}
                </NavLink>
                <NavLink to="/tasks" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                    <CheckSquare size={18} />
                    Tasks
                    {metrics?.tasks > 0 && <span className="nav-badge">{metrics.tasks}</span>}
                </NavLink>
                <NavLink to="/team" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                    <Users size={18} />
                    Team & Subs
                </NavLink>

                <div className="nav-label">Finance</div>
                <NavLink to="/invoices" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                    <FileText size={18} />
                    Estimates & Invoices
                </NavLink>

                <div className="nav-label">Relationships</div>
                <NavLink to="/clients" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                    <Contact size={18} />
                    Clients
                </NavLink>
                <NavLink to="/contractors" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                    <Contact size={18} />
                    General Contractors
                </NavLink>
            </div>

            <div className="sidebar-user">
                <div className="avatar">MH</div>
                <div className="avatar-info">
                    <div className="avatar-name">Marcus Hill</div>
                    <div className="avatar-role">Owner / Admin</div>
                </div>
            </div>
        </aside>
    );
}
