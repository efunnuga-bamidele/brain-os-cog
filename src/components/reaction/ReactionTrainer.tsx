import { useState, useCallback, useEffect, useRef } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useApp } from '../../contexts/AppContext';
import { Play, RotateCcw, Zap, Target, Timer } from 'lucide-react';

type Phase = 'menu' | 'waiting' | 'stimulus' | 'results';
type ReactionMode = 'visual' | 'audio' | 'choice' | 'gonogo';

export function ReactionTrainer() {
  const { addCognitiveResult } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [mode, setMode] = useState<ReactionMode>('visual');
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number>(0);
  const [currentRound, setCurrentRound] = useState(0);
  const [earlyClick, setEarlyClick] = useState(false);
  
  // Choice mode specific
  const [targetColor, setTargetColor] = useState<'green' | 'red' | 'blue'>('green');
  const [userChoice, setUserChoice] = useState<'green' | 'red' | 'blue' | null>(null);
  
  // Go/No-Go mode specific
  const [shouldClick, setShouldClick] = useState(true);
  const [goNoGoScore, setGoNoGoScore] = useState(0);
  
  const timerRef = useRef<number | null>(null);
  const stimulusTimerRef = useRef<number | null>(null);

  const TOTAL_ROUNDS = 10;

  const startGame = useCallback(() => {
    setReactionTimes([]);
    setCurrentRound(0);
    setGoNoGoScore(0);
    setPhase('waiting');
    startRound();
  }, [mode]);

  const startRound = useCallback(() => {
    setEarlyClick(false);
    setUserChoice(null);
    
    // Set up mode-specific state
    if (mode === 'choice') {
      const colors: ('green' | 'red' | 'blue')[] = ['green', 'red', 'blue'];
      setTargetColor(colors[Math.floor(Math.random() * colors.length)]);
    }
    
    if (mode === 'gonogo') {
      setShouldClick(Math.random() > 0.3); // 70% go, 30% no-go
    }
    
    const randomDelay = Math.random() * 3000 + 1000;
    
    stimulusTimerRef.current = window.setTimeout(() => {
      setStartTime(Date.now());
      
      if (mode === 'audio') {
        playAudioStimulus();
      }
      
      setPhase('stimulus');
    }, randomDelay);
  }, [mode]);

  const playAudioStimulus = useCallback(() => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('Click now!');
      utterance.rate = 1.5;
      speechSynthesis.speak(utterance);
    }
  }, []);

  const handleEarlyClick = useCallback(() => {
    if (phase === 'waiting') {
      setEarlyClick(true);
      if (stimulusTimerRef.current) clearTimeout(stimulusTimerRef.current);
      
      timerRef.current = window.setTimeout(() => {
        startRound();
      }, 1000);
    }
  }, [phase, startRound]);

  const handleReaction = useCallback(() => {
    if (phase !== 'stimulus') return;

    const reactionTime = Date.now() - startTime;
    
    if (mode === 'gonogo') {
      if (shouldClick) {
        setReactionTimes(prev => [...prev, reactionTime]);
        setGoNoGoScore(prev => prev + 1);
      } else {
        // Incorrect click on no-go stimulus
        setGoNoGoScore(prev => prev - 1);
      }
    } else {
      setReactionTimes(prev => [...prev, reactionTime]);
    }
    
    if (currentRound < TOTAL_ROUNDS - 1) {
      setCurrentRound(prev => prev + 1);
      setPhase('waiting');
      timerRef.current = window.setTimeout(() => {
        startRound();
      }, 1000);
    } else {
      setPhase('results');
    }
  }, [phase, startTime, currentRound, startRound, mode, shouldClick]);

  const handleChoice = useCallback((color: 'green' | 'red' | 'blue') => {
    if (phase !== 'stimulus' || userChoice) return;
    
    const reactionTime = Date.now() - startTime;
    setUserChoice(color);
    
    if (color === targetColor) {
      setReactionTimes(prev => [...prev, reactionTime]);
    }
    
    setTimeout(() => {
      if (currentRound < TOTAL_ROUNDS - 1) {
        setCurrentRound(prev => prev + 1);
        setPhase('waiting');
        timerRef.current = window.setTimeout(() => {
          startRound();
        }, 1000);
      } else {
        setPhase('results');
      }
    }, 500);
  }, [phase, startTime, currentRound, startRound, targetColor, userChoice]);

  const handleFinish = useCallback(async () => {
    const avgReaction = reactionTimes.length > 0 
      ? reactionTimes.reduce((sum, time) => sum + time, 0) / reactionTimes.length 
      : 0;
    
    let accuracy = 0;
    
    if (mode === 'gonogo') {
      accuracy = Math.round((goNoGoScore / TOTAL_ROUNDS) * 100);
    } else if (mode === 'choice') {
      accuracy = Math.round((reactionTimes.length / TOTAL_ROUNDS) * 100);
    } else {
      accuracy = Math.max(0, Math.min(100, Math.round((500 - avgReaction) / 5)));
    }

    await addCognitiveResult({
      gameKey: 'reaction',
      level: 1,
      accuracy,
      timestamp: new Date(),
      metadata: {
        mode,
        averageReactionTime: avgReaction,
        reactionTimes,
        totalRounds: TOTAL_ROUNDS,
        goNoGoScore: mode === 'gonogo' ? goNoGoScore : undefined,
      },
    });
  }, [reactionTimes, mode, goNoGoScore, addCognitiveResult]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (stimulusTimerRef.current) clearTimeout(stimulusTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase === 'results') {
      handleFinish();
    }
  }, [phase, handleFinish]);

  if (phase === 'menu') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Reaction Training</h1>
          <p className="text-brain-text-muted">Test and improve your reaction time</p>
        </div>

        <Card className="space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Training Mode</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setMode('visual')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  mode === 'visual'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="text-2xl mb-1">👁️</div>
                <div className="text-sm font-medium">Visual</div>
                <div className="text-xs text-brain-text-muted">Click on green</div>
              </button>
              
              <button
                onClick={() => setMode('audio')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  mode === 'audio'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="text-2xl mb-1">🔊</div>
                <div className="text-sm font-medium">Audio</div>
                <div className="text-xs text-brain-text-muted">Click on sound</div>
              </button>
              
              <button
                onClick={() => setMode('choice')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  mode === 'choice'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="text-2xl mb-1">🎯</div>
                <div className="text-sm font-medium">Choice</div>
                <div className="text-xs text-brain-text-muted">Match the color</div>
              </button>
              
              <button
                onClick={() => setMode('gonogo')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  mode === 'gonogo'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="text-2xl mb-1">⚡</div>
                <div className="text-sm font-medium">Go/No-Go</div>
                <div className="text-xs text-brain-text-muted">Inhibition task</div>
              </button>
            </div>
          </div>

          <div className="p-4 bg-brain-ink rounded-xl">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Zap size={20} className="text-brain-amber" />
              How it works
            </h4>
            <p className="text-sm text-brain-text-muted">
              {mode === 'visual' && 'Click as quickly as possible when the screen turns green. Average human reaction time is 200-300ms.'}
              {mode === 'audio' && 'Click as quickly as possible when you hear the sound. Tests auditory reaction time.'}
              {mode === 'choice' && 'Click the button matching the displayed color. Tests choice reaction time and decision making.'}
              {mode === 'gonogo' && 'Click only when the screen is green (Go). Wait when it\'s red (No-Go). Tests impulse control.'}
            </p>
          </div>

          <Button onClick={startGame} className="w-full">
            <Play size={16} className="mr-2" />
            Start Test
          </Button>
        </Card>
      </div>
    );
  }

  if (phase === 'waiting') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Reaction Training</h1>
            <p className="text-brain-text-muted">
              Round {currentRound + 1} of {TOTAL_ROUNDS} · {mode}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <Card 
          className="min-h-[400px] flex items-center justify-center cursor-pointer bg-brain-rust/20 border-brain-rust"
          onClick={handleEarlyClick}
        >
          <div className="text-center space-y-4">
            {earlyClick ? (
              <>
                <div className="text-6xl">⚠️</div>
                <div className="text-xl font-bold text-brain-rust">Too Early!</div>
                <p className="text-brain-text-muted">
                  {mode === 'audio' ? 'Wait for the sound' : 'Wait for the screen to change'}
                </p>
              </>
            ) : (
              <>
                <div className="text-6xl">{mode === 'audio' ? '�' : '��'}</div>
                <div className="text-xl font-bold">
                  {mode === 'audio' ? 'Listen...' : 'Wait for Green...'}
                </div>
                <p className="text-brain-text-muted">
                  {mode === 'audio' ? 'Click when you hear the sound' : 'Click when the screen changes'}
                </p>
              </>
            )}
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'stimulus') {
    if (mode === 'choice') {
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Reaction Training</h1>
              <p className="text-brain-text-muted">
                Round {currentRound + 1} of {TOTAL_ROUNDS} · Choice Mode
              </p>
            </div>
            <Button variant="secondary" onClick={() => setPhase('menu')}>
              <RotateCcw size={16} className="mr-2" />
              Exit
            </Button>
          </div>

          <Card className="min-h-[400px] flex flex-col items-center justify-center space-y-8">
            <div 
              className={`w-32 h-32 rounded-full ${
                targetColor === 'green' ? 'bg-brain-sage' : 
                targetColor === 'red' ? 'bg-brain-rust' : 'bg-blue-500'
              }`}
            />
            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => handleChoice('green')}
                disabled={!!userChoice}
                className={`p-4 rounded-xl border-2 transition-all ${
                  userChoice === 'green' ? 'border-brain-amber' : 'border-brain-line'
                } ${userChoice ? 'opacity-50' : 'hover:border-brain-amber/50'}`}
              >
                <div className="w-12 h-12 rounded-full bg-brain-sage mx-auto" />
              </button>
              <button
                onClick={() => handleChoice('red')}
                disabled={!!userChoice}
                className={`p-4 rounded-xl border-2 transition-all ${
                  userChoice === 'red' ? 'border-brain-amber' : 'border-brain-line'
                } ${userChoice ? 'opacity-50' : 'hover:border-brain-amber/50'}`}
              >
                <div className="w-12 h-12 rounded-full bg-brain-rust mx-auto" />
              </button>
              <button
                onClick={() => handleChoice('blue')}
                disabled={!!userChoice}
                className={`p-4 rounded-xl border-2 transition-all ${
                  userChoice === 'blue' ? 'border-brain-amber' : 'border-brain-line'
                } ${userChoice ? 'opacity-50' : 'hover:border-brain-amber/50'}`}
              >
                <div className="w-12 h-12 rounded-full bg-blue-500 mx-auto" />
              </button>
            </div>
          </Card>
        </div>
      );
    }

    if (mode === 'gonogo') {
      const bgColor = shouldClick ? 'bg-brain-sage/20 border-brain-sage' : 'bg-brain-rust/20 border-brain-rust';
      const icon = shouldClick ? '🟢' : '🔴';
      const text = shouldClick ? 'CLICK!' : 'WAIT!';
      
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Reaction Training</h1>
              <p className="text-brain-text-muted">
                Round {currentRound + 1} of {TOTAL_ROUNDS} · Go/No-Go
              </p>
            </div>
            <Button variant="secondary" onClick={() => setPhase('menu')}>
              <RotateCcw size={16} className="mr-2" />
              Exit
            </Button>
          </div>

          <Card 
            className={`min-h-[400px] flex items-center justify-center cursor-pointer ${bgColor}`}
            onClick={handleReaction}
          >
            <div className="text-center space-y-4">
              <div className="text-6xl">{icon}</div>
              <div className={`text-xl font-bold ${shouldClick ? 'text-brain-sage' : 'text-brain-rust'}`}>
                {text}
              </div>
              <p className="text-brain-text-muted">
                {shouldClick ? 'Click now!' : 'Do not click!'}
              </p>
            </div>
          </Card>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Reaction Training</h1>
            <p className="text-brain-text-muted">
              Round {currentRound + 1} of {TOTAL_ROUNDS} · {mode === 'audio' ? 'Audio Mode' : 'Visual Mode'}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <Card 
          className="min-h-[400px] flex items-center justify-center cursor-pointer bg-brain-sage/20 border-brain-sage"
          onClick={handleReaction}
        >
          <div className="text-center space-y-4">
            <div className="text-6xl">{mode === 'audio' ? '🔊' : '🟢'}</div>
            <div className="text-xl font-bold text-brain-sage">
              {mode === 'audio' ? 'CLICK NOW!' : 'CLICK NOW!'}
            </div>
            <p className="text-brain-text-muted">As fast as you can!</p>
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'results') {
    const avgReaction = reactionTimes.length > 0 
      ? Math.round(reactionTimes.reduce((sum, time) => sum + time, 0) / reactionTimes.length)
      : 0;
    const bestReaction = reactionTimes.length > 0 ? Math.min(...reactionTimes) : 0;
    const worstReaction = reactionTimes.length > 0 ? Math.max(...reactionTimes) : 0;

    const getRating = (time: number) => {
      if (time < 200) return { text: 'Elite', color: 'text-brain-sage' };
      if (time < 250) return { text: 'Excellent', color: 'text-brain-sage' };
      if (time < 300) return { text: 'Good', color: 'text-brain-amber' };
      if (time < 400) return { text: 'Average', color: 'text-brain-amber' };
      return { text: 'Needs Practice', color: 'text-brain-rust' };
    };

    const rating = getRating(avgReaction);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Test Complete!</h1>
          <p className="text-brain-text-muted">Reaction Time Results · {mode}</p>
        </div>

        <Card className="text-center space-y-6">
          {mode === 'gonogo' ? (
            <>
              <div className="text-6xl font-bold text-brain-amber">{goNoGoScore}/{TOTAL_ROUNDS}</div>
              <p className="text-brain-text-muted">Go/No-Go Score</p>
              <div className={`text-xl font-semibold ${goNoGoScore >= 7 ? 'text-brain-sage' : goNoGoScore >= 4 ? 'text-brain-amber' : 'text-brain-rust'}`}>
                {goNoGoScore >= 7 ? 'Excellent' : goNoGoScore >= 4 ? 'Good' : 'Needs Practice'}
              </div>
            </>
          ) : mode === 'choice' ? (
            <>
              <div className="text-6xl font-bold text-brain-amber">{reactionTimes.length}/{TOTAL_ROUNDS}</div>
              <p className="text-brain-text-muted">Correct Choices</p>
              {reactionTimes.length > 0 && (
                <>
                  <div className="text-4xl font-bold">{avgReaction}ms</div>
                  <p className="text-brain-text-muted">Average Reaction Time</p>
                  <div className={`text-xl font-semibold ${rating.color}`}>{rating.text}</div>
                </>
              )}
            </>
          ) : (
            <>
              <div className="text-6xl font-bold text-brain-amber">{avgReaction}ms</div>
              <p className="text-brain-text-muted">Average Reaction Time</p>
              <div className={`text-xl font-semibold ${rating.color}`}>{rating.text}</div>
            </>
          )}

          {mode !== 'gonogo' && reactionTimes.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-brain-sage/20 rounded-xl">
                <div className="text-2xl font-bold text-brain-sage">{bestReaction}ms</div>
                <p className="text-sm text-brain-text-muted">Best</p>
              </div>
              <div className="p-4 bg-brain-amber/20 rounded-xl">
                <div className="text-2xl font-bold text-brain-amber">{avgReaction}ms</div>
                <p className="text-sm text-brain-text-muted">Average</p>
              </div>
              <div className="p-4 bg-brain-rust/20 rounded-xl">
                <div className="text-2xl font-bold text-brain-rust">{worstReaction}ms</div>
                <p className="text-sm text-brain-text-muted">Worst</p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm text-brain-text-muted">Individual Results:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {mode === 'gonogo' ? (
                <div className="text-sm text-brain-text-muted">
                  Score based on correct Go responses and avoiding No-Go clicks
                </div>
              ) : (
                reactionTimes.map((time, index) => (
                  <div key={index} className="px-3 py-1 bg-brain-ink rounded-lg text-sm">
                    {time}ms
                  </div>
                ))
              )}
            </div>
          </div>

          {(mode === 'visual' || mode === 'audio') && avgReaction < 250 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Target size={20} />
              <span className="font-semibold">Excellent reflexes! Above average performance.</span>
            </div>
          )}
          {(mode === 'visual' || mode === 'audio') && avgReaction > 350 && (
            <div className="flex items-center justify-center gap-2 text-brain-rust">
              <Timer size={20} />
              <span className="font-semibold">Keep practicing to improve your reaction time.</span>
            </div>
          )}
          {mode === 'gonogo' && goNoGoScore >= 7 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Target size={20} />
              <span className="font-semibold">Excellent impulse control!</span>
            </div>
          )}
          {mode === 'choice' && reactionTimes.length >= 8 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Target size={20} />
              <span className="font-semibold">Excellent choice reaction time!</span>
            </div>
          )}
        </Card>

        <div className="flex gap-4">
          <Button onClick={startGame} className="flex-1">
            <Play size={16} className="mr-2" />
            Try Again
          </Button>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Menu
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
