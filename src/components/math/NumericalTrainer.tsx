import { useState, useCallback, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useApp } from '../../contexts/AppContext';
import { Play, RotateCcw, Calculator, Check, X, Clock } from 'lucide-react';

type Phase = 'menu' | 'playing' | 'results';
type QuestionType = 'arithmetic' | 'sequence';

interface ArithmeticQuestion {
  num1: number;
  num2: number;
  operator: '+' | '-' | '×' | '÷';
  answer: number;
}

interface SequenceQuestion {
  sequence: number[];
  nextNumber: number;
  pattern: string;
}

export function NumericalTrainer() {
  const { addCognitiveResult } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [questionType, setQuestionType] = useState<QuestionType>('arithmetic');
  const [difficulty, setDifficulty] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [arithmeticQuestion, setArithmeticQuestion] = useState<ArithmeticQuestion | null>(null);
  const [sequenceQuestion, setSequenceQuestion] = useState<SequenceQuestion | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);

  const TOTAL_QUESTIONS = 10;

  const generateArithmeticQuestion = useCallback((level: number): ArithmeticQuestion => {
    const operators: ('+' | '-' | '×' | '÷')[] = level === 1 ? ['+', '-'] : ['+', '-', '×'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    
    let num1: number, num2: number, answer: number;
    
    switch (operator) {
      case '+':
        num1 = Math.floor(Math.random() * (10 * level)) + 1;
        num2 = Math.floor(Math.random() * (10 * level)) + 1;
        answer = num1 + num2;
        break;
      case '-':
        num1 = Math.floor(Math.random() * (10 * level)) + 5;
        num2 = Math.floor(Math.random() * num1);
        answer = num1 - num2;
        break;
      case '×':
        num1 = Math.floor(Math.random() * (5 * level)) + 1;
        num2 = Math.floor(Math.random() * (5 * level)) + 1;
        answer = num1 * num2;
        break;
      case '÷':
        num2 = Math.floor(Math.random() * (5 * level)) + 1;
        answer = Math.floor(Math.random() * (5 * level)) + 1;
        num1 = num2 * answer;
        break;
      default:
        num1 = 1;
        num2 = 1;
        answer = 2;
    }
    
    return { num1, num2, operator, answer };
  }, []);

  const generateSequenceQuestion = useCallback((level: number): SequenceQuestion => {
    const patterns = [
      { name: 'Add constant', generate: (start: number, step: number) => Array.from({ length: 4 }, (_, i) => start + i * step) },
      { name: 'Multiply', generate: (start: number, factor: number) => Array.from({ length: 4 }, (_, i) => start * Math.pow(factor, i)) },
      { name: 'Square', generate: (start: number) => Array.from({ length: 4 }, (_, i) => Math.pow(start + i, 2)) },
    ];
    
    const pattern = patterns[Math.floor(Math.random() * Math.min(patterns.length, level))];
    const start = Math.floor(Math.random() * 5) + 1;
    const step = Math.floor(Math.random() * 3) + 1;
    
    const sequence = pattern.generate(start, step);
    const nextNumber = pattern.name === 'Add constant' 
      ? start + 4 * step 
      : pattern.name === 'Multiply' 
      ? start * Math.pow(step, 4)
      : Math.pow(start + 4, 2);
    
    return { sequence, nextNumber, pattern: pattern.name };
  }, []);

  const startGame = useCallback(() => {
    setCurrentQuestion(0);
    setScore(0);
    setTotal(0);
    setPhase('playing');
    generateNextQuestion();
  }, [questionType, difficulty]);

  const generateNextQuestion = useCallback(() => {
    setUserAnswer('');
    setShowResult(false);

    if (questionType === 'arithmetic') {
      setArithmeticQuestion(generateArithmeticQuestion(difficulty));
      setSequenceQuestion(null);
    } else {
      setSequenceQuestion(generateSequenceQuestion(difficulty));
      setArithmeticQuestion(null);
    }
  }, [questionType, difficulty, generateArithmeticQuestion, generateSequenceQuestion]);

  const handleSubmit = useCallback(() => {
    if (!userAnswer.trim()) return;

    const numericAnswer = parseFloat(userAnswer);
    
    let correct = false;
    if (questionType === 'arithmetic' && arithmeticQuestion) {
      correct = Math.abs(numericAnswer - arithmeticQuestion.answer) < 0.01;
    } else if (questionType === 'sequence' && sequenceQuestion) {
      correct = Math.abs(numericAnswer - sequenceQuestion.nextNumber) < 0.01;
    }

    setIsCorrect(correct);
    setShowResult(true);
    setTotal(prev => prev + 1);
    if (correct) setScore(prev => prev + 1);
  }, [userAnswer, questionType, arithmeticQuestion, sequenceQuestion]);

  const handleNext = useCallback(() => {
    if (currentQuestion < TOTAL_QUESTIONS - 1) {
      setCurrentQuestion(prev => prev + 1);
      generateNextQuestion();
    } else {
      setPhase('results');
    }
  }, [currentQuestion, generateNextQuestion]);

  const handleFinish = useCallback(async () => {
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    await addCognitiveResult({
      gameKey: 'numerical',
      level: difficulty,
      accuracy,
      timestamp: new Date(),
      metadata: {
        questionType,
        totalQuestions: TOTAL_QUESTIONS,
        correctAnswers: score,
      },
    });
  }, [score, total, difficulty, questionType, addCognitiveResult]);

  useEffect(() => {
    if (phase === 'results') {
      handleFinish();
    }
  }, [phase, handleFinish]);

  if (phase === 'menu') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Mental Arithmetic</h1>
          <p className="text-brain-text-muted">Sharpen your mental math skills</p>
        </div>

        <Card className="space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Question Type</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setQuestionType('arithmetic')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  questionType === 'arithmetic'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="text-2xl mb-1">➕</div>
                <div className="text-sm font-medium">Arithmetic</div>
                <div className="text-xs text-brain-text-muted">+ - × ÷</div>
              </button>
              <button
                onClick={() => setQuestionType('sequence')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  questionType === 'sequence'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="text-2xl mb-1">🔢</div>
                <div className="text-sm font-medium">Sequences</div>
                <div className="text-xs text-brain-text-muted">Find patterns</div>
              </button>
            </div>
          </div>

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
                </button>
              ))}
            </div>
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
            <h1 className="text-2xl font-bold">Mental Arithmetic</h1>
            <p className="text-brain-text-muted">
              Question {currentQuestion + 1} of {TOTAL_QUESTIONS} · Level {difficulty}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <Card className="space-y-6">
          {arithmeticQuestion && (
            <div className="text-center space-y-6">
              <div className="text-5xl font-bold">
                {arithmeticQuestion.num1} {arithmeticQuestion.operator} {arithmeticQuestion.num2} = ?
              </div>
            </div>
          )}

          {sequenceQuestion && (
            <div className="text-center space-y-6">
              <div className="text-3xl font-bold">
                {sequenceQuestion.sequence.join(', ')}, ?
              </div>
              <p className="text-sm text-brain-text-muted">Find the next number in the sequence</p>
            </div>
          )}

          <div className="space-y-2">
            <Input
              type="number"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Enter your answer..."
              onKeyPress={(e) => e.key === 'Enter' && !showResult && handleSubmit()}
              disabled={showResult}
              autoFocus
            />
          </div>

          {showResult && (
            <div className={`flex items-center justify-center gap-2 ${isCorrect ? 'text-brain-sage' : 'text-brain-rust'}`}>
              {isCorrect ? (
                <>
                  <Check size={20} />
                  <span className="font-semibold">Correct!</span>
                </>
              ) : (
                <>
                  <X size={20} />
                  <span className="font-semibold">
                    Incorrect! {arithmeticQuestion && `Answer: ${arithmeticQuestion.answer}`}
                    {sequenceQuestion && `Answer: ${sequenceQuestion.nextNumber}`}
                  </span>
                </>
              )}
            </div>
          )}

          <div className="flex gap-4">
            {!showResult ? (
              <Button onClick={handleSubmit} className="flex-1" disabled={!userAnswer.trim()}>
                Submit Answer
              </Button>
            ) : (
              <Button onClick={handleNext} className="flex-1">
                {currentQuestion < TOTAL_QUESTIONS - 1 ? 'Next Question' : 'See Results'}
              </Button>
            )}
          </div>

          <div className="w-full bg-brain-ink rounded-full h-2">
            <div 
              className="bg-brain-amber h-2 rounded-full transition-all" 
              style={{ width: `${((currentQuestion + 1) / TOTAL_QUESTIONS) * 100}%` }} 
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
          <p className="text-brain-text-muted">Mental Arithmetic Results</p>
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
              <Calculator size={20} />
              <span className="font-semibold">Excellent mental math skills!</span>
            </div>
          )}
          {accuracy < 60 && (
            <div className="flex items-center justify-center gap-2 text-brain-rust">
              <Clock size={20} />
              <span className="font-semibold">Keep practicing to improve calculation speed.</span>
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
