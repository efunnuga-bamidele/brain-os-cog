import React, { useState } from 'react';
import {
  Brain, BookOpen, Activity, Timer, Calculator,
  Puzzle, Eye, MessageSquare, Split, BarChart3,
  Settings, Flame, Award, Zap, X, Menu
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  section: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={20} />, section: 'dashboard' },
  { id: 'vocabulary', label: 'Vocabulary', icon: <BookOpen size={20} />, section: 'vocabulary' },
  { id: 'memory', label: 'Memory', icon: <Brain size={20} />, section: 'memory' },
  { id: 'logic', label: 'Logic', icon: <Puzzle size={20} />, section: 'logic' },
  { id: 'reading', label: 'Reading', icon: <Eye size={20} />, section: 'reading' },
  { id: 'reaction', label: 'Reaction', icon: <Timer size={20} />, section: 'reaction' },
  { id: 'attention', label: 'Attention', icon: <Activity size={20} />, section: 'attention' },
  { id: 'math', label: 'Math', icon: <Calculator size={20} />, section: 'math' },
  { id: 'language', label: 'Language', icon: <MessageSquare size={20} />, section: 'language' },
  { id: 'dual', label: 'Dual Task', icon: <Split size={20} />, section: 'dual' },
  { id: 'settings', label: 'Settings', icon: <Settings size={20} />, section: 'settings' },
];

interface NavigationProps {
  currentModule: string;
  onNavigate: (module: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobile?: boolean;
}

export function Navigation({ currentModule, onNavigate, isCollapsed, onToggleCollapse, isMobile = false }: NavigationProps) {
  const { userProgress } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Calculate streak from user progress
  const calculateStreak = (): number => {
    const lastActive = userProgress.lastActive;
    if (!lastActive) return 0;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastActiveDate = new Date(lastActive);
    lastActiveDate.setHours(0, 0, 0, 0);
    
    const diffDays = Math.floor((today.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return userProgress.streak || 1;
    if (diffDays === 1) return userProgress.streak || 0;
    return 0;
  };

  const streak = calculateStreak();
  const level = userProgress.level || 1;
  const xp = userProgress.totalXP || 0;

  // Mobile menu overlay
  if (isMobile) {
    return (
      <>
        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          style={{
            position: 'fixed',
            top: '16px',
            left: '16px',
            zIndex: 100,
            width: '48px',
            height: '48px',
            backgroundColor: '#1a1a2e',
            border: '1px solid #2d2d3a',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: '12px'
          }}
        >
          <Menu size={24} style={{ color: '#f8f9fa' }} />
        </button>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <>
            <div
              onClick={() => setIsMobileMenuOpen(false)}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                zIndex: 200
              }}
            />
            <nav style={{
              position: 'fixed',
              left: 0,
              top: 0,
              height: '100%',
              width: '280px',
              backgroundColor: '#1a1a2e',
              zIndex: 300,
              transform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
              transition: 'transform 0.3s ease-in-out',
              display: 'flex',
              flexDirection: 'column'
            }}>
              {/* Header */}
              <div style={{ padding: '20px', borderBottom: '1px solid #2d2d3a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', backgroundColor: '#f59e0b', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Brain style={{ color: '#0a0a0f' }} size={24} />
                  </div>
                  <div>
                    <h1 style={{ fontWeight: 'bold', fontSize: '18px', color: '#f8f9fa' }}>BRAINOS</h1>
                    <p style={{ fontSize: '12px', color: '#6b7280' }}>Cognitive Training</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    width: '36px',
                    height: '36px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <X size={24} style={{ color: '#6b7280' }} />
                </button>
              </div>

              {/* Navigation Items */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      transition: 'all 0.2s',
                      cursor: 'pointer',
                      color: currentModule === item.id ? '#f59e0b' : '#6b7280',
                      backgroundColor: currentModule === item.id ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                      border: 'none'
                    }}
                  >
                    {item.icon}
                    <span style={{ fontWeight: '500', fontSize: '16px' }}>{item.label}</span>
                  </button>
                ))}
              </div>

              {/* User Stats */}
              <div style={{ padding: '20px', borderTop: '1px solid #2d2d3a', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <Flame style={{ color: '#f59e0b' }} size={16} />
                  <span style={{ color: '#6b7280' }}>Streak</span>
                  <span style={{ fontWeight: 'bold', color: '#f8f9fa' }}>{streak} days</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <Award style={{ color: '#10b981' }} size={16} />
                  <span style={{ color: '#6b7280' }}>Level</span>
                  <span style={{ fontWeight: 'bold', color: '#f8f9fa' }}>{level}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <Zap style={{ color: '#f59e0b' }} size={16} />
                  <span style={{ color: '#6b7280' }}>XP</span>
                  <span style={{ fontWeight: 'bold', color: '#f8f9fa' }}>{xp.toLocaleString()}</span>
                </div>
              </div>
            </nav>
          </>
        )}
      </>
    );
  }

  // Desktop Navigation
  return (
    <nav style={{
      position: 'fixed',
      left: 0,
      top: 0,
      height: '100%',
      backgroundColor: '#1a1a2e',
      borderRight: '1px solid #2d2d3a',
      transition: 'all 0.3s',
      zIndex: 50,
      width: isCollapsed ? '64px' : '256px'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Logo */}
        <div style={{ padding: '16px', borderBottom: '1px solid #2d2d3a' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', backgroundColor: '#f59e0b', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Brain style={{ color: '#0a0a0f' }} size={24} />
            </div>
            {!isCollapsed && (
              <div>
                <h1 style={{ fontWeight: 'bold', fontSize: '18px', color: '#f8f9fa' }}>BRAINOS</h1>
                <p style={{ fontSize: '12px', color: '#6b7280' }}>Cognitive Training</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: isCollapsed ? '0' : '12px',
                padding: isCollapsed ? '12px' : '12px 16px',
                borderRadius: '12px',
                transition: 'all 0.2s',
                cursor: 'pointer',
                color: currentModule === item.id ? '#f59e0b' : '#6b7280',
                backgroundColor: currentModule === item.id ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                justifyContent: isCollapsed ? 'center' : 'flex-start',
                border: 'none'
              }}
              title={isCollapsed ? item.label : undefined}
            >
              {item.icon}
              {!isCollapsed && <span style={{ fontWeight: '500' }}>{item.label}</span>}
            </button>
          ))}
        </div>

        {/* User Stats */}
        {!isCollapsed && (
          <div style={{ padding: '16px', borderTop: '1px solid #2d2d3a', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <Flame style={{ color: '#f59e0b' }} size={16} />
              <span style={{ color: '#6b7280' }}>Streak</span>
              <span style={{ fontWeight: 'bold', color: '#f8f9fa' }}>{streak} days</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <Award style={{ color: '#10b981' }} size={16} />
              <span style={{ color: '#6b7280' }}>Level</span>
              <span style={{ fontWeight: 'bold', color: '#f8f9fa' }}>{level}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <Zap style={{ color: '#f59e0b' }} size={16} />
              <span style={{ color: '#6b7280' }}>XP</span>
              <span style={{ fontWeight: 'bold', color: '#f8f9fa' }}>{xp.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Collapse Toggle */}
        <div style={{ padding: '16px', borderTop: '1px solid #2d2d3a' }}>
          <button
            onClick={onToggleCollapse}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0a0a0f'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Activity size={20} style={{ transition: 'transform 0.3s', transform: isCollapsed ? 'rotate(180deg)' : 'none' }} />
          </button>
        </div>
      </div>
    </nav>
  );
}
