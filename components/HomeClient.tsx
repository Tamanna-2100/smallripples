"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";

type Pose = "walk-1" | "walk-2" | "sit" | "dance-1" | "dance-2";

export function HomeClient() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });

  // 1. Stepped stop-motion frame timer (runs at ~6 fps for authentic hand-drawn feel)
  const [animFrame, setAnimFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setAnimFrame((prev) => (prev + 1) % 4);
    }, 160);
    return () => clearInterval(timer);
  }, []);

  // 2. Camera translation (stepped slide)
  const cameraX = useTransform(scrollYProgress, (progress) => {
    if (progress < 0.33) {
      return "0vw";
    } else if (progress < 0.66) {
      const t = (progress - 0.33) / 0.33;
      const step = Math.floor(t * 10) / 10;
      return `-${step * 100}vw`;
    } else {
      const t = (progress - 0.66) / 0.34;
      const step = Math.floor(t * 10) / 10;
      return `-${100 + step * 100}vw`;
    }
  });

  // 3. Character X positioning (stepped walk)
  const charX = useTransform(scrollYProgress, (progress) => {
    if (progress < 0.33) {
      const t = progress / 0.33;
      const step = Math.floor(t * 16) / 16;
      return `${-12 + step * 44}vw`; // Walks into Scene 1
    } else if (progress < 0.66) {
      const t = (progress - 0.33) / 0.33;
      const step = Math.floor(t * 10) / 10;
      return `${32 + step * 18}vw`; // Walks into position in Scene 2
    } else {
      return "50vw"; // Centered in Scene 3
    }
  });

  // 4. Character Y offset for dancing / walking vertical bob
  const charY = useTransform(scrollYProgress, (progress) => {
    if (progress >= 0.82) {
      // Stepped dancing hop
      const step = Math.floor(progress * 28);
      return (step % 2 === 0) ? "-24px" : "0px";
    }
    // Subtle walking bounce
    const step = Math.floor(progress * 48);
    return (progress < 0.66 && step % 2 === 0) ? "-4px" : "0px";
  });

  // 5. Discrete stepped rotation and vertical offset for stop-motion wobble
  const charRotate = useTransform(scrollYProgress, (p) => {
    const step = Math.floor(p * 36);
    return (step % 3 === 0) ? -2.5 : (step % 3 === 1) ? 2.5 : 0;
  });

  // 6. Background Parallax speeds
  const bgCloudsX = useTransform(scrollYProgress, (p) => `-${p * 25}vw`);
  const bgMountainsX = useTransform(scrollYProgress, (p) => `-${p * 55}vw`);

  const [activePose, setActivePose] = useState<Pose>("walk-1");
  const [activePage, setActivePage] = useState<number>(1);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const [showCards, setShowCards] = useState(false);

  // Monitor layout stages
  useEffect(() => {
    return scrollYProgress.on("change", (val) => {
      setIsAtEnd(val >= 0.96);

      if (val < 0.33) {
        setActivePage(1);
        const steps = Math.floor(val * 48);
        setActivePose(steps % 2 === 0 ? "walk-1" : "walk-2");
      } else if (val < 0.66) {
        setActivePage(2);
        if (val < 0.58) {
          const steps = Math.floor(val * 48);
          setActivePose(steps % 2 === 0 ? "walk-1" : "walk-2");
        } else {
          setActivePose("sit");
        }
      } else {
        setActivePage(3);
        const steps = Math.floor(val * 24);
        setActivePose(steps % 2 === 0 ? "dance-1" : "dance-2");
      }
    });
  }, [scrollYProgress]);

  // Trigger fanned cards popout after bag reaches character's hands
  useEffect(() => {
    if (isAtEnd) {
      const timer = setTimeout(() => {
        setShowCards(true);
      }, 700);
      return () => clearTimeout(timer);
    } else {
      setShowCards(false);
    }
  }, [isAtEnd]);

  return (
    <div ref={containerRef} className="relative h-[300vh] w-full bg-[#FAF8F5]">
      {/* CSS Stop-motion & Ghibli Watercolor Overlays */}
      <style jsx global>{`
        .wobble-filter {
          filter: url(#sketch-wobble);
        }
        .watercolor-sky {
          background: linear-gradient(180deg, #d3e4ff 0%, #f5e9d9 65%, #fffaf3 100%);
        }
        .watercolor-tree {
          background: radial-gradient(circle at 40% 40%, rgba(93, 149, 114, 0.95), rgba(46, 99, 65, 0.9));
        }
        .wooden-plank {
          background-color: #d7b58c;
          background-image: repeating-linear-gradient(90deg, transparent, transparent 15px, rgba(95, 66, 33, 0.08) 15px, rgba(95, 66, 33, 0.08) 16px);
        }
      `}</style>

      {/* SVG Hand-Sketched Stop-Motion Filter */}
      <svg className="hidden">
        <defs>
          <filter id="sketch-wobble">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04"
              numOctaves="2"
              seed={animFrame}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="3.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* FIXED VIEWPORT CONTAINER */}
      <div className="sticky top-0 left-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        
        {/* PARALLAX WATERCOLOR BACKGROUND LAYERS */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden watercolor-sky">
          
          {/* Mountains */}
          <motion.div
            style={{ x: bgMountainsX }}
            className="absolute bottom-28 left-0 flex w-[300vw] h-60 opacity-40 wobble-filter"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <svg key={i} className="w-[50vw] h-full fill-emerald-800/10 shrink-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0,100 Q25,30 50,60 T100,100 Z" />
              </svg>
            ))}
          </motion.div>

          {/* Ghibli-style wiggling clouds */}
          <motion.div
            style={{ x: bgCloudsX }}
            className="absolute top-20 left-0 flex w-[300vw] gap-44 opacity-80"
          >
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="w-40 h-16 bg-[#FFFDF9]/90 rounded-[50px] wobble-filter shadow-sm border border-amber-800/5 shrink-0 relative flex items-center justify-center"
                style={{
                  transform: `rotate(${i % 2 === 0 ? 1 : -1}deg)`,
                  animation: `clay-vibrate 0.8s ease-in-out infinite alternate`,
                  animationDelay: `${i * 0.1}s`
                }}
              >
                <div className="absolute -top-3 w-16 h-16 bg-[#FFFDF9]/90 rounded-full" />
                <div className="absolute -right-3 w-12 h-12 bg-[#FFFDF9]/90 rounded-full" />
              </div>
            ))}
          </motion.div>
        </div>

        {/* 300vw SCENIC TIMELINE PORT */}
        <motion.div
          style={{ x: cameraX }}
          className="relative flex w-[300vw] h-full z-10"
        >
          {/* ================================================================= */}
          {/* SCENE 1: Direct Community Action (0vw to 100vw) */}
          {/* ================================================================= */}
          <section className="relative w-[100vw] h-full flex items-center px-12 sm:px-24">
            <div className="max-w-md bg-[#fffdf9]/95 border-3 border-amber-900/70 p-7 rounded-[32px] shadow-[4px_6px_0_0_rgba(132,88,40,0.18)] wobble-filter bg-[radial-gradient(#8a6a43_0.5px,transparent_0.5px)] [background-size:16px_16px]">
              <span className="text-xs uppercase tracking-wider text-amber-800/60 font-bold">Diary Page 1</span>
              <h2 className="font-serif text-3xl text-amber-900 mt-1">Direct Community Action</h2>
              <p className="mt-3 text-sm text-amber-950/85 leading-relaxed font-medium">
                Browse our curated directory of verified, grassroots non-profits. When you click their cards, you connect directly to their official checkouts to donate resources or volunteer.
              </p>
              <div className="mt-4 flex gap-2">
                <span className="text-[11px] bg-emerald-100 text-emerald-950 font-bold border border-emerald-900/20 px-2 py-0.5 rounded-md wobble-filter">Direct Links Only</span>
                <span className="text-[11px] bg-rose-100 text-rose-950 font-bold border border-rose-900/20 px-2 py-0.5 rounded-md wobble-filter">No Middleman Fees</span>
              </div>
            </div>

            {/* Cozy wood food stall tent & watercolor tree */}
            <div className="absolute right-[8vw] bottom-28 flex items-end gap-1">
              
              {/* Detailed watercolor tree */}
              <div className="w-44 h-64 relative -mr-10 z-10 wobble-filter">
                {/* foliage */}
                <div className="absolute top-0 left-0 w-44 h-44 rounded-[80px] watercolor-tree border-3 border-emerald-950/30 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-emerald-500/10 border border-emerald-900/10" />
                </div>
                {/* trunk */}
                <div className="absolute bottom-0 left-[82px] w-5 h-28 bg-[#8a5d3b] border-2.5 border-amber-950 rounded-b-md" />
              </div>

              {/* Wooden food shelter stall */}
              <div className="w-56 h-48 border-3 border-amber-950 bg-[#fffdf4] rounded-t-[36px] relative flex flex-col justify-end p-2 wobble-filter shadow-lg">
                <div className="absolute inset-0 rounded-t-[36px] bg-[linear-gradient(to_bottom,rgba(255,255,255,0.4),transparent)] pointer-events-none" />
                {/* Stripy roof */}
                <div className="absolute -top-4 left-0 right-0 h-7 bg-rose-500 border-3 border-amber-950 rounded-full flex overflow-hidden">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className={`w-1/6 h-full ${idx % 2 === 0 ? "bg-rose-500" : "bg-cream-100 border-x border-amber-950"}`} />
                  ))}
                </div>
                
                {/* Stall details */}
                <div className="h-28 w-full border-t-3 border-amber-950 flex flex-col justify-between pt-2">
                  <span className="text-center font-serif text-sm font-extrabold text-amber-950 tracking-wide uppercase">Community Kitchen</span>
                  
                  {/* Steaming pot */}
                  <div className="relative w-16 h-12 bg-stone-300 border-2.5 border-amber-950 rounded-b-xl mx-auto flex items-center justify-center shadow-inner">
                    <div className="absolute -top-1 w-20 h-2 bg-stone-400 border border-amber-950 rounded-full" />
                    <span className="text-xl">🍲</span>
                    
                    {/* Animated steam */}
                    <div className="absolute -top-6 flex gap-1 animate-pulse">
                      <span className="text-xs text-stone-400/80 font-bold select-none">~</span>
                      <span className="text-xs text-stone-400/80 font-bold select-none translate-y-1">~</span>
                      <span className="text-xs text-stone-400/80 font-bold select-none">~</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Waiting anime-style wiggling characters */}
              <div className="flex gap-1.5 items-end mb-1">
                {[1, 2].map((num) => (
                  <div
                    key={num}
                    className="w-10 h-20 rounded-[24px] border-2.5 border-amber-950 bg-[#FEEACD] flex flex-col items-center justify-between p-1.5 wobble-filter"
                    style={{ animationDelay: `${num * 0.18}s` }}
                  >
                    {/* face head */}
                    <div className="w-5 h-5 rounded-full bg-rose-100 border-2 border-amber-950 relative flex items-center justify-center">
                      <div className="w-1 h-1 rounded-full bg-stone-900" />
                    </div>
                    {/* shirt */}
                    <div className={`w-full h-11 rounded-b-full border-t-2 border-amber-950 ${num % 2 === 0 ? "bg-teal-500/70" : "bg-orange-400/70"}`} />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* SCENE 2: The Digital Bridge (100vw to 200vw) */}
          {/* ================================================================= */}
          <section className="relative w-[100vw] h-full flex items-center justify-end px-12 sm:px-24">
            {/* Sunbeam gradient backdrop overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(253,220,92,0.12),transparent_45%)] pointer-events-none" />

            <div className="max-w-md bg-[#fffdf9]/95 border-3 border-amber-900/70 p-7 rounded-[32px] shadow-[4px_6px_0_0_rgba(132,88,40,0.18)] wobble-filter bg-[radial-gradient(#8a6a43_0.5px,transparent_0.5px)] [background-size:16px_16px]" style={{ animationDelay: "0.15s" }}>
              <span className="text-xs uppercase tracking-wider text-amber-800/60 font-bold">Diary Page 2</span>
              <h2 className="font-serif text-3xl text-amber-900 mt-1">The Digital Bridge</h2>
              <p className="mt-3 text-sm text-amber-950/85 leading-relaxed font-medium">
                Snap a photo or download your official receipt. Uploading it connects your profile to your deed. Every submission queue is verified manually by the master account.
              </p>
            </div>

            {/* Cozy room window, wood desk, glowing screen */}
            <div className="absolute left-[6vw] bottom-28 flex items-end gap-6">
              
              {/* Circular anime window with sunbeams */}
              <div className="absolute -top-36 left-12 w-32 h-32 rounded-full border-3 border-amber-950 bg-sky-200/50 overflow-hidden shadow-inner wobble-filter">
                {/* cross girders */}
                <div className="absolute inset-0 flex items-center"><div className="w-full h-1 bg-amber-950" /></div>
                <div className="absolute inset-0 flex justify-center"><div className="w-1 h-full bg-amber-950" /></div>
                <div className="absolute bottom-0 w-full h-8 bg-emerald-600/20" />
              </div>

              {/* Cozy wooden writing desk */}
              <div className="w-64 h-32 border-3 border-amber-950 wooden-plank rounded-[24px] relative p-3 flex justify-between items-start wobble-filter shadow-lg">
                {/* Drawers */}
                <div className="absolute bottom-2 left-3 w-12 h-8 border-2 border-amber-950 rounded-md bg-amber-800/35 flex items-center justify-center">
                  <div className="w-3 h-1.5 bg-amber-950 rounded-full" />
                </div>
                <div className="absolute bottom-2 right-3 w-12 h-8 border-2 border-amber-950 rounded-md bg-amber-800/35 flex items-center justify-center">
                  <div className="w-3 h-1.5 bg-amber-950 rounded-full" />
                </div>

                {/* Detailed wiggling laptop with glowing screen */}
                <div className="w-24 h-20 border-3 border-amber-950 bg-stone-100 rounded-md relative flex items-center justify-center wobble-filter shadow-inner" style={{ animationDelay: "0.25s" }}>
                  <div className="w-18 h-14 border border-amber-800/40 bg-sky-100 rounded flex flex-col justify-between p-1.5 shadow-[0_0_15px_rgba(235,245,255,0.7)]">
                    <span className="text-[7px] font-bold text-sky-900 border-b border-sky-200 pb-0.5">SMALLRIPPLES</span>
                    <div className="w-full h-6 bg-white border border-sky-200 rounded-[3px] text-[5px] text-emerald-800 flex items-center justify-center font-bold font-mono">
                      UPLOAD [✓]
                    </div>
                  </div>
                  {/* keyboard base */}
                  <div className="absolute -bottom-1.5 w-28 h-2 bg-stone-300 border-3 border-amber-950 rounded-full translate-y-1" />
                </div>

                {/* Cup of steaming tea */}
                <div className="w-8 h-8 bg-rose-200 border-2.5 border-amber-950 rounded-b-md relative flex items-center justify-center wobble-filter" style={{ animationDelay: "0.4s" }}>
                  <div className="absolute top-1 -right-2.5 w-3.5 h-3.5 border-2.5 border-amber-950 rounded-full" />
                  <span className="text-xs">🍵</span>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* SCENE 3: The Magical Return (200vw to 300vw) */}
          {/* ================================================================= */}
          <section className="relative w-[100vw] h-full flex items-center px-12 sm:px-24">
            <div className="max-w-md bg-[#fffdf9]/95 border-3 border-amber-900/70 p-7 rounded-[32px] shadow-[4px_6px_0_0_rgba(132,88,40,0.18)] wobble-filter bg-[radial-gradient(#8a6a43_0.5px,transparent_0.5px)] [background-size:16px_16px]" style={{ animationDelay: "0.2s" }}>
              <span className="text-xs uppercase tracking-wider text-amber-800/60 font-bold">Diary Page 3</span>
              <h2 className="font-serif text-3xl text-amber-900 mt-1">The Magical Return</h2>
              <p className="mt-3 text-sm text-amber-950/85 leading-relaxed font-medium">
                Approval unlocks your cozy digital goodie bag! Claim illustrated art books, handmade recipe cards, and community badges to print or collect.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link href="/browse-ngos" className="marker-tab font-serif text-sm px-6 py-2.5 shadow-[2px_3px_0_0_rgba(132,88,40,0.12)]">
                  Explore NGOs
                </Link>
                <Link href="/auth" className="marker-tab font-serif text-sm px-6 py-2.5 !bg-amber-100 hover:!bg-amber-200 border-2 border-amber-800/50 text-amber-900">
                  Register Account
                </Link>
              </div>
            </div>

            {/* Glowing goodie bag package */}
            <div className="absolute right-[10vw] bottom-28 flex flex-col items-center">
              {/* Background glowing sparkles */}
              <div className="absolute inset-0 w-44 h-44 -translate-y-6 flex items-center justify-center pointer-events-none opacity-40">
                <div className="absolute w-24 h-24 bg-amber-300/40 rounded-full blur-xl animate-pulse" />
                <div className="absolute w-36 h-36 bg-amber-200/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: "0.8s" }} />
              </div>

              {/* Handcrafted gift pouch with tie string */}
              <motion.div
                animate={isAtEnd ? {
                  x: "-28vw",
                  y: "30px",
                  scale: 0.75,
                  rotate: 0
                } : {
                  x: "0vw",
                  y: "0px",
                  scale: 1,
                  rotate: [2, -2, 2]
                }}
                transition={isAtEnd ? {
                  type: "spring",
                  stiffness: 120,
                  damping: 18,
                } : {
                  rotate: {
                    repeat: Infinity,
                    duration: 2.5,
                    ease: "easeInOut"
                  },
                  x: { type: "spring" },
                  y: { type: "spring" }
                }}
                className="w-36 h-44 bg-[#FFE9C8] border-3.5 border-amber-950 rounded-[32px] relative flex flex-col items-center justify-between p-4 wobble-filter shadow-2xl z-40"
              >
                {/* Pop-up Cards fanning out */}
                <AnimatePresence>
                  {showCards && (
                    <>
                      {/* Card 1: Story Card */}
                      <motion.div
                        initial={{ opacity: 0, y: 0, scale: 0.2, rotate: 0 }}
                        animate={{ opacity: 1, y: -160, x: -90, scale: 1.0, rotate: -8 }}
                        exit={{ opacity: 0, y: 0, scale: 0.2, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="absolute w-28 h-36 bg-[#FFFDF5] border-2 border-emerald-800 rounded-xl p-2 shadow-lg wobble-filter text-[10px] text-emerald-950 flex flex-col justify-between"
                      >
                        <div className="border-b border-emerald-800/25 pb-1 font-bold flex justify-between">
                          <span>📖 Story</span>
                          <span>🌿</span>
                        </div>
                        <p className="font-serif leading-tight mt-1 text-[9px] text-emerald-900/80">
                          "A quiet forest path where community seeds are sown."
                        </p>
                        <div className="bg-emerald-100 text-center font-bold py-0.5 rounded text-[8px]">
                          Read Diary
                        </div>
                      </motion.div>

                      {/* Card 2: Recipe Card */}
                      <motion.div
                        initial={{ opacity: 0, y: 0, scale: 0.2, rotate: 0 }}
                        animate={{ opacity: 1, y: -190, x: 0, scale: 1.05, rotate: 0 }}
                        exit={{ opacity: 0, y: 0, scale: 0.2, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.15 }}
                        className="absolute w-28 h-36 bg-[#FFFDF5] border-2 border-amber-800 rounded-xl p-2 shadow-lg wobble-filter text-[10px] text-amber-950 flex flex-col justify-between z-10"
                      >
                        <div className="border-b border-amber-800/25 pb-1 font-bold flex justify-between">
                          <span>🍲 Recipe</span>
                          <span>🥕</span>
                        </div>
                        <p className="font-serif leading-tight mt-1 text-[9px] text-amber-900/80">
                          "Autumn squash, root vegetables, & local garden herbs."
                        </p>
                        <div className="bg-amber-100 text-center font-bold py-0.5 rounded text-[8px]">
                          Cook Warmth
                        </div>
                      </motion.div>

                      {/* Card 3: Supporter Badge */}
                      <motion.div
                        initial={{ opacity: 0, y: 0, scale: 0.2, rotate: 0 }}
                        animate={{ opacity: 1, y: -160, x: 90, scale: 1.0, rotate: 8 }}
                        exit={{ opacity: 0, y: 0, scale: 0.2, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
                        className="absolute w-28 h-36 bg-[#FFFDF5] border-2 border-blue-800 rounded-xl p-2 shadow-lg wobble-filter text-[10px] text-blue-950 flex flex-col justify-between"
                      >
                        <div className="border-b border-blue-800/25 pb-1 font-bold flex justify-between">
                          <span>🏅 Badge</span>
                          <span>🌟</span>
                        </div>
                        <p className="font-serif leading-tight mt-1 text-[9px] text-blue-900/80">
                          "Certified small-web builder & active supporter."
                        </p>
                        <div className="bg-blue-100 text-center font-bold py-0.5 rounded text-[8px]">
                          Verified
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>

                {/* Decorative tied ribbon loop */}
                <div className="absolute -top-5 w-10 h-10 border-3 border-amber-950 rounded-full bg-[#fca5a5]" />
                <div className="absolute -top-3 w-8 h-4 bg-[#fca5a5] border-y-3 border-x-2 border-amber-950 rounded-md" />

                <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-950 bg-amber-200 border-2 border-amber-950 px-2.5 py-0.5 rounded-full mt-2 wobble-filter">
                  Goodie Bag
                </span>

                <span className="text-4xl filter drop-shadow">🎁</span>

                {/* stamp icon */}
                <div className="w-8 h-8 rounded-full border border-dashed border-amber-800/40 flex items-center justify-center font-serif text-[10px] text-amber-800/60 font-bold rotate-12">
                  GOODS
                </div>
              </motion.div>
            </div>
          </section>
        </motion.div>

        {/* ANIME CHARACTER ILLUSTRATION LAYER */}
        <motion.div
          style={{ x: charX, y: charY }}
          className="absolute bottom-28 left-0 z-20 pointer-events-none"
        >
          <motion.div
            style={{ rotate: charRotate }}
            className="w-28 h-40 flex flex-col items-center justify-end relative"
          >
            {/* Steamed soup bowl (Scene 1) */}
            {activePose.startsWith("walk") && activePage === 1 && (
              <div className="absolute -left-6 top-16 z-20 w-10 h-7 bg-orange-200 border-2.5 border-amber-950 rounded-b-md wobble-filter flex items-center justify-center shadow-sm">
                <span className="text-[10px] -translate-y-0.5">🍲</span>
              </div>
            )}

            {/* Sparkle sparks (Scene 3 Happy Dance) */}
            {activePose.startsWith("dance") && (
              <div className="absolute -top-16 flex gap-8 z-30">
                <span className="text-xl animate-bounce">✨</span>
                <span className="text-xl animate-bounce" style={{ animationDelay: "0.2s" }}>❤️</span>
                <span className="text-xl animate-bounce" style={{ animationDelay: "0.4s" }}>✨</span>
              </div>
            )}

            {/* DETAILED ANIME CHARACTER SPRITE */}
            <div className="w-18 h-18 rounded-[24px] bg-rose-100 border-3 border-amber-950 flex flex-col items-center justify-end relative shadow-md wobble-filter">
              
              {/* Detailed fluffy anime hair */}
              <div className="absolute -top-3 -inset-x-1.5 h-10 flex flex-col items-center">
                {/* front bangs */}
                <div className="w-20 h-5 bg-[#8a5d3b] border-t-3 border-x-3 border-amber-950 rounded-t-xl relative flex justify-between px-2">
                  <div className="w-3 h-4 bg-[#8a5d3b] border-r-3 border-b-3 border-amber-950 rounded-br-md transform rotate-12" />
                  <div className="w-3 h-4 bg-[#8a5d3b] border-l-3 border-b-3 border-amber-950 rounded-bl-md transform -rotate-12" />
                </div>
                {/* back hair tufts */}
                <div className="absolute -top-1 -left-2 w-4 h-8 bg-[#8a5d3b] border-2.5 border-amber-950 rounded-full rotate-45" />
                <div className="absolute -top-1 -right-2 w-4 h-8 bg-[#8a5d3b] border-2.5 border-amber-950 rounded-full -rotate-45" />
              </div>

              {/* Eyes & smile */}
              <div className="w-full flex flex-col items-center mb-2 z-10">
                <div className="flex gap-4 mb-1">
                  {/* Anime dot eyes with highlight eyebrows */}
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-stone-900 flex items-start justify-start p-0.5"><div className="w-1 h-1 rounded-full bg-white" /></div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-stone-900 flex items-start justify-start p-0.5"><div className="w-1 h-1 rounded-full bg-white" /></div>
                  </div>
                </div>
                {/* smiling mouth */}
                <div className="w-5 h-2 border-b-2.5 border-stone-900 rounded-b-full bg-transparent" />
              </div>

              {/* Rosy cheeks */}
              <div className="absolute bottom-5 left-3 w-2 h-1 bg-rose-400/50 rounded-full blur-[0.5px]" />
              <div className="absolute bottom-5 right-3 w-2 h-1 bg-rose-400/50 rounded-full blur-[0.5px]" />

              {/* Detailed red Ghibli scarf */}
              <div className="absolute -bottom-1 w-20 h-4 bg-rose-500 border-3 border-amber-950 rounded-full z-15 shadow-sm">
                {/* scarf tail hanging */}
                <div className="absolute -bottom-4 right-2 w-3.5 h-5 bg-rose-500 border-x-3 border-b-3 border-amber-950 rounded-b-md" />
              </div>
            </div>

            {/* Cozy jacket body */}
            <div className="w-22 h-18 bg-[#7CA3E6] border-3 border-amber-950 rounded-[28px] relative -mt-1.5 flex items-center justify-center shadow-md wobble-filter" style={{ animationDelay: "0.1s" }}>
              {/* Backpack details */}
              <div className="absolute -left-2 top-2 w-4 h-12 bg-amber-800 border-2.5 border-amber-950 rounded-l-md" />
              <div className="absolute -right-2 top-2 w-4 h-12 bg-amber-800 border-2.5 border-amber-950 rounded-r-md" />

              {/* Arms */}
              {activePose.startsWith("dance") ? (
                <>
                  <div className="absolute -left-4 top-0 w-6 h-12 border-3 border-amber-950 bg-rose-100 rounded-full rotate-45 origin-bottom wobble-filter" />
                  <div className="absolute -right-4 top-0 w-6 h-12 border-3 border-amber-950 bg-rose-100 rounded-full -rotate-45 origin-bottom wobble-filter" />
                </>
              ) : activePose === "sit" ? (
                <>
                  <div className="absolute left-3 top-3 w-10 h-5 border-3 border-amber-950 bg-rose-100 rounded-full wobble-filter" />
                </>
              ) : (
                <>
                  <div className="absolute -left-2.5 top-3.5 w-5 h-10 border-3 border-amber-950 bg-rose-100 rounded-full wobble-filter" />
                  <div className="absolute -right-2.5 top-3.5 w-5 h-10 border-3 border-amber-950 bg-rose-100 rounded-full wobble-filter" />
                </>
              )}
            </div>

            {/* Stepped boots legs */}
            <div className="flex gap-4 justify-center w-full h-9 -mt-1.5 relative z-10">
              {activePose === "walk-1" ? (
                <>
                  <div className="w-4.5 h-9 bg-amber-950/75 border-2.5 border-amber-950 rounded-full -rotate-15 transform origin-top wobble-filter" />
                  <div className="w-4.5 h-9 bg-amber-950/75 border-2.5 border-amber-950 rounded-full rotate-15 transform origin-top translate-y-1.5 wobble-filter" />
                </>
              ) : activePose === "walk-2" ? (
                <>
                  <div className="w-4.5 h-9 bg-amber-950/75 border-2.5 border-amber-950 rounded-full rotate-15 transform origin-top translate-y-1.5 wobble-filter" />
                  <div className="w-4.5 h-9 bg-amber-950/75 border-2.5 border-amber-950 rounded-full -rotate-15 transform origin-top wobble-filter" />
                </>
              ) : activePose === "sit" ? (
                <>
                  {/* Sitting legs */}
                  <div className="w-10 h-4.5 bg-amber-950/75 border-2.5 border-amber-950 rounded-full rotate-90 transform translate-x-2 -translate-y-2.5 wobble-filter" />
                </>
              ) : (
                <>
                  {/* Jump legs */}
                  <div className="w-4.5 h-7 bg-amber-950/75 border-2.5 border-amber-950 rounded-full rotate-20 transform translate-y-1 wobble-filter" />
                  <div className="w-4.5 h-7 bg-amber-950/75 border-2.5 border-amber-950 rounded-full -rotate-20 transform translate-y-1 wobble-filter" />
                </>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* BOTTOM FLOOR BOARD LAYER */}
        <div className="absolute bottom-0 left-0 w-[300vw] h-28 border-t-4 border-amber-950 bg-[#e6ce9e] z-20 flex flex-col justify-end p-4">
          <div className="absolute top-1 left-0 right-0 h-4 bg-emerald-800/10" />
        </div>

        {/* FOOTER DIARY CONTROLS & PAGE INDICATOR */}
        <div className="w-full px-6 py-4 flex items-center justify-between z-30 bg-transparent pointer-events-none">
          <div className="bg-[#fffdf9] border-3 border-amber-950 px-4 py-2.5 rounded-[22px] shadow-md wobble-filter pointer-events-auto">
            <span className="font-serif text-sm text-amber-950 font-bold">
              Storybook Page {activePage} of 3
            </span>
            <span className="text-xs text-amber-950/70 ml-2 border-l-2 border-amber-800/20 pl-2">
              {activePage === 1 && "Direct community actions"}
              {activePage === 2 && "Register & Upload proofs"}
              {activePage === 3 && " магический goodie bag unlocked!"}
            </span>
          </div>

          <div className="text-xs font-semibold text-amber-900/60 bg-[#fffdf9]/80 border-2 border-amber-800/30 px-4 py-2 rounded-full shadow-sm wobble-filter pointer-events-auto">
            Scroll down to turn the page... ↓
          </div>
        </div>
      </div>
    </div>
  );
}
