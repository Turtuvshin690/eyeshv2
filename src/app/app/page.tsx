import AuthGate from '@/components/AuthGate';
import LearningDashboard from '@/components/LearningDashboard';
export default function AppPage() {
  return <AuthGate><LearningDashboard /></AuthGate>;
}
