import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppShell from './components/layout/AppShell';

// Import Pages
import Dashboard from './pages/Dashboard';
import Detect from './pages/Detect';
import Coach from './pages/Coach';
import Insights from './pages/Insights';
import Challenges from './pages/Challenges';
import Wrapped from './pages/Wrapped';
import Actions from './pages/Actions';
import Profile from './pages/Profile';
import Onboarding from './pages/Onboarding';

export default function App() {
  return (
    <Router>
      <Toaster 
        position="top-center" 
        toastOptions={{
          style: {
            fontFamily: '"DM Sans", sans-serif',
            fontWeight: 600,
            borderRadius: '12px',
            background: '#1B3A2D',
            color: '#FDFAF5',
            fontSize: '13px',
            border: '1.5px solid rgba(253,250,245,0.1)'
          }
        }}
      />
      <Routes>
        {/* Onboarding doesn't show standard layout sidebar */}
        <Route path="/onboarding" element={<Onboarding />} />
        
        {/* All main views live inside standard AppShell wrapper */}
        <Route path="/" element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="detect" element={<Detect />} />
          <Route path="coach" element={<Coach />} />
          <Route path="insights/:category" element={<Insights />} />
          <Route path="challenges" element={<Challenges />} />
          <Route path="wrapped" element={<Wrapped />} />
          <Route path="actions" element={<Actions />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </Router>
  );
}
