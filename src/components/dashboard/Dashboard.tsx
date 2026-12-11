import { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Brain, BookOpen, Timer, Activity, TrendingUp, Target } from 'lucide-react';

interface DashboardProps {
  onNavigate: (module: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { brainScore, userProgress } = useApp();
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

  console.log('Dashboard render:', { brainScore, userProgress, isMobile });

  // Calculate module progress from brain score
  const modules = [
    { name: 'Vocabulary', icon: BookOpen, color: '#f59e0b', progress: brainScore?.vocabulary || 0 },
    { name: 'Memory', icon: Brain, color: '#10b981', progress: brainScore?.memory || 0 },
    { name: 'Reaction', icon: Timer, color: '#ef4444', progress: brainScore?.reaction || 0 },
    { name: 'Attention', icon: Activity, color: '#10b981', progress: brainScore?.attention || 0 },
  ];

  // Get recent activity from actual results
  const getRecentActivity = () => {
    const allResults: Array<{ type: string; score: number; time: Date }> = [];
    
    // Add results from each module
    if (userProgress.cog_nback.length > 0) {
      userProgress.cog_nback.slice(-3).forEach(r => 
        allResults.push({ type: 'N-Back', score: r.accuracy, time: r.timestamp })
      );
    }
    if (userProgress.cog_logic.length > 0) {
      userProgress.cog_logic.slice(-3).forEach(r => 
        allResults.push({ type: 'Logic', score: r.accuracy, time: r.timestamp })
      );
    }
    if (userProgress.cog_numerical.length > 0) {
      userProgress.cog_numerical.slice(-3).forEach(r => 
        allResults.push({ type: 'Math', score: r.accuracy, time: r.timestamp })
      );
    }
    if (userProgress.readingResults.length > 0) {
      userProgress.readingResults.slice(-3).forEach(r => 
        allResults.push({ type: 'Reading', score: r.accuracy, time: r.timestamp })
      );
    }
    if (userProgress.cog_dualtask.length > 0) {
      userProgress.cog_dualtask.slice(-3).forEach(r => 
        allResults.push({ type: 'Dual Task', score: r.accuracy, time: r.timestamp })
      );
    }

    // Sort by time and take most recent
    allResults.sort((a, b) => b.time.getTime() - a.time.getTime());
    return allResults.slice(0, 5).map(activity => ({
      type: activity.type,
      score: activity.score,
      time: formatTimeAgo(activity.time)
    }));
  };

  const recentActivity = getRecentActivity();

  // Calculate daily goal completion
  const getDailyGoal = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let completedModules = 0;
    const todayResults = new Set<string>();
    
    // Check each module for activity today
    const checkModuleResults = (results: Array<{ timestamp: Date }>, moduleName: string) => {
      results.forEach(r => {
        const resultDate = new Date(r.timestamp);
        resultDate.setHours(0, 0, 0, 0);
        if (resultDate.getTime() === today.getTime()) {
          todayResults.add(moduleName);
        }
      });
    };

    checkModuleResults(userProgress.cog_nback, 'N-Back');
    checkModuleResults(userProgress.cog_logic, 'Logic');
    checkModuleResults(userProgress.cog_numerical, 'Math');
    checkModuleResults(userProgress.cog_dualtask, 'Dual Task');
    checkModuleResults(userProgress.readingResults, 'Reading');
    checkModuleResults(userProgress.recallResults, 'Recall');
    checkModuleResults(userProgress.speedReadResults, 'Speed Reading');

    completedModules = todayResults.size;
    const goal = 3;
    return { completed: completedModules, total: goal };
  };

  const dailyGoal = getDailyGoal();

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div style={{ padding: isMobile ? '16px' : '32px', color: '#f8f9fa', backgroundColor: '#0a0a0f' }}>
      {/* Header */}
      <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <h1 style={{ fontSize: isMobile ? '24px' : '30px', fontWeight: 'bold', marginBottom: '8px', color: '#f8f9fa' }}>Welcome back!</h1>
        <p style={{ fontSize: isMobile ? '14px' : '16px', color: '#6b7280' }}>Ready to train your brain today?</p>
      </div>

