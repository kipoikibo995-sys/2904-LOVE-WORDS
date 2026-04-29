import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Heart, Settings2, Plus, RefreshCw, Printer, Trash2, Info, ChevronDown, ChevronUp, Type, LayoutGrid, Palette, Upload, Library, Search, X, Download, Sparkles, Rocket, DollarSign, Target, Gift, Zap, ShieldCheck, Users, Cloud, Lock, Unlock, Save, FolderOpen } from 'lucide-react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const DFY_CLUES = [
    // Classic
    { id: 'c1', category: 'Classic', question: 'What the bride throws to single ladies', answer: 'BOUQUET' },
    { id: 'c2', category: 'Classic', question: 'Worn on the ring finger', answer: 'RING' },
    { id: 'c3', category: 'Classic', question: 'A sweet treat cut by the couple', answer: 'CAKE' },
    { id: 'c4', category: 'Classic', question: 'The month of the wedding', answer: 'SEPTEMBER' },
    { id: 'c5', category: 'Classic', question: 'The bride wears this on her head', answer: 'VEIL' },
    { id: 'c6', category: 'Classic', question: 'Flower girl drops these', answer: 'PETALS' },
    { id: 'c7', category: 'Classic', question: 'They stand beside the groom', answer: 'GROOMSMEN' },
    { id: 'c8', category: 'Classic', question: 'They stand beside the bride', answer: 'BRIDESMAIDS' },
    { id: 'c9', category: 'Classic', question: 'A toast is usually made with this', answer: 'CHAMPAGNE' },
    { id: 'c10', category: 'Classic', question: 'The formal clothing for the groom', answer: 'TUXEDO' },
    { id: 'c11', category: 'Classic', question: 'The formal clothing for the bride', answer: 'GOWN' },
    { id: 'c12', category: 'Classic', question: 'The person who officiates the wedding', answer: 'MINISTER' },
    { id: 'c13', category: 'Classic', question: 'Where the ceremony takes place', answer: 'CHURCH' },
    { id: 'c14', category: 'Classic', question: 'The meal served to guests', answer: 'RECEPTION' },
    { id: 'c15', category: 'Classic', question: 'A band of precious metal', answer: 'GOLD' },
    { id: 'c16', category: 'Classic', question: 'The path the bride walks down', answer: 'AISLE' },
    { id: 'c17', category: 'Classic', question: 'A decorative arrangement of flowers', answer: 'CENTERPIECE' },
    { id: 'c18', category: 'Classic', question: 'The couple exchanges these', answer: 'RINGS' },
    { id: 'c19', category: 'Classic', question: 'A written invitation to attend', answer: 'INVITE' },
    { id: 'c20', category: 'Classic', question: 'A small gift given to guests', answer: 'FAVOR' },
    { id: 'c21', category: 'Classic', question: 'The first meal as a married couple', answer: 'DINNER' },
    { id: 'c22', category: 'Classic', question: 'A professional who takes pictures', answer: 'PHOTOGRAPHER' },
    { id: 'c23', category: 'Classic', question: 'A professional who plays music', answer: 'DJ' },
    { id: 'c24', category: 'Classic', question: 'The document that makes it legal', answer: 'LICENSE' },
    { id: 'c25', category: 'Classic', question: 'A vehicle often decorated with cans', answer: 'LIMO' },
    
    // Romantic
    { id: 'r1', category: 'Romantic', question: 'A trip taken after the wedding', answer: 'HONEYMOON' },
    { id: 'r2', category: 'Romantic', question: 'A promise made during the ceremony', answer: 'VOW' },
    { id: 'r3', category: 'Romantic', question: 'The emotion celebrated today', answer: 'LOVE' },
    { id: 'r4', category: 'Romantic', question: 'A formal dance between the couple', answer: 'FIRSTDANCE' },
    { id: 'r5', category: 'Romantic', question: 'Something old, something new, something borrowed, something...', answer: 'BLUE' },
    { id: 'r6', category: 'Romantic', question: 'Where they had their first kiss', answer: 'PARK' },
    { id: 'r7', category: 'Romantic', question: 'The month they first met', answer: 'OCTOBER' },
    { id: 'r8', category: 'Romantic', question: 'Where he proposed', answer: 'BEACH' },
    { id: 'r9', category: 'Romantic', question: 'Their favorite date night activity', answer: 'MOVIES' },
    { id: 'r10', category: 'Romantic', question: 'The city where they fell in love', answer: 'PARIS' },
    { id: 'r11', category: 'Romantic', question: 'Their shared pet\'s name', answer: 'MILO' },
    { id: 'r12', category: 'Romantic', question: 'The bride\'s favorite flower', answer: 'PEONY' },
    { id: 'r13', category: 'Romantic', question: 'The groom\'s nickname for the bride', answer: 'HONEY' },
    { id: 'r14', category: 'Romantic', question: 'The song playing when they met', answer: 'PERFECT' },
    { id: 'r15', category: 'Romantic', question: 'Their dream vacation destination', answer: 'HAWAII' },

    // Funny
    { id: 'f1', category: 'Funny', question: 'Who takes longer to get ready?', answer: 'BRIDE' },
    { id: 'f2', category: 'Funny', question: 'Who is more likely to cry today?', answer: 'GROOM' },
    { id: 'f3', category: 'Funny', question: 'Who said "I love you" first?', answer: 'GROOM' },
    { id: 'f4', category: 'Funny', question: 'Who is the better cook?', answer: 'BRIDE' },
    { id: 'f5', category: 'Funny', question: 'Who is the messy one?', answer: 'GROOM' },
    { id: 'f6', category: 'Funny', question: 'Who is the better driver?', answer: 'BRIDE' },
    { id: 'f7', category: 'Funny', question: 'Who spends more money?', answer: 'BRIDE' },
    { id: 'f8', category: 'Funny', question: 'Who is the funny one?', answer: 'GROOM' },
    { id: 'f9', category: 'Funny', question: 'Who snores louder?', answer: 'GROOM' },
    { id: 'f10', category: 'Funny', question: 'Who is always late?', answer: 'BRIDE' },
    { id: 'f11', category: 'Funny', question: 'The groom\'s worst habit', answer: 'GAMING' },
    { id: 'f12', category: 'Funny', question: 'The bride\'s guilty pleasure', answer: 'CHOCOLATE' },
    { id: 'f13', category: 'Funny', question: 'Who is the boss?', answer: 'BRIDE' },
    { id: 'f14', category: 'Funny', question: 'Who is the bigger baby when sick?', answer: 'GROOM' },
    { id: 'f15', category: 'Funny', question: 'Who is the better dancer?', answer: 'BRIDE' },

    // Bachelorette / Bridal Shower
    { id: 'b1', category: 'Bachelorette', question: 'A party for the bride before the wedding', answer: 'SHOWER' },
    { id: 'b2', category: 'Bachelorette', question: 'A party for the groom before the wedding', answer: 'BACHELOR' },
    { id: 'b3', category: 'Bachelorette', question: 'The bride\'s favorite cocktail', answer: 'MARGARITA' },
    { id: 'b4', category: 'Bachelorette', question: 'The groom\'s celebrity crush', answer: 'JENNIFER' },
    { id: 'b5', category: 'Bachelorette', question: 'The bride\'s celebrity crush', answer: 'RYAN' },
    { id: 'b6', category: 'Bachelorette', question: 'The bride\'s maiden name', answer: 'SMITH' },
    { id: 'b7', category: 'Bachelorette', question: 'The groom\'s last name', answer: 'JOHNSON' },
    { id: 'b8', category: 'Bachelorette', question: 'The bride\'s favorite movie', answer: 'TITANIC' },
    { id: 'b9', category: 'Bachelorette', question: 'The groom\'s favorite sports team', answer: 'LAKERS' },
    { id: 'b10', category: 'Bachelorette', question: 'The bride\'s shoe size', answer: 'SEVEN' },
    { id: 'b11', category: 'Bachelorette', question: 'The groom\'s eye color', answer: 'BROWN' },
    { id: 'b12', category: 'Bachelorette', question: 'The bride\'s favorite color', answer: 'PINK' },
    { id: 'b13', category: 'Bachelorette', question: 'The groom\'s favorite food', answer: 'PIZZA' },
    { id: 'b14', category: 'Bachelorette', question: 'The bride\'s favorite dessert', answer: 'ICE CREAM' },
    { id: 'b15', category: 'Bachelorette', question: 'The groom\'s favorite drink', answer: 'BEER' }
];

type QA = { id: number; question: string; answer: string };
type CrosswordData = { grid: any[][]; across: any[]; down: any[]; unplacedCount?: number; unplacedWords?: QA[] };
type WordSearchData = { grid: string[][]; placedWords: { word: string, x: number, y: number, dx: number, dy: number }[]; unplacedCount: number; unplacedWords: QA[] };
type DecalImage = { id: string; src: string; x: number; y: number; width: number; height: number; opacity: number };

