import { useState, useCallback, useMemo, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useApp } from '../../contexts/AppContext';
import { LOGIC_PUZZLES } from '../../data/cognitiveData';
import { Play, RotateCcw, Brain, Check, X, Lightbulb } from 'lucide-react';

type Phase = 'menu' | 'playing' | 'results';

export function LogicTrainer() {
  const { addCognitiveResult } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [difficulty, setDifficulty] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);

  const filteredPuzzles = useMemo(() => {
    return LOGIC_PUZZLES.filter(p => p.level <= difficulty);
  }, [difficulty]);

  const shuffledPuzzles = useMemo(() => {
    const puzzles = [...filteredPuzzles];
    for (let i = puzzles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [puzzles[i], puzzles[j]] = [puzzles[j], puzzles[i]];
    }
    return puzzles.slice(0, 5);
  }, [filteredPuzzles]);

  const currentPuzzle = shuffledPuzzles[currentQuestion];

  const startGame = useCallback(() => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setPhase('playing');
  }, []);

  const handleAnswer = useCallback((answerIndex: number) => {
    if (selectedAnswer !== null) return;

    const isCorrect = answerIndex === currentPuzzle.correct;
    setSelectedAnswer(answerIndex);
    if (isCorrect) setScore(prev => prev + 1);
    setShowExplanation(true);
  }, [currentPuzzle.correct, selectedAnswer]);

  const handleNext = useCallback(() => {
    if (currentQuestion < shuffledPuzzles.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setPhase('results');
    }
  }, [currentQuestion, shuffledPuzzles.length]);

  const handleFinish = useCallback(async () => {
    const accuracy = Math.round((score / shuffledPuzzles.length) * 100);

    await addCognitiveResult({
      gameKey: 'logic',
      level: difficulty,
      accuracy,
      timestamp: new Date(),
      metadata: {
        totalQuestions: shuffledPuzzles.length,
        correctAnswers: score,
      },
    });
  }, [score, shuffledPuzzles.length, difficulty, addCognitiveResult]);

  useEffect(() => {
    if (phase === 'results') {
      handleFinish();
    }
  }, [phase, handleFinish]);

  if (phase === 'menu') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Logic Puzzles</h1>
          <p className="text-brain-text-muted">Sharpen your logical reasoning and deduction skills</p>
        </div>

        <Card className="space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Select Difficulty</h3>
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
                  <div className="text-xs text-brain-text-muted">
                    {level === 1 ? 'Basic' : level === 2 ? 'Intermediate' : 'Advanced'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-brain-ink rounded-xl">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Brain size={20} className="text-brain-amber" />
              What to expect
            </h4>
            <p className="text-sm text-brain-text-muted">
              Solve logical reasoning puzzles that test your ability to deduce conclusions from given premises. 
              Each puzzle has a clear logical explanation to help you learn.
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

  if (phase === 'playing') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Logic Puzzles</h1>
            <p className="text-brain-text-muted">
              Question {currentQuestion + 1} of {shuffledPuzzles.length} · Level {currentPuzzle.level}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <Card className="space-y-6">
          <div className="space-y-4">
            <p className="text-lg">{currentPuzzle.question}</p>

            <div className="space-y-2">
              {currentPuzzle.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    selectedAnswer === null
                      ? 'border-brain-line hover:border-brain-amber/50'
                      : selectedAnswer === index
                      ? index === currentPuzzle.correct
                        ? 'border-brain-sage bg-brain-sage/10'
                        : 'border-brain-rust bg-brain-rust/10'
                      : index === currentPuzzle.correct
                      ? 'border-brain-sage bg-brain-sage/10'
                      : 'border-brain-line opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full border border-brain-line flex items-center justify-center text-sm">
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span>{option}</span>
                    {selectedAnswer === index && index === currentPuzzle.correct && (
                      <Check className="ml-auto text-brain-sage" size={20} />
                    )}
                    {selectedAnswer === index && index !== currentPuzzle.correct && (
                      <X className="ml-auto text-brain-rust" size={20} />
                    )}
                  </div>
                </button>
              ))}
            </div>

            {showExplanation && (
              <div className="p-4 bg-brain-ink rounded-xl animate-fade-in">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="text-brain-amber" size={18} />
                  <span className="font-semibold">Explanation</span>
                </div>
                <p className="text-sm text-brain-text-muted">{currentPuzzle.explanation}</p>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            {showExplanation && (
              <Button onClick={handleNext} className="flex-1">
                {currentQuestion < shuffledPuzzles.length - 1 ? 'Next Question' : 'See Results'}
              </Button>
            )}
          </div>

          <div className="w-full bg-brain-ink rounded-full h-2">
            <div 
              className="bg-brain-amber h-2 rounded-full transition-all" 
              style={{ width: `${((currentQuestion + 1) / shuffledPuzzles.length) * 100}%` }} 
            />
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'results') {
    const accuracy = Math.round((score / shuffledPuzzles.length) * 100);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Puzzle Complete!</h1>
          <p className="text-brain-text-muted">Logic Training Results</p>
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
              <div className="text-2xl font-bold text-brain-rust">{shuffledPuzzles.length - score}</div>
              <p className="text-sm text-brain-text-muted">Incorrect</p>
            </div>
          </div>

          {accuracy >= 80 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Check size={20} />
              <span className="font-semibold">Excellent! Consider increasing difficulty.</span>
            </div>
          )}
          {accuracy < 60 && (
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
