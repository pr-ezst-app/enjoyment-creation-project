import { useState, useEffect, useCallback } from 'react';
import Icon from '@/components/ui/icon';

// ─── Types ──────────────────────────────────────────────────────────────────
type Screen = 'home' | 'topic' | 'quiz' | 'result' | 'achievements';
type Difficulty = 'easy' | 'medium' | 'hard';

interface Question {
  id: number;
  text: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  unlocked: boolean;
  xp: number;
}

interface TopicDef {
  id: string;
  label: string;
  emoji: string;
  color: string;
  questions: Record<Difficulty, Question[]>;
}

// ─── Data ───────────────────────────────────────────────────────────────────
const TOPICS: TopicDef[] = [
  {
    id: 'space',
    label: 'Space & Astronomy',
    emoji: '🚀',
    color: 'from-violet-500 to-indigo-600',
    questions: {
      easy: [
        { id: 1, text: 'Which planet is closest to the Sun?', options: ['Venus', 'Mercury', 'Earth', 'Mars'], correct: 1, explanation: 'Mercury orbits just 57.9 million km from the Sun.' },
        { id: 2, text: 'How many moons does Earth have?', options: ['None', 'Two', 'One', 'Three'], correct: 2, explanation: 'Earth has exactly one natural satellite — the Moon.' },
        { id: 3, text: 'What is the largest planet in our Solar System?', options: ['Saturn', 'Neptune', 'Uranus', 'Jupiter'], correct: 3, explanation: 'Jupiter is so large that 1,300 Earths could fit inside it.' },
        { id: 4, text: 'What do we call a rock from space that lands on Earth?', options: ['Meteor', 'Meteorite', 'Asteroid', 'Comet'], correct: 1, explanation: "A meteorite is a meteoroid that survives passing through Earth's atmosphere and lands." },
        { id: 5, text: 'The Sun is a:', options: ['Planet', 'Moon', 'Star', 'Galaxy'], correct: 2, explanation: 'The Sun is a G-type main-sequence star at the center of our Solar System.' },
      ],
      medium: [
        { id: 1, text: 'What is the name of the galaxy we live in?', options: ['Andromeda', 'Milky Way', 'Triangulum', 'Whirlpool'], correct: 1, explanation: 'The Milky Way is a barred spiral galaxy about 100,000 light-years in diameter.' },
        { id: 2, text: 'Which planet has the Great Red Spot?', options: ['Mars', 'Saturn', 'Jupiter', 'Neptune'], correct: 2, explanation: 'The Great Red Spot is a persistent storm on Jupiter larger than Earth.' },
        { id: 3, text: 'How long does light take to travel from the Sun to Earth?', options: ['1 second', '8 minutes', '1 hour', '1 day'], correct: 1, explanation: 'Sunlight takes about 8 minutes and 20 seconds to reach Earth.' },
        { id: 4, text: 'What is a light-year?', options: ['A year of daylight', 'Distance light travels in a year', 'Speed of light', 'Age of a star'], correct: 1, explanation: 'A light-year is about 9.46 trillion kilometers — the distance light travels in one year.' },
        { id: 5, text: 'Which planet rotates on its side?', options: ['Venus', 'Mars', 'Uranus', 'Neptune'], correct: 2, explanation: 'Uranus has an axial tilt of 97.8°, so it essentially rotates on its side.' },
      ],
      hard: [
        { id: 1, text: 'What is the Chandrasekhar limit?', options: ['Max mass of a neutron star', 'Max mass of a white dwarf', 'Min mass for fusion', 'Size of a black hole'], correct: 1, explanation: 'The Chandrasekhar limit (~1.4 solar masses) is the maximum mass of a stable white dwarf.' },
        { id: 2, text: 'What type of radiation does a black hole emit?', options: ['X-rays only', 'No radiation', 'Hawking radiation', 'Gamma rays'], correct: 2, explanation: 'Stephen Hawking predicted black holes emit thermal radiation due to quantum effects near the event horizon.' },
        { id: 3, text: 'What is the name of the first black hole ever photographed?', options: ['Cygnus X-1', 'M87*', 'Sagittarius A*', 'V404 Cygni'], correct: 1, explanation: "The Event Horizon Telescope captured M87* in 2019 — a black hole 6.5 billion times the Sun's mass." },
        { id: 4, text: 'The cosmic microwave background radiation is evidence for:', options: ['Stellar evolution', 'Dark matter', 'The Big Bang', 'Galaxy formation'], correct: 2, explanation: 'The CMB is thermal radiation left over from the Big Bang, predicted in 1948 and discovered in 1965.' },
        { id: 5, text: "What phenomenon occurs when a massive star's core collapses?", options: ['Nova', 'Supernova', 'Pulsar', 'Quasar'], correct: 1, explanation: "A supernova is a stellar explosion caused by the collapse of a massive star's iron core." },
      ],
    }
  },
  {
    id: 'history',
    label: 'World History',
    emoji: '🏛️',
    color: 'from-amber-500 to-orange-600',
    questions: {
      easy: [
        { id: 1, text: 'In which year did World War II end?', options: ['1943', '1944', '1945', '1946'], correct: 2, explanation: 'World War II ended in 1945: May 8 in Europe (V-E Day) and September 2 in the Pacific (V-J Day).' },
        { id: 2, text: 'Who was the first President of the United States?', options: ['John Adams', 'Thomas Jefferson', 'Benjamin Franklin', 'George Washington'], correct: 3, explanation: 'George Washington was inaugurated as the first US President on April 30, 1789.' },
        { id: 3, text: 'The ancient "Colosseum" is located in:', options: ['Athens', 'Rome', 'Cairo', 'Istanbul'], correct: 1, explanation: 'The Colosseum in Rome was completed in 80 AD and could hold 50,000–80,000 spectators.' },
        { id: 4, text: 'Which civilization built Machu Picchu?', options: ['Aztec', 'Maya', 'Inca', 'Olmec'], correct: 2, explanation: 'Machu Picchu was built by the Inca Empire around 1450 AD in modern-day Peru.' },
        { id: 5, text: 'The Berlin Wall fell in:', options: ['1987', '1988', '1989', '1991'], correct: 2, explanation: 'The Berlin Wall fell on November 9, 1989, symbolizing the end of the Cold War.' },
      ],
      medium: [
        { id: 1, text: 'Who wrote the Communist Manifesto?', options: ['Lenin & Stalin', 'Marx & Engels', 'Trotsky & Lenin', 'Engels & Stalin'], correct: 1, explanation: 'Karl Marx and Friedrich Engels published the Communist Manifesto in 1848.' },
        { id: 2, text: 'Which empire was ruled by Genghis Khan?', options: ['Ottoman', 'Persian', 'Mongol', 'Roman'], correct: 2, explanation: 'Genghis Khan founded and ruled the Mongol Empire, the largest contiguous empire in history.' },
        { id: 3, text: 'The French Revolution began in which year?', options: ['1776', '1789', '1799', '1804'], correct: 1, explanation: 'The French Revolution began in 1789 with the storming of the Bastille on July 14.' },
        { id: 4, text: 'What language did the ancient Romans speak?', options: ['Greek', 'Italian', 'Latin', 'Etruscan'], correct: 2, explanation: 'Latin was the official language of ancient Rome and the basis for Romance languages.' },
        { id: 5, text: 'Which country was the first to grant women the right to vote?', options: ['USA', 'UK', 'France', 'New Zealand'], correct: 3, explanation: 'New Zealand became the first self-governing country to grant women the right to vote in 1893.' },
      ],
      hard: [
        { id: 1, text: 'The Treaty of Westphalia (1648) ended which war?', options: ['Hundred Years War', 'Thirty Years War', 'Seven Years War', 'War of Roses'], correct: 1, explanation: "The Treaty of Westphalia ended the Thirty Years' War and is considered the origin of the modern nation-state concept." },
        { id: 2, text: 'Who was the last Pharaoh of ancient Egypt?', options: ['Nefertiti', 'Cleopatra VII', 'Ramesses II', 'Tutankhamun'], correct: 1, explanation: 'Cleopatra VII was the last active ruler of the Ptolemaic Kingdom of Egypt, dying in 30 BC.' },
        { id: 3, text: 'The Defenestration of Prague (1618) triggered:', options: ['French Revolution', 'English Civil War', 'Thirty Years War', 'War of Austrian Succession'], correct: 2, explanation: "The Defenestration of Prague, where officials were thrown from windows, sparked the Thirty Years' War." },
        { id: 4, text: "Which battle ended Napoleon's rule?", options: ['Leipzig', 'Austerlitz', 'Waterloo', 'Trafalgar'], correct: 2, explanation: "The Battle of Waterloo (June 18, 1815) ended Napoleon's rule and reshaped Europe's political landscape." },
        { id: 5, text: 'The Meiji Restoration (1868) occurred in:', options: ['China', 'Korea', 'Japan', 'Vietnam'], correct: 2, explanation: 'The Meiji Restoration transformed Japan from a feudal society to a modern industrial power.' },
      ],
    }
  },
  {
    id: 'science',
    label: 'Science & Nature',
    emoji: '🔬',
    color: 'from-emerald-500 to-teal-600',
    questions: {
      easy: [
        { id: 1, text: 'What is the chemical symbol for water?', options: ['WA', 'H2O', 'HO2', 'W2O'], correct: 1, explanation: 'Water is H₂O — two hydrogen atoms bonded to one oxygen atom.' },
        { id: 2, text: 'How many bones are in the adult human body?', options: ['196', '206', '216', '226'], correct: 1, explanation: 'The adult human body has 206 bones, while babies are born with around 270–300.' },
        { id: 3, text: 'Which gas do plants absorb during photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], correct: 2, explanation: 'Plants absorb CO₂ and use sunlight to convert it into glucose and oxygen.' },
        { id: 4, text: 'What is the approximate speed of light?', options: ['300,000 km/s', '3,000 km/s', '30,000 km/s', '3,000,000 km/s'], correct: 0, explanation: 'The speed of light in a vacuum is approximately 299,792,458 m/s, or about 300,000 km/s.' },
        { id: 5, text: 'DNA stands for:', options: ['Digital Nuclear Acid', 'Deoxyribonucleic Acid', 'Double Nucleotide Assembly', 'Dynamic Nucleic Array'], correct: 1, explanation: 'DNA (Deoxyribonucleic Acid) carries genetic information in all living organisms.' },
      ],
      medium: [
        { id: 1, text: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi Apparatus'], correct: 2, explanation: 'Mitochondria produce ATP through cellular respiration, powering almost all cellular functions.' },
        { id: 2, text: "What is Newton's second law of motion?", options: ['F = ma', 'E = mc²', 'V = IR', 'P = IV'], correct: 0, explanation: "Newton's second law: Force equals mass times acceleration (F = ma)." },
        { id: 3, text: 'The periodic table was created by:', options: ['Einstein', 'Curie', 'Mendeleev', 'Bohr'], correct: 2, explanation: 'Dmitri Mendeleev published the first widely recognized periodic table in 1869.' },
        { id: 4, text: "What is the most abundant gas in Earth's atmosphere?", options: ['Oxygen', 'Carbon Dioxide', 'Argon', 'Nitrogen'], correct: 3, explanation: "Nitrogen makes up about 78% of Earth's atmosphere, with oxygen at ~21%." },
        { id: 5, text: 'Which organ produces insulin?', options: ['Liver', 'Kidney', 'Pancreas', 'Spleen'], correct: 2, explanation: 'The pancreas produces insulin, which regulates blood glucose levels.' },
      ],
      hard: [
        { id: 1, text: 'What principle states you cannot know both position and momentum simultaneously?', options: ['Pauli Exclusion', 'Heisenberg Uncertainty', "Schrödinger's Cat", "Bell's Theorem"], correct: 1, explanation: "Heisenberg's Uncertainty Principle (1927) sets fundamental limits on measurement precision in quantum mechanics." },
        { id: 2, text: 'What is the half-life of Carbon-14?', options: ['570 years', '1,570 years', '5,730 years', '57,300 years'], correct: 2, explanation: "Carbon-14 has a half-life of approximately 5,730 years, useful for dating organic materials." },
        { id: 3, text: 'CRISPR stands for:', options: ['Clustered Regularly Interspaced Short Palindromic Repeats', 'Cellular RNA Integrated Sequence Protein Regulation', 'Complex RNA Inserted Sequence Protocol Repair', 'Controlled Recombinant Integration Sequence Replacement'], correct: 0, explanation: 'CRISPR-Cas9 is a revolutionary gene-editing technology based on bacterial immune defense mechanisms.' },
        { id: 4, text: 'What is dark matter?', options: ['Black holes combined', 'Undetected matter affecting gravity', 'Antimatter clouds', 'Dense gas nebulae'], correct: 1, explanation: "Dark matter doesn't interact with light but affects gravity — comprising ~27% of the universe." },
        { id: 5, text: 'The Krebs Cycle occurs in which organelle?', options: ['Nucleus', 'Endoplasmic Reticulum', 'Ribosome', 'Mitochondrial Matrix'], correct: 3, explanation: 'The Krebs (citric acid) cycle takes place in the mitochondrial matrix, producing NADH and FADH₂.' },
      ],
    }
  },
  {
    id: 'geography',
    label: 'World Geography',
    emoji: '🌍',
    color: 'from-cyan-500 to-blue-600',
    questions: {
      easy: [
        { id: 1, text: 'What is the longest river in the world?', options: ['Amazon', 'Yangtze', 'Nile', 'Mississippi'], correct: 2, explanation: "The Nile River (6,650 km) is generally considered the world's longest river." },
        { id: 2, text: 'Which country has the largest population?', options: ['USA', 'China', 'India', 'Russia'], correct: 2, explanation: 'India surpassed China in 2023 to become the most populous country.' },
        { id: 3, text: 'Mount Everest is located on the border of:', options: ['China & Tibet', 'Nepal & China', 'India & Nepal', 'Tibet & India'], correct: 1, explanation: 'Mount Everest (8,848.86 m) straddles the border of Nepal and the Tibet Autonomous Region of China.' },
        { id: 4, text: 'What is the smallest continent?', options: ['Europe', 'Antarctica', 'Australia', 'South America'], correct: 2, explanation: 'Australia is the smallest continent, covering about 7.7 million square kilometers.' },
        { id: 5, text: 'The Amazon rainforest is primarily in:', options: ['Peru', 'Colombia', 'Brazil', 'Venezuela'], correct: 2, explanation: 'About 60% of the Amazon rainforest is in Brazil, covering 5.5 million km².' },
      ],
      medium: [
        { id: 1, text: 'What is the capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], correct: 2, explanation: 'Canberra has been the capital of Australia since 1927 — chosen as a compromise between Sydney and Melbourne.' },
        { id: 2, text: "Which is technically the world's largest desert?", options: ['Gobi', 'Sahara', 'Arabian', 'Antarctic'], correct: 3, explanation: 'Antarctica is technically the largest desert (14 million km²) — a cold desert with very little precipitation.' },
        { id: 3, text: 'The Strait of Magellan connects:', options: ['Atlantic & Pacific', 'Pacific & Indian', 'Atlantic & Indian', 'Pacific & Arctic'], correct: 0, explanation: 'The Strait of Magellan at the southern tip of South America connects the Atlantic and Pacific Oceans.' },
        { id: 4, text: "Lake Baikal, the world's deepest lake, is in:", options: ['Canada', 'Russia', 'China', 'Kazakhstan'], correct: 1, explanation: "Lake Baikal in Siberia, Russia, is 1,642 m deep and contains 20% of the world's unfrozen surface fresh water." },
        { id: 5, text: 'Which country has the most time zones?', options: ['USA', 'China', 'Russia', 'France'], correct: 3, explanation: 'France, with its overseas territories, spans 12 time zones — more than any other country.' },
      ],
      hard: [
        { id: 1, text: "The Mariana Trench's deepest point is called:", options: ['Horizon Deep', 'Challenger Deep', 'Sirena Deep', 'Hadal Deep'], correct: 1, explanation: "Challenger Deep at ~10,935 m is the deepest known point in Earth's oceans." },
        { id: 2, text: 'Which country has the most UNESCO World Heritage Sites?', options: ['China', 'Spain', 'Italy', 'France'], correct: 2, explanation: 'Italy leads with 58 UNESCO World Heritage Sites, followed closely by China.' },
        { id: 3, text: 'The Caspian Sea is classified as:', options: ['A sea', 'A lake', 'An ocean', 'A bay'], correct: 1, explanation: "The Caspian Sea is technically an endorheic lake — the world's largest landlocked body of water." },
        { id: 4, text: "Nauru, the world's smallest island nation, is in:", options: ['Caribbean', 'Indian Ocean', 'Pacific Ocean', 'Atlantic Ocean'], correct: 2, explanation: 'Nauru is a 21 km² island nation in Micronesia, in the Central Pacific Ocean.' },
        { id: 5, text: 'The Ring of Fire encircles which ocean?', options: ['Indian', 'Atlantic', 'Pacific', 'Arctic'], correct: 2, explanation: 'The Pacific Ring of Fire is a path of volcanic and seismic activity encircling the Pacific Ocean.' },
      ],
    }
  },
];

const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_answer', title: 'First Step', description: 'Answer your very first question', icon: 'Star', color: 'text-amber-400', unlocked: false, xp: 25 },
  { id: 'first_perfect', title: 'Flawless', description: 'Get a perfect score on any quiz', icon: 'Trophy', color: 'text-yellow-400', unlocked: false, xp: 100 },
  { id: 'streak_3', title: 'On Fire', description: 'Get 3 correct answers in a row', icon: 'Flame', color: 'text-orange-400', unlocked: false, xp: 50 },
  { id: 'hard_mode', title: 'Fearless', description: 'Complete a quiz on Hard difficulty', icon: 'Sword', color: 'text-rose-400', unlocked: false, xp: 150 },
  { id: 'all_topics', title: 'Polymath', description: 'Complete quizzes in all 4 topics', icon: 'Globe', color: 'text-cyan-400', unlocked: false, xp: 200 },
  { id: 'xp_500', title: 'Scholar', description: 'Earn 500 total XP', icon: 'BookOpen', color: 'text-violet-400', unlocked: false, xp: 75 },
  { id: 'speed_demon', title: 'Lightning', description: 'Perfect score in Easy mode', icon: 'Zap', color: 'text-primary', unlocked: false, xp: 80 },
  { id: 'comeback', title: 'Comeback Kid', description: 'Get last 3 right after a wrong answer', icon: 'RefreshCw', color: 'text-emerald-400', unlocked: false, xp: 60 },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function XPBar({ xp, level }: { xp: number; level: number }) {
  const nextLevelXp = level * 300;
  const prevLevelXp = (level - 1) * 300;
  const progress = Math.min(100, ((xp - prevLevelXp) / (nextLevelXp - prevLevelXp)) * 100);

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5">
        <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
          <span className="text-xs font-syne font-bold text-primary">{level}</span>
        </div>
        <span className="text-xs text-muted-foreground font-dm">{xp} XP</span>
      </div>
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden max-w-32">
        <div
          className="h-full bg-gradient-to-r from-primary to-accent rounded-full progress-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function AchievementToast({ achievement }: { achievement: Achievement }) {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-achievement-unlock">
      <div className="glass-card rounded-2xl px-6 py-4 flex items-center gap-4 glow-cyan min-w-72">
        <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
          <Icon name={achievement.icon as never} size={22} className={achievement.color} fallback="Star" />
        </div>
        <div>
          <div className="text-xs text-primary font-dm font-medium mb-0.5">🏆 Achievement Unlocked!</div>
          <div className="font-syne font-bold text-foreground text-sm">{achievement.title}</div>
          <div className="text-xs text-muted-foreground">{achievement.description} · +{achievement.xp} XP</div>
        </div>
      </div>
    </div>
  );
}

// ─── Home ────────────────────────────────────────────────────────────────────
function HomeScreen({ onStart, onAchievements, totalXp, level, achievements }: {
  onStart: () => void;
  onAchievements: () => void;
  totalXp: number;
  level: number;
  achievements: Achievement[];
}) {
  const unlocked = achievements.filter(a => a.unlocked).length;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-20 left-1/4 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 w-96 h-96 rounded-full bg-accent/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md flex flex-col items-center gap-8 animate-fade-up">
        <div className="text-center">
          <div className="animate-float mb-6 inline-block">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary/30 to-accent/20 border border-primary/20 flex items-center justify-center glow-cyan">
              <span className="text-4xl">🧠</span>
            </div>
          </div>
          <h1 className="font-syne text-5xl font-extrabold text-gradient-cyan mb-2">BrainQuest</h1>
          <p className="text-muted-foreground font-dm text-lg">Learn anything. Earn everything.</p>
        </div>

        <div className="w-full grid grid-cols-3 gap-3">
          {[
            { label: 'Level', value: level, icon: '⚡', color: 'text-primary' },
            { label: 'Total XP', value: totalXp, icon: '✨', color: 'text-amber-400' },
            { label: 'Badges', value: `${unlocked}/${achievements.length}`, icon: '🏆', color: 'text-violet-400' },
          ].map((stat, i) => (
            <div key={stat.label} className={`glass-card rounded-2xl p-4 text-center animate-fade-up stagger-${i + 1}`}>
              <div className="text-xl mb-1">{stat.icon}</div>
              <div className={`font-syne font-bold text-lg ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-muted-foreground font-dm">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="w-full flex flex-col gap-3">
          <button
            onClick={onStart}
            className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-syne font-bold text-lg hover:opacity-90 active:scale-95 transition-all duration-200 glow-cyan"
          >
            Start Learning →
          </button>
          <button
            onClick={onAchievements}
            className="w-full py-3.5 rounded-2xl border border-border bg-secondary/50 text-foreground font-syne font-semibold hover:bg-secondary transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Icon name="Trophy" size={18} className="text-amber-400" />
            Achievements
            {unlocked > 0 && (
              <span className="ml-1 bg-amber-400/20 text-amber-400 text-xs px-2 py-0.5 rounded-full font-dm">{unlocked}</span>
            )}
          </button>
        </div>

        <div className="w-full glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-dm text-muted-foreground">Progress to Level {level + 1}</span>
            <span className="text-xs text-primary font-dm">
              {level * 300 - totalXp > 0 ? `${level * 300 - totalXp} XP to go` : 'Max!'}
            </span>
          </div>
          <XPBar xp={totalXp} level={level} />
        </div>
      </div>
    </div>
  );
}

// ─── Topic ───────────────────────────────────────────────────────────────────
function TopicScreen({ onSelect, onBack }: {
  onSelect: (topic: TopicDef, difficulty: Difficulty) => void;
  onBack: () => void;
}) {
  const [selectedTopic, setSelectedTopic] = useState<TopicDef | null>(null);

  const difficulties: { id: Difficulty; label: string; desc: string; color: string; borderHover: string; xp: number }[] = [
    { id: 'easy', label: 'Easy', desc: 'Beginner friendly', color: 'text-emerald-400', borderHover: 'hover:border-emerald-500/40 hover:bg-emerald-500/5', xp: 50 },
    { id: 'medium', label: 'Medium', desc: 'Intermediate', color: 'text-amber-400', borderHover: 'hover:border-amber-500/40 hover:bg-amber-500/5', xp: 100 },
    { id: 'hard', label: 'Hard', desc: 'Expert level', color: 'text-rose-400', borderHover: 'hover:border-rose-500/40 hover:bg-rose-500/5', xp: 200 },
  ];

  return (
    <div className="min-h-screen flex flex-col p-6">
      <div className="max-w-md mx-auto w-full flex flex-col gap-6 pt-8">
        <div className="flex items-center gap-3 animate-fade-up">
          <button onClick={onBack} className="w-9 h-9 rounded-xl border border-border bg-secondary/50 flex items-center justify-center hover:bg-secondary transition-colors">
            <Icon name="ArrowLeft" size={16} />
          </button>
          <div>
            <h2 className="font-syne font-bold text-xl">Choose Topic</h2>
            <p className="text-muted-foreground text-sm font-dm">Pick a subject to master</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {TOPICS.map((topic, i) => (
            <button
              key={topic.id}
              onClick={() => setSelectedTopic(selectedTopic?.id === topic.id ? null : topic)}
              className={`animate-fade-up stagger-${i + 1} glass-card rounded-2xl p-5 text-left transition-all duration-200 hover:border-primary/30 ${
                selectedTopic?.id === topic.id ? 'border-primary/50 glow-cyan' : ''
              }`}
            >
              <div className="text-3xl mb-3">{topic.emoji}</div>
              <div className="font-syne font-bold text-sm leading-tight">{topic.label}</div>
              <div className="text-xs text-muted-foreground font-dm mt-1">5 questions</div>
            </button>
          ))}
        </div>

        {selectedTopic && (
          <div className="animate-scale-bounce glass-card rounded-2xl p-5">
            <div className="text-sm font-syne font-semibold mb-4 text-center">
              {selectedTopic.emoji} {selectedTopic.label} — Pick Difficulty
            </div>
            <div className="flex flex-col gap-2">
              {difficulties.map((diff) => (
                <button
                  key={diff.id}
                  onClick={() => onSelect(selectedTopic, diff.id)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border border-border ${diff.borderHover} transition-all duration-200 option-btn`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`font-syne font-bold ${diff.color}`}>{diff.label}</span>
                    <span className="text-xs text-muted-foreground font-dm">{diff.desc}</span>
                  </div>
                  <span className={`text-xs font-dm font-semibold ${diff.color}`}>+{diff.xp} XP</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Quiz ────────────────────────────────────────────────────────────────────
function QuizScreen({ topic, difficulty, onFinish, onBack }: {
  topic: TopicDef;
  difficulty: Difficulty;
  onFinish: (score: number, total: number, answers: boolean[]) => void;
  onBack: () => void;
}) {
  const questions = topic.questions[difficulty];
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);

  const q = questions[current];
  const isLast = current === questions.length - 1;
  const diffColors: Record<Difficulty, string> = {
    easy: 'text-emerald-400 bg-emerald-500/10',
    medium: 'text-amber-400 bg-amber-500/10',
    hard: 'text-rose-400 bg-rose-500/10',
  };

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);
  };

  const handleNext = () => {
    const isCorrect = selected === q.correct;
    const newAnswers = [...answers, isCorrect];
    if (isLast) {
      onFinish(newAnswers.filter(Boolean).length, questions.length, newAnswers);
    } else {
      setAnswers(newAnswers);
      setCurrent(c => c + 1);
      setSelected(null);
      setShowExplanation(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-6">
      <div className="max-w-md mx-auto w-full flex flex-col gap-5 pt-8">
        <div className="flex items-center justify-between animate-fade-up">
          <button onClick={onBack} className="w-9 h-9 rounded-xl border border-border bg-secondary/50 flex items-center justify-center hover:bg-secondary transition-colors">
            <Icon name="X" size={16} />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-sm font-dm text-muted-foreground">{current + 1} / {questions.length}</span>
            <span className={`text-xs font-syne font-semibold px-2.5 py-1 rounded-full ${diffColors[difficulty]}`}>
              {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
            </span>
          </div>
          <div className="text-lg">{topic.emoji}</div>
        </div>

        <div className="h-1.5 bg-secondary rounded-full overflow-hidden animate-fade-up">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full progress-bar-fill"
            style={{ width: `${(current / questions.length) * 100}%` }}
          />
        </div>

        <div key={current} className="animate-slide-in-right">
          <div className="glass-card rounded-2xl p-6">
            <div className="text-xs text-muted-foreground font-dm mb-3">Question {current + 1}</div>
            <h3 className="font-syne font-bold text-xl leading-snug">{q.text}</h3>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {q.options.map((opt, idx) => {
            let state: 'neutral' | 'correct' | 'wrong' = 'neutral';
            if (selected !== null) {
              if (idx === q.correct) state = 'correct';
              else if (idx === selected && selected !== q.correct) state = 'wrong';
            }
            const stateClasses = {
              neutral: 'border-border hover:border-primary/40 hover:bg-primary/5',
              correct: 'border-emerald-500/60 bg-emerald-500/10',
              wrong: 'border-rose-500/60 bg-rose-500/10',
            }[state];
            const letter = ['A', 'B', 'C', 'D'][idx];

            return (
              <button
                key={idx}
                disabled={selected !== null}
                onClick={() => handleSelect(idx)}
                className={`option-btn w-full flex items-center gap-4 p-4 rounded-xl border ${stateClasses} transition-all duration-200 text-left animate-fade-up stagger-${idx + 1}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-syne font-bold shrink-0 transition-colors ${
                  state === 'correct' ? 'bg-emerald-500 text-white' :
                  state === 'wrong' ? 'bg-rose-500 text-white' :
                  'bg-secondary text-muted-foreground'
                }`}>
                  {state === 'correct' ? '✓' : state === 'wrong' ? '✗' : letter}
                </div>
                <span className="font-dm text-sm">{opt}</span>
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="animate-fade-up glass-card rounded-2xl p-4 border-l-2 border-primary/50">
            <div className="text-xs font-syne font-semibold text-primary mb-1.5">💡 Explanation</div>
            <p className="text-sm font-dm text-muted-foreground leading-relaxed">{q.explanation}</p>
          </div>
        )}

        {selected !== null && (
          <button
            onClick={handleNext}
            className="animate-scale-bounce w-full py-4 rounded-2xl bg-primary text-primary-foreground font-syne font-bold hover:opacity-90 active:scale-95 transition-all duration-200"
          >
            {isLast ? 'See Results 🎉' : 'Next Question →'}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Result ──────────────────────────────────────────────────────────────────
function ResultScreen({ score, total, topic, difficulty, xpEarned, onHome, onRetry, onAchievements }: {
  score: number;
  total: number;
  topic: TopicDef;
  difficulty: Difficulty;
  xpEarned: number;
  onHome: () => void;
  onRetry: () => void;
  onAchievements: () => void;
}) {
  const pct = Math.round((score / total) * 100);
  const isPerfect = score === total;
  const grade = pct === 100 ? '🏆 Perfect!' : pct >= 80 ? '🌟 Excellent!' : pct >= 60 ? '👍 Good Job!' : pct >= 40 ? '📚 Keep Going!' : '💪 Try Again!';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full flex flex-col items-center gap-6">
        <div className={`relative animate-scale-bounce ${isPerfect ? 'glow-cyan' : ''}`}>
          <div className="w-36 h-36 rounded-full border-4 border-primary/20 flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
            <div className="text-center">
              <div className="font-syne font-extrabold text-4xl text-gradient-cyan">{score}/{total}</div>
              <div className="text-sm font-dm text-muted-foreground">{pct}%</div>
            </div>
          </div>
          {isPerfect && (
            <div className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center text-lg animate-float">
              ⭐
            </div>
          )}
        </div>

        <div className="text-center animate-fade-up">
          <div className="font-syne font-bold text-2xl">{grade}</div>
          <div className="text-muted-foreground font-dm mt-1">{topic.label} · {difficulty}</div>
        </div>

        <div className="glass-card rounded-2xl px-8 py-5 text-center animate-fade-up w-full">
          <div className="text-3xl mb-1">✨</div>
          <div className="font-syne font-extrabold text-3xl text-amber-400">+{xpEarned} XP</div>
          <div className="text-sm font-dm text-muted-foreground mt-1">Experience earned</div>
        </div>

        <div className="w-full flex flex-col gap-3 animate-fade-up">
          <button
            onClick={onRetry}
            className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-syne font-bold hover:opacity-90 active:scale-95 transition-all duration-200"
          >
            Play Again
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onAchievements}
              className="py-3.5 rounded-2xl border border-border bg-secondary/50 text-foreground font-syne font-semibold hover:bg-secondary transition-all duration-200 flex items-center justify-center gap-2 text-sm"
            >
              <Icon name="Trophy" size={16} className="text-amber-400" />
              Badges
            </button>
            <button
              onClick={onHome}
              className="py-3.5 rounded-2xl border border-border bg-secondary/50 text-foreground font-syne font-semibold hover:bg-secondary transition-all duration-200 flex items-center justify-center gap-2 text-sm"
            >
              <Icon name="Home" size={16} />
              Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Achievements ─────────────────────────────────────────────────────────────
function AchievementsScreen({ achievements, totalXp, onBack }: {
  achievements: Achievement[];
  totalXp: number;
  onBack: () => void;
}) {
  const unlocked = achievements.filter(a => a.unlocked);
  const locked = achievements.filter(a => !a.unlocked);

  return (
    <div className="min-h-screen flex flex-col p-6">
      <div className="max-w-md mx-auto w-full flex flex-col gap-6 pt-8">
        <div className="flex items-center gap-3 animate-fade-up">
          <button onClick={onBack} className="w-9 h-9 rounded-xl border border-border bg-secondary/50 flex items-center justify-center hover:bg-secondary transition-colors">
            <Icon name="ArrowLeft" size={16} />
          </button>
          <div>
            <h2 className="font-syne font-bold text-xl">Achievements</h2>
            <p className="text-muted-foreground text-sm font-dm">{unlocked.length}/{achievements.length} unlocked</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 animate-fade-up">
          <div className="flex items-center justify-between mb-3">
            <span className="font-syne font-semibold text-sm">Collection Progress</span>
            <span className="text-primary font-dm text-sm font-medium">{Math.round((unlocked.length / achievements.length) * 100)}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full progress-bar-fill"
              style={{ width: `${(unlocked.length / achievements.length) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-muted-foreground font-dm">Total XP: {totalXp}</span>
            <span className="text-xs text-muted-foreground font-dm">
              {achievements.reduce((s, a) => s + (a.unlocked ? a.xp : 0), 0)} / {achievements.reduce((s, a) => s + a.xp, 0)} badge XP
            </span>
          </div>
        </div>

        {unlocked.length > 0 && (
          <div>
            <h3 className="font-syne font-semibold text-sm text-muted-foreground mb-3">Unlocked ({unlocked.length})</h3>
            <div className="flex flex-col gap-2.5">
              {unlocked.map((ach, i) => (
                <div key={ach.id} className={`glass-card rounded-2xl p-4 flex items-center gap-4 border-l-2 border-primary/40 animate-fade-up stagger-${(i % 5) + 1}`}>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <Icon name={ach.icon as never} size={22} className={ach.color} fallback="Star" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-syne font-bold text-sm">{ach.title}</div>
                    <div className="text-xs text-muted-foreground font-dm">{ach.description}</div>
                  </div>
                  <div className="text-xs font-syne font-bold text-amber-400 shrink-0">+{ach.xp} XP</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {locked.length > 0 && (
          <div>
            <h3 className="font-syne font-semibold text-sm text-muted-foreground mb-3">Locked ({locked.length})</h3>
            <div className="flex flex-col gap-2.5">
              {locked.map((ach, i) => (
                <div key={ach.id} className={`glass-card rounded-2xl p-4 flex items-center gap-4 opacity-40 animate-fade-up stagger-${(i % 5) + 1}`}>
                  <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                    <Icon name="Lock" size={20} className="text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-syne font-bold text-sm">{ach.title}</div>
                    <div className="text-xs text-muted-foreground font-dm">{ach.description}</div>
                  </div>
                  <div className="text-xs font-syne font-bold text-muted-foreground shrink-0">+{ach.xp} XP</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function Index() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedTopic, setSelectedTopic] = useState<TopicDef | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [lastResult, setLastResult] = useState<{ score: number; total: number; xpEarned: number } | null>(null);
  const [totalXp, setTotalXp] = useState(0);
  const [completedTopics, setCompletedTopics] = useState<Set<string>>(new Set());
  const [achievements, setAchievements] = useState<Achievement[]>(ALL_ACHIEVEMENTS);
  const [toastAchievement, setToastAchievement] = useState<Achievement | null>(null);

  const level = Math.floor(totalXp / 300) + 1;

  const showToast = useCallback((ach: Achievement) => {
    setToastAchievement(ach);
    setTimeout(() => setToastAchievement(null), 3200);
  }, []);

  const unlockAchievement = useCallback((id: string) => {
    setAchievements(prev => {
      const ach = prev.find(a => a.id === id);
      if (!ach || ach.unlocked) return prev;
      const updated = prev.map(a => a.id === id ? { ...a, unlocked: true } : a);
      setTotalXp(x => x + ach.xp);
      showToast({ ...ach, unlocked: true });
      return updated;
    });
  }, [showToast]);

  const handleQuizFinish = useCallback((score: number, total: number, answers: boolean[]) => {
    if (!selectedTopic) return;
    const diffXp: Record<Difficulty, number> = { easy: 50, medium: 100, hard: 200 };
    const baseXp = diffXp[selectedDifficulty];
    const xpEarned = Math.round(baseXp * (score / total));

    setTotalXp(x => x + xpEarned);
    setLastResult({ score, total, xpEarned });

    const newCompleted = new Set(completedTopics).add(selectedTopic.id);
    setCompletedTopics(newCompleted);

    unlockAchievement('first_answer');
    if (score === total) unlockAchievement('first_perfect');
    if (selectedDifficulty === 'hard') unlockAchievement('hard_mode');
    if (selectedDifficulty === 'easy' && score === total) unlockAchievement('speed_demon');
    if (newCompleted.size >= 4) unlockAchievement('all_topics');

    let maxStreak = 0, streak = 0;
    for (const a of answers) { if (a) { streak++; maxStreak = Math.max(maxStreak, streak); } else streak = 0; }
    if (maxStreak >= 3) unlockAchievement('streak_3');
    if (answers.length >= 4 && !answers[0] && answers.slice(-3).every(Boolean)) unlockAchievement('comeback');

    setScreen('result');
  }, [selectedTopic, selectedDifficulty, completedTopics, unlockAchievement]);

  useEffect(() => {
    if (totalXp >= 500) unlockAchievement('xp_500');
  }, [totalXp, unlockAchievement]);

  return (
    <div className="relative">
      {screen === 'home' && (
        <HomeScreen
          onStart={() => setScreen('topic')}
          onAchievements={() => setScreen('achievements')}
          totalXp={totalXp}
          level={level}
          achievements={achievements}
        />
      )}
      {screen === 'topic' && (
        <TopicScreen
          onSelect={(topic, diff) => {
            setSelectedTopic(topic);
            setSelectedDifficulty(diff);
            setScreen('quiz');
          }}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'quiz' && selectedTopic && (
        <QuizScreen
          topic={selectedTopic}
          difficulty={selectedDifficulty}
          onFinish={handleQuizFinish}
          onBack={() => setScreen('topic')}
        />
      )}
      {screen === 'result' && selectedTopic && lastResult && (
        <ResultScreen
          score={lastResult.score}
          total={lastResult.total}
          topic={selectedTopic}
          difficulty={selectedDifficulty}
          xpEarned={lastResult.xpEarned}
          onHome={() => setScreen('home')}
          onRetry={() => setScreen('quiz')}
          onAchievements={() => setScreen('achievements')}
        />
      )}
      {screen === 'achievements' && (
        <AchievementsScreen
          achievements={achievements}
          totalXp={totalXp}
          onBack={() => setScreen('home')}
        />
      )}
      {toastAchievement && <AchievementToast achievement={toastAchievement} />}
    </div>
  );
}
