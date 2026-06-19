import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakVietnamese, playSynthSound } from '../lib/sound';

interface PraiseBubbleProps {
  text: string;
  autoSpeak?: boolean;
  onSpeakEnd?: () => void;
  avatarMood?: 'happy' | 'talking' | 'thinking' | 'victory';
}

export const PraiseBubble: React.FC<PraiseBubbleProps> = ({
  text,
  autoSpeak = true,
  onSpeakEnd,
  avatarMood = 'happy'
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeak = () => {
    setIsSpeaking(true);
    playSynthSound('click');
    speakVietnamese(
      text,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        onSpeakEnd?.();
      }
    );
  };

  // Re-trigger speech when text changes, if autoSpeak is active
  useEffect(() => {
    if (autoSpeak && text) {
      handleSpeak();
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [text, autoSpeak]);

  // Determine cartoon body expression based on mood
  const getAvatarEmoji = () => {
    if (isSpeaking) return '🐝💬'; // Talking bee
    switch (avatarMood) {
      case 'talking':
        return '🐝🎙️';
      case 'thinking':
        return '🐝🤔';
      case 'victory':
        return '🐝🎉';
      case 'happy':
      default:
        return '🐝✨';
    }
  };

  return (
    <div className="flex items-center gap-4 bg-amber-50/90 border-4 border-amber-300 rounded-3xl p-4 shadow-xl max-w-full backdrop-blur-sm transition-all duration-300 transform hover:scale-[1.01] relative overflow-hidden">
      {/* Glossy overlay */}
      <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/20 rounded-t-2xl pointer-events-none"></div>

      {/* Cute Character Bee Container */}
      <div className="flex flex-col items-center justify-center bg-gradient-to-b from-amber-300 to-yellow-400 p-1 md:p-2 rounded-2xl border-2 border-amber-500 shadow-md relative group select-none min-w-[64px] md:min-w-[76px] h-16 md:h-20">
        <span 
          className={`text-2xl md:text-4xl filter drop-shadow transition-transform duration-300 ${isSpeaking ? 'animate-bounce' : 'group-hover:rotate-12'}`}
          role="img"
          aria-label="avatar"
        >
          {getAvatarEmoji().replace(/[A-Z_a-z]/g, '')}
        </span>
        <span className="text-[8px] md:text-[10px] font-sans font-bold text-amber-900 bg-white/60 px-1 py-0.5 rounded-full mt-0.5">
          Cô Ong Vui Vẻ
        </span>
      </div>

      {/* Audio speech bubble text section */}
      <div className="flex-1 min-w-0">
        <div className="relative bg-white border-2 border-amber-200 rounded-2xl p-2 md:p-3 shadow-inner text-honey-dark font-sans leading-relaxed text-xs md:text-base font-medium">
          {/* Bubble tail pointing left */}
          <div className="absolute left-[-10px] top-1/2 -translate-y-1/2 w-0 h-0 border-t-[8px] border-t-transparent border-r-[10px] border-r-white border-b-[8px] border-b-transparent"></div>
          {/* Speech bubble outline tail */}
          <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[12px] border-r-amber-200 border-b-[10px] border-b-transparent -z-10"></div>
          
          <p className="text-gray-800 tracking-wide select-none line-clamp-2 md:line-clamp-none" title={text}>{text}</p>
        </div>
      </div>

      {/* Repeat Button (Nút loa đọc lại câu hỏi) */}
      <button
        id="btn-replay-speech"
        onClick={handleSpeak}
        title="Đọc lại câu hỏi"
        className={`relative p-2 md:p-3 rounded-full border-2 border-amber-400 bg-amber-100 hover:bg-amber-200 text-amber-700 shadow-md hover:shadow-lg transition-transform hover:scale-110 active:scale-95 focus:outline-none flex items-center justify-center cursor-pointer ${
          isSpeaking ? 'animate-pulse ring-4 ring-amber-300' : ''
        }`}
      >
        <Volume2 className="h-5 md:h-6 w-5 md:w-6" />
        
        {/* Animated Soundwaves */}
        {isSpeaking && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-30 animate-ping"></span>
        )}
      </button>
    </div>
  );
};
