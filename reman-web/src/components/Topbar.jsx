import { ExternalLink, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Topbar({ title = "Good morning, Marcus" }) {
    const navigate = useNavigate();
    return (
        <div className="topbar">
            <div className="topbar-title">{title}</div>
            <div className="topbar-actions">
                <button className="btn">
                    Reports <ExternalLink size={14} />
                </button>
                <button className="btn btn-primary" onClick={() => navigate('/new-project')}>
                    <Plus size={16} /> New project
                </button>
            </div>
        </div>
    );
}
