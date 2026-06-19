import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles, BookOpen, Play, Star, HelpCircle } from 'lucide-react';
import { GardenGame } from './components/GardenGame';
import { WheelGame } from './components/WheelGame';
import { Celebration } from './components/Celebration';
import { playSynthSound, startThemeMusic, stopThemeMusic, toggleMusicMute, speakVietnamese } from './lib/sound';

type GamePhase = 'intro' | 'garden' | 'wheel' | 'celebration';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(false);
  const [hasStartedMusic, setHasStartedMusic] = useState<boolean>(false);

  // Auto-speak welcoming voice when the app loads
  useEffect(() => {
    // Standard voice triggers with delay for document focus
    const introSpeech = 'Xin chào các bạn nhỏ! Chúng mình cùng học các chữ cái o, ô, ơ nhé! Hãy bấm nút chơi để bắt đầu các thử thách bí mật nào!';
    const timer = setTimeout(() => {
      speakVietnamese(introSpeech);
    }, 1500);

    return () => {
      clearTimeout(timer);
      stopThemeMusic();
    };
  }, []);

  // Sync state with volume toggle
  const handleMusicToggle = () => {
    playSynthSound('click');
    const newMuteState = !isMusicMuted;
    setIsMusicMuted(newMuteState);
    toggleMusicMute(newMuteState);
    if (!newMuteState && !hasStartedMusic) {
      startThemeMusic();
      setHasStartedMusic(true);
    }
  };

  const startPlaying = () => {
    playSynthSound('correct');
    
    // Auto-trigger background music on first tap to conform to Chrome auto-play constraints
    if (!hasStartedMusic && !isMusicMuted) {
      startThemeMusic();
      setHasStartedMusic(true);
    }

    setPhase('garden');
  };

  const handleLetterVocalPre = (letter: string) => {
    playSynthSound('correct');
    let descriptive = '';
    if (letter === 'o') descriptive = 'Chữ o tròn như quả trứng gà!';
    if (letter === 'ô') descriptive = 'Chữ ô dường như đội thêm mũ!';
    if (letter === 'ơ') descriptive = 'Chữ ơ dường như thêm một chiếc râu!';
    
    speakVietnamese(`${letter}! ... ${descriptive}`);
  };

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#3B2314] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#52321C] to-[#2B1B0F] flex flex-col justify-between font-sans overflow-hidden">
      
      {/* Educational Fullscreen Console Frame Wrapper with toyroom style */}
      <div className="w-full h-full bg-slate-100 relative flex flex-col overflow-hidden transition-all duration-300">
        
        {/* Gloss overlay at the top */}
        <div className="absolute top-0 left-0 right-0 h-10 bg-white/20 z-20 pointer-events-none rounded-t-2xl"></div>

        {/* Global Toolbar Header inside console */}
        <div className="bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 px-4 py-2 flex items-center justify-between border-b-4 border-yellow-500 z-20 select-none">
          <div className="flex items-center gap-2">
            <span className="text-2xl animate-bounce">🎨</span>
            <h1 className="text-base md:text-lg font-black text-slate-800 tracking-wide uppercase drop-shadow-xs">
              BÉ VUI HỌC CHỮ <span className="text-orange-600">o</span> - <span className="text-emerald-700">ô</span> - <span className="text-sky-600">ơ</span>
            </h1>
          </div>

          {/* Controls: Mode guides, Music controller */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playSynthSound('click');
                speakVietnamese(
                  'Đây là trò chơi học chữ cái o, ô, ơ dễ thương dành cho các bạn 4 đến 5 tuổi! Bé có thể kéo thả các món hình vào nhà hoặc chơi vòng quay kỳ diệu nhé!'
                );
              }}
              title="Hướng dẫn phụ huynh/giáo viên"
              className="p-1.5 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 shadow-sm transition-all active:scale-90"
            >
              <HelpCircle className="h-5 w-5" />
            </button>

            {/* Ambient Audio Music Regulator */}
            <button
              onClick={handleMusicToggle}
              title={isMusicMuted ? "Bật nhạc nền" : "Tắt nhạc nền"}
              className={`p-1.5 rounded-full border-2 transition-all flex items-center justify-center cursor-pointer shadow-md text-white active:scale-95 ${
                isMusicMuted
                  ? 'bg-rose-500/80 border-rose-300 hover:bg-rose-600'
                  : 'bg-emerald-500/80 border-emerald-300 hover:bg-emerald-600 animate-pulse'
              }`}
            >
              {isMusicMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>

            {phase !== 'intro' && (
              <button
                onClick={() => {
                  playSynthSound('click');
                  setPhase('intro');
                }}
                className="py-1 px-3 bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-xs rounded-xl border border-slate-300 shadow-sm active:scale-95 transition-all"
              >
                Về Trang Chủ 🏠
              </button>
            )}
          </div>
        </div>

        {/* Console Viewport Active Area (State Router) */}
        <div className="flex-1 min-h-0 relative bg-white">
          
          {/* Phase 1: Interactive Welcome Screen (Intro) */}
          {phase === 'intro' && (
            <div className="absolute inset-0 bg-gradient-to-b from-sky-100 via-yellow-50 to-emerald-50 flex flex-col justify-between p-6 select-none relative overflow-hidden">
              
              {/* Cute vector background illustrations */}
              <div className="absolute top-10 left-10 text-6xl opacity-20 pointer-events-none animate-pulse">🦋</div>
              <div className="absolute top-24 right-12 text-6xl opacity-20 pointer-events-none animate-pulse duration-5000">🌸</div>
              <div className="absolute bottom-12 left-16 text-5xl opacity-20 pointer-events-none animate-bounce">🎈</div>

              {/* Title Section */}
              <div className="text-center mt-2 z-10 space-y-1">
                <span className="bg-yellow-400 text-yellow-950 font-black text-xs px-3 py-1 rounded-full border border-yellow-500 uppercase tracking-widest shadow-xs inline-block animate-bounce">
                  ✨ Học liệu số mầm non 2026 ✨
                </span>
                <h1 className="text-3.5xl md:text-5xl font-sans font-black text-emerald-800 tracking-tight leading-tight filter drop-shadow-sm">
                  BÉ VUI HỌC CHỮ
                </h1>
                
                {/* Visual Letters highlights - Kids can click them to hear pronunciations */}
                <div className="flex gap-4 justify-center py-2">
                  {[
                    { char: 'o', color: 'bg-orange-500 text-white shadow-orange-300 border-orange-200' },
                    { char: 'ô', color: 'bg-emerald-500 text-white shadow-emerald-300 border-emerald-200' },
                    { char: 'ơ', color: 'bg-sky-500 text-white shadow-sky-300 border-sky-200' },
                  ].map((item) => (
                    <button
                      key={item.char}
                      onClick={() => handleLetterVocalPre(item.char)}
                      className={`w-16 h-16 md:w-20 md:h-20 rounded-full border-4 text-4xl md:text-5xl font-black font-sans flex items-center justify-center shadow-lg transform transition-transform hover:scale-115 active:scale-90 cursor-pointer ${item.color}`}
                    >
                      {item.char}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider animate-pulse">
                  👉 Click vào các bóng chữ tròn để nghe phát âm mẫu nhé! 👈
                </p>
              </div>

              {/* Educational guidelines subtitle */}
              <div className="bg-white/80 border-2 border-amber-200 rounded-2xl p-3 max-w-xl mx-auto shadow-sm text-center md:text-base text-sm font-medium text-slate-700 z-10 leading-relaxed">
                🚀 Trò chơi giáo dục mầm non đạt chuẩn tương tác số, rèn luyện tư duy nhận biết âm và chữ cái cho trẻ từ 4 - 5 tuổi.
              </div>

              {/* Enter gameplay trigger */}
              <div className="text-center pb-2 z-10">
                <button
                  id="btn-start"
                  onClick={startPlaying}
                  className="px-10 py-5 bg-gradient-to-r from-orange-400 to-amber-500 text-white font-black text-2xl md:text-3.5xl rounded-[28px] shadow-[0_10px_25px_rgba(245,158,11,0.5)] border-b-6 border-amber-600 hover:brightness-110 hover:-translate-y-1 active:translate-y-0 active:border-b-0 transition-all flex items-center justify-center gap-3 cursor-pointer mx-auto group"
                >
                  <Play className="h-8 w-8 fill-white animate-pulse" /> BẮT ĐẦU CHƠI
                </button>
              </div>
            </div>
          )}

          {/* Phase 2: Game 1 - Garden Sorting Game */}
          {phase === 'garden' && (
            <GardenGame
              onComplete={() => {
                setPhase('wheel');
              }}
            />
          )}

          {/* Phase 3: Game 2 - Spin Wheel Challenge */}
          {phase === 'wheel' && (
            <WheelGame
              onComplete={() => {
                setPhase('celebration');
              }}
              onGoBack={() => {
                playSynthSound('click');
                setPhase('garden');
              }}
            />
          )}

          {/* Phase 4: Large Star / Pin Ball Finale (Celebration) */}
          {phase === 'celebration' && (
            <Celebration
              onRestart={() => {
                setPhase('intro');
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
