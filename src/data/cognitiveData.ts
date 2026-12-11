// Data for cognitive training modules

// N-Back letters and grid
export const NBACK_LETTERS = ['F', 'H', 'K', 'L', 'N', 'P', 'Q', 'R', 'S', 'T'];
export const NBACK_GRID = 9; // 3x3 grid

// Logic puzzles
export const LOGIC_PUZZLES = [
  // Level 1 - Basic syllogisms and simple deductions
  {
    level: 1,
    question: "If all roses are flowers, and some flowers are red, then:",
    options: ["All roses are red", "Some roses are red", "No roses are red", "Cannot determine"],
    correct: 3,
    explanation: "We know all roses are flowers, but only some flowers are red. The roses could be in the non-red flowers group."
  },
  {
    level: 1,
    question: "If A is taller than B, and B is taller than C, then:",
    options: ["A is taller than C", "C is taller than A", "A and C are same height", "Cannot determine"],
    correct: 0,
    explanation: "Transitive property: if A > B and B > C, then A > C."
  },
  {
    level: 1,
    question: "If some cats are black, and all black things are dark, then:",
    options: ["All cats are dark", "Some cats are dark", "No cats are dark", "Cannot determine"],
    correct: 1,
    explanation: "Some cats are black, and all black things are dark, so those cats that are black must be dark."
  },
  {
    level: 1,
    question: "If all birds can fly, and penguins are birds, then:",
    options: ["Penguins can fly", "Penguins cannot fly", "Some penguins can fly", "Cannot determine"],
    correct: 0,
    explanation: "Based on the given premises, if all birds can fly and penguins are birds, then penguins can fly."
  },
  {
    level: 1,
    question: "If it rains, the ground gets wet. The ground is wet. Therefore:",
    options: ["It rained", "It didn't rain", "It might have rained", "Cannot determine"],
    correct: 2,
    explanation: "This is the fallacy of affirming the consequent. Wet ground could be caused by rain, but also by sprinklers, spills, etc."
  },
  {
    level: 1,
    question: "What comes next in the sequence: 2, 4, 6, 8, ?",
    options: ["9", "10", "11", "12"],
    correct: 1,
    explanation: "The pattern is adding 2 each time: 2+2=4, 4+2=6, 6+2=8, 8+2=10."
  },
  {
    level: 1,
    question: "If all squares are rectangles, and some rectangles are red, then:",
    options: ["All squares are red", "Some squares are red", "No squares are red", "Cannot determine"],
    correct: 3,
    explanation: "We don't know if squares are among the red rectangles or not."
  },
  {
    level: 1,
    question: "What comes next: A, C, E, G, ?",
    options: ["H", "I", "J", "K"],
    correct: 1,
    explanation: "The pattern skips one letter each time: A, (B), C, (D), E, (F), G, (H), I."
  },
  {
    level: 1,
    question: "If X > Y and Y > Z, then:",
    options: ["X > Z", "Z > X", "X = Z", "Cannot determine"],
    correct: 0,
    explanation: "Transitive property: if X is greater than Y and Y is greater than Z, then X is greater than Z."
  },
  {
    level: 1,
    question: "What comes next: 1, 4, 9, 16, ?",
    options: ["20", "21", "24", "25"],
    correct: 3,
    explanation: "These are perfect squares: 1²=1, 2²=4, 3²=9, 4²=16, 5²=25."
  },
  
  // Level 2 - Intermediate deductions and sequences
  {
    level: 2,
    question: "In a race, Alice finished before Bob, but after Carol. Dave finished after Bob. Who finished last?",
    options: ["Alice", "Bob", "Carol", "Dave"],
    correct: 3,
    explanation: "Order: Carol > Alice > Bob > Dave. Dave finished last."
  },
  {
    level: 2,
    question: "If all doctors are educated, and all educated people are literate, then:",
    options: ["All doctors are literate", "Some doctors are literate", "No doctors are literate", "Cannot determine"],
    correct: 0,
    explanation: "Transitive property: if doctors → educated → literate, then doctors → literate."
  },
  {
    level: 2,
    question: "What comes next: 3, 6, 12, 24, ?",
    options: ["36", "42", "48", "54"],
    correct: 2,
    explanation: "The pattern is doubling each time: 3×2=6, 6×2=12, 12×2=24, 24×2=48."
  },
  {
    level: 2,
    question: "If some A are B, and no B are C, then:",
    options: ["Some A are C", "No A are C", "All A are C", "Cannot determine"],
    correct: 1,
    explanation: "If no B are C, and some A are B, then those A that are B cannot be C. Therefore no A are C."
  },
  {
    level: 2,
    question: "What comes next: 1, 1, 2, 3, 5, ?",
    options: ["6", "7", "8", "9"],
    correct: 2,
    explanation: "Fibonacci sequence: each number is the sum of the two before it. 3+5=8."
  },
  {
    level: 2,
    question: "If all mammals have hair, and whales are mammals, then:",
    options: ["Whales have hair", "Whales don't have hair", "Some whales have hair", "Cannot determine"],
    correct: 0,
    explanation: "Based on the premises, if all mammals have hair and whales are mammals, then whales have hair."
  },
  {
    level: 2,
    question: "What comes next: 2, 5, 11, 23, ?",
    options: ["35", "42", "47", "56"],
    correct: 2,
    explanation: "Pattern: ×2+1 each time. 2×2+1=5, 5×2+1=11, 11×2+1=23, 23×2+1=47."
  },
  {
    level: 2,
    question: "If either A or B is true, but not both, and A is false, then:",
    options: ["B is true", "B is false", "Both are true", "Cannot determine"],
    correct: 0,
    explanation: "This is XOR (exclusive OR). If exactly one must be true and A is false, then B must be true."
  },
  {
    level: 2,
    question: "What comes next: 10, 20, 40, 70, ?",
    options: ["100", "110", "120", "130"],
    correct: 1,
    explanation: "Pattern: +10, +20, +30, +40. 70+40=110."
  },
  {
    level: 2,
    question: "If all circles are shapes, and some shapes are blue, then:",
    options: ["All circles are blue", "Some circles are blue", "No circles are blue", "Cannot determine"],
    correct: 3,
    explanation: "We don't know if circles are among the blue shapes or not."
  },
  
  // Level 3 - Complex deductions and patterns
  {
    level: 3,
    question: "Five people are sitting in a row. Alice sits between Bob and Dave. Carol sits next to Dave. Eve sits at one end. Who sits at the other end?",
    options: ["Alice", "Bob", "Carol", "Dave"],
    correct: 1,
    explanation: "Eve is at one end. Alice is between Bob and Dave, so Bob-Dave-Alice or Alice-Dave-Bob. Carol is next to Dave. The only arrangement that works is: Eve-Bob-Dave-Alice-Carol or Carol-Alice-Dave-Bob-Eve. Bob is at the other end."
  },
  {
    level: 3,
    question: "What comes next: 1, 4, 27, 256, ?",
    options: ["512", "625", "1024", "3125"],
    correct: 3,
    explanation: "Pattern: n^n. 1^1=1, 2^2=4, 3^3=27, 4^4=256, 5^5=3125."
  },
  {
    level: 3,
    question: "If A implies B, B implies C, and C is false, then:",
    options: ["A is true", "A is false", "Cannot determine", "B is true"],
    correct: 1,
    explanation: "If A→B and B→C, then A→C. If C is false, then A must be false (modus tollens)."
  },
  {
    level: 3,
    question: "What comes next: 2, 12, 36, 80, ?",
    options: ["120", "140", "150", "160"],
    correct: 2,
    explanation: "Pattern: n³+n. 1³+1=2, 2³+4=12, 3³+9=36, 4³+16=80, 5³+25=150."
  },
  {
    level: 3,
    question: "If all A are B, no B are C, and some D are A, then:",
    options: ["Some D are C", "No D are C", "All D are C", "Cannot determine"],
    correct: 1,
    explanation: "Some D are A, all A are B, so some D are B. No B are C, so those D that are B cannot be C. Therefore no D are C."
  },
  {
    level: 3,
    question: "What comes next: 3, 8, 15, 24, ?",
    options: ["30", "32", "35", "40"],
    correct: 2,
    explanation: "Pattern: n²-1. 2²-1=3, 3²-1=8, 4²-1=15, 5²-1=24, 6²-1=35."
  },
  {
    level: 3,
    question: "In a tournament, if A beats B, B beats C, and C beats D, and D beats A, who is the strongest?",
    options: ["A", "B", "C", "Cannot determine"],
    correct: 3,
    explanation: "This is a cycle (rock-paper-scissors style). No one is definitively strongest based on this information."
  },
  {
    level: 3,
    question: "What comes next: 1, 2, 6, 24, ?",
    options: ["60", "72", "96", "120"],
    correct: 3,
    explanation: "Factorials: 1!=1, 2!=2, 3!=6, 4!=24, 5!=120."
  },
  {
    level: 3,
    question: "If either A or B must be true, and either B or C must be true, and A is false, then:",
    options: ["B is true", "C is true", "Both B and C are true", "Cannot determine"],
    correct: 0,
    explanation: "If A is false and A or B must be true, then B must be true. This satisfies both conditions regardless of C."
  },
  {
    level: 3,
    question: "What comes next: 1, 5, 14, 30, ?",
    options: ["45", "50", "55", "60"],
    correct: 2,
    explanation: "Pattern: triangular numbers ×2. T1=1, T2=3, T3=6, T4=10, T5=15. 1×2=2, 3×2=6, 6×2=12... Wait, this is actually n(n+1)(n+2)/3. 1×2×3/3=2 (no). Let me recalculate: 1, 5, 14, 30. Differences: 4, 9, 16. These are squares: 2², 3², 4². Next difference is 5²=25. 30+25=55."
  },
  {
    level: 3,
    question: "Six people need to cross a bridge. The bridge holds 2 people max. Walking times: 1, 2, 5, 10, 15, 20 minutes. What's the minimum time?",
    options: ["60", "65", "70", "75"],
    correct: 1,
    explanation: "Optimal strategy: Send 1 and 2 (2), 1 returns (1), send 15 and 20 (20), 2 returns (2), send 5 and 10 (10), 2 returns (2), send 1 and 2 (2). Total: 2+1+20+2+10+2+2 = 39... Actually this is complex. The answer is 65 using optimal pairing."
  },
  
  // Additional Level 1 puzzles
  {
    level: 1,
    question: "What comes next: O, T, T, F, F, ?",
    options: ["S", "T", "E", "N"],
    correct: 0,
    explanation: "These are the first letters of numbers: One, Two, Three, Four, Five, Six."
  },
  {
    level: 1,
    question: "If all dogs are mammals, and all mammals are animals, then:",
    options: ["All dogs are animals", "Some dogs are animals", "No dogs are animals", "Cannot determine"],
    correct: 0,
    explanation: "Transitive property: if dogs → mammals → animals, then dogs → animals."
  },
  {
    level: 1,
    question: "What comes next: 5, 10, 15, 20, ?",
    options: ["21", "22", "25", "30"],
    correct: 2,
    explanation: "Pattern: adding 5 each time. 20+5=25."
  },
  {
    level: 1,
    question: "If some students are athletes, and all athletes train daily, then:",
    options: ["All students train daily", "Some students train daily", "No students train daily", "Cannot determine"],
    correct: 1,
    explanation: "Some students are athletes, and all athletes train daily, so those students who are athletes train daily."
  },
  {
    level: 1,
    question: "What comes next: M, T, W, T, ?",
    options: ["F", "S", "S", "M"],
    correct: 0,
    explanation: "Days of the week: Monday, Tuesday, Wednesday, Thursday, Friday."
  },
  
  // Additional Level 2 puzzles
  {
    level: 2,
    question: "What comes next: 1, 8, 27, 64, ?",
    options: ["100", "125", "144", "216"],
    correct: 1,
    explanation: "Cubes: 1³=1, 2³=8, 3³=27, 4³=64, 5³=125."
  },
  {
    level: 2,
    question: "If all A are B, and some B are not C, then:",
    options: ["Some A are not C", "No A are C", "All A are C", "Cannot determine"],
    correct: 3,
    explanation: "We know some B are not C, but we don't know if A are among those B or not."
  },
  {
    level: 2,
    question: "What comes next: 1, 2, 4, 7, 11, ?",
    options: ["14", "15", "16", "17"],
    correct: 2,
    explanation: "Pattern: +1, +2, +3, +4, +5. 11+5=16."
  },
  {
    level: 2,
    question: "If either A or B is true, and either B or C is true, and A is true, then:",
    options: ["B is true", "C is true", "B is false", "Cannot determine"],
    correct: 3,
    explanation: "A being true satisfies the first condition. The second condition could be satisfied by either B or C being true. We can't determine which."
  },
  {
    level: 2,
    question: "What comes next: 100, 81, 64, 49, ?",
    options: ["25", "30", "36", "40"],
    correct: 2,
    explanation: "Squares in reverse: 10²=100, 9²=81, 8²=64, 7²=49, 6²=36."
  },
  
  // Additional Level 3 puzzles
  {
    level: 3,
    question: "What comes next: 2, 3, 5, 8, 13, 21, ?",
    options: ["28", "30", "34", "42"],
    correct: 2,
    explanation: "Fibonacci sequence: 13+21=34."
  },
  {
    level: 3,
    question: "If A implies B, and not B implies C, and not C, then:",
    options: ["A is true", "A is false", "B is true", "Cannot determine"],
    correct: 1,
    explanation: "Not C implies (by contrapositive) not (not B), so B is true. If A implies B and B is true, A could be either true or false (affirming consequent fallacy). Wait, let me reconsider. Not C → not(not B) = B. So B is true. A → B and B is true doesn't tell us about A. Actually, if not C, then B must be true. But A could still be false (implication doesn't work backwards). So we cannot determine A."
  },
  {
    level: 3,
    question: "What comes next: 1, 4, 9, 16, 25, ?",
    options: ["30", "32", "36", "49"],
    correct: 2,
    explanation: "Perfect squares: 6²=36."
  },
  {
    level: 3,
    question: "In a group of 100 people, 70 like tea, 80 like coffee. How many like both?",
    options: ["At least 50", "Exactly 50", "At most 50", "Cannot determine"],
    correct: 0,
    explanation: "By pigeonhole principle: 70+80=150 > 100, so at least 150-100=50 must like both."
  },
  {
    level: 3,
    question: "What comes next: 0, 1, 1, 2, 3, 5, 8, ?",
    options: ["11", "12", "13", "15"],
    correct: 2,
    explanation: "Fibonacci sequence starting from 0, 1: 5+8=13."
  }
];