const generateWordSearch = (wordList: QA[], size: number): WordSearchData => {
    const removeAccents = (str: string) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
    
    const baseWords = wordList.map((w) => ({
        ...w,
        cleanAnswer: removeAccents(w.answer).toUpperCase().replace(/[^A-Z]/g, '')
    })).filter(w => w.cleanAnswer.length > 0);

    const grid: string[][] = Array(size).fill(null).map(() => Array(size).fill(''));
    const placedWords: { word: string, x: number, y: number, dx: number, dy: number }[] = [];
    const unplacedWords: QA[] = [];

    const directions = [
        { dx: 1, dy: 0 }, // Right
        { dx: 0, dy: 1 }, // Down
        { dx: 1, dy: 1 }, // Diagonal Down-Right
    ];

    // Sort words by length descending
    const sortedWords = [...baseWords].sort((a, b) => b.cleanAnswer.length - a.cleanAnswer.length);

    for (const wordObj of sortedWords) {
        const word = wordObj.cleanAnswer;
        let placed = false;
        let attempts = 0;
        
        while (!placed && attempts < 200) {
            const dir = directions[Math.floor(Math.random() * directions.length)];
            const startX = Math.floor(Math.random() * size);
            const startY = Math.floor(Math.random() * size);

            const endX = startX + dir.dx * (word.length - 1);
            const endY = startY + dir.dy * (word.length - 1);

            if (endX >= 0 && endX < size && endY >= 0 && endY < size) {
                let canPlace = true;
                for (let i = 0; i < word.length; i++) {
                    const x = startX + dir.dx * i;
                    const y = startY + dir.dy * i;
                    if (grid[y][x] !== '' && grid[y][x] !== word[i]) {
                        canPlace = false;
                        break;
                    }
                }

                if (canPlace) {
                    for (let i = 0; i < word.length; i++) {
                        const x = startX + dir.dx * i;
                        const y = startY + dir.dy * i;
                        grid[y][x] = word[i];
                    }
                    placedWords.push({ word, x: startX, y: startY, dx: dir.dx, dy: dir.dy });
                    placed = true;
                }
            }
            attempts++;
        }
        if (!placed) {
            unplacedWords.push(wordObj);
        }
    }

    // Fill remaining with random letters
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            if (grid[y][x] === '') {
                grid[y][x] = alphabet[Math.floor(Math.random() * alphabet.length)];
            }
        }
    }

    return { grid, placedWords, unplacedCount: unplacedWords.length, unplacedWords };
};

const generateGrid = (wordList: QA[]): CrosswordData => {
    const removeAccents = (str: string) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
    
    const baseWords = wordList.map((w, index) => ({
        ...w,
        originalIndex: index + 1,
        cleanAnswer: removeAccents(w.answer).toUpperCase().replace(/[^A-Z]/g, '')
    })).filter(w => w.cleanAnswer.length > 0);

    if (baseWords.length === 0) return { grid: [], across: [], down: [], unplacedCount: 0, unplacedWords: [] };

    const GRID_SIZE = 100; // Expanded dynamic canvas size
    const ATTEMPTS = 30; // Run multiple iterations to find the most compact grid
    let bestResult: any = null;
    let bestScore = Infinity;
    let maxPlacedCount = -1;

    // Helper to shuffle array for randomization
    const shuffle = (array: any[]) => {
        let currentIndex = array.length, randomIndex;
        while (currentIndex > 0) {
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    };

    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        let grid: any[][] = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));
        let placedWords: any[] = [];
        
        // Deep clone words for this attempt
        let words = JSON.parse(JSON.stringify(baseWords));
        
        // Sort by length for the first attempt to guarantee at least one good baseline,
        // shuffle for subsequent attempts to create variety.
        if (attempt === 0) {
            words.sort((a: any, b: any) => b.cleanAnswer.length - a.cleanAnswer.length);
        } else {
            words.sort((a: any, b: any) => b.cleanAnswer.length - a.cleanAnswer.length);
            const first = words.shift(); // Keep the longest word as the anchor
            words = shuffle(words);
            words.unshift(first);
        }

        const canPlaceWord = (wordStr: string, startX: number, startY: number, isAcross: boolean) => {
            if (startX < 0 || startY < 0) return false;
            if (isAcross && startX + wordStr.length > GRID_SIZE) return false;
            if (!isAcross && startY + wordStr.length > GRID_SIZE) return false;

            for (let i = 0; i < wordStr.length; i++) {
                const x = isAcross ? startX + i : startX;
                const y = isAcross ? startY : startY + i;
                const cell = grid[y][x];

                if (cell && cell.letter !== wordStr[i]) return false;

                const checkAdjacent = (cx: number, cy: number) => {
                    if (cx >= 0 && cx < GRID_SIZE && cy >= 0 && cy < GRID_SIZE) {
                        if (grid[cy][cx] !== null && (!cell || cell.letter !== wordStr[i])) return false;
                    }
                    return true;
                };

                if (isAcross) {
                    if (!cell) {
                        if (!checkAdjacent(x, y - 1)) return false; 
                        if (!checkAdjacent(x, y + 1)) return false; 
                    }
                    if (i === 0 && !checkAdjacent(x - 1, y)) return false; 
                    if (i === wordStr.length - 1 && !checkAdjacent(x + 1, y)) return false; 
                } else {
                    if (!cell) {
                        if (!checkAdjacent(x - 1, y)) return false; 
                        if (!checkAdjacent(x + 1, y)) return false; 
                    }
                    if (i === 0 && !checkAdjacent(x, y - 1)) return false; 
                    if (i === wordStr.length - 1 && !checkAdjacent(x, y + 1)) return false; 
                }
            }
            return true;
        };

        const placeWord = (word: string, x: number, y: number, isAcross: boolean, id: number) => {
            for (let i = 0; i < word.length; i++) {
                const cx = isAcross ? x + i : x;
                const cy = isAcross ? y : y + i;
                grid[cy][cx] = { letter: word[i], id: id };
            }
            placedWords.push({ cleanAnswer: word, x, y, isAcross });
        };

        const firstWord = words[0] as any;
        const startX = Math.floor(GRID_SIZE / 2) - Math.floor(firstWord.cleanAnswer.length / 2);
        const startY = Math.floor(GRID_SIZE / 2);

        placeWord(firstWord.cleanAnswer, startX, startY, true, firstWord.id);
        firstWord.isAcross = true;
        firstWord.x = startX;
        firstWord.y = startY;

        for (let w = 1; w < words.length; w++) {
            const wordObj = words[w] as any;
            const wordStr = wordObj.cleanAnswer;
            
            let possiblePlacements: any[] = [];

            for (let p = 0; p < placedWords.length; p++) {
                const pWord = placedWords[p];
                for (let i = 0; i < wordStr.length; i++) {
                    for (let j = 0; j < pWord.cleanAnswer.length; j++) {
                        if (wordStr[i] === pWord.cleanAnswer[j]) {
                            const newX = pWord.isAcross ? pWord.x + j : pWord.x - i;
                            const newY = pWord.isAcross ? pWord.y - i : pWord.y + j;
                            const newIsAcross = !pWord.isAcross;

                            if (canPlaceWord(wordStr, newX, newY, newIsAcross)) {
                                possiblePlacements.push({ x: newX, y: newY, isAcross: newIsAcross });
                            }
                        }
                    }
                }
            }

            if (possiblePlacements.length > 0) {
                // Randomly pick one of the valid placements to create variety
                const choice = possiblePlacements[Math.floor(Math.random() * possiblePlacements.length)];
                placeWord(wordStr, choice.x, choice.y, choice.isAcross, wordObj.id);
                wordObj.isAcross = choice.isAcross;
                wordObj.x = choice.x;
                wordObj.y = choice.y;
            }
        }

        let minX = GRID_SIZE, maxX = 0, minY = GRID_SIZE, maxY = 0;
        for (let y = 0; y < GRID_SIZE; y++) {
            for (let x = 0; x < GRID_SIZE; x++) {
                if (grid[y][x]) {
                    minX = Math.min(minX, x);
                    maxX = Math.max(maxX, x);
                    minY = Math.min(minY, y);
                    maxY = Math.max(maxY, y);
                }
            }
        }

        const placedCount = words.filter((w: any) => w.x !== undefined).length;
        const score = (maxX - minX) * (maxY - minY);

        // Keep the grid that places the most words, and among those, the most compact one
        if (placedCount > maxPlacedCount || (placedCount === maxPlacedCount && score < bestScore)) {
            maxPlacedCount = placedCount;
            bestScore = score;
            bestResult = { grid, words, minX, maxX, minY, maxY };
        }
    }

    if (!bestResult || bestResult.minX > bestResult.maxX) {
        return { grid: [], across: [], down: [], unplacedCount: baseWords.length, unplacedWords: baseWords };
    }

    let { grid, words, minX, maxX, minY, maxY } = bestResult;

    const unplacedWords = words.filter((w: any) => w.x === undefined || w.y === undefined);
    
    if (unplacedWords.length > 0) {
        let currentCenter = Math.floor((minX + maxX) / 2);
        unplacedWords.forEach((word: any) => {
            const wordLength = word.cleanAnswer.length;
            const wordX = Math.max(0, currentCenter - Math.floor(wordLength / 2));
            const wordY = maxY + 2;
            
            while (wordY >= grid.length) {
                grid.push(Array(grid[0].length).fill(null));
            }
            
            for (let i = 0; i < wordLength; i++) {
                grid[wordY][wordX + i] = { letter: word.cleanAnswer[i], id: word.id };
            }
            
            word.x = wordX;
            word.y = wordY;
            word.isAcross = true;
            
            maxY = wordY;
            minX = Math.min(minX, wordX);
            maxX = Math.max(maxX, wordX + wordLength - 1);
        });
    }

    const trimmedGrid = [];
    for (let y = minY; y <= maxY; y++) {
        trimmedGrid.push(grid[y].slice(minX, maxX + 1));
    }

    const across: any[] = [];
    const down: any[] = [];
    
    const successfullyPlacedWords = words.filter((w: any) => w.x !== undefined && w.y !== undefined);

    successfullyPlacedWords.sort((a: any, b: any) => a.originalIndex - b.originalIndex);

    successfullyPlacedWords.forEach((w: any) => {
        w.gridX = w.x - minX;
        w.gridY = w.y - minY;
        
        let cell = trimmedGrid[w.gridY][w.gridX];
        if (!cell.number) {
            cell.number = w.originalIndex.toString();
        } else if (!cell.number.split('/').includes(w.originalIndex.toString())) {
            cell.number = `${cell.number}/${w.originalIndex}`;
        }
        w.number = w.originalIndex;

        if (w.isAcross) across.push(w);
        else down.push(w);
    });

    return { 
        grid: trimmedGrid, 
        across, 
        down, 
        unplacedCount: unplacedWords.length,
        unplacedWords: unplacedWords
    };
};

const BASIC_FONTS = [
    'Inter', 'Montserrat', 'Nunito', 'Open Sans', 'Roboto', 'Ubuntu', 'Lato', 'Oswald', 'Playfair Display'
];