      {/* Brain Score Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fit, minmax(200px, 1fr))', gap: isMobile ? '12px' : '16px', marginBottom: isMobile ? '16px' : '24px' }}>
        <div style={{ backgroundColor: '#1a1a2e', borderRadius: '16px', padding: isMobile ? '16px' : '24px', textAlign: 'center', border: '1px solid #2d2d3a' }}>
          <div style={{ fontSize: isMobile ? '28px' : '36px', fontWeight: 'bold', color: '#f59e0b' }}>{brainScore?.overall || 0}</div>
          <div style={{ fontSize: isMobile ? '12px' : '14px', fontWeight: '500', color: '#f8f9fa' }}>Overall Score</div>
          <div style={{ fontSize: isMobile ? '10px' : '12px', color: '#6b7280' }}>out of 100</div>
        </div>
        <div style={{ backgroundColor: '#1a1a2e', borderRadius: '16px', padding: isMobile ? '16px' : '24px', textAlign: 'center', border: '1px solid #2d2d3a' }}>
          <div style={{ fontSize: isMobile ? '28px' : '36px', fontWeight: 'bold', color: '#10b981' }}>{brainScore?.memory || 0}</div>
          <div style={{ fontSize: isMobile ? '12px' : '14px', fontWeight: '500', color: '#f8f9fa' }}>Memory</div>
        </div>
        <div style={{ backgroundColor: '#1a1a2e', borderRadius: '16px', padding: isMobile ? '16px' : '24px', textAlign: 'center', border: '1px solid #2d2d3a' }}>
          <div style={{ fontSize: isMobile ? '28px' : '36px', fontWeight: 'bold', color: '#ef4444' }}>{brainScore?.reaction || 0}</div>
          <div style={{ fontSize: isMobile ? '12px' : '14px', fontWeight: '500', color: '#f8f9fa' }}>Reaction</div>
        </div>
        <div style={{ backgroundColor: '#1a1a2e', borderRadius: '16px', padding: isMobile ? '16px' : '24px', textAlign: 'center', border: '1px solid #2d2d3a' }}>
          <div style={{ fontSize: isMobile ? '28px' : '36px', fontWeight: 'bold', color: '#f59e0b' }}>{brainScore?.attention || 0}</div>
          <div style={{ fontSize: isMobile ? '12px' : '14px', fontWeight: '500', color: '#f8f9fa' }}>Attention</div>
        </div>
      </div>

      {/* Daily Goal */}
      <div style={{ backgroundColor: '#1a1a2e', borderRadius: '16px', padding: isMobile ? '16px' : '24px', marginBottom: isMobile ? '16px' : '24px', border: '1px solid #2d2d3a' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '12px' : '0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Target size={isMobile ? 20 : 24} style={{ color: '#f59e0b' }} />
            <div>
              <h3 style={{ fontWeight: '600', color: '#f8f9fa', fontSize: isMobile ? '16px' : '18px' }}>Daily Goal</h3>
              <p style={{ fontSize: isMobile ? '12px' : '14px', color: '#6b7280' }}>Complete {dailyGoal.total} training modules</p>
            </div>
          </div>
          <div style={{ fontSize: isMobile ? '20px' : '24px', fontWeight: 'bold', color: '#f59e0b' }}>{dailyGoal.completed}/{dailyGoal.total}</div>
        </div>
        <div style={{ width: '100%', backgroundColor: '#0a0a0f', borderRadius: '8px', height: '8px' }}>
          <div style={{ backgroundColor: '#f59e0b', height: '8px', borderRadius: '8px', width: `${(dailyGoal.completed / dailyGoal.total) * 100}%` }} />
        </div>
      </div>

      {/* Module Progress */}
      <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <h2 style={{ fontSize: isMobile ? '18px' : '20px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f8f9fa' }}>
          <TrendingUp size={isMobile ? 18 : 20} />
          Module Progress
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: isMobile ? '12px' : '16px' }}>
          {modules.map((module) => (
            <div key={module.name} style={{ backgroundColor: '#1a1a2e', borderRadius: '16px', padding: isMobile ? '16px' : '24px', border: '1px solid #2d2d3a' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <module.icon size={isMobile ? 20 : 24} style={{ color: module.color }} />
                <span style={{ fontWeight: '600', color: '#f8f9fa', fontSize: isMobile ? '14px' : '16px' }}>{module.name}</span>
              </div>
              <div style={{ width: '100%', backgroundColor: '#0a0a0f', borderRadius: '8px', height: '8px' }}>
                <div style={{ backgroundColor: module.color, height: '8px', borderRadius: '8px', width: `${module.progress}%` }} />
              </div>
              <p style={{ fontSize: isMobile ? '12px' : '14px', color: '#6b7280', marginTop: '8px' }}>{module.progress}% complete</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <h2 style={{ fontSize: isMobile ? '18px' : '20px', fontWeight: '600', marginBottom: '16px', color: '#f8f9fa' }}>Recent Activity</h2>
        <div style={{ backgroundColor: '#1a1a2e', borderRadius: '16px', padding: isMobile ? '16px' : '24px', border: '1px solid #2d2d3a' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recentActivity.length > 0 ? recentActivity.map((activity, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: idx !== recentActivity.length - 1 ? '1px solid #2d2d3a' : 'none', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '8px' : '0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: isMobile ? '32px' : '40px', height: isMobile ? '32px' : '40px', backgroundColor: '#0a0a0f', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Activity size={isMobile ? 16 : 20} style={{ color: '#f59e0b' }} />
                  </div>
                  <div>
                    <p style={{ fontWeight: '500', color: '#f8f9fa', fontSize: isMobile ? '14px' : '16px' }}>{activity.type}</p>
                    <p style={{ fontSize: isMobile ? '12px' : '14px', color: '#6b7280' }}>{activity.time}</p>
                  </div>
                </div>
                <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 'bold', color: '#10b981' }}>{activity.score}%</div>
              </div>
            )) : (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px', fontSize: isMobile ? '14px' : '16px' }}>No recent activity yet. Start training to see your progress!</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 style={{ fontSize: isMobile ? '18px' : '20px', fontWeight: '600', marginBottom: '16px', color: '#f8f9fa' }}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(200px, 1fr))', gap: isMobile ? '12px' : '16px' }}>
          <button
            onClick={() => onNavigate('vocabulary')}
            style={{ height: isMobile ? '70px' : '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', backgroundColor: '#f59e0b', color: '#0a0a0f', borderRadius: '12px', fontWeight: '600', border: 'none', cursor: 'pointer', padding: isMobile ? '12px' : '16px', fontSize: isMobile ? '14px' : '16px' }}
          >
            <BookOpen size={isMobile ? 20 : 24} />
            <span>Start Vocabulary</span>
          </button>
          <button
            onClick={() => onNavigate('memory')}
            style={{ height: isMobile ? '70px' : '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', backgroundColor: 'transparent', color: '#f8f9fa', borderRadius: '12px', fontWeight: '600', border: '1px solid #2d2d3a', cursor: 'pointer', padding: isMobile ? '12px' : '16px', fontSize: isMobile ? '14px' : '16px' }}
          >
            <Brain size={isMobile ? 20 : 24} />
            <span>Memory Training</span>
          </button>
          <button
            onClick={() => onNavigate('reaction')}
            style={{ height: isMobile ? '70px' : '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', backgroundColor: 'transparent', color: '#f8f9fa', borderRadius: '12px', fontWeight: '600', border: '1px solid #2d2d3a', cursor: 'pointer', padding: isMobile ? '12px' : '16px', fontSize: isMobile ? '14px' : '16px' }}
          >
            <Timer size={isMobile ? 20 : 24} />
            <span>Reaction Test</span>
          </button>
        </div>
      </div>
    </div>
  );
}
