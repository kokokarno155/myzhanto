import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from 'lucide-react';

interface WishBubbleProps {
  id: string;
  content: string;
  authorName: string;
  displayType: 'full' | 'anonymous' | 'censored';
  timestamp: string;
  resetTrigger?: number; // NEW: trigger to reset position
}

export default function WishBubble({
  id, content, authorName, displayType, timestamp, resetTrigger, dark, hideAvatar
}: WishBubbleProps & { dark?: boolean; hideAvatar?: boolean }) {
  const navigate = useNavigate();
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const dragThreshold = 5; // pixels to consider as drag vs click
  const startTime = useRef<number>(0);
  const clickTimeThreshold = 200; // milliseconds to consider as click
  const startPosition = useRef({ x: 0, y: 0 }); // NEW
  const wasDragged = useRef(false); // NEW

  const formatCensoredName = (name: string) => {
    return name.split(' ').map(word => `${word[0]}.`).join(' ');
  };

  const displayName = displayType === 'anonymous'
    ? 'Anonymous'
    : displayType === 'censored'
      ? formatCensoredName(authorName)
      : authorName;

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // NEW: Reset bubble position when resetTrigger changes.
  useEffect(() => {
    setPosition({ x: 0, y: 0 });
  }, [resetTrigger]);

  const handleClick = () => {
    if (!isDragging) {
      const maskedId = btoa(id); // Encode the ID
      navigate(`/wish/${maskedId}`);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    startTime.current = Date.now();
    const point = { x: e.clientX, y: e.clientY };
    startPosition.current = point; // record initial pointer position
    setDragStart(point);
    wasDragged.current = false; // reset flag
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const currentPoint = { x: e.clientX, y: e.clientY };
    const dx = currentPoint.x - dragStart.x;
    const dy = currentPoint.y - dragStart.y;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      wasDragged.current = true;
    }
    
    // Apply damping if moving out-of-bounds
    let dampeningX = dx;
    let dampeningY = dy;
    if (bubbleRef.current) {
      const rect = bubbleRef.current.getBoundingClientRect();
      if (rect.left + dx < 0 || rect.right + dx > window.innerWidth) {
        dampeningX = dx * 0.3; // Reduce horizontal movement
      }
      if (rect.top + dy < 0 || rect.bottom + dy > window.innerHeight) {
        dampeningY = dy * 0.3; // Reduce vertical movement
      }
    }
    const newPos = { x: position.x + dampeningX, y: position.y + dampeningY };
    setPosition(newPos);
    setDragStart(currentPoint);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);
    const dragDuration = Date.now() - startTime.current;
    const dx = e.clientX - startPosition.current.x;
    const dy = e.clientY - startPosition.current.y;
    const totalDistance = Math.sqrt(dx * dx + dy * dy);
    // Only treat as a tap if no significant drag occurred
    if (!wasDragged.current && dragDuration < clickTimeThreshold && totalDistance < dragThreshold) {
      handleClick();
    }
    // NEW: Bounce off if bubble is out of bounds
    handleBoundaryBounce();
  };

  // NEW: Bounce helper function
  const handleBoundaryBounce = () => {
    const bubble = bubbleRef.current;
    if (bubble) {
      const rect = bubble.getBoundingClientRect();
      let newX = position.x;
      let newY = position.y;
      if (rect.left < 0) {
        newX -= rect.left;
      }
      if (rect.right > window.innerWidth) {
        newX -= rect.right - window.innerWidth;
      }
      if (rect.top < 0) {
        newY -= rect.top;
      }
      if (rect.bottom > window.innerHeight) {
        newY -= rect.bottom - window.innerHeight;
      }
      // Apply bounce with a smooth transition by updating state
      setPosition({ x: newX, y: newY });
    }
  };

  // NEW: Add resize listener to re-check boundaries on responsive changes
  useEffect(() => {
    const handleResizeEvent = () => {
      handleBoundaryBounce();
    };
    window.addEventListener('resize', handleResizeEvent);
    return () => window.removeEventListener('resize', handleResizeEvent);
  }, [position]);

  // Pilih warna bubble dan font sesuai theme
  const bubbleGradient = dark
    ? "from-[#b4befe]/60 to-[#a6e3a1]/60"
    : "from-[#f2cdcd]/70 to-[#a6e3a1]/60";
  const textColor = dark ? "text-white" : "text-[#232634]";
  const subTextColor = dark ? "text-gray-300" : "text-[#6c6f85]";
  const borderColor = dark ? "border-white/30" : "border-[#e0bfcf]";

  const transform = `translate(${position.x}px, ${position.y}px) scale(${isDragging ? 1.1 : 1})`;

  return (
    <div className="w-full mx-auto px-4 flex justify-center items-center">
      <div
        ref={bubbleRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClick={(e) => {
          if (wasDragged.current) {
            e.preventDefault();
            e.stopPropagation();
          } else {
            handleClick();
          }
        }}
        className={`group relative bg-gradient-to-br ${bubbleGradient} rounded-full p-4 md:p-6 backdrop-blur-lg ${borderColor} shadow-bubble
          ${isDragging ? 'cursor-grabbing shadow-[0_0_30px_rgba(59,130,246,0.5)]' : 'cursor-grab hover:border-blue-500/50'}
          transition-all duration-300 overflow-hidden flex flex-col items-center w-36 h-36 md:w-48 md:h-48 justify-center select-none touch-none`}
        style={{
          transform,
          zIndex: isDragging ? 50 : 'auto',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15), 0 4px 24px 0 rgba(80, 150, 255, 0.15)'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />
        <div className="relative text-center">
          {/* Hapus avatar/icon, hanya nama dan wish */}
          <div className="flex items-center justify-center gap-2 mb-3">
            {!hideAvatar && (
              <div className={`bg-gray-800 p-1.5 rounded-full ${textColor}`}>
                <User className={`group-hover:text-blue-400 transition-colors ${textColor}`} size={16} />
              </div>
            )}
            <span className={`font-medium text-lg ${textColor}`}>{displayName}</span>
          </div>
          <p className={`text-base md:text-lg line-clamp-2 ${subTextColor}`}>
            {content}
          </p>
        </div>
      </div>
    </div>
  );
}