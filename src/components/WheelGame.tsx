import React, { useState, useRef, useEffect } from 'react';
import { Play, Sparkles, CheckCircle, RotateCcw, AlertCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Letter, DragItem, GAME_ITEMS } from '../types';
import { playSynthSound, speakVietnamese } from '../lib/sound';
import { PraiseBubble } from './PraiseBubble';

interface WheelGameProps {
  onComplete: () => void;
  onGoBack: () => void;
}

interface WheelSegment {
  letter: Letter;
  color: string;
}

export const WheelGame: React.FC<WheelGameProps> = ({ onComplete, onGoBack }) => {
  const [spinCount, setSpinCount] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [speechText, setSpeechText] = useState<string>(
    'Con hãy nhấn nút QUAY NGAY để khám phá chữ cái bí mật nhé!'
  );
  
  // Game states
  const [wheelState, setWheelState] = useState<'idle' | 'spinning' | 'countdown' | 'reveal' | 'quiz'>('idle');
  const [landedLetter, setLandedLetter] = useState<Letter | null>(null);
  const [timerCount, setTimerCount] = useState<number>(3);
  
  // Quiz states
  const [quizAnswered, setQuizAnswered] = useState<boolean>(false);
  const [quizError, setQuizError] = useState<boolean>(false);
  
  const currentAngleRef = useRef<number>(0);
  const lastTickSegmentRef = useRef<number>(-1);

  // 12 segments alternating o, ô, ơ
  const SEGMENTS: WheelSegment[] = [
    { letter: 'o', color: '#FF9E2A' }, // Bright Orange
    { letter: 'ô', color: '#10B981' }, // Emerald Green
    { letter: 'ơ', color: '#06B6D4' }, // Cyan Blue
    { letter: 'o', color: '#FF7E1B' }, // Darker Orange
    { letter: 'ô', color: '#059669' }, // Darker Green
    { letter: 'ơ', color: '#0891B2' }, // Darker Cyan
    { letter: 'o', color: '#FBBF24' }, // Yellow Amber
    { letter: 'ô', color: '#34D399' }, // Soft Emerald
    { letter: 'ơ', color: '#22D3EE' }, // Soft Cyan
    { letter: 'o', color: '#F59E0B' }, // Amber Orange
    { letter: 'ô', color: '#047857' }, // Deep green
    { letter: 'ơ', color: '#0E7490' }, // Deep blue
  ];

  const totalSegments = SEGMENTS.length;
  const degreesPerSegment = 360 / totalSegments;

  // Track rotational angle to play ticking sounds when passing wedges
  useEffect(() => {
    if (!isSpinning) return;
    
    let frameId: number;
    const checkAngleTick = () => {
      // Find the visual element's matrix/transform rotation
      const wheelEl = document.getElementById('magic-spinning-wheel');
      if (wheelEl) {
        const style = window.getComputedStyle(wheelEl);
        const transform = style.transform;
        if (transform && transform !== 'none') {
          const values = transform.split('(')[1].split(')')[0].split(',');
          const a = parseFloat(values[0]);
          const b = parseFloat(values[1]);
          let angle = Math.round(Math.atan2(b, a) * (180 / Math.PI));
          if (angle < 0) angle += 360;
          
          // Map visual angle to segment indices
          const relativeAngle = (270 - angle + 360) % 360;
          const segmentIndex = Math.floor(relativeAngle / degreesPerSegment);
          
          if (segmentIndex !== lastTickSegmentRef.current) {
            playSynthSound('spin');
            lastTickSegmentRef.current = segmentIndex;
          }
        }
      }
      frameId = requestAnimationFrame(checkAngleTick);
    };

    frameId = requestAnimationFrame(checkAngleTick);
    return () => cancelAnimationFrame(frameId);
  }, [isSpinning]);

  const handleSpinStart = () => {
    if (isSpinning || wheelState === 'countdown' || wheelState === 'reveal' || (wheelState === 'quiz' && !quizAnswered)) return;

    playSynthSound('click');
    setSpeechText('Vòng quay đang vù... vù... vù... xoay nhanh nào!');
    setIsSpinning(true);
    setWheelState('spinning');
    setQuizAnswered(false);
    setQuizError(false);
    setLandedLetter(null);

    // Pick a random landing segment index
    const targetIdx = Math.floor(Math.random() * totalSegments);
    const targetSegment = SEGMENTS[targetIdx];
    
    // Calculate precise landing rotational angle relative to the top reference point (270 degrees)
    const segmentCenterAngle = targetIdx * degreesPerSegment + degreesPerSegment / 2;
    const baseTargetAngle = (270 - segmentCenterAngle + 360) % 360;
    
    // Ensure rotation always spins forward relative to current angle state (extremely smooth for 2nd, 3rd, 4th... turns)
    const currentRotation = currentAngleRef.current;
    const currentFullCircles = Math.floor(currentRotation / 360);
    const extraTurns = 5 + Math.floor(Math.random() * 3); // 5 to 7 extra full spins
    const finalRotAngle = (currentFullCircles + extraTurns) * 360 + baseTargetAngle;

    currentAngleRef.current = finalRotAngle;
    setRotation(finalRotAngle);

    // Stop after animation (3.5 seconds)
    setTimeout(() => {
      setIsSpinning(false);
      setLandedLetter(targetSegment.letter);
      setWheelState('countdown');
      setTimerCount(3);
      playSynthSound('correct');

      // Update total spinning count
      setSpinCount(prev => prev + 1);

      // Start countdown text-to-speech feedback loop
      setSpeechText(`Chữ cái bí ẩn vừa dừng lại là gì nào? Hãy cùng đọc to sau ba giây nhé!`);
    }, 3600);
  };

  const triggerNextSpin = () => {
    if (isSpinning) return;

    playSynthSound('click');
    setSpeechText('Vòng quay đang vù... vù... vù... xoay nhanh nào!');
    setIsSpinning(true);
    setWheelState('spinning');
    setQuizAnswered(false);
    setQuizError(false);
    setLandedLetter(null);

    // Pick a random landing segment index
    const targetIdx = Math.floor(Math.random() * totalSegments);
    const targetSegment = SEGMENTS[targetIdx];
    
    // Calculate precise landing rotational angle relative to the top reference point (270 degrees)
    const segmentCenterAngle = targetIdx * degreesPerSegment + degreesPerSegment / 2;
    const baseTargetAngle = (270 - segmentCenterAngle + 360) % 360;
    
    // Ensure rotation always spins forward relative to current angle state (extremely smooth)
    const currentRotation = currentAngleRef.current;
    const currentFullCircles = Math.floor(currentRotation / 360);
    const extraTurns = 5 + Math.floor(Math.random() * 3); // 5 to 7 extra full spins
    const finalRotAngle = (currentFullCircles + extraTurns) * 360 + baseTargetAngle;

    currentAngleRef.current = finalRotAngle;
    setRotation(finalRotAngle);

    // Stop after animation (3.5 seconds)
    setTimeout(() => {
      setIsSpinning(false);
      setLandedLetter(targetSegment.letter);
      setWheelState('countdown');
      setTimerCount(3);
      playSynthSound('correct');

      // Update total spinning count
      setSpinCount(prev => prev + 1);

      // Start countdown text-to-speech feedback loop
      setSpeechText(`Chữ cái bí ẩn vừa dừng lại là gì nào? Hãy cùng đọc to sau ba giây nhé!`);
    }, 3600);
  };

  // Counting down when spinning ceases
  useEffect(() => {
    if (wheelState !== 'countdown') return;

    if (timerCount > 0) {
      const timer = setTimeout(() => {
        setTimerCount(prev => prev - 1);
        playSynthSound('click');
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Transition to pronunciation reveal
      setWheelState('reveal');
      playSynthSound('correct');
      confetti({ particleCount: 40, spread: 45, origin: { y: 0.8 } });

      // Build text for phonetic reading examples
      const letterText = landedLetter === 'o' ? 'o' : landedLetter === 'ô' ? 'ô' : 'ơ';
      const exampleText = landedLetter === 'o' ? 'Đây là chữ o trong từ quả nho.' :
                          landedLetter === 'ô' ? 'Đây là chữ ô trong từ ô tô.' :
                          'Đây là chữ ơ trong từ lá cờ.';

      setSpeechText(`${letterText.toUpperCase()} ! ... ${exampleText} ... Bây giờ con hãy chọn chữ ${letterText.toUpperCase()} ở các nút bên dưới nhé!`);

      // Hold on reveal screen for 5 seconds before forcing the interactive quick quiz challenge
      const autoQuizTimer = setTimeout(() => {
        setWheelState('quiz');
      }, 5500);

      return () => clearTimeout(autoQuizTimer);
    }
  }, [wheelState, timerCount, landedLetter]);

  // Handle quiz validation clicks
  const handleQuizChoice = (choice: Letter) => {
    if (quizAnswered) return;

    if (choice === landedLetter) {
      // User tapped CORRECT match
      playSynthSound('correct');
      setQuizAnswered(true);
      setQuizError(false);

      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 }
      });

      const praises = ['Con giỏi quá!', 'Chính xác rồi!', 'Con thật xuất sắc!'];
      const randomPraise = praises[Math.floor(Math.random() * praises.length)];
      setSpeechText(`${randomPraise} ! Con đã giải được câu đố rồi!`);

      // Check if they completed all 10 spins for the ultimate win screen
      if (spinCount >= 10) {
        setTimeout(() => {
          playSynthSound('victory');
          onComplete();
        }, 2200);
      }
    } else {
      // User tapped WRONG match
      playSynthSound('wrong');
      setQuizError(true);
      setSpeechText('Con thử lại nhé! Hãy nhìn lại thật kỹ chữ cái trên vòng quay nào.');
    }
  };

  // Get example items based on letters
  const getSubItems = () => {
    if (!landedLetter) return [];
    return GAME_ITEMS.filter(it => it.correctLetter === landedLetter);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-indigo-950 via-slate-900 to-violet-950 text-white rounded-2xl overflow-y-auto md:overflow-hidden p-3 md:p-5 relative select-none">
      
      {/* Glossy spot lights & light cones */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent pointer-events-none"></div>

      {/* Header bar */}
      <div className="flex justify-between items-center z-10 mb-2">
        <div>
          <h2 className="text-xl md:text-2xl font-sans font-extrabold text-yellow-300 flex items-center gap-2">
            🎯 Trò chơi 2: Vòng quay chữ cái kỳ diệu
          </h2>
          <p className="text-xs text-blue-200">Nhấn nút quay lớn để tìm hiểu chữ cái bí ẩn và phát âm đúng nhé!</p>
        </div>

        {/* Spin Counts and Progress Tracker */}
        <div className="flex items-center gap-2">
          <div className="bg-yellow-400 border-2 border-white rounded-full px-3 py-1 font-sans font-black text-slate-900 text-xs shadow-md">
            Lượt quay: <span className="text-red-600 text-sm">{spinCount}</span> / 10 🎡
          </div>
          <button
            onClick={onGoBack}
            className="flex items-center gap-1 text-xs bg-slate-800 border border-slate-600 hover:bg-slate-700 px-2 py-1 rounded-lg text-slate-300 transition-all active:scale-95"
          >
            Quay lại 🏡
          </button>
        </div>
      </div>

      {/* Guide subtitle speech bubble */}
      <div className="mb-3 z-10 w-full">
        <PraiseBubble text={speechText} avatarMood={isSpinning ? 'talking' : 'happy'} />
      </div>

      {/* Split layout: Spinning Wheel left, Results displays and challenge right */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-4 items-center">
        
        {/* Left Side: Dynamic Vector Clock Spinner Wheel */}
        <div className="flex flex-col items-center justify-center relative p-2">
          
          {/* SVG mathematical clean spinner */}
          <div className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-96 md:h-96 lg:w-[420px] lg:h-[420px] flex items-center justify-center z-10">
            
            {/* Standard Golden Arrow pointing straight down into wheel, perfectly aligned at the top rim */}
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none">
              <div className="w-0 h-0 border-l-[18px] border-l-transparent border-r-[18px] border-r-transparent border-t-[32px] border-t-yellow-400 drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)] filter animate-pulse"></div>
              <div className="w-5 h-2 bg-yellow-600 rounded-full -mt-2.5 border border-white shadow-md"></div>
            </div>

            {/* outer visual border */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-yellow-600 via-yellow-400 to-amber-300 p-2 border-4 border-yellow-100 shadow-[0_12px_40px_rgba(0,0,0,0.6)] animate-none"></div>

            {/* Glowing active animation element during spins */}
            <div className={`absolute inset-1 rounded-full border-[8px] border-indigo-400/40 pointer-events-none scale-102 ${isSpinning ? 'animate-ping duration-1000' : ''}`}></div>

            <svg
              id="magic-spinning-wheel"
              viewBox="0 0 400 400"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning ? 'transform 3.5s cubic-bezier(0.25, 1, 0.2, 1)' : 'none',
              }}
              className="w-full h-full rounded-full z-10"
            >
              <g transform="translate(0, 0)">
                {SEGMENTS.map((seg, idx) => {
                  const startAngle = idx * degreesPerSegment;
                  const endAngle = (idx + 1) * degreesPerSegment;
                  
                  // Radius parameters
                  const cx = 200;
                  const cy = 200;
                  const r = 190;

                  // radians math
                  const radStart = (startAngle * Math.PI) / 180;
                  const radEnd = (endAngle * Math.PI) / 180;

                  const x1 = cx + r * Math.cos(radStart);
                  const y1 = cy + r * Math.sin(radStart);
                  const x2 = cx + r * Math.cos(radEnd);
                  const y2 = cy + r * Math.sin(radEnd);

                  // Arc flag
                  const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;

                  // Text location angles (middle of the arc segment slice)
                  const textAngle = startAngle + degreesPerSegment / 2;
                  const radText = (textAngle * Math.PI) / 180;
                  const rt = 130;  // text radial offset
                  const tx = cx + rt * Math.cos(radText);
                  const ty = cy + rt * Math.sin(radText);

                  return (
                    <g key={idx}>
                      {/* Interactive Wedge segment SVG path */}
                      <path
                        d={pathData}
                        fill={seg.color}
                        stroke="#ffffff"
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                        className="transition-all hover:brightness-105 duration-100"
                      />
                      
                      {/* Lowercase big visible letters, rotated symmetrically inside each slice wedge */}
                      <text
                        x={tx}
                        y={ty}
                        transform={`rotate(${textAngle + 90}, ${tx}, ${ty})`}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="text-3xl md:text-4xl font-black fill-white pointer-events-none filter drop-shadow-md select-none"
                        style={{ fontFamily: '"Fredoka", "Quicksand", sans-serif' }}
                      >
                        {seg.letter}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Glossy radial center gradient overlay */}
              <circle cx="200" cy="200" r="190" fill="url(#silver-gloss)" className="pointer-events-none opacity-25" />
              <defs>
                <radialGradient id="silver-gloss" cx="50%" cy="30%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#000000" />
                </radialGradient>
              </defs>
            </svg>

            {/* Stationary Golden Hub Core overlay center */}
            <div className="absolute w-20 h-20 bg-gradient-to-b from-yellow-100 via-amber-300 to-yellow-600 rounded-full z-20 border-4 border-yellow-50 shadow-md flex items-center justify-center p-1 cursor-pointer">
              {/* Spinning Trigger Center Click Button */}
              <button
                id="btn-spin-hub"
                disabled={isSpinning || wheelState === 'countdown' || (wheelState === 'quiz' && !quizAnswered)}
                onClick={handleSpinStart}
                className={`w-full h-full rounded-full bg-red-500 border border-red-700 font-sans font-black flex flex-col items-center justify-center shadow-inner hover:brightness-110 active:scale-95 disabled:grayscale text-[11px] leading-tight select-none cursor-pointer text-white animate-pulse`}
              >
                <span>QUAY</span>
                <span>NGAY</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Informational Screens & Quiz Challenges */}
        <div className="bg-slate-900/90 border-4 border-violet-400/80 rounded-3xl p-4 shadow-2xl h-full flex flex-col justify-center relative overflow-hidden">
          
          {/* 1. Spin Idle prompt view */}
          {wheelState === 'idle' && (
            <div className="text-center py-6 space-y-4">
              <div className="text-5xl animate-bounce">🎡</div>
              <h3 className="text-xl font-bold text-yellow-300">Vòng Quay Bí Mật Đợi Bé!</h3>
              <p className="text-sm text-slate-300 max-w-xs mx-auto leading-relaxed">
                Nhấn chọn nút <strong className="text-yellow-400">QUAY NGAY</strong> màu đỏ ở giữa vòng quay để khơi gợi những âm chữ và hình ảnh vui vẻ nhé!
              </p>
              <button
                id="btn-spin-now"
                onClick={handleSpinStart}
                className="py-3 px-6 bg-red-500 hover:bg-red-600 text-white border-b-4 border-red-700 rounded-xl font-black shadow-md text-base transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:border-b-0 inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-white" /> QUAY NGAY NÀO!
              </button>
            </div>
          )}

          {/* 2. Visual Spinning Physics Feedback */}
          {wheelState === 'spinning' && (
            <div className="text-center py-8 space-y-4 animate-pulse">
              <div className="text-6xl animate-spin duration-1000">🌀</div>
              <h3 className="text-xl font-bold text-blue-300">Vòng xoay đang chạy...</h3>
              <p className="text-sm text-slate-400">Chữ cái nào sẽ xuất hiện đây ta? Hãy đón xem nhé!</p>
            </div>
          )}

          {/* 3. Pre-read Countdown View */}
          {wheelState === 'countdown' && (
            <div className="text-center py-8 space-y-4">
              <p className="text-xs font-bold text-sky-400 uppercase tracking-widest">CHUẨN BỊ PHÁT ÂM CÙNG CÔ ONG</p>
              <div className="text-7xl font-sans font-black text-yellow-300 bg-slate-800 border-4 border-yellow-300 rounded-full w-24 h-24 flex items-center justify-center mx-auto shadow-lg animate-scaleUp">
                {timerCount}
              </div>
              <p className="text-sm text-slate-300">Đọc to lên khi hết thời gian đếm ngược nhé!</p>
            </div>
          )}

          {/* 4. Display of landed Letter, Pronunciation, and visual Examples */}
          {(wheelState === 'reveal' || wheelState === 'quiz') && landedLetter && (
            <div className="space-y-4 animate-scaleUp">
              
              {/* Highlight Landed Letter in Bubbly container */}
              <div className="flex items-center justify-center gap-4 bg-slate-800 rounded-2xl p-3 border border-slate-700 shadow-inner">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-400 to-amber-500 border-4 border-white flex items-center justify-center shadow-md animate-bounce">
                  <span className="text-4xl font-extrabold text-slate-900 leading-none pb-1">{landedLetter}</span>
                </div>
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-[#22D3EE] font-bold">CHỮ CÁI QUAY ĐƯỢC:</h4>
                  <p className="text-lg font-bold text-white font-sans">
                    Chữ cái <span className="text-emerald-400 text-xl font-extrabold">&quot;{landedLetter}&quot;</span> in thường
                  </p>
                </div>
              </div>

              {/* Show associated vocabulary examples */}
              <div className="space-y-2">
                <p className="text-[11px] uppercase text-slate-400 tracking-wider font-extrabold">Hình ảnh tương ứng có chữ &quot;{landedLetter}&quot;:</p>
                <div className="grid grid-cols-3 gap-2">
                  {getSubItems().map(item => (
                    <div
                      key={item.id}
                      onClick={() => {
                        playSynthSound('click');
                        speakVietnamese(item.name);
                      }}
                      className="bg-slate-800/80 border border-slate-700 hover:border-blue-400 rounded-xl p-1.5 text-center transition-all cursor-pointer hover:scale-105 active:scale-95"
                    >
                      <span className="text-3xl block filter drop-shadow">{item.emoji}</span>
                      <span className="text-[11px] font-bold text-slate-200 block truncate">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Challenge Quiz Verification Panel */}
              <div className="bg-slate-900 border-2 border-indigo-400/50 rounded-2xl p-3 shadow-inner relative mt-2 text-center">
                
                {/* Header text */}
                <h4 className="text-xs font-black text-[#22D3EE] uppercase tracking-wider mb-2 flex items-center justify-center gap-1">
                  <span>✨</span> Thử thách: Đâu là chữ vừa quay được? <span>✨</span>
                </h4>

                {/* 3 verification Letter buttons */}
                <div className="flex gap-2 justify-center">
                  {(['o', 'ô', 'ơ'] as Letter[]).map((btnLetter) => {
                    const isCorrectBtn = btnLetter === landedLetter;
                    const btnStyles = isCorrectBtn && quizAnswered
                      ? 'bg-emerald-500 border-emerald-300 text-white ring-4 ring-emerald-300'
                      : 'bg-indigo-950 border-indigo-700 text-white hover:bg-indigo-900';

                    return (
                      <button
                        key={btnLetter}
                        disabled={quizAnswered}
                        onClick={() => handleQuizChoice(btnLetter)}
                        className={`w-14 h-14 rounded-full border-3 text-2xl font-black font-sans shadow-md hover:scale-110 active:scale-90 transition-transform flex items-center justify-center cursor-pointer ${btnStyles}`}
                      >
                        {btnLetter}
                      </button>
                    );
                  })}
                </div>

                {/* Wrong selection error notice */}
                {quizError && !quizAnswered && (
                  <div className="flex items-center justify-center gap-1.5 text-rose-400 text-xs mt-2 font-semibold">
                    <AlertCircle className="h-3.5 w-3.5 inline" /> Con hãy chọn chữ khác nhé! Bé tin mắt lắm.
                  </div>
                )}

                {/* Success Next Turn action option */}
                {quizAnswered && (
                  <div className="mt-3 space-y-2 animate-scaleUp">
                    <p className="text-emerald-400 text-xs font-bold font-sans flex items-center justify-center gap-1">
                      <CheckCircle className="h-4 w-4" /> Bé giỏi quá! Trả lời cực kỳ chuẩn xác! 🎉
                    </p>
                    
                    {spinCount < 10 ? (
                      <button
                        id="btn-spin-next-turn"
                        onClick={triggerNextSpin}
                        className="w-full py-2 px-4 bg-gradient-to-r from-yellow-400 to-amber-500 hover:brightness-110 active:scale-98 text-slate-900 border-b-2 border-amber-600 font-extrabold text-sm rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-1"
                      >
                        Tiếp tục Lượt quay tiếp theo ({spinCount}/10) <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        id="btn-complete-show"
                        onClick={() => {
                          playSynthSound('victory');
                          onComplete();
                        }}
                        className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-400 to-teal-500 text-white border-b-2 border-emerald-700 font-black text-sm rounded-xl shadow-md cursor-pointer animate-pulse flex items-center justify-center gap-1.5"
                      >
                        🏆 NHẬN HUY HIỆU CHIẾN THẮNG 🏆
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
