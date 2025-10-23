
import React, { useRef, useEffect, useState } from 'react';
import { MINUTES_PER_HOUR, SECONDS_PER_MINUTE } from '../constants';

const ROMAN_NUMERALS = [
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 
    'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV',
    'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'
];
// Blued-steel inspired colors
const HAND_COLORS = ['#60A5FA', '#93C5FD', '#BFDBFE']; 

interface RomanAdorisClockProps {
  time: {
    hour: number;
    minute: number;
    second: number;
    tick: number;
  }
}

export const RomanAdorisClock: React.FC<RomanAdorisClockProps> = ({ time }) => {
    const { hour, minute, second, tick } = time;
    const hourIndex = hour - 1; // 0-20

    const containerRef = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState(320);

    useEffect(() => {
        const observer = new ResizeObserver(entries => {
            if (entries[0]) {
                setSize(entries[0].contentRect.width);
            }
        });
        if (containerRef.current) {
            observer.observe(containerRef.current);
        }
        return () => observer.disconnect();
    }, []);

    const secondsWithTicks = second + tick / 49;
    const minutesWithSeconds = minute + secondsWithTicks / SECONDS_PER_MINUTE;
    const hoursWithMinutes = hourIndex + minutesWithSeconds / MINUTES_PER_HOUR;

    const secondsRotation = (secondsWithTicks / SECONDS_PER_MINUTE) * 360;
    const minutesRotation = (minutesWithSeconds / MINUTES_PER_HOUR) * 360;
    const hoursRotation = (hoursWithMinutes / 21) * 360;

    const prevSecondsRotationRef = useRef(secondsRotation);
    useEffect(() => {
        prevSecondsRotationRef.current = secondsRotation;
    });
    const disableSecondsTransition = Math.abs(prevSecondsRotationRef.current - secondsRotation) > 180;
    
    // Responsive Calculations
    const numeralRadius = size * 0.4;
    const numeralFontSize = Math.max(10, size * 0.065);
    const digitalFontSize = Math.max(12, size * 0.075);
    const pivotSize = Math.max(8, size * 0.05);

    return (
        <div className="flex flex-col items-center w-full">
            {/* Analog Clock */}
            <div 
                ref={containerRef}
                className="relative w-full rounded-full shadow-2xl p-2 bg-slate-800"
                style={{
                    aspectRatio: '1 / 1',
                    boxShadow: '8px 8px 15px #111827, -8px -8px 15px #2b3852',
                }}
            >
              <div 
                  className="relative w-full h-full rounded-full border-2 border-yellow-900"
                   style={{
                      background: '#4A5568',
                      backgroundImage: 'url(https://www.transparenttextures.com/patterns/concrete-wall.png)',
                      boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5)'
                  }}
              >
                
                {/* Digital Display */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center z-20">
                    <p className="font-mono text-gray-200 tabular-nums" style={{ fontSize: `${digitalFontSize}px`, textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}>
                        {String(hour).padStart(2, '0')}:
                        {String(minute).padStart(2, '0')}:
                        {String(second).padStart(2, '0')}
                    </p>
                </div>

                {/* Center Pivot */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full z-30 border border-gray-900"
                  style={{
                    width: `${pivotSize}px`, height: `${pivotSize}px`,
                    background: 'radial-gradient(circle at 30% 30%, #E5E7EB, #9CA3AF)',
                    boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)'
                  }}
                ></div>

                {/* Roman Numerals */}
                {ROMAN_NUMERALS.map((numeral, i) => {
                    const angle = i * (360 / 21);
                    return (
                        <div
                            key={i}
                            className="absolute top-1/2 left-1/2 flex justify-center items-center"
                            style={{
                                width: `${numeralFontSize * 2}px`, height: `${numeralFontSize * 2}px`, margin: `-${numeralFontSize}px`,
                                transform: `rotate(${angle}deg) translate(0, -${numeralRadius}px) rotate(-${angle}deg)`
                            }}
                        >
                            <span 
                                className="font-serif text-gray-300"
                                style={{ fontSize: `${numeralFontSize}px`, textShadow: '1px 1px 2px rgba(0,0,0,0.7)'}}
                            >
                                {numeral}
                            </span>
                        </div>
                    );
                })}
                
                {/* Hands */}
                {/* Hour Hand (Spade) */}
                <div
                    className="absolute bottom-1/2 left-1/2"
                    style={{
                        width: `${Math.max(4, size*0.025)}px`, height: '28%', transformOrigin: 'bottom',
                        transform: `translateX(-50%) rotate(${hoursRotation}deg)`,
                        transition: 'transform 0.1s linear', zIndex: 10,
                        filter: `drop-shadow(0 2px 3px rgba(0,0,0,0.5)) drop-shadow(0 0 3px ${HAND_COLORS[0]})`
                    }}
                >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-4 rounded-full" style={{ background: HAND_COLORS[0]}} />
                    <div className="w-1/3 h-full mx-auto" style={{ background: HAND_COLORS[0]}} />
                </div>
                {/* Minute Hand (Spade) */}
                <div
                    className="absolute bottom-1/2 left-1/2"
                    style={{
                        width: `${Math.max(3, size*0.018)}px`, height: '38%', transformOrigin: 'bottom',
                        transform: `translateX(-50%) rotate(${minutesRotation}deg)`,
                        transition: 'transform 0.1s linear', zIndex: 11,
                         filter: `drop-shadow(0 2px 3px rgba(0,0,0,0.5)) drop-shadow(0 0 3px ${HAND_COLORS[1]})`
                    }}
                >
                     <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-3 rounded-full" style={{ background: HAND_COLORS[1]}} />
                     <div className="w-1/3 h-full mx-auto" style={{ background: HAND_COLORS[1]}} />
                </div>
                 {/* Second Hand */}
                <div
                    className="absolute bottom-1/2 left-1/2"
                    style={{
                        width: `${Math.max(1, size*0.006)}px`, height: '42%', transformOrigin: 'bottom',
                        transform: `translateX(-50%) rotate(${secondsRotation}deg)`,
                        transition: disableSecondsTransition ? 'none' : 'transform 0.1s linear', zIndex: 12
                    }}
                >
                    <div className="w-full h-[85%]" style={{ background: HAND_COLORS[2], filter: `drop-shadow(0 0 3px ${HAND_COLORS[2]})` }} />
                     <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-6" style={{ background: HAND_COLORS[2] }} />
                </div>
               </div>
            </div>
        </div>
    );
};
