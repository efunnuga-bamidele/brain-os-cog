import { useState, useCallback, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useApp } from '../../contexts/AppContext';
import { generateShape, rotateShape90, mirrorShape } from '../../data/cognitiveData';
import { Play, RotateCcw, Brain, Check, X, RefreshCw } from 'lucide-react';

type Phase = 'menu' | 'instructions' | 'playing' | 'results';
type Transformation = 'rotate90' | 'rotate180' | 'rotate270' | 'mirror' | 'none';

export function SpatialTrainer() {
  const { addCognitiveResult } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [currentShape, setCurrentShape] = useState<number[]>([]);
  const [targetTransformation, setTargetTransformation] = useState<Transformation>('none');
  const [selectedAnswer, setSelectedAnswer] = useState<Transformation | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [transformedShape, setTransformedShape] = useState<number[]>([]);

  const TOTAL_QUESTIONS = 10;

  const transformations: { key: Transformation; label: string; icon: string }[] = [
    { key: 'none', label: 'No Change', icon: '○' },
    { key: 'rotate90', label: '90° Clockwise', icon: '↻' },
    { key: 'rotate180', label: '180°', icon: '↔' },
    { key: 'rotate270', label: '90° Counter-Clockwise', icon: '↺' },
    { key: 'mirror', label: 'Mirror', icon: '⇄' },
  ];

  const applyTransformation = useCallback((shape: number[], transformation: Transformation): number[] => {
    switch (transformation) {
      case 'rotate90':
        return rotateShape90(shape);
      case 'rotate180':
        return rotateShape90(rotateShape90(shape));
      case 'rotate270':
        return rotateShape90(rotateShape90(rotateShape90(shape)));
      case 'mirror':
        return mirrorShape(shape);
      default:
        return shape;
    }
  }, []);

  const startGame = useCallback(() => {
    setQuestionNumber(0);
    setScore(0);
    setTotal(0);
    setPhase('instructions');
  }, []);

  const beginQuestions = useCallback(() => {
    const shape = generateShape();
    setCurrentShape(shape);
    
    const randomTransformation = transformations[Math.floor(Math.random() * transformations.length)].key as Transformation;
    setTargetTransformation(randomTransformation);
    setTransformedShape(applyTransformation(shape, randomTransformation));
    
    setSelectedAnswer(null);
    setShowResult(false);
    setPhase('playing');
  }, [transformations, applyTransformation]);

  const handleAnswer = useCallback((answer: Transformation) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(answer);
    setShowResult(true);
    setTotal(prev => prev + 1);
    
    if (answer === targetTransformation) {
      setScore(prev => prev + 1);
    }
  }, [selectedAnswer, targetTransformation]);

  const handleNext = useCallback(() => {
    if (questionNumber < TOTAL_QUESTIONS - 1) {
      setQuestionNumber(prev => prev + 1);
      
      const shape = generateShape();
      setCurrentShape(shape);
      
      const randomTransformation = transformations[Math.floor(Math.random() * transformations.length)].key as Transformation;
      setTargetTransformation(randomTransformation);
      setTransformedShape(applyTransformation(shape, randomTransformation));
      
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      setPhase('results');
    }
  }, [questionNumber, transformations, applyTransformation]);

  const handleFinish = useCallback(async () => {
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    await addCognitiveResult({
      gameKey: 'spatial',
      level: 1,
      accuracy,
      timestamp: new Date(),
      metadata: {
        totalQuestions: TOTAL_QUESTIONS,
        correctAnswers: score,
      },
    });
  }, [score, total, addCognitiveResult]);

  useEffect(() => {
    if (phase === 'results') {
      handleFinish();
    }
  }, [phase, handleFinish]);

  const renderGrid = (shape: number[], isTarget = false) => (
    <div className={`grid grid-cols-3 gap-1 max-w-[120px] ${isTarget ? 'mx-auto' : ''}`}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          className={`aspect-square rounded ${
            shape[i] === 1 ? 'bg-brain-amber' : 'bg-brain-ink'
          }`}
        />
      ))}
    </div>
  );

  if (phase === 'menu') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Spatial Reasoning</h1>
          <p className="text-brain-text-muted">Train your mental rotation and spatial visualization skills</p>
        </div>

        <Card className="space-y-4">
          <div className="p-4 bg-brain-ink rounded-xl">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Brain size={20} className="text-brain-amber" />
              How it works
            </h4>
            <p className="text-sm text-brain-text-muted">
              You'll see a shape and its transformed version. Identify which transformation was applied: 
              rotation (90°, 180°, 270°), mirror, or no change. This trains your spatial reasoning abilities.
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
          <p className="text-brain-text-muted">Spatial Reasoning Training</p>
        </div>

        <Card className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {renderGrid([1, 1, 0, 1, 0, 0, 0, 0, 0])}
              <span className="text-2xl">→</span>
              {renderGrid([0, 1, 1, 0, 0, 1, 0, 0, 0])}
            </div>
            <p className="text-sm text-brain-text-muted text-center">Example: 90° Clockwise Rotation</p>
          </div>

          <div className="grid grid-cols-5 gap-2 text-center text-xs">
            {transformations.map(t => (
              <div key={t.key} className="p-2 bg-brain-ink rounded-lg">
                <div className="text-2xl mb-1">{t.icon}</div>
                <div>{t.label}</div>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <Button onClick={beginQuestions} className="flex-1">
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
            <h1 className="text-2xl font-bold">Spatial Reasoning</h1>
            <p className="text-brain-text-muted">
              Question {questionNumber + 1} of {TOTAL_QUESTIONS}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <Card className="space-y-6">
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <p className="text-sm text-brain-text-muted mb-2">Original</p>
              {renderGrid(currentShape)}
            </div>
            <span className="text-3xl text-brain-amber">→</span>
            <div className="text-center">
              <p className="text-sm text-brain-text-muted mb-2">Transformed</p>
              {renderGrid(transformedShape)}
            </div>
          </div>

          <div>
            <p className="text-sm text-brain-text-muted mb-3">What transformation was applied?</p>
            <div className="grid grid-cols-5 gap-2">
              {transformations.map(t => (
                <button
                  key={t.key}
                  onClick={() => handleAnswer(t.key)}
                  disabled={selectedAnswer !== null}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedAnswer === null
                      ? 'border-brain-line hover:border-brain-amber/50'
                      : selectedAnswer === t.key
                      ? t.key === targetTransformation
                        ? 'border-brain-sage bg-brain-sage/10'
                        : 'border-brain-rust bg-brain-rust/10'
                      : t.key === targetTransformation
                      ? 'border-brain-sage bg-brain-sage/10'
                      : 'border-brain-line opacity-50'
                  }`}
                >
                  <div className="text-2xl mb-1">{t.icon}</div>
                  <div className="text-xs">{t.label}</div>
                  {selectedAnswer === t.key && t.key === targetTransformation && (
                    <Check className="mx-auto mt-2 text-brain-sage" size={16} />
                  )}
                  {selectedAnswer === t.key && t.key !== targetTransformation && (
                    <X className="mx-auto mt-2 text-brain-rust" size={16} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {showResult && (
            <div className="flex justify-center">
              <Button onClick={handleNext}>
                {questionNumber < TOTAL_QUESTIONS - 1 ? 'Next Question' : 'See Results'}
              </Button>
            </div>
          )}

          <div className="w-full bg-brain-ink rounded-full h-2">
            <div 
              className="bg-brain-amber h-2 rounded-full transition-all" 
              style={{ width: `${((questionNumber + 1) / TOTAL_QUESTIONS) * 100}%` }} 
            />
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'results') {
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Training Complete!</h1>
          <p className="text-brain-text-muted">Spatial Reasoning Results</p>
        </div>

        <Card className="text-center space-y-6">
          <div className="text-6xl font-bold text-brain-amber">{accuracy}%</div>
          <p className="text-brain-text-muted">Accuracy</p>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-brain-sage/20 rounded-xl">
              <div className="text-2xl font-bold text-brain-sage">{score}</div>
              <p className="text-sm text-brain-text-muted">Correct</p>
            </div>
            <div className="p-4 bg-brain-rust/20 rounded-xl">
              <div className="text-2xl font-bold text-brain-rust">{total - score}</div>
              <p className="text-sm text-brain-text-muted">Incorrect</p>
            </div>
          </div>

          {accuracy >= 80 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Check size={20} />
              <span className="font-semibold">Excellent spatial reasoning skills!</span>
            </div>
          )}
          {accuracy < 60 && (
            <div className="flex items-center justify-center gap-2 text-brain-rust">
              <X size={20} />
              <span className="font-semibold">Keep practicing to improve spatial visualization.</span>
            </div>
          )}
        </Card>

        <div className="flex gap-4">
          <Button onClick={beginQuestions} className="flex-1">
            <RefreshCw size={16} className="mr-2" />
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
