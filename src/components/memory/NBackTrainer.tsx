import { useState, useCallback, useEffect, useRef } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useApp } from '../../contexts/AppContext';
import { NBACK_LETTERS, NBACK_GRID } from '../../data/cognitiveData';
import { Play, RotateCcw, Brain, Check, X } from 'lucide-react';

type Phase = 'menu' | 'instructions' | 'playing' | 'results';

export function NBackTrainer() {
  const { addCognitiveResult } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [nLevel, setNLevel] = useState(2);
  const [sequence, setSequence] = useState<string[]>([]);
  const [positionSequence, setPositionSequence] = useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showStimulus, setShowStimulus] = useState(false);
  const [userLetterMatch, setUserLetterMatch] = useState(false);
  const [userPositionMatch, setUserPositionMatch] = useState(false);
  const [correctLetter, setCorrectLetter] = useState(0);
  const [correctPosition, setCorrectPosition] = useState(0);
  const [totalLetter, setTotalLetter] = useState(0);
  const [totalPosition, setTotalPosition] = useState(0);
  
  const timerRef = useRef<number | null>(null);
  const stimulusTimerRef = useRef<number | null>(null);

  const SEQUENCE_LENGTH = 20;
  const STIMULUS_DURATION = 1000; // 1 second
  const INTERVAL_DURATION = 500; // 0.5 second between stimuli

  const startGame = useCallback(() => {
    const newSequence: string[] = [];
    const newPositionSequence: number[] = [];
    
    for (let i = 0; i < SEQUENCE_LENGTH; i++) {
      newSequence.push(NBACK_LETTERS[Math.floor(Math.random() * NBACK_LETTERS.length)]);
      newPositionSequence.push(Math.floor(Math.random() * NBACK_GRID));
    }
    
    setSequence(newSequence);
    setPositionSequence(newPositionSequence);
    setCurrentIndex(0);
    setLetterMatches([]);
    setPositionMatches([]);
    setCorrectLetter(0);
    setCorrectPosition(0);
    setTotalLetter(0);
    setTotalPosition(0);
    setPhase('playing');
  }, []);

  const handleMatch = useCallback((type: 'letter' | 'position', isMatch: boolean) => {
    if (currentIndex < nLevel) return; // Can't match before n steps

    const targetIndex = currentIndex - nLevel;
    
    if (type === 'letter') {
      const actualMatch = sequence[currentIndex] === sequence[targetIndex];
      setCorrectLetter(prev => prev + (isMatch === actualMatch ? 1 : 0));
      setTotalLetter(prev => prev + 1);
      setLetterMatches(prev => [...prev, isMatch === actualMatch ? 1 : 0]);
    } else {
      const actualMatch = positionSequence[currentIndex] === positionSequence[targetIndex];
      setCorrectPosition(prev => prev + (isMatch === actualMatch ? 1 : 0));
      setTotalPosition(prev => prev + 1);
      setPositionMatches(prev => [...prev, isMatch === actualMatch ? 1 : 0]);
    }
  }, [currentIndex, nLevel, sequence, positionSequence]);

  const nextStimulus = useCallback(() => {
    if (currentIndex >= SEQUENCE_LENGTH - 1) {
      setPhase('results');
      return;
    }

    setCurrentIndex(prev => prev + 1);
    setShowStimulus(true);
    setUserLetterMatch(false);
    setUserPositionMatch(false);

    stimulusTimerRef.current = window.setTimeout(() => {
      setShowStimulus(false);
      
      // Auto-submit if user didn't respond
      if (!userLetterMatch && !userPositionMatch) {
        if (currentIndex + 1 >= nLevel) {
          setTotalLetter(prev => prev + 1);
          setTotalPosition(prev => prev + 1);
          setLetterMatches(prev => [...prev, 0]);
          setPositionMatches(prev => [...prev, 0]);
        }
      }
      
      timerRef.current = window.setTimeout(nextStimulus, INTERVAL_DURATION);
    }, STIMULUS_DURATION);
  }, [currentIndex, nLevel, userLetterMatch, userPositionMatch]);

  useEffect(() => {
    if (phase === 'playing' && currentIndex === 0) {
      setShowStimulus(true);
      stimulusTimerRef.current = window.setTimeout(() => {
        setShowStimulus(false);
        timerRef.current = window.setTimeout(nextStimulus, INTERVAL_DURATION);
      }, STIMULUS_DURATION);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (stimulusTimerRef.current) clearTimeout(stimulusTimerRef.current);
    };
  }, [phase, currentIndex, nextStimulus]);

  const handleFinish = useCallback(async () => {
    const letterAccuracy = totalLetter > 0 ? Math.round((correctLetter / totalLetter) * 100) : 0;
    const positionAccuracy = totalPosition > 0 ? Math.round((correctPosition / totalPosition) * 100) : 0;
    const overallAccuracy = Math.round((letterAccuracy + positionAccuracy) / 2);

    await addCognitiveResult({
      gameKey: 'nback',
      level: nLevel,
      accuracy: overallAccuracy,
      timestamp: new Date(),
      metadata: {
        letterAccuracy,
        positionAccuracy,
        sequenceLength: SEQUENCE_LENGTH,
      },
    });
  }, [correctLetter, correctPosition, totalLetter, totalPosition, nLevel, addCognitiveResult]);

  useEffect(() => {
    if (phase === 'results') {
      handleFinish();
    }
  }, [phase, handleFinish]);

  if (phase === 'menu') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dual N-Back Training</h1>
          <p className="text-brain-text-muted">Enhance your working memory by tracking both letters and positions</p>
        </div>

        <Card className="space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Select N-Back Level</h3>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map(level => (
                <button
                  key={level}
                  onClick={() => setNLevel(level)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    nLevel === level
                      ? 'border-brain-amber bg-brain-amber/10'
                      : 'border-brain-line hover:border-brain-amber/50'
                  }`}
                >
                  <div className="text-2xl font-bold">{level}</div>
                  <div className="text-xs text-brain-text-muted">-Back</div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-brain-ink rounded-xl">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Brain size={20} className="text-brain-amber" />
              How it works
            </h4>
            <p className="text-sm text-brain-text-muted">
              You'll see a sequence of letters in different positions. Press the match buttons when the current 
              letter or position matches the one from {nLevel} steps ago. This trains your working memory capacity.
            </p>
          </div>

          <Button onClick={() => setPhase('instructions')} className="w-full">
            <Play size={16} className="mr-2" />
            Start Training
          </Button>
        </Card>
      </div>
    );
  }

  if (phase === 'instructions') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Instructions</h1>
          <p className="text-brain-text-muted">N = {nLevel}-Back Training</p>
        </div>

        <Card className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-brain-amber font-bold">1</span>
              </div>
              <p className="text-sm">Watch the sequence of letters appearing in different grid positions</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-brain-amber font-bold">2</span>
              </div>
              <p className="text-sm">Press "Letter Match" if the current letter matches the one from {nLevel} steps ago</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-brain-amber font-bold">3</span>
              </div>
              <p className="text-sm">Press "Position Match" if the current position matches the one from {nLevel} steps ago</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-brain-amber font-bold">4</span>
              </div>
              <p className="text-sm">Both can match simultaneously - press both buttons if needed</p>
            </div>
          </div>

          <div className="flex gap-4">
            <Button onClick={startGame} className="flex-1">
              <Play size={16} className="mr-2" />
              Begin
            </Button>
            <Button variant="secondary" onClick={() => setPhase('menu')}>
              <RotateCcw size={16} className="mr-2" />
              Back
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'playing') {
    const currentPosition = positionSequence[currentIndex];
    const currentLetter = sequence[currentIndex];

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">N-Back Training</h1>
            <p className="text-brain-text-muted">
              {currentIndex + 1} / {SEQUENCE_LENGTH} · N = {nLevel}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <Card className="space-y-6">
          {/* 3x3 Grid */}
          <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
            {Array.from({ length: NBACK_GRID }).map((_, i) => (
              <div
                key={i}
                className={`aspect-square rounded-lg flex items-center justify-center text-2xl font-bold transition-all ${
                  showStimulus && currentPosition === i
                    ? 'bg-brain-amber text-brain-ink scale-110'
                    : 'bg-brain-ink text-brain-text-muted'
                }`}
              >
                {showStimulus && currentPosition === i ? currentLetter : ''}
              </div>
            ))}
          </div>

          {/* Match Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <Button
              onClick={() => {
                if (!userLetterMatch && currentIndex >= nLevel) {
                  setUserLetterMatch(true);
                  handleMatch('letter', true);
                }
              }}
              disabled={currentIndex < nLevel || userLetterMatch || !showStimulus}
              className={userLetterMatch ? 'bg-brain-sage' : ''}
            >
              Letter Match
            </Button>
            <Button
              onClick={() => {
                if (!userPositionMatch && currentIndex >= nLevel) {
                  setUserPositionMatch(true);
                  handleMatch('position', true);
                }
              }}
              disabled={currentIndex < nLevel || userPositionMatch || !showStimulus}
              className={userPositionMatch ? 'bg-brain-sage' : ''}
            >
              Position Match
            </Button>
          </div>

          {/* Progress */}
          <div className="w-full bg-brain-ink rounded-full h-2">
            <div 
              className="bg-brain-amber h-2 rounded-full transition-all" 
              style={{ width: `${((currentIndex + 1) / SEQUENCE_LENGTH) * 100}%` }} 
            />
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'results') {
    const letterAccuracy = totalLetter > 0 ? Math.round((correctLetter / totalLetter) * 100) : 0;
    const positionAccuracy = totalPosition > 0 ? Math.round((correctPosition / totalPosition) * 100) : 0;
    const overallAccuracy = Math.round((letterAccuracy + positionAccuracy) / 2);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Training Complete!</h1>
          <p className="text-brain-text-muted">N = {nLevel}-Back Results</p>
        </div>

        <Card className="text-center space-y-6">
          <div className="text-6xl font-bold text-brain-amber">{overallAccuracy}%</div>
          <p className="text-brain-text-muted">Overall Accuracy</p>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-brain-sage/20 rounded-xl">
              <div className="text-2xl font-bold text-brain-sage">{letterAccuracy}%</div>
              <p className="text-sm text-brain-text-muted">Letter Accuracy</p>
              <p className="text-xs text-brain-text-muted mt-1">{correctLetter}/{totalLetter}</p>
            </div>
            <div className="p-4 bg-brain-rust/20 rounded-xl">
              <div className="text-2xl font-bold text-brain-rust">{positionAccuracy}%</div>
              <p className="text-sm text-brain-text-muted">Position Accuracy</p>
              <p className="text-xs text-brain-text-muted mt-1">{correctPosition}/{totalPosition}</p>
            </div>
          </div>

          {overallAccuracy >= 80 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Check size={20} />
              <span className="font-semibold">Excellent! Consider increasing N level.</span>
            </div>
          )}
          {overallAccuracy < 60 && (
            <div className="flex items-center justify-center gap-2 text-brain-rust">
              <X size={20} />
              <span className="font-semibold">Keep practicing at this level.</span>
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
