/* --- Structured Learning Curriculum --- */
export const CURRICULUM = [
    {
        id: 'beginner',
        title: "🐣 Beginner: The Foundation",
        description: "Master the Home Row and basic finger movements.",
        lessons: [
            { id: "1.1", title: "Home Row: J, F & Space", keys: ["j", "f", " "], content: "jjjj ffff jfjf fjfj j f j f jjj fff jf jf" },
            { id: "1.2", title: "Home Row: U, R & K", keys: ["u", "r", "k"], content: "ju ju fr fr kuk rur jur fur kur" },
            { id: "1.3", title: "Home Row: D, E & I", keys: ["d", "e", "i"], content: "de de ki ki ded kid did die" },
            { id: "1.4", title: "Home Row: C, G & N", keys: ["c", "g", "n"], content: "fg fg nj nj cgc gen den" },
            { id: "1.5", title: "Review: All Letters", keys: [], content: "the quick brown fox jumps over the lazy dog" }
        ]
    },
    {
        id: 'intermediate',
        title: "🏃 Intermediate: Speed & Reach",
        description: "Reaching for top and bottom rows smoothly.",
        lessons: [
            { id: "2.1", title: "Top Row Reach", keys: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"], content: "quiet write tree tweet yet wet queue try tire" },
            { id: "2.2", title: "Bottom Row Reach", keys: ["z", "x", "c", "v", "b", "n", "m"], content: "zone man van ban cab zen mix box via" },
            { id: "2.3", title: "Capitalization (Shift)", keys: ["Shift"], content: "Alice and Bob went to Paris in July. Apple, Google, and Microsoft." }
        ]
    },
    {
        id: 'advanced',
        title: "🚀 Advanced: Code Syntax",
        description: "Special characters commonly used in programming.",
        lessons: [
            { id: "3.1", title: "Brackets & Braces", keys: ["{", "}", "[", "]", "(", ")"], content: "function() { const arr = []; if (true) { return; } }" },
            { id: "3.2", title: "Symbols & Operators", keys: ["=", "+", "-", "*", "/", ";", ":"], content: "let a = b + c; const x = y * z; switch(key): case:" },
            { id: "3.3", title: "Real Code: JavaScript", keys: [], content: "const fetchDat = async () => { const res = await fetch(url); return res.json(); };" }
        ]
    },
    {
        id: 'vocab',
        title: "📖 English Vocabulary",
        description: "Learn new words and their definitions while typing.",
        lessons: [
            { id: "4.1", title: "Tech Terms 1", keys: [], content: "Algorithm: A process or set of rules to be followed in calculations. Variable: A data item that may take on more than one value during the run of a program." },
            { id: "4.2", title: "Common Idioms", keys: [], content: "Bite the bullet: To get something over with because it is inevitable. Break the ice: To make people who have not met before feel more relaxed." },
            { id: "4.3", title: "Business English", keys: [], content: "Synergy: The interaction or cooperation of two or more organizations. Leverage: Use (something) to maximum advantage." }
        ]
    }
];

// Flat export for easy ID lookup
export const ALL_LESSONS = CURRICULUM.flatMap(c => c.lessons);
