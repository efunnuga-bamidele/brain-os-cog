import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { Navigation } from './components/layout/Navigation';
import { Dashboard } from './components/dashboard/Dashboard';
import { VocabularyTrainer } from './components/vocabulary/VocabularyTrainer';
import { NBackTrainer } from './components/memory/NBackTrainer';
import { LogicTrainer } from './components/logic/LogicTrainer';
import { SpatialTrainer } from './components/logic/SpatialTrainer';
import { ReactionTrainer } from './components/reaction/ReactionTrainer';
import { NumericalTrainer } from './components/math/NumericalTrainer';
import { VerbalFluencyTrainer } from './components/language/VerbalFluencyTrainer';
import { AttentionTrainer } from './components/attention/AttentionTrainer';
import { DualTaskTrainer } from './components/dual/DualTaskTrainer';
import { Card } from './components/ui/Card';
import { Loader2 } from 'lucide-react';

// Placeholder components for other modules
function PlaceholderModule({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">{title}</h1>
        <p className="text-brain-text-muted">{description}</p>
      </div>
      <Card className="text-center py-12">
        <Loader2 className="mx-auto mb-4 text-brain-amber animate-spin" size={48} />
        <p className="text-brain-text-muted">This module is coming soon!</p>
      </Card>
    </div>
  );
}

function AppContent() {
  const { isLoading } = useApp();
  const [currentModule, setCurrentModule] = useState('dashboard');
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  console.log('AppContent render:', { isLoading, currentModule, isMobile });

  if (isLoading) {
    console.log('Showing loader');
    return (
      <div className="h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0a0f' }}>
        <Loader2 className="text-brain-amber animate-spin" size={48} style={{ color: '#f59e0b' }} />
      </div>
    );
  }

  const renderModule = () => {
    switch (currentModule) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentModule} />;
      case 'vocabulary':
        return <VocabularyTrainer />;
      case 'memory':
        return <NBackTrainer />;
      case 'logic':
        return <LogicTrainer />;
      case 'reading':
        return <SpatialTrainer />;
      case 'reaction':
        return <ReactionTrainer />;
      case 'math':
        return <NumericalTrainer />;
      case 'attention':
        return <AttentionTrainer />;
      case 'language':
        return <VerbalFluencyTrainer />;
      case 'dual':
        return <DualTaskTrainer />;
      case 'settings':
        return <PlaceholderModule title="Settings" description="Customize your BRAINOS experience" />;
      default:
        return <Dashboard onNavigate={setCurrentModule} />;
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a0f', color: '#f8f9fa' }}>
      <Navigation
        currentModule={currentModule}
        onNavigate={setCurrentModule}
        isCollapsed={isNavCollapsed}
        onToggleCollapse={() => setIsNavCollapsed(!isNavCollapsed)}
        isMobile={isMobile}
      />
      <main
        style={{
          marginLeft: isMobile ? '0px' : (isNavCollapsed ? '64px' : '256px'),
          padding: isMobile ? '16px' : '32px',
          transition: 'margin-left 0.3s'
        }}
      >
        {renderModule()}
      </main>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
