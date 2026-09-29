import React, { useState, useEffect } from 'react';
import { 
  Code, Layers, Database, Settings, Coffee, Braces, FileCode, Hash, 
  Atom, Brain, Eye, Table2, Server, GitBranch, Github, Monitor, 
  Terminal, Sheet, Orbit, LayoutGrid, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface SkillItem {
  name: string;
  icon: React.ElementType;
  category: string;
  categoryKey: string;
  color: string;
  glow: string;
}

const skillCategories = [
  {
    key: 'languages',
    title: 'Programming Languages',
    shortTitle: 'Languages',
    icon: Code,
    gradient: 'from-cyan-500 to-blue-600',
    color: '#06b6d4',
    glowColor: 'rgba(34, 211, 238, 0.4)',
    skills: [
      { name: 'Java', icon: Coffee },
      { name: 'Python', icon: Braces },
      { name: 'C', icon: FileCode },
      { name: 'C++', icon: Hash },
      { name: 'JavaScript', icon: Braces },
      { name: 'HTML', icon: Code },
      { name: 'CSS', icon: Layers },
    ],
  },
  {
    key: 'frameworks',
    title: 'Frameworks & Libraries',
    shortTitle: 'Frameworks',
    icon: Layers,
    gradient: 'from-purple-500 to-pink-500',
    color: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.4)',
    skills: [
      { name: 'React', icon: Atom },
      { name: 'NumPy', icon: Table2 },
      { name: 'Pandas', icon: Table2 },
      { name: 'OpenCV', icon: Eye },
      { name: 'TensorFlow', icon: Brain },
    ],
  },
  {
    key: 'databases',
    title: 'Databases',
    shortTitle: 'Databases',
    icon: Database,
    gradient: 'from-green-500 to-emerald-600',
    color: '#10b981',
    glowColor: 'rgba(34, 197, 94, 0.4)',
    skills: [
      { name: 'MySQL', icon: Database },
      { name: 'MongoDB', icon: Server },
      { name: 'Firestore', icon: Database },
    ],
  },
  {
    key: 'tools',
    title: 'Developer Tools & Platforms',
    shortTitle: 'Tools',
    icon: Settings,
    gradient: 'from-orange-500 to-amber-500',
    color: '#f59e0b',
    glowColor: 'rgba(249, 115, 22, 0.4)',
    skills: [
      { name: 'Git', icon: GitBranch },
      { name: 'GitHub', icon: Github },
      { name: 'VS Code', icon: Monitor },
      { name: 'Firebase', icon: Server },
      { name: 'Kali Linux', icon: Terminal },
      { name: 'Cloudinary', icon: Server },
      { name: 'MS Excel', icon: Sheet },
    ],
  },
];

