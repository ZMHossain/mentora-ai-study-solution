export const subjects = [
  "Physics 5054",
  "Chemistry 5070",
  "Additional Mathematics 4037",
  "Mathematics D 4024",
];

export const topics = [
  { id: "motion-forces-energy", subject: "Physics 5054", name: "Motion, forces and energy", tag: "Mechanics" },
  { id: "thermal-physics", subject: "Physics 5054", name: "Thermal physics", tag: "Heat" },
  { id: "waves", subject: "Physics 5054", name: "Waves", tag: "Waves" },
  { id: "electricity-magnetism", subject: "Physics 5054", name: "Electricity and magnetism", tag: "Fields" },
  { id: "nuclear-physics", subject: "Physics 5054", name: "Nuclear physics", tag: "Nuclear" },
  { id: "space-physics", subject: "Physics 5054", name: "Space physics", tag: "Space" },
  { id: "number", subject: "Mathematics D 4024", name: "Number", description: "সংখ্যার ধরন, চারটি অপারেশন, exponential growth & decay, surds", tag: "Number" },
  { id: "algebra-graphs", subject: "Mathematics D 4024", name: "Algebra and graphs", description: "algebraic manipulation, algebraic fractions, equations, inequalities, sequences, proportion, graphs", tag: "Algebra" },
  { id: "coordinate-geometry", subject: "Mathematics D 4024", name: "Coordinate geometry", tag: "Graphs" },
  { id: "geometry", subject: "Mathematics D 4024", name: "Geometry", description: "geometrical terms, constructions, scale drawings, similarity, angles", tag: "Geometry" },
  { id: "mensuration", subject: "Mathematics D 4024", name: "Mensuration", description: "units of measure, perimeter, area, volume", tag: "Measure" },
  { id: "trigonometry", subject: "Mathematics D 4024", name: "Trigonometry", tag: "Angles" },
  { id: "transformations-vectors", subject: "Mathematics D 4024", name: "Transformations and vectors", tag: "Vectors" },
  { id: "probability", subject: "Mathematics D 4024", name: "Probability", tag: "Chance" },
  { id: "statistics", subject: "Mathematics D 4024", name: "Statistics", description: "data classification, averages, measures of spread, charts & diagrams, cumulative frequency, histograms", tag: "Data" },
  { id: "functions", subject: "Additional Mathematics 4037", name: "Functions", tag: "Functions" },
  { id: "quadratic-functions", subject: "Additional Mathematics 4037", name: "Quadratic functions", tag: "Quadratic" },
  { id: "factors-polynomials", subject: "Additional Mathematics 4037", name: "Factors of polynomials", tag: "Algebra" },
  { id: "equations-inequalities-graphs", subject: "Additional Mathematics 4037", name: "Equations, inequalities and graphs", tag: "Graphs" },
  { id: "simultaneous-equations", subject: "Additional Mathematics 4037", name: "Simultaneous equations", tag: "Equations" },
  { id: "logarithmic-exponential", subject: "Additional Mathematics 4037", name: "Logarithmic and exponential functions", tag: "Functions" },
  { id: "straight-line-graphs", subject: "Additional Mathematics 4037", name: "Straight-line graphs", tag: "Graphs" },
  { id: "circle-coordinate-geometry", subject: "Additional Mathematics 4037", name: "Coordinate geometry of the circle", tag: "Circles" },
  { id: "circular-measure", subject: "Additional Mathematics 4037", name: "Circular measure", tag: "Circles" },
  { id: "additional-trigonometry", subject: "Additional Mathematics 4037", name: "Trigonometry", tag: "Angles" },
  { id: "permutations-combinations", subject: "Additional Mathematics 4037", name: "Permutations and combinations", tag: "Counting" },
  { id: "series", subject: "Additional Mathematics 4037", name: "Series", tag: "Series" },
  { id: "vectors-two-dimensions", subject: "Additional Mathematics 4037", name: "Vectors in two dimensions", tag: "Vectors" },
  { id: "calculus", subject: "Additional Mathematics 4037", name: "Calculus", tag: "Calculus" },
  { id: "states-matter", subject: "Chemistry 5070", name: "States of matter", tag: "Matter" },
  { id: "atoms-elements-compounds", subject: "Chemistry 5070", name: "Atoms, elements and compounds", tag: "Atoms" },
  { id: "stoichiometry", subject: "Chemistry 5070", name: "Stoichiometry", tag: "Moles" },
  { id: "electrochemistry", subject: "Chemistry 5070", name: "Electrochemistry", tag: "Cells" },
  { id: "chemical-energetics", subject: "Chemistry 5070", name: "Chemical energetics", tag: "Energy" },
  { id: "chemical-reactions", subject: "Chemistry 5070", name: "Chemical reactions", tag: "Reactions" },
  { id: "acids-bases-salts", subject: "Chemistry 5070", name: "Acids, bases and salts", tag: "Acids" },
  { id: "periodic-table", subject: "Chemistry 5070", name: "The Periodic Table", tag: "Elements" },
  { id: "metals", subject: "Chemistry 5070", name: "Metals", tag: "Metals" },
  { id: "environment", subject: "Chemistry 5070", name: "Chemistry of the environment", tag: "Environment" },
  { id: "organic-chemistry", subject: "Chemistry 5070", name: "Organic chemistry", tag: "Organic" },
  { id: "experimental-techniques", subject: "Chemistry 5070", name: "Experimental techniques and chemical analysis", tag: "Analysis" },
];

