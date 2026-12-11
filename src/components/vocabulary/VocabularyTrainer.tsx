import { useState, useCallback, useMemo } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useApp } from '../../contexts/AppContext';
import { WORD_BANK } from '../../data/wordBank';
import { calculateNextReview } from '../../utils/spacedRepetition';
import { speak } from '../../utils/textToSpeech';
import { Volume2, Check, X, RotateCcw, BookOpen, TrendingUp } from 'lucide-react';

type Phase = 'menu' | 'flashcard' | 'quiz' | 'results';

export function VocabularyTrainer() {
  const { userProgress, updateProgress } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [currentWord, setCurrentWord] = useState(0);
  const [showDefinition, setShowDefinition] = useState(false);
  const [quizMode, setQuizMode] = useState<'definition' | 'synonym' | 'example'>('definition');
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);

  const shuffledWords = useMemo(() => {
    const words = [...WORD_BANK];
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
    return words;
  }, []);

  const word = shuffledWords[currentWord];

  const startFlashcards = useCallback(() => {
    setPhase('flashcard');
    setCurrentWord(0);
    setShowDefinition(false);
  }, []);

  const startQuiz = useCallback((mode: 'definition' | 'synonym' | 'example') => {
    setQuizMode(mode);
    setPhase('quiz');
    setCurrentWord(0);
    setQuizAnswer('');
    setQuizFeedback(null);
    setScore(0);
    setTotal(0);
  }, []);

  const handleNext = useCallback(() => {
    if (currentWord < shuffledWords.length - 1) {
      setCurrentWord(prev => prev + 1);
      setShowDefinition(false);
    } else {
      setPhase('results');
    }
  }, [currentWord, shuffledWords.length]);

  const handleCheckAnswer = useCallback(() => {
    if (!quizAnswer.trim()) return;

    let correct = false;
    if (quizMode === 'definition') {
      correct = quizAnswer.toLowerCase().includes(word.def.toLowerCase().split(' ').slice(0, 3).join(' '));
    } else if (quizMode === 'synonym') {
      correct = word.syn.some(s => quizAnswer.toLowerCase().includes(s.toLowerCase()));
    } else {
      correct = quizAnswer.toLowerCase().includes(word.ex.toLowerCase().split(' ').slice(0, 3).join(' '));
    }

    setQuizFeedback(correct ? 'correct' : 'incorrect');
    if (correct) setScore(prev => prev + 1);
    setTotal(prev => prev + 1);

    // Update word progress
    const quality = correct ? 5 : 2;
    const existingProgress = userProgress.wordStats[word.w] || {
      seen: 0,
      correct: 0,
      mastered: false,
      lastReviewed: new Date(),
      nextReview: new Date(),
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
    };
    
    const reviewItem = {
      interval: existingProgress.interval,
      easeFactor: existingProgress.easeFactor,
      repetitions: existingProgress.repetitions,
      nextReview: existingProgress.nextReview,
    };
    
    const newReviewItem = calculateNextReview(quality, reviewItem);

    updateProgress({
      wordStats: {
        ...userProgress.wordStats,
        [word.w]: {
          ...existingProgress,
          seen: existingProgress.seen + 1,
          correct: existingProgress.correct + (correct ? 1 : 0),
          mastered: existingProgress.correct + (correct ? 1 : 0) >= 5,
          lastReviewed: new Date(),
          ...newReviewItem,
        },
      },
    });
  }, [quizAnswer, quizMode, word, userProgress.wordStats, updateProgress]);

  const handleNextQuiz = useCallback(() => {
    setQuizAnswer('');
    setQuizFeedback(null);
    if (currentWord < shuffledWords.length - 1) {
      setCurrentWord(prev => prev + 1);
    } else {
      setPhase('results');
    }
  }, [currentWord, shuffledWords.length]);

  const handleSpeak = useCallback(() => {
    speak(word.w);
  }, [word.w]);

  if (phase === 'menu') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Vocabulary Training</h1>
          <p className="text-brain-text-muted">Master {WORD_BANK.length} academic words with spaced repetition</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="cursor-pointer hover:border-brain-amber transition-colors" onClick={startFlashcards}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brain-amber/20 rounded-xl flex items-center justify-center">
                <BookOpen className="text-brain-amber" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Flashcards</h3>
                <p className="text-sm text-brain-text-muted">Review words with definitions</p>
              </div>
            </div>
          </Card>

          <Card className="cursor-pointer hover:border-brain-amber transition-colors" onClick={() => startQuiz('definition')}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brain-sage/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="text-brain-sage" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Definition Quiz</h3>
                <p className="text-sm text-brain-text-muted">Test your knowledge</p>
              </div>
            </div>
          </Card>

          <Card className="cursor-pointer hover:border-brain-amber transition-colors" onClick={() => startQuiz('synonym')}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brain-rust/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="text-brain-rust" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Synonym Quiz</h3>
                <p className="text-sm text-brain-text-muted">Match words with synonyms</p>
              </div>
            </div>
          </Card>

          <Card className="cursor-pointer hover:border-brain-amber transition-colors" onClick={() => startQuiz('example')}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brain-amber/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="text-brain-amber" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Example Quiz</h3>
                <p className="text-sm text-brain-text-muted">Complete the sentences</p>
              </div>
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="font-semibold mb-3">Your Progress</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-brain-text-muted">Words mastered</span>
              <span className="font-semibold">
                {Object.values(userProgress.wordStats).filter(w => w.mastered).length} / {WORD_BANK.length}
              </span>
            </div>
            <div className="w-full bg-brain-ink rounded-full h-2">
              <div 
                className="bg-brain-sage h-2 rounded-full transition-all" 
                style={{ 
                  width: `${(Object.values(userProgress.wordStats).filter(w => w.mastered).length / WORD_BANK.length) * 100}%` 
                }} 
              />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'flashcard') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Flashcards</h1>
            <p className="text-brain-text-muted">Card {currentWord + 1} of {shuffledWords.length}</p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Back
          </Button>
        </div>

        <Card className="min-h-[300px] flex flex-col items-center justify-center text-center space-y-6">
          <div className="space-y-2">
            <h2 className="text-4xl font-bold">{word.w}</h2>
            <p className="text-brain-amber">{word.pos}</p>
          </div>

          <Button variant="ghost" size="sm" onClick={handleSpeak}>
            <Volume2 size={16} className="mr-2" />
            Pronounce
          </Button>

          {showDefinition ? (
            <div className="space-y-4 animate-fade-in">
              <p className="text-lg">{word.def}</p>
              <p className="text-brain-text-muted italic">"{word.ex}"</p>
              <p className="text-sm text-brain-text-muted">
                Synonyms: {word.syn.join(', ')}
              </p>
            </div>
          ) : (
            <Button onClick={() => setShowDefinition(true)}>
              Show Definition
            </Button>
          )}
        </Card>

        <div className="flex gap-4">
          <Button variant="secondary" onClick={handleNext} disabled={currentWord === 0}>
            Previous
          </Button>
          <Button onClick={handleNext} disabled={currentWord === shuffledWords.length - 1}>
            Next
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'quiz') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              {quizMode === 'definition' ? 'Definition' : quizMode === 'synonym' ? 'Synonym' : 'Example'} Quiz
            </h1>
            <p className="text-brain-text-muted">Question {currentWord + 1} of {shuffledWords.length}</p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Back
          </Button>
        </div>

        <div className="flex gap-4 text-sm">
          <div className="px-4 py-2 bg-brain-sage/20 rounded-lg">
            <span className="text-brain-sage font-semibold">{score}</span> correct
          </div>
          <div className="px-4 py-2 bg-brain-rust/20 rounded-lg">
            <span className="text-brain-rust font-semibold">{total - score}</span> incorrect
          </div>
        </div>

        <Card className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">{word.w}</h2>
            <p className="text-brain-amber">{word.pos}</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-brain-text-muted">
              {quizMode === 'definition' ? 'What does this word mean?' : 
               quizMode === 'synonym' ? 'Name a synonym:' : 
               'Complete the example sentence:'}
            </label>
            <Input
              value={quizAnswer}
              onChange={(e) => setQuizAnswer(e.target.value)}
              placeholder="Type your answer..."
              onKeyPress={(e) => e.key === 'Enter' && !quizFeedback && handleCheckAnswer()}
              disabled={quizFeedback !== null}
            />
          </div>

          {quizFeedback === 'correct' && (
            <div className="flex items-center gap-2 text-brain-sage animate-fade-in">
              <Check size={20} />
              <span className="font-semibold">Correct!</span>
            </div>
          )}

          {quizFeedback === 'incorrect' && (
            <div className="space-y-2 animate-fade-in">
              <div className="flex items-center gap-2 text-brain-rust">
                <X size={20} />
                <span className="font-semibold">Incorrect</span>
              </div>
              <p className="text-sm text-brain-text-muted">
                {quizMode === 'definition' ? `Definition: ${word.def}` :
                 quizMode === 'synonym' ? `Synonyms: ${word.syn.join(', ')}` :
                 `Example: ${word.ex}`}
              </p>
            </div>
          )}

          <div className="flex gap-4">
            {!quizFeedback ? (
              <Button onClick={handleCheckAnswer} disabled={!quizAnswer.trim()}>
                Check Answer
              </Button>
            ) : (
              <Button onClick={handleNextQuiz}>
                Next Question
              </Button>
            )}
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
          <h1 className="text-3xl font-bold mb-2">Quiz Complete!</h1>
          <p className="text-brain-text-muted">Great job on completing the quiz</p>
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
        </Card>

        <div className="flex gap-4">
          <Button onClick={() => setPhase('menu')}>
            Back to Menu
          </Button>
          <Button variant="secondary" onClick={() => startQuiz(quizMode)}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
