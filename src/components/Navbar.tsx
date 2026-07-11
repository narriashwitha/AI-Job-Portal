import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Briefcase, Menu, X, LogOut, LayoutDashboard, User, Brain, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';

export default function Navbar() {
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">
              Hire<span className="text-blue-600">AI</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" className={linkClass} end>Home</NavLink>
            <NavLink to="/about" className={linkClass}>About</NavLink>
            <NavLink to="/jobs" className={linkClass}>Jobs</NavLink>
            {profile?.role === 'seeker' && (
              <NavLink to="/resume-analyzer" className={linkClass}>
                <span className="inline-flex items-center gap-1"><Brain className="w-4 h-4" /> Resume AI</span>
              </NavLink>
            )}
            {profile?.role === 'seeker' && (
              <NavLink to="/interview-prep" className={linkClass}>
                <span className="inline-flex items-center gap-1"><Sparkles className="w-4 h-4" /> Interview AI</span>
              </NavLink>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {profile ? (
              <>
                <NavLink to="/dashboard" className={linkClass}>
                  <span className="inline-flex items-center gap-1.5"><LayoutDashboard className="w-4 h-4" /> Dashboard</span>
                </NavLink>
                <NavLink to="/profile" className={linkClass}>
                  <span className="inline-flex items-center gap-1.5"><User className="w-4 h-4" /> Profile</span>
                </NavLink>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="w-4 h-4" /> Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login"><Button variant="ghost" size="sm">Sign In</Button></Link>
                <Link to="/register"><Button size="sm">Get Started</Button></Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2 rounded-lg hover:bg-slate-100" onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-3 space-y-2">
            <MobileLink to="/" onClick={() => setOpen(false)}>Home</MobileLink>
            <MobileLink to="/about" onClick={() => setOpen(false)}>About</MobileLink>
            <MobileLink to="/jobs" onClick={() => setOpen(false)}>Jobs</MobileLink>
            {profile?.role === 'seeker' && <MobileLink to="/resume-analyzer" onClick={() => setOpen(false)} icon={<Brain className="w-4 h-4" />}>Resume AI</MobileLink>}
            {profile?.role === 'seeker' && <MobileLink to="/interview-prep" onClick={() => setOpen(false)} icon={<Sparkles className="w-4 h-4" />}>Interview AI</MobileLink>}
            {profile && <MobileLink to="/dashboard" onClick={() => setOpen(false)} icon={<LayoutDashboard className="w-4 h-4" />}>Dashboard</MobileLink>}
            {profile && <MobileLink to="/profile" onClick={() => setOpen(false)} icon={<User className="w-4 h-4" />}>Profile</MobileLink>}
            <div className="pt-2 border-t border-slate-100">
              {profile ? (
                <button onClick={handleSignOut} className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              ) : (
                <div className="flex gap-2">
                  <Link to="/login" className="flex-1" onClick={() => setOpen(false)}><Button variant="outline" size="sm" className="w-full">Sign In</Button></Link>
                  <Link to="/register" className="flex-1" onClick={() => setOpen(false)}><Button size="sm" className="w-full">Get Started</Button></Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MobileLink({ to, children, onClick, icon }: { to: string; children: React.ReactNode; onClick: () => void; icon?: React.ReactNode }) {
  return (
    <NavLink to={to} onClick={onClick} end={to === '/'}
      className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'}`}>
      {icon}{children}
    </NavLink>
  );
}