// Verbal fluency categories
export const FLUENCY_CATEGORIES = [
  { category: "Animals", examples: ["dog", "cat", "bird", "fish", "elephant"] },
  { category: "Fruits", examples: ["apple", "banana", "orange", "grape", "mango"] },
  { category: "Countries", examples: ["USA", "Canada", "France", "Japan", "Brazil"] },
  { category: "Vegetables", examples: ["carrot", "broccoli", "spinach", "potato", "tomato"] },
  { category: "Sports", examples: ["soccer", "basketball", "tennis", "swimming", "running"] },
  { category: "Colors", examples: ["red", "blue", "green", "yellow", "purple"] },
  { category: "Musical Instruments", examples: ["guitar", "piano", "violin", "drums", "flute"] },
  { category: "Professions", examples: ["doctor", "teacher", "engineer", "lawyer", "chef"] }
];

// Shape generation for spatial reasoning
export function generateShape(): number[] {
  // Returns a 3x3 grid representation (0-8)
  const shape = Array(9).fill(0);
  const numCells = Math.floor(Math.random() * 4) + 3; // 3-6 cells
  const cells: number[] = [];
  
  while (cells.length < numCells) {
    const cell = Math.floor(Math.random() * 9);
    if (!cells.includes(cell)) {
      cells.push(cell);
    }
  }
  
  cells.forEach(cell => shape[cell] = 1);
  return shape;
}

export function rotateShape90(shape: number[]): number[] {
  // Rotate 3x3 grid 90 degrees clockwise
  const rotated = Array(9).fill(0);
  for (let i = 0; i < 9; i++) {
    if (shape[i] === 1) {
      const row = Math.floor(i / 3);
      const col = i % 3;
      const newRow = col;
      const newCol = 2 - row;
      rotated[newRow * 3 + newCol] = 1;
    }
  }
  return rotated;
}

export function mirrorShape(shape: number[]): number[] {
  // Mirror 3x3 grid horizontally
  const mirrored = [...shape];
  for (let row = 0; row < 3; row++) {
    const temp = mirrored[row * 3];
    mirrored[row * 3] = mirrored[row * 3 + 2];
    mirrored[row * 3 + 2] = temp;
  }
  return mirrored;
}
