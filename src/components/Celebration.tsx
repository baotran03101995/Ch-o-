import React, { useEffect, useState } from 'react';
import { RotateCcw, Award, Star, Heart, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSynthSound, speakVietnamese } from '../lib/sound';

interface CelebrationProps {
  onRestart: () => void;
}

interface Balloon {
  id: number;
  x: number; // percentage width
  delay: number; // animation delay (s)
  size: number; // size in px
  color: string;
  popped: boolean;
}

export const Celebration: React.FC<CelebrationProps> = ({ onRestart }) => {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [stars, setStars] = useState<{ id: number; top: number; left: number; scale: number; speed: number }[]>([]);

  // Victory speech on startup
  useEffect(() => {
    // Large continuous confetti bursts
    const end = Date.now() + 3000;
    const interval = setInterval(() => {
      if (Date.now() > end) {
        clearInterval(interval);
        return;
      }
      confetti({
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        origin: { x: Math.random(), y: Math.random() - 0.2 }
      });
    }, 400);

    // Speak congrats
    const speechText = 'Chúc mừng con! Con đã hoàn thành xuất sắc các trò chơi làm quen chữ o, ô và ơ. Con thật tuyệt vời!';
    speakVietnamese(speechText);
    playSynthSound('victory');

    // Create 15 interactive floating balloons with randomized characteristics
    const colors = [
      'bg-red-500 from-red-400 to-red-600 border-red-300',
      'bg-pink-500 from-pink-400 to-pink-600 border-pink-300',
      'bg-amber-400 from-yellow-300 to-amber-500 border-amber-200',
      'bg-emerald-500 from-emerald-400 to-emerald-600 border-emerald-300',
      'bg-sky-500 from-sky-400 to-sky-600 border-sky-300',
      'bg-purple-500 from-purple-400 to-purple-600 border-purple-300',
      'bg-orange-500 from-orange-400 to-orange-600 border-orange-300'
    ];

    const tempBalloons: Balloon[] = Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      x: 10 + Math.random() * 80,
      delay: Math.random() * 4,
      size: 50 + Math.random() * 40,
      color: colors[Math.floor(Math.random() * colors.length)],
      popped: false
    }));
    setBalloons(tempBalloons);

    // Create a background star shower
    const tempStars = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      top: -10 - Math.random() * 20,
      left: Math.random() * 100,
      scale: 0.5 + Math.random() * 1,
      speed: 3 + Math.random() * 5
    }));
    setStars(tempStars);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const handlePopBalloon = (id: number) => {
    setBalloons(prev => prev.map(b => b.id === id ? { ...b, popped: true } : b));
    playSynthSound('balloon_pop');
    
    // Tiny confetti explosion on pop location
    confetti({
      particleCount: 15,
      spread: 30,
      origin: { y: 0.5 }
    });
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-purple-900 via-indigo-900 to-slate-900 rounded-2xl overflow-hidden p-6 md:p-8 relative select-none items-center justify-center text-center text-white">
      
      {/* 1. Falling Stars / Star shower background animations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute text-yellow-300 opacity-60 animate-fall"
            style={{
              top: `${star.top}%`,
              left: `${star.left}%`,
              transform: `scale(${star.scale})`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${star.speed}s`,
            }}
          >
            ★
          </div>
        ))}
      </div>

      {/* 2. Floating Interactive Balloons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-20">
        {balloons.map((balloon) => {
          if (balloon.popped) return null;
          return (
            <div
              key={balloon.id}
              onClick={(e) => {
                e.stopPropagation();
                handlePopBalloon(balloon.id);
              }}
              style={{
                left: `${balloon.x}%`,
                animationDelay: `${balloon.delay}s`,
              }}
              className="absolute bottom-10 animate-floatUp pointer-events-auto cursor-pointer group"
            >
              {/* Balloon graphical body */}
              <div
                style={{ width: `${balloon.size}px`, height: `${balloon.size * 1.25}px` }}
                className={`rounded-full bg-gradient-to-tb ${balloon.color} shadow-lg border-2 relative transform transition-transform group-hover:scale-110 flex items-center justify-center`}
              >
                {/* Visual gloss shine reflection */}
                <div className="absolute top-2 left-3 w-3 h-6 bg-white/40 rounded-full rotate-12 pointer-events-none"></div>
                {/* Pop indicator icon */}
                <span className="opacity-0 group-hover:opacity-100 text-white font-sans text-[10px] font-extrabold bg-slate-950/40 px-1 py-0.5 rounded-full pointer-events-none select-none">Bốp!</span>

                {/* String under balloon */}
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-slate-300/60 pointer-events-none"></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Main Center Trophy Card (Gold badge) */}
      <div className="max-w-xl w-full bg-white/95 border-8 border-yellow-400 rounded-[40px] p-6 md:p-8 text-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transform animate-scaleUp z-30 relative overflow-hidden flex flex-col items-center">
        
        {/* Gloss overlay */}
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/30 rounded-t-3xl pointer-events-none"></div>

        {/* Shimmer particles background */}
        <div className="absolute -top-10 left-10 text-yellow-300 opacity-25 text-5xl animate-pulse">✨</div>
        <div className="absolute top-40 right-10 text-yellow-300 opacity-25 text-6xl animate-pulse delay-500">✨</div>

        {/* Radiant golden ring around award */}
        <div className="relative mb-5 flex items-center justify-center">
          <div className="absolute w-36 h-36 bg-yellow-400/20 rounded-full animate-ping duration-3000"></div>
          <div className="absolute w-32 h-32 bg-yellow-400/35 rounded-full animate-pulse duration-2000"></div>

          {/* Golden Badge container */}
          <div className="w-28 h-28 bg-gradient-to-b from-yellow-300 via-yellow-400 to-amber-500 rounded-full border-4 border-white shadow-xl flex items-center justify-center z-10 relative">
            <Award className="h-16 w-16 text-yellow-950 filter drop-shadow animate-bounce" />
          </div>
        </div>

        {/* Congratulatory texts */}
        <h1 className="text-3xl md:text-4xl font-sans font-black text-rose-600 mb-2 mt-2 leading-tight filter drop-shadow-sm uppercase">
          CHÚC MỪNG CON!
        </h1>

        <div className="bg-amber-100 border-2 border-amber-300 rounded-2xl px-6 py-2 shadow-inner mb-4">
          <h2 className="text-lg md:text-xl font-bold text-amber-900 flex items-center justify-center gap-1">
            🔥 HUY HIỆU BÉ GIỎI CHỮ o - ô - ơ 🔥
          </h2>
        </div>

        <p className="text-sm md:text-base font-medium text-slate-600 max-w-md mx-auto leading-relaxed mb-6 select-none leading-relaxed">
          Con là một cô bé/cậu bé vô cùng thông minh! Đã hoàn thành xuất sắc cả hai thử thách lớn với các chữ cái <strong className="text-bold text-orange-500 font-extrabold text-lg">o</strong>, <strong className="text-bold text-emerald-600 font-extrabold text-lg">ô</strong> và <strong className="text-bold text-sky-500 font-extrabold text-lg">ơ</strong>.
        </p>

        {/* Small interaction balloon guidelines */}
        <div className="text-xs text-rose-500 bg-rose-50 border border-rose-100 px-4 py-1.5 rounded-full font-bold mb-6 animate-pulse select-none">
          🎈 Bé ơi, hãy click vào những quả bóng bay để bấm BỐP nổ vui tai nhé! 🎈
        </div>

        {/* Action Button */}
        <button
          id="btn-play-again"
          onClick={() => {
            playSynthSound('click');
            onRestart();
          }}
          className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-black text-xl rounded-2xl shadow-lg border-b-4 border-emerald-700 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 active:border-b-0 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="h-6 w-6" /> CHƠI LẠI TỪ ĐẦU
        </button>
      </div>
    </div>
  );
};
