import { useState, useCallback, useEffect, useRef } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useApp } from '../../contexts/AppContext';
import { FLUENCY_CATEGORIES } from '../../data/cognitiveData';
import { Play, RotateCcw, MessageSquare, Clock, Check, X } from 'lucide-react';

type Phase = 'menu' | 'playing' | 'results';

export function VerbalFluencyTrainer() {
  const { addCognitiveResult } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [category, setCategory] = useState('');
  const [timer, setTimer] = useState(60);
  const [userInput, setUserInput] = useState('');
  const [enteredWords, setEnteredWords] = useState<Set<string>>(new Set());
  const [wordCount, setWordCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  
  const timerRef = useRef<number | null>(null);

  const TIME_LIMIT = 60;

  const startGame = useCallback(() => {
    const randomCategory = FLUENCY_CATEGORIES[Math.floor(Math.random() * FLUENCY_CATEGORIES.length)];
    setCategory(randomCategory.category);
    setTimer(TIME_LIMIT);
    setUserInput('');
    setEnteredWords(new Set());
    setWordCount(0);
    setIsRunning(true);
    setPhase('playing');

    timerRef.current = window.setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          setIsRunning(false);
          setPhase('results');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleAddWord = useCallback(() => {
    if (!isRunning || !userInput.trim()) return;

    const word = userInput.trim().toLowerCase();
    if (!enteredWords.has(word)) {
      setEnteredWords(prev => new Set(prev).add(word));
      setWordCount(prev => prev + 1);
    }
    setUserInput('');
  }, [isRunning, userInput, enteredWords]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddWord();
    }
  }, [handleAddWord]);

  const handleFinish = useCallback(async () => {
    await addCognitiveResult({
      gameKey: 'verbal_fluency',
      level: 1,
      accuracy: Math.min(100, wordCount * 5), // Simple scoring: 5 points per word
      timestamp: new Date(),
      metadata: {
        category,
        wordCount,
        timeLimit: TIME_LIMIT,
      },
    });
  }, [wordCount, category, addCognitiveResult]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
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
          <h1 className="text-3xl font-bold mb-2">Verbal Fluency</h1>
          <p className="text-brain-text-muted">Test your ability to generate words within categories</p>
        </div>

        <Card className="space-y-4">
          <div className="p-4 bg-brain-ink rounded-xl">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <MessageSquare size={20} className="text-brain-amber" />
              How it works
            </h4>
            <p className="text-sm text-brain-text-muted">
              You'll be given a category (e.g., Animals, Fruits, Countries). Type as many words as possible 
              that belong to that category within {TIME_LIMIT} seconds. No duplicates allowed!
            </p>
          </div>

          <div className="p-4 bg-brain-ink rounded-xl">
            <h4 className="font-semibold mb-2">Categories</h4>
            <div className="flex flex-wrap gap-2">
              {FLUENCY_CATEGORIES.map(cat => (
                <span key={cat.category} className="px-3 py-1 bg-brain-line rounded-full text-sm">
                  {cat.category}
                </span>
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
            <h1 className="text-2xl font-bold">Verbal Fluency</h1>
            <p className="text-brain-text-muted">Category: {category}</p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <Card className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock size={24} className="text-brain-amber" />
                <div className="text-3xl font-bold">{timer}s</div>
              </div>
              <div className="flex items-center gap-2">
                <MessageSquare size={24} className="text-brain-sage" />
                <div className="text-3xl font-bold">{wordCount}</div>
              </div>
            </div>
            <div className="text-sm text-brain-text-muted">words entered</div>
          </div>

          <div className="space-y-2">
            <Input
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a word and press Enter..."
              disabled={!isRunning}
              autoFocus
            />
            <Button onClick={handleAddWord} disabled={!isRunning} className="w-full">
              Add Word
            </Button>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-brain-text-muted">Words entered:</p>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
              {Array.from(enteredWords).map((word, index) => (
                <span key={index} className="px-3 py-1 bg-brain-sage/20 text-brain-sage rounded-full text-sm">
                  {word}
                </span>
              ))}
            </div>
          </div>

          <div className="w-full bg-brain-ink rounded-full h-2">
            <div 
              className="bg-brain-amber h-2 rounded-full transition-all" 
              style={{ width: `${((TIME_LIMIT - timer) / TIME_LIMIT) * 100}%` }} 
            />
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'results') {
    const wordsPerMinute = Math.round((wordCount / TIME_LIMIT) * 60);
    const rating = wordCount >= 15 ? 'Excellent' : wordCount >= 10 ? 'Good' : wordCount >= 5 ? 'Average' : 'Keep Practicing';

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Training Complete!</h1>
          <p className="text-brain-text-muted">Verbal Fluency Results</p>
        </div>

        <Card className="text-center space-y-6">
          <div className="text-6xl font-bold text-brain-amber">{wordCount}</div>
          <p className="text-brain-text-muted">Words in {TIME_LIMIT} seconds</p>
          <div className="text-2xl font-semibold text-brain-sage">{rating}</div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-brain-sage/20 rounded-xl">
              <div className="text-2xl font-bold text-brain-sage">{wordsPerMinute}</div>
              <p className="text-sm text-brain-text-muted">Words/minute</p>
            </div>
            <div className="p-4 bg-brain-amber/20 rounded-xl">
              <div className="text-2xl font-bold text-brain-amber">{category}</div>
              <p className="text-sm text-brain-text-muted">Category</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-brain-text-muted">Your words:</p>
            <div className="flex flex-wrap gap-2 justify-center max-h-40 overflow-y-auto">
              {Array.from(enteredWords).map((word, index) => (
                <span key={index} className="px-3 py-1 bg-brain-ink rounded-full text-sm">
                  {word}
                </span>
              ))}
            </div>
          </div>

          {wordCount >= 15 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Check size={20} />
              <span className="font-semibold">Excellent verbal fluency!</span>
            </div>
          )}
          {wordCount < 5 && (
            <div className="flex items-center justify-center gap-2 text-brain-rust">
              <X size={20} />
              <span className="font-semibold">Keep practicing to improve word retrieval.</span>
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
