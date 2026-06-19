import React, { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GAME_ITEMS, HOUSES, Letter, DragItem } from '../types';
import { playSynthSound, speakVietnamese } from '../lib/sound';
import { PraiseBubble } from './PraiseBubble';

interface GardenGameProps {
  onComplete: () => void;
}

export const GardenGame: React.FC<GardenGameProps> = ({ onComplete }) => {
  // Placement map: { [itemId]: Letter (placed letter) }
  const [placements, setPlacements] = useState<Record<string, Letter>>({});
  const [selectedItem, setSelectedItem] = useState<DragItem | null>(null);
  const [speechText, setSpeechText] = useState<string>(
    'Xin chào các bạn nhỏ! Hãy kéo các hình ảnh về đúng ngôi nhà có chứa chữ o, ô hoặc ơ nhé!'
  );
  
  // Local shuffled items to shuffle the items dynamically
  const [shuffledItems, setShuffledItems] = useState<DragItem[]>([]);

  const triggerShuffle = () => {
    const shuffled = [...GAME_ITEMS].sort(() => Math.random() - 0.5);
    setShuffledItems(shuffled);
  };

  React.useEffect(() => {
    triggerShuffle();
  }, []);
  
  // Shake tracking for wrong drops
  const [shakingItemId, setShakingItemId] = useState<string | null>(null);

  // Sound feedback pool
  const correctAudios = ['Xuất sắc!', 'Con thật giỏi!', 'Chính xác rồi!', 'Giỏi quá!'];
  const wrongAudios = ['Con thử lại nhé!', 'Hãy nhìn thật kỹ, chữ ở nhà là gì nào!'];

  // Calculate items remaining
  const placedCount = Object.keys(placements).length;
  const totalCount = GAME_ITEMS.length;
  const isFinished = placedCount === totalCount;

  // Handle pronouncing and selecting item (with vocal readouts)
  const handleItemSelect = (item: DragItem) => {
    setSelectedItem(item);
    // Automatic voice pronunciation of item
    playSynthSound('click');
    setSpeechText(`Đây là ${item.name}! Hãy xếp bạn này vào nhà chữ o, ô hay ơ nào.`);
  };

  const checkPlacement = (item: DragItem, targetLetter: Letter) => {
    if (item.correctLetter === targetLetter) {
      // CORRECT MATCH
      playSynthSound('correct');
      
      // Trigger canvas confetti sparklers
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });

      // Update placements
      setPlacements((prev) => ({ ...prev, [item.id]: targetLetter }));
      setSelectedItem(null);

      // Speak feedback
      const randomPraise = correctAudios[Math.floor(Math.random() * correctAudios.length)];
      setSpeechText(`${randomPraise} ! ${item.name} có chứa chữ ${item.correctLetter.toUpperCase()}`);

      // Check if all items are sorted
      const newPlacedCount = Object.keys(placements).length + 1;
      if (newPlacedCount === totalCount) {
        setTimeout(() => {
          playSynthSound('victory');
          confetti({
            particleCount: 150,
            spread: 120,
            origin: { y: 0.5 }
          });
          setSpeechText(
            'Con đã hoàn thành xuất sắc trò chơi Đưa bạn về đúng nhà! Bây giờ chúng mình cùng bước sang thử thách tiếp theo nhé!'
          );
        }, 1200);
      }
    } else {
      // INCORRECT MATCH
      playSynthSound('wrong');
      
      // Trigger shake animation
      setShakingItemId(item.id);
      setTimeout(() => setShakingItemId(null), 500);

      // Feedback speech
      const randomEncouragement = wrongAudios[Math.floor(Math.random() * wrongAudios.length)];
      setSpeechText(`${randomEncouragement} ! Hãy lắng nghe từ ${item.name} có âm gì nào.`);
    }
  };

  // Dragstart event for index.html drag compatibility
  const handleDragStart = (e: React.DragEvent, item: DragItem) => {
    e.dataTransfer.setData('text/plain', item.id);
    // Play sweet pop voice
    speakVietnamese(item.name);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetLetter: Letter) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain');
    const draggedItem = GAME_ITEMS.find((it) => it.id === itemId);
    if (draggedItem) {
      checkPlacement(draggedItem, targetLetter);
    }
  };

  const resetGame = () => {
    playSynthSound('click');
    setPlacements({});
    setSelectedItem(null);
    triggerShuffle();
    setSpeechText('Hãy đưa các bạn nhỏ về đúng ngôi nhà bằng cách kéo thả hoặc chọn hình nhé!');
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-sky-100 via-emerald-50 to-amber-50 rounded-2xl overflow-hidden p-3 md:p-5 relative select-none">
      
      {/* Decorative Garden clouds & sun */}
      <div className="absolute top-4 left-6 text-sky-200/50 text-5xl pointer-events-none animate-pulse">☁️</div>
      <div className="absolute top-16 right-10 text-sky-200/50 text-7xl pointer-events-none animate-pulse duration-5000">☁️</div>
      <div className="absolute top-4 right-1/4 text-yellow-300 pointer-events-none animate-spin text-5xl opacity-40 duration-10000">☀️</div>

      {/* Grid Top Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-3 z-10">
        <div>
          <h2 className="text-xl md:text-2xl font-sans font-bold text-emerald-800 drop-shadow-sm flex items-center gap-2">
            🏡 Trò chơi 1: Đưa bạn về đúng nhà
          </h2>
          <p className="text-xs text-emerald-600 font-medium">Bé hãy xếp các đồ vật có chứa chữ cái o, ô, ơ vào đúng ngôi nhà nhé!</p>
        </div>

        {/* Progress Badge */}
        <div className="flex items-center gap-2">
          <div className="bg-emerald-100 border-2 border-emerald-400 rounded-full px-4 py-1.5 font-sans font-bold text-emerald-800 text-sm shadow-md">
            Ghép đúng: <span className="text-emerald-600 text-base">{placedCount}</span> / {totalCount} ⭐
          </div>
          <button
            onClick={resetGame}
            title="Chơi lại âm"
            className="p-1.5 rounded-full border-2 border-slate-300 bg-white hover:bg-slate-100 text-slate-700 shadow-md transition-all active:scale-90"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Audio Praise & Speaking Guide Subtitles */}
      <div className="mb-4 z-10 w-full">
        <PraiseBubble text={speechText} avatarMood={isFinished ? 'victory' : 'happy'} />
      </div>

      {/* Main Layout Area */}
      <div className="flex-1 grid grid-rows-[auto_1fr] md:grid-rows-1 md:grid-cols-[1fr_260px] gap-4 min-h-0">
        
        {/* Houses Section */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 h-full items-center">
          {(['o', 'ô', 'ơ'] as Letter[]).map((letter) => {
            const house = HOUSES[letter];
            return (
              <div
                key={letter}
                id={`house-${letter}`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, letter)}
                onClick={() => {
                  if (selectedItem) {
                    checkPlacement(selectedItem, letter);
                  }
                }}
                className={`flex flex-col items-center h-full justify-between bg-white/95 rounded-3xl border-4 ${
                  house.borderColor
                } shadow-lg relative p-2 md:p-4 text-center cursor-pointer transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.99] ${
                  selectedItem ? 'animate-pulse ring-4 ring-offset-2 ring-yellow-400' : ''
                }`}
              >
                {/* Visual Roof design */}
                <div className={`absolute top-0 left-0 right-0 h-10 rounded-t-2xl bg-gradient-to-r ${house.bgGrad} flex items-center justify-center border-b-2 border-white/20 overflow-hidden shadow-inner`}>
                  <div className="w-full h-full opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent scale-150"></div>
                </div>

                {/* Giản đồ chữ mầm non */}
                <div className="mt-5 md:mt-8 flex flex-col items-center justify-center">
                  <div className={`w-10 h-10 md:w-20 md:h-20 rounded-full flex items-center justify-center border-2 md:border-4 bg-white shadow-md ${house.borderColor} transition-transform group-hover:scale-110`}>
                    <span className="text-xl md:text-6xl font-black text-slate-800 tracking-normal filter drop-shadow-sm leading-none pt-0.5 md:pt-1">
                      {letter}
                    </span>
                  </div>
                  <span className={`text-[9px] md:text-sm font-bold mt-0.5 md:mt-1 uppercase tracking-wide bg-white/85 px-1.5 md:px-2 py-0.5 rounded-full border shadow-xs ${house.colorClass}`}>
                    {house.title}
                  </span>
                </div>

                {/* Items Placed visually inside our gorgeous house garden */}
                <div className="flex-1 w-full bg-slate-50/50 border border-dotted border-slate-200 rounded-xl my-1.5 md:my-2 p-1 overflow-y-auto max-h-[60px] md:max-h-[160px] flex flex-wrap gap-1 md:gap-1.5 justify-center content-start">
                  {Object.entries(placements)
                    .filter(([_, l]) => l === letter)
                    .map(([id, _]) => {
                      const matchedItem = GAME_ITEMS.find((it) => it.id === id);
                      return matchedItem ? (
                        <div
                          key={id}
                          className="flex items-center gap-1 bg-white border border-slate-200 rounded-full px-1.5 py-0.5 md:px-2 md:py-1 shadow-sm text-[10px] md:text-xs"
                          title={matchedItem.name}
                        >
                          <span className="text-sm md:text-lg leading-none">{matchedItem.emoji}</span>
                          <span className="font-medium text-slate-700 hidden md:inline max-w-[60px] truncate">
                            {matchedItem.name}
                          </span>
                        </div>
                      ) : null;
                    })}
                  {Object.values(placements).filter((l) => l === letter).length === 0 && (
                    <div className="text-[9px] md:text-xs text-slate-400 font-sans italic self-center my-auto">
                      Chờ kéo...
                    </div>
                  )}
                </div>

                {/* Visual door button */}
                <div className={`w-8 h-10 md:w-12 md:h-14 rounded-t-lg md:rounded-t-xl bg-amber-700 border md:border-2 border-amber-900 shadow-sm relative flex items-center justify-center ${
                  selectedItem ? 'animate-bounce' : ''
                }`}>
                  <div className="absolute right-1 md:right-1.5 top-1/2 -translate-y-1/2 w-1 md:w-2 h-1 md:h-2 rounded-full bg-yellow-400 shadow-xs"></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Drag Items Tray Section */}
        <div className="bg-white/90 border-4 border-emerald-300 rounded-3xl p-3 shadow-xl flex flex-col justify-between overflow-hidden relative">
          <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-100 rounded-bl-full pointer-events-none opacity-40"></div>
          
          <h3 className="text-xs md:text-sm font-sans font-extrabold text-emerald-800 border-b border-emerald-100 pb-2 mb-2 text-center uppercase tracking-wide">
            🍓 Giỏ đồ chơi cần xếp ({GAME_ITEMS.length - placedCount})
          </h3>

          <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-3 md:grid-cols-2 gap-2 content-start select-none">
            {shuffledItems.map((item) => {
              const isPlaced = placements[item.id] !== undefined;
              const isSelected = selectedItem?.id === item.id;
              
              if (isPlaced) return null;

              return (
                <div
                  key={item.id}
                  id={`item-${item.id}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item)}
                  onClick={() => handleItemSelect(item)}
                  className={`flex flex-col items-center justify-center rounded-2xl p-2 border-2 text-center relative cursor-grab active:cursor-grabbing hover:-translate-y-1 hover:shadow-md transition-all duration-200 ${
                    item.color
                  } ${isSelected ? 'ring-4 ring-yellow-400 scale-105 border-yellow-400 bg-yellow-50' : ''} ${
                    shakingItemId === item.id ? 'animate-shake border-red-500 bg-red-50' : ''
                  }`}
                  style={{ touchAction: 'none' }}
                >
                  {/* Floating Selection Indicator */}
                  {isSelected && (
                    <div className="absolute -top-2 -right-2 bg-yellow-400 border-2 border-white text-yellow-950 font-black text-[10px] px-1 py-0.5 rounded-full animate-bounce shadow-md">
                      Chọn ✓
                    </div>
                  )}

                  <span className="text-3xl md:text-4.5xl filter drop-shadow hover:scale-110 duration-200 block mb-1">
                    {item.emoji}
                  </span>
                  
                  <span className="text-[11px] md:text-xs font-sans font-bold text-gray-800 block line-clamp-1">
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Guidelines info */}
          <div className="mt-2 text-[10px] md:text-xs text-slate-500 font-sans italic text-center border-t border-slate-100 pt-1.5">
            {selectedItem ? (
              <span className="text-blue-600 font-extrabold animate-pulse">
                Hãy click vào một Hộp Nhà để xếp đồ vật này!
              </span>
            ) : (
              <span>💡 Kéo đồ vật vào nhà hoặc nhấn chọn rồi click vào nhà!</span>
            )}
          </div>
        </div>
      </div>

      {/* Completion Modal / Proceed Button */}
      {isFinished && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-md z-30 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full text-center border-8 border-yellow-300 shadow-2xl relative animate-scaleUp">
            
            {/* Glossy top light */}
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/10 rounded-t-2xl pointer-events-none"></div>

            {/* Glowing fireworks icons */}
            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-white shadow-xl">
              <span className="text-5xl animate-bounce">🏆</span>
            </div>

            <div className="mt-10 mb-4">
              <h3 className="text-2xl md:text-3xl font-sans font-black text-amber-600 mb-1 leading-snug">
                CON THẬT TUYỆT VỜI!
              </h3>
              <p className="text-gray-500 font-bold text-sm uppercase tracking-wider mb-4 text-emerald-600">
                ⭐ Bé Giỏi Chữ o - ô - ơ ⭐
              </p>
              
              <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 mb-6 font-medium text-slate-700 text-sm leading-relaxed space-y-1">
                <p>✔ Đã phân loại được cả 9 sự vật!</p>
                <p>✔ Cực kỳ nhanh trí và xuất sắc!</p>
              </div>
            </div>

            {/* Next game action */}
            <button
              id="btn-next-game"
              onClick={() => {
                playSynthSound('click');
                onComplete();
              }}
              className="w-full py-4 px-6 bg-gradient-to-r from-orange-400 to-amber-500 text-white font-black text-lg md:text-xl rounded-2xl shadow-lg border-b-4 border-amber-600 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 active:border-b-0 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Bước Sang Trò Chơi 2 <ArrowRight className="h-6 w-6 animate-pulse" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