const PREMIUM_FONTS = [
    'Alex Brush', 'Allura', 'Amatic SC', 'Arvo', 'Bebas Neue', 'Bitter', 'Caveat', 'Cinzel',
    'Cookie', 'Cormorant Garamond', 'Courgette', 'Courier Prime', 'Crimson Text', 'Dancing Script',
    'EB Garamond', 'Great Vibes', 'Herr Von Muellerhoff', 'Josefin Sans',
    'Libre Baskerville', 'Lora', 'Merriweather',
    'Pacifico', 'Parisienne', 'Pinyon Script', 'Playball', 'Poppins',
    'PT Serif', 'Quicksand', 'Raleway', 'Rochester', 'Sacramento', 'Satisfy',
    'Special Elite', 'Tangerine'
];

const GOOGLE_FONTS = [...BASIC_FONTS, ...PREMIUM_FONTS];

interface Theme {
    bgApp: string;
    bgSidebar: string;
    bgCard: string;
    primaryFn: string;
    textMain: string;
    textMuted: string;
}

const THEMES: Record<string, Theme> = {
    default: { bgApp: 'bg-gray-100', bgSidebar: 'bg-white', bgCard: 'bg-white', primaryFn: 'bg-slate-900 hover:bg-slate-800 text-white', textMain: 'text-gray-900', textMuted: 'text-gray-500' },
    happy: { bgApp: 'bg-amber-50', bgSidebar: 'bg-orange-50', bgCard: 'bg-white', primaryFn: 'bg-amber-500 hover:bg-amber-600 text-white', textMain: 'text-amber-900', textMuted: 'text-amber-700' },
    calm: { bgApp: 'bg-teal-50', bgSidebar: 'bg-emerald-50', bgCard: 'bg-white', primaryFn: 'bg-teal-500 hover:bg-teal-600 text-white', textMain: 'text-teal-900', textMuted: 'text-teal-700' },
    romantic: { bgApp: 'bg-rose-50', bgSidebar: 'bg-pink-50', bgCard: 'bg-white', primaryFn: 'bg-rose-500 hover:bg-rose-600 text-white', textMain: 'text-rose-900', textMuted: 'text-rose-700' },
    classic: { bgApp: 'bg-stone-100', bgSidebar: 'bg-stone-50', bgCard: 'bg-white', primaryFn: 'bg-stone-800 hover:bg-stone-900 text-white', textMain: 'text-stone-900', textMuted: 'text-stone-500' },
    fun: { bgApp: 'bg-indigo-50', bgSidebar: 'bg-violet-50', bgCard: 'bg-white', primaryFn: 'bg-indigo-500 hover:bg-indigo-600 text-white', textMain: 'text-indigo-900', textMuted: 'text-indigo-600' },
    neutral: { bgApp: 'bg-slate-100', bgSidebar: 'bg-slate-50', bgCard: 'bg-white', primaryFn: 'bg-slate-700 hover:bg-slate-800 text-white', textMain: 'text-slate-900', textMuted: 'text-slate-500' }
};

const MOOD_QUESTIONS = [
    { question: "Are you feeling happy today?", yes: { theme: THEMES.happy, popup: "That's wonderful! Let's create something beautiful!" }, no: { theme: THEMES.calm, popup: "Take a deep breath. Let's make something calming today." } },
    { question: "Are you full of energy today?", yes: { theme: THEMES.happy, popup: "Awesome! Let's channel that energy into your design!" }, no: { theme: THEMES.calm, popup: "Take it easy. Creating here is completely stress-free." } },
    { question: "Are you in a romantic mood right now?", yes: { theme: THEMES.romantic, popup: "Love is in the air! Let's craft something beautiful." }, no: { theme: THEMES.classic, popup: "No worries, classic elegance is always a great choice." } },
    { question: "Are you ready to have some fun?", yes: { theme: THEMES.fun, popup: "Yay! Let's make the coolest puzzle ever!" }, no: { theme: THEMES.neutral, popup: "Take your time, there is no rush here." } }
];

