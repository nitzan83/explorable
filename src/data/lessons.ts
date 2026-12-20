import type { LessonMeta } from '../types'

export const LESSONS: LessonMeta[] = [
  {
    slug: 'hash-tables',
    title: 'Hash Tables & Collisions',
    subject: 'cs',
    style: 'telemetry',
    blurb: 'Watch keys land in buckets and collide.',
    invitation: 'Add keys, swap the hash, and resize the table — collisions light up immediately.',
    challenge: 'Seat 6 keys with zero collisions, or grow a linear-probing cluster of length 4.',
    aha: 'A hash only helps when it spreads keys. Clustering is what linear probing pays for collisions.',
    intuition:
      'A hash table maps a key to a bucket. Collisions are inevitable; the strategy decides whether they pile into chains or smear across neighboring slots.',
    formula: 'load factor α = n / m    ·    expected chain ≈ α',
  },
  {
    slug: 'pathfinding',
    title: 'Graph Pathfinding',
    subject: 'cs',
    style: 'blueprint',
    blurb: 'Paint walls and mud, then race BFS, Dijkstra, and A*.',
    invitation: 'Paint walls or mud, drag start and goal, then step an algorithm across the grid.',
    challenge: 'Build terrain where Dijkstra beats BFS on cost, or A* visits under half of Dijkstra’s cells.',
    aha: 'BFS counts hops. Dijkstra counts cost. A* uses a guess of remaining cost to skip hopeless cells.',
    intuition:
      'All three search a graph. The difference is the priority: BFS uses distance in edges, Dijkstra uses path cost, A* adds a heuristic toward the goal.',
    formula: 'A*: f(n) = g(n) + h(n)',
  },
  {
    slug: 'binary-search',
    title: 'Binary Search & Decision Trees',
    subject: 'cs',
    style: 'telemetry',
    blurb: 'Halve a sorted array and watch the decision tree shrink.',
    invitation: 'Tap a probe. The losing half collapses, and the tree depth ticks up.',
    challenge: 'Find the hidden number in 6 probes or fewer.',
    aha: 'Each comparison discards half the remaining line, so 64 items fall in at most 6 questions.',
    intuition:
      'Binary search is a decision tree over a sorted range. The height of that tree is logarithmic in the number of items.',
    formula: 'worst-case probes = ⌈log₂ n⌉',
  },
  {
    slug: 'fourier-epicycles',
    title: 'Fourier Epicycles',
    subject: 'math',
    style: 'observatory',
    blurb: 'Stack spinning circles until a wave appears.',
    invitation: 'Tune five harmonics and watch the last tip draw a wave in real time.',
    challenge: 'Approximate a square wave using odd harmonics only.',
    aha: 'A square wave is odd harmonics stacked as 1, 1/3, 1/5, 1/7… Even harmonics cancel the corners.',
    intuition:
      'Fourier’s idea: a periodic signal is a sum of rotating circles. Each circle is one frequency; its radius is that harmonic’s amplitude.',
    formula: 'square ≈ (4/π) Σ sin((2k+1)t) / (2k+1)',
  },
  {
    slug: 'matrix-transforms',
    title: '2D Matrix Transformations',
    subject: 'math',
    style: 'blueprint',
    blurb: 'Drag the basis vectors and watch space warp.',
    invitation: 'Drag the tips of î and ĵ. The grid, unit square, and determinant follow your fingers.',
    challenge: 'Make the determinant 0 (flatten onto a line) or −1 (a mirror flip).',
    aha: 'The determinant is the signed area of the unit square after the transform. Zero means collapse; negative means orientation flipped.',
    intuition:
      'A 2×2 matrix is completely described by where it sends the basis vectors. Area scales by det, and a negative det is a reflection.',
    formula: 'det = ad − bc    for  [[a, b], [c, d]]',
  },
  {
    slug: 'derivatives-zoom',
    title: 'Derivatives as Local Zoom',
    subject: 'math',
    style: 'paper',
    blurb: 'Zoom until a curve looks like its tangent.',
    invitation: 'Slide x, zoom in, and shrink the secant gap h until the slope settles.',
    challenge: 'Find a point where the derivative equals 0.',
    aha: 'Under enough zoom every smooth curve looks straight. That limiting slope is the derivative.',
    intuition:
      'The derivative is the slope you see after zooming in, or the secant slope as the second point slides onto the first.',
    formula: "f'(x) = lim h→0  [f(x+h) − f(x)] / h",
  },
  {
    slug: 'bayes-grid',
    title: "Bayes' Theorem",
    subject: 'probability',
    style: 'ceramic',
    blurb: 'Recolor a crowd until the base-rate paradox is obvious.',
    invitation: 'Move prevalence, sensitivity, and false positives — the 100-person grid recolors live.',
    challenge: 'Predict P(disease | positive) within 5%, then raise prevalence until a positive is more likely true than false.',
    aha: 'A positive test is not the same as being sick. Rare diseases leave many false alarms in the positive pile.',
    intuition:
      'Bayes updates a prior with evidence. Posterior odds equal prior odds times the likelihood ratio of the test.',
    formula: 'P(D|+) = P(+|D)P(D) / P(+)',
  },
  {
    slug: 'monty-hall',
    title: 'Monty Hall Problem',
    subject: 'probability',
    style: 'gameshow',
    blurb: 'Play the doors, then let Monte Carlo settle the argument.',
    invitation: 'Pick a door, watch the host reveal a goat, then stay or switch.',
    challenge: 'Finish 3 live rounds and run at least 500 simulated trials.',
    aha: 'Your first pick is right 1/3 of the time. Switching wins whenever that first pick was wrong — 2/3.',
    intuition:
      'The host’s reveal is information. Switching harvests the 2/3 probability that originally sat on the two doors you did not pick.',
    formula: 'P(win | switch) = 2/3    ·    P(win | stay) = 1/3',
  },
  {
    slug: 'central-limit',
    title: 'Central Limit Theorem Lab',
    subject: 'probability',
    style: 'ceramic',
    blurb: 'Average weird samples until a bell curve appears.',
    invitation: 'Pick a lumpy source, choose n, and drop sample means into the histogram.',
    challenge: 'Start from the U-shaped source and raise n until the means form a bell.',
    aha: 'Averages forget the source’s shape. With enough samples, the histogram of means looks Gaussian.',
    intuition:
      'The central limit theorem says the distribution of sample means approaches a normal curve as n grows, even when the source is not normal.',
    formula: 'mean of means → μ    ·    SE = σ / √n',
  },
  {
    slug: 'orbital-mechanics',
    title: "Newton's Cannon & Orbits",
    subject: 'physics',
    style: 'observatory',
    blurb: 'Fire shots from a mountain until one misses the planet forever.',
    invitation: 'Set speed and angle, fire, and keep the trails so crash, orbit, and escape sit side by side.',
    challenge: 'Achieve a stable full orbit: close a loop without crashing or flying away.',
    aha: 'Orbit is falling with enough sideways speed that the ground curves away as fast as you drop.',
    intuition:
      'Gravity always pulls toward the planet. Below circular speed you hit ground; at escape speed kinetic energy beats the potential well.',
    formula: 'v_circ = √(GM/r)    ·    v_esc = √(2GM/r)',
  },
  {
    slug: 'wave-interference',
    title: 'Wave Interference & Beats',
    subject: 'physics',
    style: 'observatory',
    blurb: 'Drag two ripple sources, then mix two nearby tones.',
    invitation: 'Drag the sources in the tank, or slide two frequencies until a beat envelope appears.',
    challenge: 'Make a clear beat, or park a destructive node on the sensor.',
    aha: 'Waves add. Crest on crest is loud; crest on trough cancels. Nearby frequencies drift in and out of phase — that pulse is a beat.',
    intuition:
      'Interference is superposition. A beat frequency equals the absolute difference of the two source frequencies.',
    formula: 'f_beat = |f₁ − f₂|',
  },
  {
    slug: 'pendulum-phase',
    title: 'Pendulum & Phase Space',
    subject: 'physics',
    style: 'paper',
    blurb: 'Drag the bob and watch its path in (θ, ω).',
    invitation: 'Drag the bob to any angle and release. The phase portrait draws the motion live.',
    challenge: 'Push the pendulum over the top into a continuous rotation.',
    aha: 'Closed loops in phase space are swings. A wave that never closes is a full rotation over the top.',
    intuition:
      'Phase space plots angle against angular velocity. Damping spirals the path inward; extra energy lifts it over the separatrix into rotation.',
    formula: 'θ̈ + (g/L) sin θ + b θ̇ = 0',
  },
  {
    slug: 'logic-gates',
    title: 'Boolean Gates & Half-Adder',
    subject: 'logic',
    style: 'pcb',
    blurb: 'Flip bits, pick gates, and light a half-adder.',
    invitation: 'Toggle A and B, swap gate chips, and watch the glowing wires and truth table follow.',
    challenge: 'Wire Sum and Carry so all four input rows of a half-adder pass.',
    aha: 'XOR is the sum bit; AND is the carry bit. Together they add two binary digits.',
    intuition:
      'A half-adder adds two bits with no carry-in. Sum is 1 when the inputs differ; carry is 1 only when both are 1.',
    formula: 'Sum = A ⊕ B    ·    Carry = A ∧ B',
  },
  {
    slug: 'venn-sets',
    title: "Venn Diagrams & De Morgan",
    subject: 'logic',
    style: 'risograph',
    blurb: 'Tap overlapping ink regions and match set expressions.',
    invitation: 'Tap regions or expression chips and watch translucent ink fill the matching slices.',
    challenge: 'Shade three target expressions exactly, including a De Morgan pair.',
    aha: '“Not (A or B)” paints the same outside region as “not A and not B.”',
    intuition:
      'Set expressions name regions. De Morgan’s laws swap union with intersection when a complement moves inside.',
    formula: '¬(A ∪ B) = ¬A ∩ ¬B    ·    ¬(A ∩ B) = ¬A ∪ ¬B',
  },
  {
    slug: 'knights-knaves',
    title: 'Knights, Knaves & Deduction',
    subject: 'logic',
    style: 'gameshow',
    blurb: 'Assign truth-tellers and liars until every statement is consistent.',
    invitation: 'Tap a character to flip Knight or Knave. Speech bubbles check themselves instantly.',
    challenge: 'Solve all three escalating puzzles.',
    aha: 'A world is possible only when every knight’s sentence is true and every knave’s sentence is false.',
    intuition:
      'Deduction is search over truth assignments. Contradictions eliminate worlds until one consistent story remains.',
    formula: 'knight ⇒ statement true    ·    knave ⇒ statement false',
  },
  {
    slug: 'pid-controller',
    title: 'Feedback Loops & PID',
    subject: 'systems',
    style: 'telemetry',
    blurb: 'Tune a hovering drone until it settles on the target.',
    invitation: 'Drag the setpoint, slide Kp Ki Kd, and watch overshoot, lag, and oscillation in the trace.',
    challenge: 'Settle within ±3% of the target in under 3 seconds, with modest overshoot.',
    aha: 'P pushes toward the error, I erases leftover bias, D brakes the approach so you do not sail past.',
    intuition:
      'A PID controller turns measured error into a corrective force. Too much P or I oscillates; D adds damping.',
    formula: 'u = Kp e + Ki ∫e dt + Kd de/dt',
  },
  {
    slug: 'queueing-theory',
    title: "Queueing Theory & Little's Law",
    subject: 'systems',
    style: 'petri',
    blurb: 'Run a checkout lab until wait time explodes.',
    invitation: 'Tune arrival rate, service speed, and server count. Watch the line and the wait curve.',
    challenge: 'Keep utilization at least 75% while holding average wait under the posted threshold.',
    aha: 'Wait time stays calm, then blows up as utilization approaches 1. One extra server can buy a lot of calm.',
    intuition:
      'Little’s Law links occupancy, arrival rate, and time in system. Near full utilization, randomness creates long waits.',
    formula: 'L = λW    ·    ρ = λ / (cμ)',
  },
  {
    slug: 'sir-epidemic',
    title: 'Epidemic SIR Dynamics',
    subject: 'systems',
    style: 'petri',
    blurb: 'Watch an outbreak hop through a dish of particles.',
    invitation: 'Change transmission, recovery, and vaccination — even mid-outbreak — then restart.',
    challenge: 'Find a vaccination level that keeps the outbreak from taking off.',
    aha: 'Once enough people are immune, chains of infection die out. That threshold is herd immunity.',
    intuition:
      'SIR splits a population into susceptible, infected, and recovered. Vaccination shrinks S so R₀ effective drops below 1.',
    formula: 'herd threshold ≈ 1 − 1/R₀',
  },
]

export const LESSON_BY_SLUG = Object.fromEntries(LESSONS.map((lesson) => [lesson.slug, lesson])) as Record<
  string,
  LessonMeta
>

export function nextLesson(slug: string): LessonMeta {
  const index = LESSONS.findIndex((lesson) => lesson.slug === slug)
  return LESSONS[(index + 1) % LESSONS.length]!
}
