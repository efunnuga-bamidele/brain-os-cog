import { useState, useCallback, useEffect, useRef } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useApp } from '../../contexts/AppContext';
import { Play, RotateCcw, Eye, Check, X } from 'lucide-react';

type Phase = 'menu' | 'instructions' | 'playing' | 'results';

export function AttentionTrainer() {
  const { addCognitiveResult } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [difficulty, setDifficulty] = useState(1);
  const [targetPosition, setTargetPosition] = useState({ x: 50, y: 50 });
  const [distractors, setDistractors] = useState<Array<{ x: number; y: number }>>([]);
  const [isTargetVisible, setIsTargetVisible] = useState(false);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [reactionTime, setReactionTime] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  
  const timerRef = useRef<number | null>(null);
  const visibilityTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const TOTAL_ROUNDS = 10;
  const TARGET_DURATION = 2000 - (difficulty * 200); // Decreases with difficulty
  const INTERVAL_DURATION = 1000;
  const NUM_DISTRACTORS = 3 + difficulty * 2; // Increases with difficulty

  const generatePosition = useCallback(() => {
    return {
      x: Math.random() * 80 + 10, // Keep within 10-90% to avoid edges
      y: Math.random() * 80 + 10,
    };
  }, []);

  const startRound = useCallback(() => {
    setDistractors(Array.from({ length: NUM_DISTRACTORS }, () => generatePosition()));
    setTargetPosition(generatePosition());
    setIsTargetVisible(false);
    setShowFeedback(false);
    
    // Show target after random delay (1-3 seconds)
    const randomDelay = Math.random() * 2000 + 1000;
    visibilityTimerRef.current = window.setTimeout(() => {
      setIsTargetVisible(true);
      startTimeRef.current = Date.now();
      
      // Hide target after duration
      timerRef.current = window.setTimeout(() => {
        setIsTargetVisible(false);
        setShowFeedback(true);
        setWasCorrect(false);
        setTotal(prev => prev + 1);
      }, TARGET_DURATION);
    }, randomDelay);
  }, [generatePosition]);

  const startGame = useCallback(() => {
    setCurrentRound(0);
    setScore(0);
    setTotal(0);
    setPhase('instructions');
  }, []);

  const beginTraining = useCallback(() => {
    setCurrentRound(0);
    setScore(0);
    setTotal(0);
    setPhase('playing');
    startRound();
  }, [startRound]);

  const handleTargetClick = useCallback(() => {
    if (!isTargetVisible || showFeedback) return;

    const timeTaken = Date.now() - startTimeRef.current;
    setReactionTime(timeTaken);
    setIsTargetVisible(false);
    setShowFeedback(true);
    setWasCorrect(true);
    setScore(prev => prev + 1);
    setTotal(prev => prev + 1);
    
    if (timerRef.current) clearTimeout(timerRef.current);
  }, [isTargetVisible, showFeedback]);

  const handleNext = useCallback(() => {
    if (currentRound < TOTAL_ROUNDS - 1) {
      setCurrentRound(prev => prev + 1);
      timerRef.current = window.setTimeout(() => {
        startRound();
      }, INTERVAL_DURATION);
    } else {
      setPhase('results');
    }
  }, [currentRound, startRound]);

  const handleFinish = useCallback(async () => {
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    await addCognitiveResult({
      gameKey: 'attention',
      level: difficulty,
      accuracy,
      timestamp: new Date(),
      metadata: {
        totalRounds: TOTAL_ROUNDS,
        correctHits: score,
        distractors: NUM_DISTRACTORS,
      },
    });
  }, [score, total, difficulty, addCognitiveResult]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (visibilityTimerRef.current) clearTimeout(visibilityTimerRef.current);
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
          <h1 className="text-3xl font-bold mb-2">Attention Training</h1>
          <p className="text-brain-text-muted">Enhance your focus and sustained attention</p>
        </div>

        <Card className="space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Difficulty</h3>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map(level => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    difficulty === level
                      ? 'border-brain-amber bg-brain-amber/10'
                      : 'border-brain-line hover:border-brain-amber/50'
                  }`}
                >
                  <div className="text-xl font-bold">Level {level}</div>
                  <div className="text-xs text-brain-text-muted mt-1">
                    {level === 1 && '5 distractors, 2s'}
                    {level === 2 && '7 distractors, 1.8s'}
                    {level === 3 && '9 distractors, 1.4s'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-brain-ink rounded-xl">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Eye size={20} className="text-brain-amber" />
              How it works
            </h4>
            <p className="text-sm text-brain-text-muted">
              A target will appear briefly among {NUM_DISTRACTORS} distractors. Click the target as quickly as possible 
              before it disappears ({TARGET_DURATION}ms). This trains your selective attention and reaction speed.
            </p>
          </div>

          <Button onClick={startGame} className="w-full">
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
          <p className="text-brain-text-muted">Attention Training</p>
        </div>

        <Card className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-brain-amber font-bold">1</span>
              </div>
              <p className="text-sm">Watch for the target (amber circle) to appear</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-brain-amber font-bold">2</span>
              </div>
              <p className="text-sm">Click it as quickly as possible before it disappears</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-brain-amber font-bold">3</span>
              </div>
              <p className="text-sm">Ignore the distractor circles</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-brain-amber font-bold">4</span>
              </div>
              <p className="text-sm">Complete {TOTAL_ROUNDS} rounds</p>
            </div>
          </div>

          <div className="flex gap-4">
            <Button onClick={beginTraining} className="flex-1">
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
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Attention Training</h1>
            <p className="text-brain-text-muted">
              Round {currentRound + 1} of {TOTAL_ROUNDS}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <Card className="relative min-h-[400px]">
          <div className="absolute inset-0">
            {/* Distractors */}
            {distractors.map((pos, index) => (
              <div
                key={index}
                className="absolute w-12 h-12 rounded-full bg-brain-line opacity-50"
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -50%)' }}
              />
            ))}

            {/* Target */}
            {isTargetVisible && (
              <button
                onClick={() => handleTargetClick()}
                className="absolute w-12 h-12 rounded-full bg-brain-amber hover:bg-brain-amber/80 transition-colors cursor-pointer"
                style={{ 
                  left: `${targetPosition.x}%`, 
                  top: `${targetPosition.y}%`, 
                  transform: 'translate(-50%, -50%)' 
                }}
              />
            )}

            {/* Feedback */}
            {showFeedback && (
              <div className="absolute inset-0 flex items-center justify-center bg-brain-ink/50">
                <div className="text-center space-y-2">
                  {wasCorrect ? (
                    <>
                      <div className="text-6xl">🎯</div>
                      <div className="text-2xl font-bold text-brain-sage">Hit!</div>
                      <div className="text-sm text-brain-text-muted">{reactionTime}ms</div>
                    </>
                  ) : (
                    <>
                      <div className="text-6xl">❌</div>
                      <div className="text-2xl font-bold text-brain-rust">Missed</div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Waiting indicator */}
            {!isTargetVisible && !showFeedback && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">👀</div>
                  <p className="text-brain-text-muted">Wait for the target...</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {showFeedback && (
          <div className="flex justify-center">
            <Button onClick={handleNext}>
              {currentRound < TOTAL_ROUNDS - 1 ? 'Next Round' : 'See Results'}
            </Button>
          </div>
        )}

        <div className="w-full bg-brain-ink rounded-full h-2">
          <div 
            className="bg-brain-amber h-2 rounded-full transition-all" 
            style={{ width: `${((currentRound + 1) / TOTAL_ROUNDS) * 100}%` }} 
          />
        </div>
      </div>
    );
  }

  if (phase === 'results') {
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Training Complete!</h1>
          <p className="text-brain-text-muted">Attention Training Results</p>
        </div>

        <Card className="text-center space-y-6">
          <div className="text-6xl font-bold text-brain-amber">{accuracy}%</div>
          <p className="text-brain-text-muted">Accuracy</p>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-brain-sage/20 rounded-xl">
              <div className="text-2xl font-bold text-brain-sage">{score}</div>
              <p className="text-sm text-brain-text-muted">Hits</p>
            </div>
            <div className="p-4 bg-brain-rust/20 rounded-xl">
              <div className="text-2xl font-bold text-brain-rust">{total - score}</div>
              <p className="text-sm text-brain-text-muted">Misses</p>
            </div>
          </div>

          {accuracy >= 80 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Check size={20} />
              <span className="font-semibold">Excellent attention skills!</span>
            </div>
          )}
          {accuracy < 60 && (
            <div className="flex items-center justify-center gap-2 text-brain-rust">
              <X size={20} />
              <span className="font-semibold">Keep practicing to improve focus.</span>
            </div>
          )}
        </Card>

        <div className="flex gap-4">
          <Button onClick={beginTraining} className="flex-1">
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