// Concentric Orbit Configurations holding all 22 of Manish's skills (Proportioned to fit screen)
const orbits = [
  {
    id: 'inner',
    radius: 150, // fits comfortably inside screen
    duration: 36, // seconds per full rotation
    direction: 'cw' as const,
    skills: [
      { name: 'React', icon: Atom, category: 'Frameworks & Libraries', categoryKey: 'frameworks', color: '#a855f7', glow: 'rgba(168,85,247,0.5)' },
      { name: 'Java', icon: Coffee, category: 'Programming Languages', categoryKey: 'languages', color: '#06b6d4', glow: 'rgba(6,182,212,0.5)' },
      { name: 'Python', icon: Braces, category: 'Programming Languages', categoryKey: 'languages', color: '#06b6d4', glow: 'rgba(6,182,212,0.5)' },
      { name: 'JavaScript', icon: Braces, category: 'Programming Languages', categoryKey: 'languages', color: '#06b6d4', glow: 'rgba(6,182,212,0.5)' },
      { name: 'C++', icon: Hash, category: 'Programming Languages', categoryKey: 'languages', color: '#06b6d4', glow: 'rgba(6,182,212,0.5)' },
    ],
  },
  {
    id: 'middle',
    radius: 260,
    duration: 52,
    direction: 'ccw' as const,
    skills: [
      { name: 'HTML', icon: Code, category: 'Programming Languages', categoryKey: 'languages', color: '#06b6d4', glow: 'rgba(6,182,212,0.5)' },
      { name: 'CSS', icon: Layers, category: 'Programming Languages', categoryKey: 'languages', color: '#06b6d4', glow: 'rgba(6,182,212,0.5)' },
      { name: 'C', icon: FileCode, category: 'Programming Languages', categoryKey: 'languages', color: '#06b6d4', glow: 'rgba(6,182,212,0.5)' },
      { name: 'MySQL', icon: Database, category: 'Databases', categoryKey: 'databases', color: '#10b981', glow: 'rgba(16,185,129,0.5)' },
      { name: 'MongoDB', icon: Server, category: 'Databases', categoryKey: 'databases', color: '#10b981', glow: 'rgba(16,185,129,0.5)' },
      { name: 'OpenCV', icon: Eye, category: 'Frameworks & Libraries', categoryKey: 'frameworks', color: '#a855f7', glow: 'rgba(168,85,247,0.5)' },
      { name: 'NumPy', icon: Table2, category: 'Frameworks & Libraries', categoryKey: 'frameworks', color: '#a855f7', glow: 'rgba(168,85,247,0.5)' },
      { name: 'Pandas', icon: Table2, category: 'Frameworks & Libraries', categoryKey: 'frameworks', color: '#a855f7', glow: 'rgba(168,85,247,0.5)' },
    ],
  },
  {
    id: 'outer',
    radius: 380, // proportioned to fit completely inside viewport
    duration: 68,
    direction: 'cw' as const,
    skills: [
      { name: 'TensorFlow', icon: Brain, category: 'Frameworks & Libraries', categoryKey: 'frameworks', color: '#a855f7', glow: 'rgba(168,85,247,0.5)' },
      { name: 'Firestore', icon: Database, category: 'Databases', categoryKey: 'databases', color: '#10b981', glow: 'rgba(16,185,129,0.5)' },
      { name: 'Git', icon: GitBranch, category: 'Developer Tools & Platforms', categoryKey: 'tools', color: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
      { name: 'GitHub', icon: Github, category: 'Developer Tools & Platforms', categoryKey: 'tools', color: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
      { name: 'VS Code', icon: Monitor, category: 'Developer Tools & Platforms', categoryKey: 'tools', color: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
      { name: 'Firebase', icon: Server, category: 'Developer Tools & Platforms', categoryKey: 'tools', color: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
      { name: 'Kali Linux', icon: Terminal, category: 'Developer Tools & Platforms', categoryKey: 'tools', color: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
      { name: 'Cloudinary', icon: Server, category: 'Developer Tools & Platforms', categoryKey: 'tools', color: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
      { name: 'MS Excel', icon: Sheet, category: 'Developer Tools & Platforms', categoryKey: 'tools', color: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
    ],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
};

const SkillsSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'orbit' | 'grid'>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768 ? 'orbit' : 'grid';
    }
    return 'orbit';
  });
  const [userOverrodeMode, setUserOverrodeMode] = useState<boolean>(false);

  useEffect(() => {
    const handleResize = () => {
      if (!userOverrodeMode && typeof window !== 'undefined') {
        setViewMode(window.innerWidth >= 768 ? 'orbit' : 'grid');
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [userOverrodeMode]);

  return (
    <section id="skills" className="py-10 md:py-14 relative overflow-hidden bg-transparent">
      {/* Background Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.2, 0.7, 0.2],
              scale: [1, 1.4, 1],
            }}
            transition={{
              duration: 2.5 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div 
          className="text-center mb-6 md:mb-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-transparent border border-primary/40 rounded-full text-primary font-medium text-sm mb-4 shadow-glow">
            <Code className="w-4 h-4" />
            Technical Expertise
          </span>
          <h2 className="text-3xl md:text-5xl font-bold mb-3">
            <span className="text-gradient">My Skills</span>
          </h2>
          <motion.div 
            className="w-28 h-1 bg-gradient-to-r from-transparent via-primary to-transparent mx-auto rounded-full mb-4 shadow-[0_0_20px_rgba(139,92,246,0.5)]"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />
          <p className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] text-base md:text-lg max-w-2xl mx-auto font-normal">
            A categorized overview of the technologies and tools I work with.
          </p>
        </motion.div>

        {/* Controls & Filter Bar - Unified Single Row with balanced spacing */}
        <motion.div 
          className="w-full max-w-5xl mx-auto mb-6 md:mb-8 px-3 sm:px-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center justify-center gap-2 sm:gap-3 md:gap-3.5 w-full flex-nowrap overflow-x-auto py-1 scrollbar-none">
            {/* Category Filter Pills - Hidden on Mobile, Visible on Desktop/Tablet */}
            <div className="hidden md:flex items-center gap-2 sm:gap-3 md:gap-3.5 flex-nowrap">
              <button
                onClick={() => setActiveCategory('all')}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all duration-300 backdrop-blur-md border whitespace-nowrap shrink-0 ${
                  activeCategory === 'all'
                    ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 border-purple-400 text-white shadow-[0_0_15px_rgba(168,85,247,0.45)] scale-105'
                    : 'bg-black/50 border-white/15 text-neutral-300 hover:border-white/30 hover:text-white hover:bg-white/5'
                }`}
              >
                All
              </button>
              {skillCategories.map((cat) => {
                const isActive = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setActiveCategory(cat.key)}
                    className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all duration-300 backdrop-blur-md border flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-white shadow-md scale-105'
                        : 'bg-black/50 border-white/15 text-neutral-300 hover:border-white/30 hover:text-white hover:bg-white/5'
                    }`}
                    style={{
                      borderColor: isActive ? cat.color : undefined,
                      backgroundColor: isActive ? `${cat.color}25` : undefined,
                      boxShadow: isActive ? `0 0 16px ${cat.glowColor}` : undefined,
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full inline-block shrink-0 shadow-sm"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.shortTitle}</span>
                  </button>
                );
              })}

              {/* Separator */}
              <div className="w-px h-3.5 bg-white/20 shrink-0 mx-0.5" />
            </div>

            {/* View Mode Toggle - Always visible, cleanly centered on mobile */}
            <div className="flex items-center bg-black/60 border border-white/15 rounded-full p-0.5 backdrop-blur-md shadow-md shrink-0">
              <button
                onClick={() => {
                  setUserOverrodeMode(true);
                  setViewMode('orbit');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                  viewMode === 'orbit'
                    ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 text-white border border-purple-400/50 shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Orbit className="w-3.5 h-3.5" />
                <span>Orbit</span>
              </button>
              <button
                onClick={() => {
                  setUserOverrodeMode(true);
                  setViewMode('grid');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                  viewMode === 'grid'
                    ? 'bg-primary/30 text-white border border-primary/40 shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* ORBIT VIEW: Rotating Round Shape Solar System */}
        <AnimatePresence mode="wait">
          {viewMode === 'orbit' ? (
            <motion.div
              key="orbit-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="relative w-full max-w-5xl mx-auto flex items-center justify-center overflow-visible select-none py-2"
            >
              {/* Responsive Container: Proportioned to fit completely within screen viewport */}
              <div className="relative w-[320px] h-[320px] xs:w-[380px] xs:h-[380px] sm:w-[520px] sm:h-[520px] md:w-[650px] md:h-[650px] lg:w-[750px] lg:h-[750px] xl:w-[840px] xl:h-[840px] flex items-center justify-center">
                <div 
                  className="absolute origin-center transition-transform duration-300 scale-[0.38] xs:scale-[0.45] sm:scale-[0.62] md:scale-[0.77] lg:scale-[0.89] xl:scale-100 flex items-center justify-center"
                  style={{ width: '840px', height: '840px' }}
                >
                  {/* Outer Ambient Glow radiating from center matching background lights */}
                  <div 
                    className="absolute w-[680px] h-[680px] rounded-full pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle, rgba(168, 85, 247, 0.16) 0%, rgba(236, 72, 153, 0.08) 40%, rgba(6, 182, 212, 0.04) 65%, transparent 75%)',
                      filter: 'blur(45px)',
                    }}
                  />

                  {/* Concentric Orbit Circles & Rotating Chips */}
                  {orbits.map((orbit) => {
                    const diameter = orbit.radius * 2;
                    const isCW = orbit.direction === 'cw';
                    const orbitAnim = isCW ? 'orbit-spin-cw' : 'orbit-spin-ccw';
                    const counterAnim = isCW ? 'orbit-spin-ccw' : 'orbit-spin-cw';

                    return (
                      <React.Fragment key={orbit.id}>
                        {/* Static Subtle Dashed Orbital Track Line */}
                        <div
                          className="absolute rounded-full border border-dashed border-purple-500/20 pointer-events-none"
                          style={{
                            width: `${diameter}px`,
                            height: `${diameter}px`,
                          }}
                        />

                        {/* Orbit Rotating Container */}
                        <div
                          className="absolute rounded-full"
                          style={{
                            width: `${diameter}px`,
                            height: `${diameter}px`,
                            animation: `${orbitAnim} ${orbit.duration}s linear infinite`,
                            animationPlayState: Boolean(hoveredSkill) ? 'paused' : 'running',
                          }}
                        >
                          {/* Skill Chips Placed Along Orbit Circumference */}
                          {orbit.skills.map((skill, index) => {
                            const angleStep = 360 / orbit.skills.length;
                            const angle = index * angleStep;
                            const rad = (angle - 90) * (Math.PI / 180);
                            const x = 50 + 50 * Math.cos(rad);
                            const y = 50 + 50 * Math.sin(rad);

                            const isHighlighted = activeCategory === 'all' || activeCategory === skill.categoryKey;
                            const isThisHovered = hoveredSkill === skill.name;
                            const IconComponent = skill.icon;

                            return (
                              <div
                                key={skill.name}
                                className="absolute pointer-events-auto"
                                style={{
                                  left: `${x}%`,
                                  top: `${y}%`,
                                  transform: 'translate(-50%, -50%)',
                                }}
                              >
                                {/* Counter-Rotating Wrapper keeps text and icon perfectly upright */}
                                <div
                                  style={{
                                    animation: `${counterAnim} ${orbit.duration}s linear infinite`,
                                    animationPlayState: Boolean(hoveredSkill) ? 'paused' : 'running',
                                  }}
                                >
                                  <div
                                    onMouseEnter={() => setHoveredSkill(skill.name)}
                                    onMouseLeave={() => setHoveredSkill(null)}
                                    className={`group relative flex items-center gap-2 px-3.5 py-1.5 rounded-full transition-all duration-300 cursor-pointer backdrop-blur-md shadow-lg ${
                                      isHighlighted
                                        ? 'bg-[#0b0c14]/90 border border-white/20 hover:border-amber-400'
                                        : 'bg-[#0b0c14]/40 border border-white/10 opacity-35 hover:opacity-90'
                                    } ${
                                      isThisHovered
                                        ? 'scale-120 z-50 shadow-[0_0_25px_rgba(245,158,11,0.6)] border-amber-400 bg-[#121422]'
                                        : 'hover:scale-115'
                                    }`}
                                    style={{
                                      boxShadow: isThisHovered
                                        ? `0 0 25px ${skill.glow}`
                                        : isHighlighted && activeCategory !== 'all'
                                        ? `0 0 15px ${skill.glow}`
                                        : undefined,
                                      borderColor: (isHighlighted && activeCategory !== 'all') || isThisHovered
                                        ? skill.color
                                        : undefined,
                                    }}
                                  >
                                    {/* Icon */}
                                    <IconComponent 
                                      className="w-4 h-4 transition-transform duration-300 group-hover:scale-110 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
                                      style={{ color: skill.color }}
                                    />

                                    {/* Skill Name */}
                                    <span className="font-mono text-xs sm:text-sm font-medium text-neutral-200 group-hover:text-white tracking-wide whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                                      {skill.name}
                                    </span>

                                    {/* Tooltip on Hover showing Category */}
                                    {isThisHovered && (
                                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-black/95 border border-amber-400/40 rounded-lg text-[10px] text-amber-200 whitespace-nowrap shadow-xl pointer-events-none z-50">
                                        {skill.category}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </React.Fragment>
                    );
                  })}

                  {/* Center Glass Orb: "Skills" (Matching purple/magenta background theme) */}
                  <div
                    onClick={() => setActiveCategory('all')}
                    title="Click to show all skills"
                    className="relative z-20 w-28 h-28 md:w-32 md:h-32 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 group border border-purple-500/40 hover:border-fuchsia-400/80 backdrop-blur-xl"
                    style={{
                      background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, rgba(15, 6, 26, 0.7) 75%)',
                      boxShadow: '0 0 35px rgba(168, 85, 247, 0.35), 0 0 65px rgba(217, 70, 239, 0.2), inset 0 0 25px rgba(168, 85, 247, 0.18)',
                      animation: 'pulse-center-glow 4s ease-in-out infinite',
                    }}
                  >
                    {/* Center Text matching background neon purple/pink colors */}
                    <span className="font-serif italic text-2xl md:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-fuchsia-200 to-pink-300 tracking-wide drop-shadow-[0_2px_15px_rgba(168,85,247,0.7)] select-none">
                      Skills
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* GRID VIEW: The Original 4 Categorized Cards */
            <motion.div
              key="grid-view"
              className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, scale: 0.95 }}
            >
              {skillCategories
                .filter((category) => activeCategory === 'all' || activeCategory === category.key)
                .map((category) => (
                <motion.div
                  key={category.title}
                  className="group relative"
                  variants={cardVariants}
                >
                  <div 
                    className="absolute -inset-0.5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl pointer-events-none"
                    style={{ background: category.glowColor }}
                  />
                  
                  <div className="relative h-full bg-transparent hover:bg-white/[0.04] rounded-3xl p-6 transition-all duration-300 group-hover:shadow-2xl">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-3xl"
                      style={{
                        padding: "1.5px",
                        background:
                          "conic-gradient(from var(--angle, 0deg), #ff4d00, #ff4500, #ffcc00, #00ff88, #00cfff, #a855f7, #ff0080, #ff4d00)",
                        WebkitMask:
                          "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                        WebkitMaskComposite: "xor",
                        maskComposite: "exclude",
                        animation: "spin-border 3s linear infinite",
                      }}
                    />
                    
                    <div className="flex items-center gap-3 mb-5">
                      <motion.div 
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${category.gradient} p-0.5 shadow-lg`}
                        style={{ boxShadow: `0 0 25px ${category.glowColor}` }}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="w-full h-full bg-black/40 rounded-[14px] flex items-center justify-center">
                          <category.icon className="w-6 h-6 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]" />
                        </div>
                      </motion.div>
                      <h3 className="text-xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                        {category.title}
                      </h3>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {category.skills.map((skill) => (
                        <div
                          key={skill.name}
                          className="group/chip flex items-center gap-2 px-3 py-2 bg-transparent hover:bg-white/10 border-[1.5px] border-white/60 hover:border-white rounded-xl text-sm font-medium text-white transition-all duration-300 hover:scale-105 shadow-sm"
                        >
                          <skill.icon className="w-4 h-4 text-glow-cyan group-hover/chip:text-primary transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                          <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">{skill.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Orbit Keyframes and Pulsing Animation */}
      <style>{`
        @keyframes orbit-spin-cw {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes orbit-spin-ccw {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(-360deg);
          }
        }

        @keyframes pulse-center-glow {
          0%, 100% {
            box-shadow: 0 0 35px rgba(168, 85, 247, 0.4), 0 0 65px rgba(236, 72, 153, 0.25), inset 0 0 20px rgba(168, 85, 247, 0.2);
          }
          50% {
            box-shadow: 0 0 55px rgba(168, 85, 247, 0.65), 0 0 95px rgba(236, 72, 153, 0.4), inset 0 0 35px rgba(168, 85, 247, 0.35);
          }
        }

        @property --angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }

        @keyframes spin-border {
          to { --angle: 360deg; }
        }
      `}</style>
    </section>
  );
};

export default SkillsSection;