export default function App() {
    const [showMoodOverlay, setShowMoodOverlay] = useState(true);
    const [currentMoodQ, setCurrentMoodQ] = useState(MOOD_QUESTIONS[0]);
    const [activeTheme, setActiveTheme] = useState(THEMES.default);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiDescription, setAiDescription] = useState('');
    const [isPro, setIsPro] = useState(() => localStorage.getItem('isPro') === 'true');
    const [isOto2, setIsOto2] = useState(() => localStorage.getItem('isOto2') === 'true');
    const [usageCount, setUsageCount] = useState(() => parseInt(localStorage.getItem('lv_usage') || '0', 10));
    const [showProModal, setShowProModal] = useState(false);
    const [proCodeInput, setProCodeInput] = useState('');
    
    // Limits
    const MAX_FREE_USAGE = 30;

    const recordUsage = () => {
        if (!isPro) {
            const newCount = usageCount + 1;
            setUsageCount(newCount);
            localStorage.setItem('lv_usage', newCount.toString());
        }
    };
    
    const checkLimitAndExecute = (action: () => void) => {
        if (isPro) {
            action();
            return;
        }
        if (usageCount >= MAX_FREE_USAGE) {
            setShowProModal(true);
            return;
        }
        recordUsage();
        action();
    };


    const generateAIClues = async () => {
        if (!aiDescription) return;
        setAiLoading(true);
        try {
            const model = genAI.getGenerativeModel({ 
                model: "gemini-1.5-flash",
                systemInstruction: "You are an expert wedding crossword clue generator. Given a description of a couple, generate 10 unique crossword clues (question and 1-word answer) that would be fun for guests to solve. Format as JSON array of objects with 'question' and 'answer' keys. Keep answers short (3-12 letters). Return ONLY JSON."
            });

            const result = await model.generateContent(aiDescription);
            const response = await result.response;
            const text = response.text();
            
            const generated = JSON.parse(text);
            const newClues = generated.map((c: any) => ({
                id: Date.now() + Math.random(),
                question: c.question,
                answer: c.answer.toUpperCase().replace(/[^A-Z]/g, '')
            }));
            setQaList(prev => [...prev, ...newClues]);
            setAiDescription('');
            setToastMessage('AI generated 10 exclusive clues for your wedding!');
            setTimeout(() => setToastMessage(null), 3000);
            if (!isCluesOpen) setIsCluesOpen(true);
        } catch (error) {
            console.error(error);
            setToastMessage('AI generation failed. Please try again.');
            setTimeout(() => setToastMessage(null), 3000);
        } finally {
            setAiLoading(false);
        }
    };

    useEffect(() => {
        const randomQ = MOOD_QUESTIONS[Math.floor(Math.random() * MOOD_QUESTIONS.length)];
        setCurrentMoodQ(randomQ);
    }, []);

    const handleMoodResponse = (answer: 'yes' | 'no') => {
        const result = currentMoodQ[answer];
        setActiveTheme(result.theme);
        setToastMessage(result.popup);
        setShowMoodOverlay(false);
        setTimeout(() => setToastMessage(null), 4000);
    };

    const [eventTitle, setEventTitle] = useState('KATE & JUSTIN');
    const [date, setDate] = useState('02.09.2024');
    const [mainTitle, setMainTitle] = useState('love in clues');
    const [titleFont, setTitleFont] = useState('Alex Brush');
    const [namesFont, setNamesFont] = useState('Playfair Display');
    const [bodyFont, setBodyFont] = useState('Montserrat');
    const [activeTab, setActiveTab] = useState<'puzzle' | 'answer'>('puzzle');

    useEffect(() => {
        const loadFont = (fontName: string) => {
            const fontId = `font-${fontName.replace(/\s+/g, '-')}`;
            if (!document.getElementById(fontId)) {
                const link = document.createElement('link');
                link.id = fontId;
                link.rel = 'stylesheet';
                link.crossOrigin = 'anonymous';
                link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\s+/g, '+')}:wght@300;400;500;600;700&display=swap`;
                document.head.appendChild(link);
            }
        };
        loadFont(titleFont);
        loadFont(namesFont);
        loadFont(bodyFont);
    }, [titleFont, namesFont, bodyFont]);
    const [qaList, setQaList] = useState<QA[]>([
        { id: 1, question: 'Where he proposed', answer: 'BEACH' },
        { id: 2, question: "Jack's favorite sport", answer: 'SOCCER' },
        { id: 3, question: 'Where they met', answer: 'PARIS' },
        { id: 4, question: "Jane's favorite childhood toy", answer: 'DOLL' },
        { id: 5, question: "Jack's favorite video game", answer: 'ZELDA' },
        { id: 6, question: "Jane's favorite color", answer: 'PINK' },
        { id: 7, question: "Jane's favorite TV show", answer: 'FRIENDS' },
        { id: 8, question: "Their dog's name", answer: 'MILO' },
        { id: 9, question: "Jane's favorite season", answer: 'AUTUMN' },
        { id: 10, question: "Jane's favorite hobby", answer: 'READING' },
    ]);
    const [crosswordData, setCrosswordData] = useState<CrosswordData>({ grid: [], across: [], down: [], unplacedCount: 0 });
    const [gameMode, setGameMode] = useState<'crossword' | 'wordsearch'>('crossword');
    const [wsGridSize, setWsGridSize] = useState(15);
    const [wsData, setWsData] = useState<WordSearchData>({ grid: [], placedWords: [], unplacedCount: 0, unplacedWords: [] });

    const [isInfoOpen, setIsInfoOpen] = useState(true);
    const [isCluesOpen, setIsCluesOpen] = useState(false);
    const [isDesignOpen, setIsDesignOpen] = useState(false);
    const [gridStyle, setGridStyle] = useState('solid'); // 'solid', 'rounded', 'dashed'

    const [images, setImages] = useState<DecalImage[]>([]);
    const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
    
    const [isDfyModalOpen, setIsDfyModalOpen] = useState(false);
    const [dfySearch, setDfySearch] = useState('');
    const [dfyCategory, setDfyCategory] = useState('All');
    const [selectedDfyClues, setSelectedDfyClues] = useState<Set<string>>(new Set());

    const handleAddDfyClues = () => {
        const newClues = Array.from(selectedDfyClues).map(id => {
            const clue = DFY_CLUES.find(c => c.id === id);
            return {
                id: Date.now() + Math.random(),
                question: clue?.question || '',
                answer: clue?.answer || ''
            };
        });
        setQaList([...qaList, ...newClues]);
        setIsDfyModalOpen(false);
        setSelectedDfyClues(new Set());
        setDfySearch('');
    };

    const toggleDfyClue = (id: string) => {
        const newSet = new Set(selectedDfyClues);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedDfyClues(newSet);
    };

    const [gridScale, setGridScale] = useState(1);
    const dragRef = useRef<{ startX: number, startY: number, initialPos: {x: number, y: number}, initialSize: {width: number, height: number}, initialScale?: number, mode: string, imageId: string } | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [scale, setScale] = useState(1);

    const handleSaveProject = () => {
        if (!isPro) {
            setShowProModal(true);
            return;
        }
        const data = {
            eventTitle,
            date,
            mainTitle,
            titleFont,
            namesFont,
            bodyFont,
            qaList,
            gameMode,
            activeTheme
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lovewords-project-${new Date().getTime()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setToastMessage('Project saved to your computer!');
        setTimeout(() => setToastMessage(null), 3000);
    };

    const handleLoadProject = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isPro) {
            setShowProModal(true);
            return;
        }
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);
                if (data.eventTitle !== undefined) setEventTitle(data.eventTitle);
                if (data.date !== undefined) setDate(data.date);
                if (data.mainTitle !== undefined) setMainTitle(data.mainTitle);
                if (data.titleFont !== undefined) setTitleFont(data.titleFont);
                if (data.namesFont !== undefined) setNamesFont(data.namesFont);
                if (data.bodyFont !== undefined) setBodyFont(data.bodyFont);
                if (data.qaList !== undefined) setQaList(data.qaList);
                if (data.gameMode !== undefined) setGameMode(data.gameMode);
                if (data.activeTheme !== undefined) setActiveTheme(data.activeTheme);
                setToastMessage('Project loaded successfully!');
                setTimeout(() => setToastMessage(null), 3000);
            } catch (err) {
                alert('Invalid project file.');
            }
        };
        reader.readAsText(file);
        
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const newImage: DecalImage = {
                    id: Date.now().toString(),
                    src: event.target?.result as string,
                    x: 250,
                    y: 400,
                    width: 300,
                    height: 300,
                    opacity: 1
                };
                setImages(prev => [...prev, newImage]);
                setSelectedImageId(newImage.id);
            };
            reader.readAsDataURL(file);
            // Reset input so the same file can be uploaded again if needed
            e.target.value = '';
        }
    };

    const handlePointerDown = (e: React.PointerEvent, mode: string, imageId: string = '') => {
        e.preventDefault();
        e.stopPropagation();
        
        if (mode === 'resize-grid') {
            dragRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                initialPos: { x: 0, y: 0 },
                initialSize: { width: 0, height: 0 },
                initialScale: gridScale,
                mode,
                imageId: ''
            };
            return;
        }

        const img = images.find(i => i.id === imageId);
        if (!img) return;

        dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            initialPos: { x: img.x, y: img.y },
            initialSize: { width: img.width, height: img.height },
            mode,
            imageId
        };
        setSelectedImageId(imageId);
    };

    useEffect(() => {
        const handlePointerMove = (e: PointerEvent) => {
            if (!dragRef.current) return;
            const { startX, startY, initialPos, initialSize, initialScale, mode, imageId } = dragRef.current;
            
            const dx = (e.clientX - startX) / scale;
            const dy = (e.clientY - startY) / scale;

            if (mode === 'resize-grid') {
                const newScale = Math.max(0.4, Math.min(3, (initialScale || 1) + dx / 200));
                setGridScale(newScale);
                return;
            }

            setImages(prev => prev.map(img => {
                if (img.id !== imageId) return img;

                let newX = initialPos.x;
                let newY = initialPos.y;
                let newWidth = initialSize.width;
                let newHeight = initialSize.height;

                if (mode === 'drag') {
                    newX = initialPos.x + dx;
                    newY = initialPos.y + dy;
                } else if (mode.startsWith('resize')) {
                    const ratio = initialSize.width / initialSize.height;
                    if (mode === 'resize-br') {
                        newWidth = Math.max(50, initialSize.width + dx);
                        newHeight = newWidth / ratio;
                    } else if (mode === 'resize-bl') {
                        newWidth = Math.max(50, initialSize.width - dx);
                        newHeight = newWidth / ratio;
                        newX = initialPos.x + (initialSize.width - newWidth);
                    } else if (mode === 'resize-tr') {
                        newWidth = Math.max(50, initialSize.width + dx);
                        newHeight = newWidth / ratio;
                        newY = initialPos.y + (initialSize.height - newHeight);
                    } else if (mode === 'resize-tl') {
                        newWidth = Math.max(50, initialSize.width - dx);
                        newHeight = newWidth / ratio;
                        newX = initialPos.x + (initialSize.width - newWidth);
                        newY = initialPos.y + (initialSize.height - newHeight);
                    } else if (mode === 'resize-r') {
                        newWidth = Math.max(50, initialSize.width + dx);
                    } else if (mode === 'resize-l') {
                        newWidth = Math.max(50, initialSize.width - dx);
                        newX = initialPos.x + (initialSize.width - newWidth);
                    } else if (mode === 'resize-b') {
                        newHeight = Math.max(50, initialSize.height + dy);
                    } else if (mode === 'resize-t') {
                        newHeight = Math.max(50, initialSize.height - dy);
                        newY = initialPos.y + (initialSize.height - newHeight);
                    }
                }

                return { ...img, x: newX, y: newY, width: newWidth, height: newHeight };
            }));
        };

        const handlePointerUp = () => {
            dragRef.current = null;
        };

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', handlePointerUp);
        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [scale]);

    const handleGenerate = useCallback(() => {
        if (gameMode === 'crossword') {
            setCrosswordData(generateGrid(qaList));
        } else {
            setWsData(generateWordSearch(qaList, wsGridSize));
        }
    }, [qaList, gameMode, wsGridSize]);

    useEffect(() => {
        handleGenerate();
    }, [handleGenerate]);

    useEffect(() => {
        const calculateScale = () => {
            if (!containerRef.current || !cardRef.current) return;
            const container = containerRef.current;
            const card = cardRef.current;

            // Padding around the card in the preview
            const padding = 64; 
            const availableWidth = container.clientWidth - padding;
            const availableHeight = container.clientHeight - padding;

            const cardWidth = card.offsetWidth;
            const cardHeight = card.offsetHeight;

            const scaleX = availableWidth / cardWidth;
            const scaleY = availableHeight / cardHeight;

            // Scale down to fit, but don't scale up beyond 1
            const newScale = Math.min(scaleX, scaleY, 1);
            setScale(newScale);
        };

        // Small timeout to allow DOM to update before measuring
        const timeoutId = setTimeout(calculateScale, 50);
        window.addEventListener('resize', calculateScale);
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateScale);
        };
    }, [crosswordData, titleFont, namesFont, bodyFont, activeTab]);

    const handleAddClue = () => {
        setQaList([...qaList, { id: Date.now(), question: '', answer: '' }]);
    };

    const handleRemoveClue = (id: number) => {
        setQaList(qaList.filter(q => q.id !== id));
    };

    const handleUpdateQa = (id: number, field: 'question' | 'answer', value: string) => {
        setQaList(qaList.map(q => q.id === id ? { ...q, [field]: value } : q));
    };

    const handleExportPNG = async () => {
        if (!cardRef.current) return;
        try {
            // Temporarily hide selection ring if any image is selected
            const prevSelected = selectedImageId;
            setSelectedImageId(null);

            // Wait for React to re-render without the selection ring
            await new Promise(resolve => setTimeout(resolve, 50));

            const dataUrl = await toPng(cardRef.current, {
                pixelRatio: 3, // High resolution (300 DPI equivalent)
                backgroundColor: 'transparent',
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                }
            });

            const link = document.createElement('a');
            const suffix = activeTab === 'answer' ? '-answer-key' : '-puzzle';
            link.download = `${eventTitle.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase() || 'game'}${suffix}.png`;
            link.href = dataUrl;
            link.click();

            // Restore selection
            setSelectedImageId(prevSelected);
        } catch (err) {
            console.error('Failed to export PNG', err);
            alert('Failed to export PNG. Please try again.');
        }
    };

    const handlePrint = async (mode: 'puzzle' | 'answer' | 'both') => {
        if (!cardRef.current) return;
        try {
            // Temporarily hide selection ring if any image is selected
            const prevSelected = selectedImageId;
            const prevTab = activeTab;
            setSelectedImageId(null);

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const addPageToPdf = async (tab: 'puzzle' | 'answer', isFirstPage: boolean) => {
                setActiveTab(tab);
                // Wait for React to re-render with the new tab and without selection ring
                await new Promise(resolve => setTimeout(resolve, 100));

                if (!cardRef.current) return;

                const dataUrl = await toPng(cardRef.current, {
                    pixelRatio: 2, // Good quality for PDF
                    backgroundColor: '#ffffff', // White background for PDF
                    style: {
                        boxShadow: 'none',
                    }
                });

                if (!isFirstPage) {
                    pdf.addPage();
                }

                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();
                
                // Calculate image dimensions to fit within A4 with margins
                const imgProps = pdf.getImageProperties(dataUrl);
                const margin = 10; // 10mm margin
                const maxWidth = pdfWidth - (margin * 2);
                const maxHeight = pdfHeight - (margin * 2);
                
                let imgWidth = maxWidth;
                let imgHeight = (imgProps.height * imgWidth) / imgProps.width;
                
                if (imgHeight > maxHeight) {
                    imgHeight = maxHeight;
                    imgWidth = (imgProps.width * imgHeight) / imgProps.height;
                }

                // Center the image
                const x = (pdfWidth - imgWidth) / 2;
                const y = (pdfHeight - imgHeight) / 2;

                pdf.addImage(dataUrl, 'PNG', x, y, imgWidth, imgHeight);
            };

            if (mode === 'puzzle' || mode === 'both') {
                await addPageToPdf('puzzle', true);
            }
            
            if (mode === 'answer' || mode === 'both') {
                await addPageToPdf('answer', mode === 'answer');
            }

            const suffix = mode === 'both' ? '-full' : (mode === 'answer' ? '-answer-key' : '-puzzle');
            pdf.save(`${eventTitle.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase() || 'game'}${suffix}.pdf`);

            // Restore selection and tab
            setActiveTab(prevTab);
            setSelectedImageId(prevSelected);
        } catch (err) {
            console.error('Failed to export PDF', err);
            alert('Failed to export PDF. Please try again.');
        }
    };

    const getHealthStatus = () => {
        const validWords = qaList.filter(q => q.answer.trim().length > 0);
        if (validWords.length < 5) return { score: 30, color: 'bg-rose-400', label: 'Needs more words', text: 'text-rose-500' };
        
        const avgLength = validWords.reduce((acc, curr) => acc + curr.answer.replace(/[^a-zA-Z]/g, '').length, 0) / validWords.length;
        
        if (avgLength > 10) return { score: 60, color: 'bg-amber-400', label: 'Words are quite long', text: 'text-amber-600' };
        if (validWords.length >= 10 && avgLength <= 8) return { score: 100, color: 'bg-emerald-400', label: 'Perfect for generation', text: 'text-emerald-600' };
        
        return { score: 80, color: 'bg-blue-400', label: 'Good word list', text: 'text-blue-500' };
    };

    const health = getHealthStatus();

    return (
        <div className={`${activeTheme.bgApp} font-sans antialiased flex flex-col md:flex-row min-h-[100dvh] overflow-hidden transition-colors duration-1000`}>
            {/* LEFT PANEL - CONTROLS */}
            <div className={`w-full md:w-[400px] lg:w-[450px] ${activeTheme.bgSidebar} border-r border-gray-200 flex flex-col shadow-2xl z-20 no-print md:h-[100dvh] h-[50dvh] transition-colors duration-1000`}>
                {/* Header */}
                <div className="p-6 bg-transparent border-b border-gray-200 shrink-0 flex items-center justify-between transition-colors duration-1000">
                    <div>
                        <h1 className={`text-xl font-['Playfair_Display'] font-bold ${activeTheme.textMain} flex items-center gap-2 transition-colors duration-1000`}>
                            <Heart className={`${isPro ? 'text-amber-500 fill-amber-500' : 'text-rose-400 fill-rose-400'} w-5 h-5 transition-colors duration-500`} />
                            LoveWords
                            {isPro && (
                                <span className="mt-0.5 px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-200 to-amber-400 text-amber-900 border border-amber-300 shadow-sm text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                                    PRO
                                </span>
                            )}
                        </h1>
                        <p className={`${activeTheme.textMuted} text-[10px] uppercase tracking-widest mt-1 font-medium transition-colors duration-1000`}>Crossword & Word Search Generator</p>
                    </div>
                    <div className="flex gap-2 items-center">
                        <input type="file" accept=".json" ref={fileInputRef} onChange={handleLoadProject} className="hidden" />
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className={`p-2 rounded-lg transition-all ${isPro ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 shadow-inner' : 'bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600'}`}
                            title={isPro ? "Load Project" : "Load Project (Pro)"}
                        >
                            <FolderOpen size={18} />
                        </button>
                        <button 
                            onClick={handleSaveProject}
                            className={`p-2 rounded-lg transition-all ${isPro ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 shadow-inner' : 'bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600'}`}
                            title={isPro ? "Save Project" : "Save Project (Pro)"}
                        >
                            <Save size={18} />
                        </button>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="p-4 flex-1 overflow-y-auto sidebar-scroll space-y-3 bg-transparent">
                    
                    {/* Mode Switcher */}
                    <div className="bg-slate-100 p-1 rounded-lg flex gap-1">
                        <button 
                            onClick={() => setGameMode('crossword')}
                            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${gameMode === 'crossword' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            Crossword
                        </button>
                        <button 
                            onClick={() => {
                                if (isPro) {
                                    setGameMode('wordsearch');
                                } else {
                                    setShowProModal(true);
                                }
                            }}
                            className={`flex-1 py-1.5 flex justify-center items-center gap-1 text-xs font-semibold rounded-md transition-all ${gameMode === 'wordsearch' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            Word Search {!isPro && <Lock className="w-3 h-3 text-slate-400" />}
                        </button>
                    </div>

                    {/* 1. General Info Section */}
                    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        <button 
                            onClick={() => setIsInfoOpen(!isInfoOpen)} 
                            className="w-full flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors"
                        >
                            <h2 className="text-[11px] font-bold text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                <Settings2 className="w-4 h-4 text-slate-400" /> General Details
                            </h2>
                            {isInfoOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </button>
                        
                        {isInfoOpen && (
                            <div className="p-4 pt-0 space-y-4 border-t border-slate-100">
                                <div className="mt-4">
                                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Main Title</label>
                                    <input type="text" value={mainTitle} onChange={e => setMainTitle(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-700 focus:bg-white focus:ring-1 focus:ring-slate-300 focus:border-slate-300 outline-none transition-all" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Names / Event Title</label>
                                    <input type="text" value={eventTitle} onChange={e => setEventTitle(e.target.value)} placeholder="e.g., KATE & JUSTIN or HAPPY BIRTHDAY" className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-700 focus:bg-white focus:ring-1 focus:ring-slate-300 focus:border-slate-300 outline-none transition-all" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Date / Subtitle</label>
                                    <input type="text" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-700 focus:bg-white focus:ring-1 focus:ring-slate-300 focus:border-slate-300 outline-none transition-all" />
                                </div>
                            </div>
                        )}
                    </section>

                    {/* 2. Clues Section */}
                    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        <button 
                            onClick={() => setIsCluesOpen(!isCluesOpen)} 
                            className="w-full flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors"
                        >
                            <div className="flex items-center gap-2">
                                <h2 className="text-[11px] font-bold text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                    <Type className="w-4 h-4 text-slate-400" /> {gameMode === 'crossword' ? 'Clues & Answers' : 'Word List'}
                                </h2>
                                <span className="text-[10px] font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{qaList.length}</span>
                            </div>
                            {isCluesOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </button>

                        {isCluesOpen && (
                            <div className="p-4 pt-0 border-t border-slate-100">
                                {/* Word List Quality Meter */}
                                <div className="mb-4 mt-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <div className="flex justify-between items-end mb-1.5">
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Grid Health</span>
                                        <span className={`text-[10px] font-semibold ${health.text}`}>{health.label}</span>
                                    </div>
                                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                        <div className={`h-1.5 rounded-full ${health.color} transition-all duration-500`} style={{ width: `${health.score}%` }}></div>
                                    </div>
                                </div>
                                
                                <div className="space-y-0 border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                                    {qaList.map((qa, index) => (
                                        <div key={qa.id} className="p-3 relative group flex items-start gap-3 border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition-colors">
                                            <div className="text-slate-300 w-4 text-xs font-medium shrink-0 mt-1 text-right">
                                                {index + 1}.
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                {gameMode === 'crossword' && (
                                                    <input type="text" placeholder="Clue (e.g., Where we first met)" value={qa.question}
                                                        onChange={(e) => handleUpdateQa(qa.id, 'question', e.target.value)}
                                                        className="w-full bg-transparent border-none px-0 py-0.5 text-sm text-slate-700 focus:ring-0 outline-none placeholder:text-slate-300" />
                                                )}
                                                <input type="text" placeholder={gameMode === 'crossword' ? "ANSWER (No spaces)" : "WORD (No spaces)"} value={qa.answer}
                                                    onChange={(e) => handleUpdateQa(qa.id, 'answer', e.target.value)}
                                                    className="w-full bg-transparent border-none px-0 py-0.5 text-xs font-mono font-medium text-slate-500 focus:ring-0 outline-none uppercase placeholder:text-slate-300 placeholder:font-sans placeholder:normal-case" />
                                            </div>
                                            <button onClick={() => handleRemoveClue(qa.id)} className="text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 p-1 shrink-0 mt-1" title={gameMode === 'crossword' ? "Delete Clue" : "Delete Word"}>
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex gap-2 mt-3">
                                    <button onClick={handleAddClue} className="flex-1 text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 py-2 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5">
                                        <Plus className="w-3.5 h-3.5" /> Add Custom {gameMode === 'crossword' ? 'Clue' : 'Word'}
                                    </button>
                                    <button onClick={() => setIsDfyModalOpen(true)} className="flex-1 text-blue-600 bg-blue-50 border border-blue-100 hover:bg-blue-100 py-2 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5">
                                        <Library className="w-3.5 h-3.5" /> DFY {gameMode === 'crossword' ? 'Clue' : 'Word'} Bank
                                    </button>
                                </div>

                                <div className="mt-4 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 shadow-sm space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="w-4 h-4 text-indigo-500" />
                                            <h3 className="text-xs font-bold text-indigo-900 uppercase tracking-tighter">AI Clue Brainstorm (PRO)</h3>
                                        </div>
                                        <div className="bg-indigo-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded uppercase">OTO 1</div>
                                    </div>
                                    <textarea 
                                        placeholder="Describe the couple... (e.g. 'They love hiking, John is a chef, they met in Tokyo...')"
                                        value={aiDescription}
                                        onChange={(e) => setAiDescription(e.target.value)}
                                        className="w-full h-16 p-2 text-xs border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none resize-none bg-white/70"
                                    />
                                    <button 
                                        onClick={generateAIClues}
                                        disabled={aiLoading || !aiDescription}
                                        className="w-full bg-indigo-600 text-white py-2 rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md shadow-indigo-100"
                                    >
                                        {aiLoading ? (
                                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            <Sparkles className="w-3.5 h-3.5" />
                                        )}
                                        {aiLoading ? 'Magic in progress...' : 'Generate 10 AI Clues'}
                                    </button>
                                </div>
                                
                                {/* Tips */}
                                <div className="mt-4 bg-rose-50/50 border border-rose-100/50 text-slate-600 p-3 rounded-lg text-xs leading-relaxed flex gap-3 items-start">
                                    <Info className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                                    <div>
                                        <strong className="block mb-1 text-slate-700 font-medium">Pro Tip for a better grid:</strong>
                                        Use short, single words (4-8 letters). The algorithm automatically removes spaces and special characters.
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* 3. Design & Styling Section */}
                    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        <button 
                            onClick={() => setIsDesignOpen(!isDesignOpen)} 
                            className="w-full flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors"
                        >
                            <h2 className="text-[11px] font-bold text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                <Palette className="w-4 h-4 text-slate-400" /> Design & Styling
                            </h2>
                            {isDesignOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </button>

                        {isDesignOpen && (
                            <div className="p-4 pt-0 space-y-5 border-t border-slate-100">
                                <div className="mt-4 space-y-3">
                                    <div>
                                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Title Font</label>
                                        <select value={titleFont} onChange={e => {
                                            if (PREMIUM_FONTS.includes(e.target.value) && !isOto2) {
                                                setShowProModal(true);
                                            } else {
                                                setTitleFont(e.target.value);
                                            }
                                        }} className="w-full text-xs border border-slate-200 rounded-md p-2 text-slate-700 focus:ring-1 focus:ring-slate-800 focus:border-slate-800 outline-none">
                                            <optgroup label="Basic Fonts">
                                                {BASIC_FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                                            </optgroup>
                                            <optgroup label="Premium Aesthetics (OTO 2)">
                                                {PREMIUM_FONTS.map(f => <option key={f} value={f}>{f} {!isOto2 ? '🔒' : ''}</option>)}
                                            </optgroup>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Names Font</label>
                                        <select value={namesFont} onChange={e => {
                                            if (PREMIUM_FONTS.includes(e.target.value) && !isOto2) {
                                                setShowProModal(true);
                                            } else {
                                                setNamesFont(e.target.value);
                                            }
                                        }} className="w-full text-xs border border-slate-200 rounded-md p-2 text-slate-700 focus:ring-1 focus:ring-slate-800 focus:border-slate-800 outline-none">
                                            <optgroup label="Basic Fonts">
                                                {BASIC_FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                                            </optgroup>
                                            <optgroup label="Premium Aesthetics (OTO 2)">
                                                {PREMIUM_FONTS.map(f => <option key={f} value={f}>{f} {!isOto2 ? '🔒' : ''}</option>)}
                                            </optgroup>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Body Font</label>
                                        <select value={bodyFont} onChange={e => {
                                            if (PREMIUM_FONTS.includes(e.target.value) && !isOto2) {
                                                setShowProModal(true);
                                            } else {
                                                setBodyFont(e.target.value);
                                            }
                                        }} className="w-full text-xs border border-slate-200 rounded-md p-2 text-slate-700 focus:ring-1 focus:ring-slate-800 focus:border-slate-800 outline-none">
                                            <optgroup label="Basic Fonts">
                                                {BASIC_FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                                            </optgroup>
                                            <optgroup label="Premium Aesthetics (OTO 2)">
                                                {PREMIUM_FONTS.map(f => <option key={f} value={f}>{f} {!isOto2 ? '🔒' : ''}</option>)}
                                            </optgroup>
                                        </select>
                                    </div>
                                </div>

                                {gameMode === 'wordsearch' && (
                                    <div>
                                        <div className="flex justify-between mb-1.5">
                                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Grid Size</label>
                                            <span className="text-[10px] font-medium text-slate-500">{wsGridSize}x{wsGridSize}</span>
                                        </div>
                                        <input type="range" min="10" max="25" step="1" value={wsGridSize} onChange={(e) => setWsGridSize(parseInt(e.target.value))} className="w-full accent-slate-800" />
                                    </div>
                                )}

                                {gameMode === 'crossword' && (
                                    <div>
                                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Grid Style</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            <button onClick={() => setGridStyle('solid')} className={`py-2 px-2 text-xs border rounded-md transition-all flex flex-col items-center gap-1.5 ${gridStyle === 'solid' ? 'border-slate-800 bg-slate-50 text-slate-900' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                                                <div className="w-4 h-4 border-[1.5px] border-slate-800"></div>
                                                Solid
                                            </button>
                                            <button onClick={() => { if (isOto2) setGridStyle('rounded'); else setShowProModal(true); }} className={`py-2 px-2 text-[10px] border rounded-md transition-all flex flex-col items-center gap-1.5 ${gridStyle === 'rounded' ? 'border-slate-800 bg-slate-50 text-slate-900' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                                                <div className="w-4 h-4 border-[1.5px] border-slate-800 rounded-sm"></div>
                                                <div className="flex items-center gap-1">Rounded {!isOto2 && <Lock className="w-2.5 h-2.5 text-slate-400" />}</div>
                                            </button>
                                            <button onClick={() => { if (isOto2) setGridStyle('dashed'); else setShowProModal(true); }} className={`py-2 px-2 text-[10px] border rounded-md transition-all flex flex-col items-center gap-1.5 ${gridStyle === 'dashed' ? 'border-slate-800 bg-slate-50 text-slate-900' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                                                <div className="w-4 h-4 border-[1.5px] border-slate-800 border-dashed"></div>
                                                <div className="flex items-center gap-1">Dashed {!isOto2 && <Lock className="w-2.5 h-2.5 text-slate-400" />}</div>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Images & Decorations</label>
                                    <div className="space-y-3">
                                        {images.map(img => (
                                            <div key={img.id} className={`space-y-3 bg-slate-50 p-3 rounded-lg border ${selectedImageId === img.id ? 'border-blue-400 ring-1 ring-blue-400' : 'border-slate-100'}`} onClick={() => setSelectedImageId(img.id)}>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-md border border-slate-200 overflow-hidden shrink-0 bg-white">
                                                        <img src={img.src} alt="thumb" className="w-full h-full object-cover" />
                                                    </div>
                                                    <button onClick={(e) => { e.stopPropagation(); setImages(prev => prev.filter(i => i.id !== img.id)); if(selectedImageId === img.id) setSelectedImageId(null); }} className="text-xs text-rose-500 hover:text-rose-600 font-medium flex items-center gap-1 ml-auto">
                                                        <Trash2 className="w-3.5 h-3.5" /> Remove
                                                    </button>
                                                </div>
                                                <div>
                                                    <div className="flex justify-between mb-1">
                                                        <span className="text-[10px] font-medium text-slate-500">Opacity</span>
                                                        <span className="text-[10px] font-medium text-slate-500">{Math.round(img.opacity * 100)}%</span>
                                                    </div>
                                                    <input type="range" min="0.05" max="1" step="0.05" value={img.opacity} onChange={(e) => setImages(prev => prev.map(i => i.id === img.id ? { ...i, opacity: parseFloat(e.target.value) } : i))} className="w-full accent-slate-800" />
                                                </div>
                                            </div>
                                        ))}
                                        <label className={`flex items-center justify-center w-full p-3 border-2 border-dashed ${isOto2 ? 'border-amber-300 hover:bg-amber-50 cursor-pointer text-amber-600' : 'border-slate-300 hover:bg-slate-50 cursor-pointer text-slate-500'} rounded-lg transition-colors relative`}>
                                            <div className="flex items-center gap-2">
                                                <Upload className="w-4 h-4" />
                                                <span className="text-xs font-medium">Upload Image</span>
                                                {!isOto2 && <Lock className="w-3 h-3 block ml-2 text-slate-400" />}
                                            </div>
                                            <input type="file" accept="image/png, image/jpeg" className="hidden" onClick={(e) => {
                                                if (!isOto2) {
                                                    e.preventDefault();
                                                    setShowProModal(true);
                                                }
                                            }} onChange={handleImageUpload} />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>
                </div>

                {/* Actions */}
                <div className="p-6 border-t border-slate-100 bg-white space-y-4 shrink-0 relative">
                    {!isPro && (
                        <div className="absolute top-0 right-6 -translate-y-1/2 bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200">
                            Uses: {usageCount}/{MAX_FREE_USAGE}
                        </div>
                    )}
                    <div className="flex gap-2">
                        <button onClick={() => checkLimitAndExecute(handleGenerate)} className={`flex-1 bg-white border ${isPro ? 'border-amber-200 hover:border-amber-400 text-amber-900 shadow-sm hover:bg-amber-50' : 'border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'} rounded-md py-2.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5`}>
                            <RefreshCw className={`w-3.5 h-3.5 ${isPro ? 'text-amber-600' : ''}`} /> Regenerate
                        </button>
                        <button onClick={() => checkLimitAndExecute(handleExportPNG)} className={`flex-1 ${isPro ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md hover:from-amber-600 hover:to-amber-700 border-none' : 'bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100'} rounded-md py-2.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5`}>
                            <Download className="w-3.5 h-3.5" /> Export PNG
                        </button>
                    </div>
                    <div>
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2 text-center">Export PDF Options</label>
                        <div className="flex gap-2">
                            <button onClick={() => checkLimitAndExecute(() => handlePrint('puzzle'))} className={`flex-1 ${isPro ? 'bg-slate-800 text-amber-100 hover:text-white border border-amber-900/50 hover:bg-slate-900 shadow-inner' : 'bg-slate-800 text-white hover:bg-slate-900 shadow-sm'} rounded-md py-2 text-[10px] font-semibold transition-all flex items-center justify-center gap-1`}>
                                <Printer className="w-3 h-3" /> Puzzle
                            </button>
                            <button onClick={() => checkLimitAndExecute(() => handlePrint('answer'))} className={`flex-1 ${isPro ? 'bg-slate-800 text-amber-100 hover:text-white border border-amber-900/50 hover:bg-slate-900 shadow-inner' : 'bg-slate-800 text-white hover:bg-slate-900 shadow-sm'} rounded-md py-2 text-[10px] font-semibold transition-all flex items-center justify-center gap-1`}>
                                <Printer className="w-3 h-3" /> Answer Key
                            </button>
                            <button onClick={() => checkLimitAndExecute(() => handlePrint('both'))} className={`flex-[1.2] ${isPro ? 'bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-md hover:from-rose-700 hover:to-rose-800' : 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm'} rounded-md py-2 text-[10px] font-semibold transition-all flex items-center justify-center gap-1`}>
                                <Printer className="w-3 h-3" /> Both (2 Pages)
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {showProModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col relative border border-slate-100">
                        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">Unlock LoveWords Pro</h3>
                                <p className="text-sm text-slate-500">Remove all restrictions</p>
                            </div>
                            <button onClick={() => setShowProModal(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-rose-100">
                                <Unlock className="w-8 h-8" />
                            </div>
                            
                            <div className="space-y-3 mb-8">
                                <div className="flex bg-slate-50/80 p-3.5 rounded-lg items-center gap-3 text-left border border-slate-100 transition-colors hover:bg-slate-50">
                                    <div className="bg-amber-100 p-2 rounded-md"><Sparkles className="w-4 h-4 text-amber-600 shrink-0"/></div>
                                    <p className="text-slate-700 text-sm font-medium">Unlimited Generations & Exports</p>
                                </div>
                                <div className="flex bg-slate-50/80 p-3.5 rounded-lg items-center gap-3 text-left border border-slate-100 transition-colors hover:bg-slate-50">
                                    <div className="bg-emerald-100 p-2 rounded-md"><Library className="w-4 h-4 text-emerald-600 shrink-0"/></div>
                                    <p className="text-slate-700 text-sm font-medium">Word Search Mode & Save/Load Project</p>
                                </div>
                                <div className="flex bg-slate-50/80 p-3.5 rounded-lg items-center gap-3 text-left border border-slate-100 transition-colors hover:bg-slate-50">
                                    <div className="bg-purple-100 p-2 rounded-md"><Palette className="w-4 h-4 text-purple-600 shrink-0"/></div>
                                    <p className="text-slate-700 text-sm font-medium"><b>OTO 2 (Aesthetics Pro):</b> 43+ Premium Fonts, Custom Image Decals, Advanced Grids (Rounded/Dashed lines).</p>
                                </div>
                            </div>
                            
                            <div className="text-left pt-2 border-t border-slate-100 pt-6">
                                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Upgrade Code (Pro or OTO 2)</label>
                                <input
                                    type="text"
                                    placeholder="Enter your unlock code"
                                    value={proCodeInput}
                                    onChange={e => setProCodeInput(e.target.value)}
                                    className="w-full text-center font-mono uppercase bg-white border border-slate-200 rounded-lg px-4 py-3 text-lg text-slate-800 focus:bg-slate-50 focus:border-rose-300 focus:ring-4 focus:ring-rose-50 outline-none transition-all mb-4 placeholder:text-slate-300 placeholder:normal-case placeholder:font-sans placeholder:text-base"
                                />
                                <button
                                    onClick={() => {
                                        if (proCodeInput.trim().toUpperCase() === 'KDPPRO') {
                                            setIsPro(true);
                                            localStorage.setItem('isPro', 'true');
                                            setShowProModal(false);
                                            setToastMessage('Pro unlocked successfully! Welcome to LoveWords Unlimited.');
                                            setTimeout(() => setToastMessage(null), 3000);
                                        } else if (proCodeInput.trim().toUpperCase() === 'KDPPREMIUMLOVE') {
                                            setIsPro(true);
                                            setIsOto2(true);
                                            localStorage.setItem('isPro', 'true');
                                            localStorage.setItem('isOto2', 'true');
                                            setShowProModal(false);
                                            setToastMessage('Aesthetics Pro unlocked! Enjoy premium fonts, decals, and custom grids.');
                                            setTimeout(() => setToastMessage(null), 4000);
                                        } else {
                                            alert('Invalid Code');
                                        }
                                    }}
                                    className="w-full bg-slate-900 text-white font-semibold py-3.5 rounded-lg hover:bg-slate-800 active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2"
                                >
                                    <Unlock className="w-4 h-4" />
                                    Verify Code & Unlock
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* DFY Modal */}
            {isDfyModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <Library className="w-5 h-5 text-blue-500" /> Done-For-You Clue Bank
                            </h3>
                            <button onClick={() => setIsDfyModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="p-4 border-b border-slate-100">
                            <div className="relative mb-3">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input 
                                    type="text" 
                                    placeholder="Search clues..." 
                                    value={dfySearch}
                                    onChange={(e) => setDfySearch(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                />
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                                {['All', 'Classic', 'Romantic', 'Funny', 'Bachelorette'].map(cat => (
                                    <button 
                                        key={cat}
                                        onClick={() => setDfyCategory(cat)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${dfyCategory === cat ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                    >
                                        {cat === 'Bachelorette' ? 'Bridal Shower' : cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-2">
                            {DFY_CLUES.filter(clue => {
                                const matchesSearch = !dfySearch || clue.question.toLowerCase().includes(dfySearch.toLowerCase()) || clue.answer.toLowerCase().includes(dfySearch.toLowerCase());
                                const matchesCategory = dfyCategory === 'All' || clue.category === dfyCategory;
                                return matchesSearch && matchesCategory;
                            }).map((clue) => {
                                const isSelected = selectedDfyClues.has(clue.id);
                                return (
                                    <div 
                                        key={clue.id} 
                                        onClick={() => toggleDfyClue(clue.id)}
                                        className={`p-3 mx-2 my-1 rounded-lg border cursor-pointer transition-colors flex items-start gap-3 ${isSelected ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'}`}
                                    >
                                        <div className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-slate-300 bg-white'}`}>
                                            {isSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                        </div>
                                        <div className="flex-1">
                                            <div className="text-sm text-slate-700 font-medium">{clue.question}</div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className="text-xs text-slate-400 font-mono">{clue.answer}</div>
                                                <div className="text-[9px] uppercase tracking-wider font-bold text-slate-300 bg-slate-100 px-1.5 py-0.5 rounded">{clue.category}</div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                            <span className="text-sm text-slate-500 font-medium">
                                {selectedDfyClues.size} selected
                            </span>
                            <div className="flex gap-2">
                                <button onClick={() => setIsDfyModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleAddDfyClues}
                                    disabled={selectedDfyClues.size === 0}
                                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    Add Selected
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* RIGHT PANEL - PREVIEW / PRINT AREA */}
            <div className="flex-1 flex flex-col bg-slate-200 relative md:h-[100dvh] h-[50dvh]">
                
                {/* Tab Switcher - Dedicated Header */}
                <div className="w-full bg-white border-b border-slate-200 p-3 flex justify-center z-30 shadow-sm shrink-0 no-print">
                    <div className="bg-slate-100 p-1 rounded-full flex gap-1">
                        <button 
                            onClick={() => setActiveTab('puzzle')}
                            className={`px-6 py-2 text-sm font-bold rounded-full transition-all flex items-center gap-2 ${activeTab === 'puzzle' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-800 hover:bg-white'}`}
                        >
                            🧩 Puzzle Page
                        </button>
                        <button 
                            onClick={() => setActiveTab('answer')}
                            className={`px-6 py-2 text-sm font-bold rounded-full transition-all flex items-center gap-2 ${activeTab === 'answer' ? 'bg-rose-500 text-white shadow-md' : 'text-slate-500 hover:text-slate-800 hover:bg-white'}`}
                        >
                            ✅ Answer Key
                        </button>
                    </div>
                </div>

                {/* Canvas Container */}
                <div ref={containerRef} className="flex-1 overflow-hidden relative flex items-center justify-center">
                    
                    {/* Scaled Wrapper */}
                    <div 
                        className="print:[transform:none!important]"
                    style={{ 
                        transform: `scale(${scale})`, 
                        transformOrigin: 'center center',
                        transition: 'transform 0.2s ease-out'
                    }}
                >
                    {/* The Card */}
                    <div 
                        ref={cardRef}
                        id="printable-card" 
                        className="bg-white shadow-2xl rounded-sm p-8 md:p-16 flex flex-col items-center relative w-[800px] min-h-[1131px] overflow-hidden"
                        onClick={() => setSelectedImageId(null)}
                    >
                        
                        {/* Draggable Images */}
                        {images.map(img => (
                            <div 
                                key={img.id}
                                className={`absolute ${selectedImageId === img.id ? 'ring-2 ring-blue-500 z-20' : 'hover:ring-2 hover:ring-blue-400/50 z-0'} cursor-move`}
                                style={{
                                    left: img.x,
                                    top: img.y,
                                    width: img.width,
                                    height: img.height,
                                    opacity: img.opacity
                                }}
                                onPointerDown={(e) => handlePointerDown(e, 'drag', img.id)}
                                onClick={(e) => { e.stopPropagation(); setSelectedImageId(img.id); }}
                            >
                                <img src={img.src} alt="Decoration" className="w-full h-full object-cover pointer-events-none" />
                                
                                {/* Handles */}
                                {selectedImageId === img.id && (
                                    <>
                                        {/* Corner Handles (Keep Aspect Ratio) */}
                                        <div className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-nwse-resize" onPointerDown={(e) => handlePointerDown(e, 'resize-tl', img.id)} />
                                        <div className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-nesw-resize" onPointerDown={(e) => handlePointerDown(e, 'resize-tr', img.id)} />
                                        <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-nesw-resize" onPointerDown={(e) => handlePointerDown(e, 'resize-bl', img.id)} />
                                        <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-nwse-resize" onPointerDown={(e) => handlePointerDown(e, 'resize-br', img.id)} />
                                        
                                        {/* Edge Handles (Free Stretch) */}
                                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-ns-resize" onPointerDown={(e) => handlePointerDown(e, 'resize-t', img.id)} />
                                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-ns-resize" onPointerDown={(e) => handlePointerDown(e, 'resize-b', img.id)} />
                                        <div className="absolute top-1/2 -translate-y-1/2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-ew-resize" onPointerDown={(e) => handlePointerDown(e, 'resize-l', img.id)} />
                                        <div className="absolute top-1/2 -translate-y-1/2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-ew-resize" onPointerDown={(e) => handlePointerDown(e, 'resize-r', img.id)} />
                                    </>
                                )}
                            </div>
                        ))}

                        {/* Header Section */}
                            <div className="w-full flex items-center justify-center mb-6 overflow-hidden pointer-events-none">
                                <svg className="w-1/3 h-8 md:h-12 text-black translate-y-1 md:translate-y-2" viewBox="0 0 100 20" preserveAspectRatio="none">
                                    <path d="M-10,10 Q50,25 100,15" fill="none" stroke="currentColor" strokeWidth="1" />
                                </svg>
                                <h2 className="text-5xl md:text-7xl mx-2 md:mx-4 text-black whitespace-nowrap leading-none" style={{ fontFamily: `"${titleFont}", sans-serif` }}>{mainTitle}</h2>
                                <svg className="w-1/3 h-8 md:h-12 text-black translate-y-1 md:translate-y-2" viewBox="0 0 100 20" preserveAspectRatio="none">
                                    <path d="M0,15 Q50,5 110,10" fill="none" stroke="currentColor" strokeWidth="1" />
                                </svg>
                            </div>

                            <div className="text-center mb-12 pointer-events-none relative">
                                {activeTab === 'answer' && (
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-widest text-rose-500 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                                        Answer Key
                                    </div>
                                )}
                                <h1 className="text-2xl md:text-4xl tracking-[0.2em] text-black mb-3 uppercase" style={{ fontFamily: `"${namesFont}", sans-serif` }}>
                                    {eventTitle}
                                </h1>
                                <p className="text-xs md:text-sm tracking-[0.3em] text-black" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>
                                    {date}
                                </p>
                            </div>

                            {/* Game Grid */}
                            <div className="flex-1 flex flex-col items-center justify-center w-full z-10 my-4 pointer-events-auto group">
                                <div 
                                    className="relative"
                                    style={{
                                        width: '100%',
                                        maxWidth: gameMode === 'crossword' 
                                            ? `${(crosswordData.grid[0]?.length || 10) * 2.4 * gridScale}rem` 
                                            : `${(wsData.grid[0]?.length || 10) * 2 * gridScale}rem`
                                    }}
                                >
                                    {gameMode === 'crossword' ? (
                                        crosswordData.grid.length > 0 ? (
                                            <div 
                                                className="grid mx-auto gap-[3px] md:gap-[4px] p-[2px]"
                                                style={{ 
                                                    gridTemplateColumns: `repeat(${crosswordData.grid[0].length}, minmax(0, 1fr))`,
                                                    width: '100%'
                                                }}
                                            >
                                                {crosswordData.grid.map((row, y) => 
                                                    row.map((cell, x) => {
                                                        const isFilled = cell !== null;
                                                        
                                                        let cellStyle = 'bg-transparent';
                                                        if (isFilled) {
                                                            cellStyle = 'bg-white border-[1.5px] border-slate-800';
                                                            if (gridStyle === 'rounded') cellStyle += ' rounded-md';
                                                            if (gridStyle === 'dashed') cellStyle = 'bg-white border-[1.5px] border-slate-800 border-dashed';
                                                        }

                                                        return (
                                                            <div key={`${x}-${y}`} 
                                                                 className={`aspect-square flex items-center justify-center relative ${cellStyle}`}
                                                            >
                                                                {isFilled && cell.number && (
                                                                    <span className="absolute top-0.5 left-1 text-[0.5rem] md:text-xs text-black font-medium leading-none" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>
                                                                        {cell.number}
                                                                    </span>
                                                                )}
                                                                {isFilled && activeTab === 'answer' && (
                                                                    <span className="text-sm md:text-xl font-medium text-black uppercase" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>
                                                                        {cell.letter}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        ) : (
                                            <div className="text-slate-400 flex flex-col items-center gap-4 no-print">
                                                <RefreshCw className="w-12 h-12 opacity-20" />
                                                <p className="font-['Montserrat']">Add clues and generate to see the crossword here</p>
                                            </div>
                                        )
                                    ) : (
                                        wsData.grid.length > 0 ? (
                                            <div 
                                                className="grid mx-auto gap-1 md:gap-2 p-2"
                                                style={{ 
                                                    gridTemplateColumns: `repeat(${wsData.grid[0].length}, minmax(0, 1fr))`,
                                                    width: '100%'
                                                }}
                                            >
                                                {wsData.grid.map((row, y) => 
                                                    row.map((letter, x) => {
                                                        const isAnswer = wsData.placedWords.some(w => {
                                                            for (let i = 0; i < w.word.length; i++) {
                                                                if (w.x + w.dx * i === x && w.y + w.dy * i === y) return true;
                                                            }
                                                            return false;
                                                        });
                                                        
                                                        return (
                                                            <div key={`${x}-${y}`} 
                                                                 className={`aspect-square flex items-center justify-center relative rounded-full ${activeTab === 'answer' && isAnswer ? 'bg-slate-200' : 'bg-transparent'}`}
                                                            >
                                                                <span className="text-sm md:text-lg font-bold text-black uppercase" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>
                                                                    {letter}
                                                                </span>
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        ) : (
                                            <div className="text-slate-400 flex flex-col items-center gap-4 no-print">
                                                <RefreshCw className="w-12 h-12 opacity-20" />
                                                <p className="font-['Montserrat']">Add clues and generate to see the word search here</p>
                                            </div>
                                        )
                                    )}

                                    {/* Resize Handle */}
                                    <div 
                                        className="absolute -bottom-4 -right-4 w-8 h-8 bg-white border-2 border-blue-500 rounded-full cursor-nwse-resize opacity-0 group-hover:opacity-100 shadow-lg z-50 flex items-center justify-center text-blue-500 hover:bg-blue-50 transition-colors"
                                        onPointerDown={(e) => handlePointerDown(e, 'resize-grid')}
                                        title="Drag to resize grid"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* Clues/Word Bank Section */}
                            {gameMode === 'crossword' ? (
                                <div className="w-full z-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 mt-8 pt-4 px-4 md:px-12 pointer-events-none">
                                    {/* Across */}
                                    <div>
                                        <h3 className="font-bold text-black text-lg mb-4" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>Across</h3>
                                        <ul className="space-y-2">
                                            {crosswordData.across.length > 0 ? (
                                                crosswordData.across.map(qa => (
                                                    <li key={qa.id} className="text-xs md:text-sm text-black flex gap-2" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>
                                                        <span className="w-5 text-right shrink-0 font-bold">{qa.number}.</span>
                                                        <span className="flex-1">{qa.question}</span>
                                                    </li>
                                                ))
                                            ) : (
                                                <li className="text-sm text-slate-400 italic">No across words</li>
                                            )}
                                        </ul>
                                    </div>

                                    {/* Down */}
                                    <div>
                                        <h3 className="font-bold text-black text-lg mb-4" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>Down</h3>
                                        <ul className="space-y-2">
                                            {crosswordData.down.length > 0 ? (
                                                crosswordData.down.map(qa => (
                                                    <li key={qa.id} className="text-xs md:text-sm text-black flex gap-2" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>
                                                        <span className="w-5 text-right shrink-0 font-bold">{qa.number}.</span>
                                                        <span className="flex-1">{qa.question}</span>
                                                    </li>
                                                ))
                                            ) : (
                                                <li className="text-sm text-slate-400 italic">No down words</li>
                                            )}
                                        </ul>
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full z-10 mt-8 pt-6 border-t border-slate-200 px-4 md:px-12 pointer-events-none">
                                    <div className="grid grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-3 text-center">
                                        {wsData.placedWords.map((pw, i) => {
                                            // Find original word to display it nicely (not just uppercase)
                                            const originalWord = qaList.find(qa => qa.answer.replace(/[^a-zA-Z]/g, '').toUpperCase() === pw.word)?.answer || pw.word;
                                            return (
                                                <div key={i} className="text-xs md:text-sm text-black font-medium" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>
                                                    {originalWord}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                            
                        </div>
                    </div>
                </div>
            </div>


            {/* Mood Overlay */}
            {showMoodOverlay && (
                <div className="fixed inset-0 z-[100] bg-white/60 backdrop-blur-md flex items-center justify-center pointer-events-auto transition-opacity duration-500">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 max-w-md w-full mx-4 text-center space-y-6">
                        <Heart className="w-16 h-16 text-rose-400 mx-auto animate-pulse" />
                        <h2 className="text-3xl font-semibold text-gray-800" style={{ fontFamily: `"${bodyFont}", sans-serif` }}>
                            LoveWords says hello
                        </h2>
                        <p className="text-xl text-gray-600 mt-2 leading-relaxed">
                            {currentMoodQ.question}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8 pt-4">
                            <button
                                onClick={() => handleMoodResponse('yes')}
                                className="flex-1 py-3 px-6 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 transition-all hover:scale-105 active:scale-95"
                            >
                                Yes
                            </button>
                            <button
                                onClick={() => handleMoodResponse('no')}
                                className="flex-1 py-3 px-6 rounded-xl bg-slate-100 text-slate-800 font-medium hover:bg-slate-200 transition-all hover:scale-105 active:scale-95"
                            >
                                No
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[110] bg-gray-900/90 backdrop-blur text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 transition-opacity duration-500 animate-in slide-in-from-bottom-5">
                    <Info className="w-5 h-5 text-amber-300" />
                    <span className="font-medium">{toastMessage}</span>
                </div>
            )}
        </div>
    );
}

