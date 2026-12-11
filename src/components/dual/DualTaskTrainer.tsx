import { useState, useCallback, useEffect, useRef } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useApp } from '../../contexts/AppContext';
import { Play, RotateCcw, Target, Calculator, Check, X, Clock } from 'lucide-react';

type Phase = 'menu' | 'instructions' | 'playing' | 'results';
type TaskType = 'math+visual' | 'audio+math' | 'visual+memory';

export function DualTaskTrainer() {
  const { addCognitiveResult } = useApp();
  const [phase, setPhase] = useState<Phase>('menu');
  const [taskType, setTaskType] = useState<TaskType>('math+visual');
  const [difficulty, setDifficulty] = useState(1);
  
  // Visual task
  const [targetPosition, setTargetPosition] = useState({ x: 50, y: 50 });
  const [targetClicked, setTargetClicked] = useState(false);
  const [targetClicks, setTargetClicks] = useState(0);
  
  // Math task
  const [mathProblem, setMathProblem] = useState<{ question: string; answer: number } | null>(null);
  const [mathInput, setMathInput] = useState('');
  const [mathCorrect, setMathCorrect] = useState(0);
  
  // Audio task
  const [audioSequence, setAudioSequence] = useState<number[]>([]);
  const [audioIndex, setAudioIndex] = useState(0);
  const [audioInput, setAudioInput] = useState('');
  const [audioCorrect, setAudioCorrect] = useState(0);
  
  // Game state
  const [currentRound, setCurrentRound] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  
  const gameIntervalRef = useRef<number | null>(null);
  const targetIntervalRef = useRef<number | null>(null);

  const TOTAL_ROUNDS = 10;
  const ROUND_DURATION = 15; // seconds per round

  const generateMathProblem = useCallback((level: number) => {
    const operators = level === 1 ? ['+', '-'] : ['+', '-', '×'];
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
      default:
        num1 = 1;
        num2 = 1;
        answer = 2;
    }
    
    return { question: `${num1} ${operator} ${num2}`, answer };
  }, []);

  const generateAudioSequence = useCallback((level: number) => {
    const length = 3 + level;
    return Array.from({ length }, () => Math.floor(Math.random() * 9) + 1);
  }, []);

  const moveTarget = useCallback(() => {
    setTargetPosition({
      x: Math.random() * 80 + 10,
      y: Math.random() * 80 + 10,
    });
    setTargetClicked(false);
  }, []);

  const startGame = useCallback(() => {
    setCurrentRound(0);
    setTargetClicks(0);
    setMathCorrect(0);
    setAudioCorrect(0);
    setPhase('instructions');
  }, []);

  const beginTraining = useCallback(() => {
    setCurrentRound(0);
    setTargetClicks(0);
    setMathCorrect(0);
    setAudioCorrect(0);
    setIsPlaying(true);
    setPhase('playing');
    startRound();
  }, [taskType, difficulty]);

  const startRound = useCallback(() => {
    setTimeLeft(ROUND_DURATION);
    setMathInput('');
    setAudioInput('');
    setTargetClicked(false);
    
    // Generate tasks based on type
    if (taskType === 'math+visual' || taskType === 'audio+math') {
      setMathProblem(generateMathProblem(difficulty));
    }
    
    if (taskType === 'audio+math') {
      const sequence = generateAudioSequence(difficulty);
      setAudioSequence(sequence);
      setAudioIndex(0);
      // Play audio sequence
      sequence.forEach((num, i) => {
        setTimeout(() => {
          speakNumber(num);
        }, i * 1000);
      });
    }
    
    if (taskType === 'math+visual' || taskType === 'visual+memory') {
      moveTarget();
      targetIntervalRef.current = window.setInterval(moveTarget, 2000);
    }
    
    gameIntervalRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endRound();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [taskType, difficulty, generateMathProblem, generateAudioSequence, moveTarget]);

  const speakNumber = useCallback((num: number) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(num.toString());
      utterance.rate = 1.5;
      speechSynthesis.speak(utterance);
    }
  }, []);

  const handleTargetClick = useCallback(() => {
    if (!isPlaying || targetClicked) return;
    setTargetClicked(true);
    setTargetClicks(prev => prev + 1);
    moveTarget();
  }, [isPlaying, targetClicked, moveTarget]);

  const handleMathSubmit = useCallback(() => {
    if (!mathProblem || !mathInput.trim()) return;
    const answer = parseInt(mathInput);
    if (answer === mathProblem.answer) {
      setMathCorrect(prev => prev + 1);
    }
    setMathInput('');
    setMathProblem(generateMathProblem(difficulty));
  }, [mathProblem, mathInput, difficulty, generateMathProblem]);

  const handleAudioSubmit = useCallback(() => {
    if (!audioInput.trim()) return;
    const answer = parseInt(audioInput);
    if (audioSequence[audioIndex] === answer) {
      setAudioCorrect(prev => prev + 1);
      setAudioIndex(prev => prev + 1);
    }
    setAudioInput('');
  }, [audioInput, audioSequence, audioIndex]);

  const endRound = useCallback(() => {
    if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
    if (targetIntervalRef.current) clearInterval(targetIntervalRef.current);
    
    if (currentRound < TOTAL_ROUNDS - 1) {
      setCurrentRound(prev => prev + 1);
      setTimeout(() => startRound(), 2000);
    } else {
      setIsPlaying(false);
      setPhase('results');
    }
  }, [currentRound, startRound]);

  const handleFinish = useCallback(async () => {
    const totalTasks = taskType === 'math+visual' 
      ? targetClicks + mathCorrect 
      : taskType === 'audio+math' 
      ? audioCorrect + mathCorrect 
      : targetClicks + audioCorrect;
    
    const maxPossible = TOTAL_ROUNDS * 2;
    const accuracy = Math.round((totalTasks / maxPossible) * 100);

    await addCognitiveResult({
      gameKey: 'dual_task',
      level: difficulty,
      accuracy,
      timestamp: new Date(),
      metadata: {
        taskType,
        targetClicks,
        mathCorrect,
        audioCorrect,
        totalRounds: TOTAL_ROUNDS,
      },
    });
  }, [taskType, difficulty, targetClicks, mathCorrect, audioCorrect, addCognitiveResult]);

  useEffect(() => {
    return () => {
      if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
      if (targetIntervalRef.current) clearInterval(targetIntervalRef.current);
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
          <h1 className="text-3xl font-bold mb-2">Dual Task Training</h1>
          <p className="text-brain-text-muted">Train divided attention with multi-tasking exercises</p>
        </div>

        <Card className="space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Task Type</h3>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => setTaskType('math+visual')}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  taskType === 'math+visual'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="flex items-center gap-3 mb-1">
                  <Calculator size={20} className="text-brain-amber" />
                  <Target size={20} className="text-brain-sage" />
                  <span className="font-semibold">Math + Visual</span>
                </div>
                <p className="text-sm text-brain-text-muted">Solve math problems while clicking moving targets</p>
              </button>
              
              <button
                onClick={() => setTaskType('audio+math')}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  taskType === 'audio+math'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="flex items-center gap-3 mb-1">
                  <Clock size={20} className="text-brain-amber" />
                  <Calculator size={20} className="text-brain-sage" />
                  <span className="font-semibold">Audio +(Math</span>
                </div>
                <p className="text-sm text-brain-text-muted">Remember audio sequences while solving math problems</p>
              </button>
              
              <button
                onClick={() => setTaskType('visual+memory')}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  taskType === 'visual+memory'
                    ? 'border-brain-amber bg-brain-amber/10'
                    : 'border-brain-line hover:border-brain-amber/50'
                }`}
              >
                <div className="flex items-center gap-3 mb-1">
                  <Target size={20} className="text-brain-amber" />
                  <Clock size={20} className="text-brain-sage" />
                  <span className="font-semibold">Visual + Memory</span>
                </div>
                <p className="text-sm text-brain-text-muted">Click targets while remembering audio sequences</p>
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

  if (phase === 'instructions') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Instructions</h1>
          <p className="text-brain-text-muted">Dual Task Training</p>
        </div>

        <Card className="space-y-6">
          <div className="space-y-4">
            {taskType === 'math+visual' && (
              <>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">1</span>
                  </div>
                  <p className="text-sm">Click the moving target as many times as possible</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">2</span>
                  </div>
                  <p className="text-sm">Solve the math problems shown on screen</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">3</span>
                  </div>
                  <p className="text-sm">Do both tasks simultaneously for {ROUND_DURATION} seconds per round</p>
                </div>
              </>
            )}
            {taskType === 'audio+math' && (
              <>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">1</span>
                  </div>
                  <p className="text-sm">Listen to the sequence of numbers</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">2</span>
                  </div>
                  <p className="text-sm">Type the numbers in order while solving math problems</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">3</span>
                  </div>
                  <p className="text-sm">Complete both tasks within {ROUND_DURATION} seconds</p>
                </div>
              </>
            )}
            {taskType === 'visual+memory' && (
              <>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">1</span>
                  </div>
                  <p className="text-sm">Listen to the number sequence</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">2</span>
                  </div>
                  <p className="text-sm">Click the moving target while remembering the sequence</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-brain-amber/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-brain-amber font-bold">3</span>
                  </div>
                  <p className="text-sm">After the round, type the numbers you heard</p>
                </div>
              </>
            )}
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
            <h1 className="text-2xl font-bold">Dual Task Training</h1>
            <p className="text-brain-text-muted">
              Round {currentRound + 1} of {TOTAL_ROUNDS} · Level {difficulty}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPhase('menu')}>
            <RotateCcw size={16} className="mr-2" />
            Exit
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Timer */}
          <Card className="col-span-2 flex items-center justify-center gap-4 p-4">
            <Clock size={32} className="text-brain-amber" />
            <div className="text-4xl font-bold">{timeLeft}s</div>
          </Card>

          {/* Visual Task */}
          {(taskType === 'math+visual' || taskType === 'visual+memory') && (
            <Card className="relative min-h-[200px]">
              <div className="absolute inset-0">
                <button
                  onClick={handleTargetClick}
                  className="absolute w-12 h-12 rounded-full bg-brain-amber hover:bg-brain-amber/80 transition-colors cursor-pointer"
                  style={{ 
                    left: `${targetPosition.x}%`, 
                    top: `${targetPosition.y}%`, 
                    transform: 'translate(-50%, -50%)' 
                  }}
                />
                <div className="absolute bottom-2 left-2 text-sm text-brain-text-muted">
                  Clicks: {targetClicks}
                </div>
              </div>
            </Card>
          )}

          {/* Math Task */}
          {(taskType === 'math+visual' || taskType === 'audio+math') && (
            <Card className="space-y-4 p-4">
              <div>
                <div className="text-3xl font-bold text-center mb-2">
                  {mathProblem?.question} = ?
                </div>
                <Input
                  type="number"
                  value={mathInput}
                  onChange={(e) => setMathInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleMathSubmit()}
                  placeholder="Answer..."
                />
                <Button onClick={handleMathSubmit} className="w-full mt-2">
                  Submit
                </Button>
              </div>
              <div className="text-sm text-brain-text-muted text-center">
                Correct: {mathCorrect}
              </div>
            </Card>
          )}

          {/* Audio Task */}
          {(taskType === 'audio+math' || taskType === 'visual+memory') && (
            <Card className="space-y-4 p-4">
              <div>
                <div className="text-center mb-2">
                  <div className="text-sm text-brain-text-muted">Sequence Progress</div>
                  <div className="text-2xl font-bold">
                    {audioIndex}/{audioSequence.length}
                  </div>
                </div>
                <Input
                  type="number"
                  value={audioInput}
                  onChange={(e) => setAudioInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAudioSubmit()}
                  placeholder="Next number..."
                />
                <Button onClick={handleAudioSubmit} className="w-full mt-2">
                  Submit
                </Button>
              </div>
              <div className="text-sm text-brain-text-muted text-center">
                Correct: {audioCorrect}
              </div>
            </Card>
          )}
        </div>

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
    const totalTasks = taskType === 'math+visual' 
      ? targetClicks + mathCorrect 
      : taskType === 'audio+math' 
      ? audioCorrect + mathCorrect 
      : targetClicks + audioCorrect;
    
    const maxPossible = TOTAL_ROUNDS * 2;
    const accuracy = Math.round((totalTasks / maxPossible) * 100);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Training Complete!</h1>
          <p className="text-brain-text-muted">Dual Task Training Results</p>
        </div>

        <Card className="text-center space-y-6">
          <div className="text-6xl font-bold text-brain-amber">{accuracy}%</div>
          <p className="text-brain-text-muted">Overall Performance</p>

          <div className="grid grid-cols-2 gap-4">
            {taskType === 'math+visual' && (
              <>
                <div className="p-4 bg-brain-sage/20 rounded-xl">
                  <div className="text-2xl font-bold text-brain-sage">{targetClicks}</div>
                  <p className="text-sm text-brain-text-muted">Target Clicks</p>
                </div>
                <div className="p-4 bg-brain-amber/20 rounded-xl">
                  <div className="text-2xl font-bold text-brain-amber">{mathCorrect}</div>
                  <p className="text-sm text-brain-text-muted">Math Correct</p>
                </div>
              </>
            )}
            {taskType === 'audio+math' && (
              <>
                <div className="p-4 bg-brain-sage/20 rounded-xl">
                  <div className="text-2xl font-bold text-brain-sage">{audioCorrect}</div>
                  <p className="text-sm text-brain-text-muted">Audio Correct</p>
                </div>
                <div className="p-4 bg-brain-amber/20 rounded-xl">
                  <div className="text-2xl font-bold text-brain-amber">{mathCorrect}</div>
                  <p className="text-sm text-brain-text-muted">Math Correct</p>
                </div>
              </>
            )}
            {taskType === 'visual+memory' && (
              <>
                <div className="p-4 bg-brain-sage/20 rounded-xl">
                  <div className="text-2xl font-bold text-brain-sage">{targetClicks}</div>
                  <p className="text-sm text-brain-text-muted">Target Clicks</p>
                </div>
                <div className="p-4 bg-brain-amber/20 rounded-xl">
                  <div className="text-2xl font-bold text-brain-amber">{audioCorrect}</div>
                  <p className="text-sm text-brain-text-muted">Audio Correct</p>
                </div>
              </>
            )}
          </div>

          {accuracy >= 70 && (
            <div className="flex items-center justify-center gap-2 text-brain-sage">
              <Check size={20} />
              <span className="font-semibold">Excellent multitasking ability!</span>
            </div>
          )}
          {accuracy < 50 && (
            <div className="flex items-center justify-center gap-2 text-brain-rust">
              <X size={20} />
              <span className="font-semibold">Practice to improve divided attention.</span>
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
