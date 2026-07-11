import { useAuth } from '../context/AuthContext';
import SeekerDashboard from './SeekerDashboard';
import RecruiterDashboard from './RecruiterDashboard';

export default function Dashboard() {
  const { profile } = useAuth();
  if (!profile) return null;
  return profile.role === 'seeker' ? <SeekerDashboard /> : <RecruiterDashboard />;
}