export const dashboardCards = [
  { text: "Get hints, check your answer and learn step-by-step.", action: "Open AI Tutor →", target: "Ask Tutor" },
  { text: "Practise {subject} with exam-style guidance.", action: "Practise Past Papers →", target: "Past Paper Solver" },
  { text: "Plan your week and tick off each task as you finish it.", action: "View Study Plan →", target: "Study Plan" },
];

export const quickActions = [
  { label: "Mistake Book", target: "Mistake Book" },
  { label: "Mock Exams", target: "Mock Exam" },
  { label: "Library · Notes", target: "Notes" },
  { label: "Flashcards", target: "Flashcards" },
];

export const tutorModes = {
  hint: "First identify the known values. Then choose the formula that connects them.",
  check: "Your method looks close. Check whether your units are consistent before the final answer.",
  explain: "Step 1: list values. Step 2: write formula. Step 3: substitute numbers. Step 4: include correct units.",
};

export const tutorModeDetails = {
  hint: { label: "Hint", icon: "💡", description: "Get a nudge without revealing the full answer." },
  check: { label: "Check my work", icon: "✓", description: "Review your method and identify mistakes." },
  explain: { label: "Explain step by step", icon: "✦", description: "See the complete reasoning, formulas, and units." },
};

export function getTopicsForSubject(subject) {
  return topics.filter((topic) => topic.subject === subject);
}

export const questionExamples = {
  "Motion, forces and energy": "If F = 10 N and m = 5 kg, find the acceleration.",
  "Thermal physics": "Explain how temperature affects the movement of particles.",
  Waves: "A wave has a frequency of 5 Hz. How do I find its period?",
  "Electricity and magnetism": "A 12 V supply is connected to a 4 Ω resistor. Find the current.",
  "Nuclear physics": "Explain the difference between alpha, beta and gamma radiation.",
  "Space physics": "Why do planets remain in orbit around the Sun?",
  Number: "Solve this surd or exponential growth question step by step.",
  "Algebra and graphs": "How do I solve this inequality and represent it on a graph?",
  "Coordinate geometry": "Find the gradient and equation of the line through two points.",
  Geometry: "Prove that these two angles are equal using the correct theorem.",
  Mensuration: "Find the volume and surface area of this solid.",
  Trigonometry: "Solve this trigonometric equation for 0° ≤ x ≤ 360°.",
  "Transformations and vectors": "Describe the transformation represented by this matrix.",
  Probability: "Find the probability of getting at least one success.",
  Statistics: "Which average and measure of spread best describe this data?",
  Functions: "Find the inverse of this function and state its domain.",
  "Quadratic functions": "Solve this quadratic equation and explain the roots.",
  "Factors of polynomials": "Factorise this polynomial completely.",
  "Equations, inequalities and graphs": "Solve this equation and show the intersections on a graph.",
  "Simultaneous equations": "Solve these simultaneous equations using elimination.",
  "Logarithmic and exponential functions": "Solve this logarithmic equation.",
  "Straight-line graphs": "Find the equation of this straight line from its graph.",
  "Coordinate geometry of the circle": "Find the centre and radius of this circle.",
  "Circular measure": "Convert this angle to radians and find the arc length.",
  "Permutations and combinations": "Should I use permutations or combinations for this problem?",
  Series: "Find the nth term and sum of this series.",
  "Vectors in two dimensions": "Show whether these two vectors are parallel.",
  Calculus: "Differentiate this function and find its stationary points.",
  "States of matter": "Explain the changes of state using the particle model.",
  "Atoms, elements and compounds": "How do I calculate the number of protons and electrons?",
  Stoichiometry: "Calculate the reacting mass from this balanced equation.",
  Electrochemistry: "Explain how an electrochemical cell produces a voltage.",
  "Chemical energetics": "Calculate the energy change from this reaction data.",
  "Chemical reactions": "How can I predict the products of this reaction?",
  "Acids, bases and salts": "How do I calculate the pH of this solution?",
  "The Periodic Table": "Explain the trend in reactivity across this period.",
  Metals: "Why is this metal extracted using electrolysis?",
  "Chemistry of the environment": "Explain how this pollutant affects the environment.",
  "Organic chemistry": "Identify the functional group and name this compound.",
  "Experimental techniques and chemical analysis": "Which test identifies this ion or compound?",
};

export const topicNames = topics.map(({ name }) => name);
export const paperOptions = {
  years: ["2025", "2024", "2023"],
  sessions: ["Oct/Nov", "May/June"],
  papers: ["22", "21", "23", "11", "12", "13"],
};

export const examFeedback = [
  "Score and topic breakdown",
  "Questions to retry",
  "Common mistake analysis",
  "Suggested next study session",
];

export const flashcards = [
  { front: "What is acceleration?", back: "Rate of change of velocity. Formula: a = (v − u) / t" },
  { front: "What is power?", back: "Rate of energy transfer. Formula: P = E / t" },
  { front: "What is resistance?", back: "Opposition to current. Formula: R = V / I" },
];

export const noteTopics = {
  "Forces & motion": {
    heading: "Forces & motion",
    body: "Acceleration is the rate of change of velocity.",
    formula: "a = (v − u) / t",
    warning: "Common mistake: forgetting the unit m/s².",
  },
  Electricity: {
    heading: "Electricity",
    body: "Current is the rate of flow of charge.",
    formula: "I = Q / t",
    warning: "Common mistake: mixing milliampere and ampere units.",
  },
  "Energy & power": {
    heading: "Energy & power",
    body: "Power is the rate of energy transfer.",
    formula: "P = E / t",
    warning: "Common mistake: using minutes instead of seconds.",
  },
};

export const durations = { "25 min": 1500, "45 min": 2700, "1 hour": 3600, "1.5 hrs": 5400 };
