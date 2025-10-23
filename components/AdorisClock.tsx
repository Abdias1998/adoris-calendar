
import React, { useRef, useEffect, useState } from 'react';
import {
  ADORIS_HOUR_NAMES,
  ADORIS_CYCLE_THEMES,
  MINUTES_PER_HOUR,
  SECONDS_PER_MINUTE,
} from '../constants';

const PREMIUM_HAND_COLORS = ['#FFD700', '#E5E7EB', '#60A5FA']; // Vibrant Gold, Silver-Gray, Steel Blue

interface AdorisClockProps {
  time: {
    hour: number;
    minute: number;
    second: number;
    tick: number;
  }
}

export const AdorisClock: React.FC<AdorisClockProps> = ({ time }) => {
    const { hour, minute, second, tick } = time;
    const hourIndex = hour - 1; // 0-20 for array indexing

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

    const cycleIndex = Math.floor(hourIndex / 7);
    const currentTheme = ADORIS_CYCLE_THEMES[cycleIndex];
    const currentHourName = ADORIS_HOUR_NAMES[hourIndex];
    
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

    // Responsive calculations
    const hourLabelRadius = size * 0.43;
    const hourFontSize = Math.max(10, size * 0.05);
    const centerFontSize = Math.max(8, size * 0.05);
    const handWidthHour = Math.max(2, size * 0.018);
    const handWidthMinute = Math.max(2, size * 0.0125);
    const handWidthSecond = Math.max(1, size * 0.006);
    const pivotSize = Math.max(8, size * 0.05);


    return (
        <div className="flex flex-col items-center w-full">
            {/* Digital Display */}
            <div 
                className={`w-full p-3 sm:p-4 rounded-lg shadow-inner border ${currentTheme.bg} ${currentTheme.text} ${currentTheme.border} mb-4 sm:mb-6 text-center transition-colors`}
                title={`${hour}. ${currentHourName}`}
            >
                <h3 className="text-base sm:text-lg font-bold">{currentTheme.name}</h3>
                <p className="text-2xl sm:text-3xl font-mono my-1 tracking-tight">
                    {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}:{String(second).padStart(2, '0')}
                </p>
                <p className="text-xs sm:text-sm font-semibold opacity-90 truncate">{currentHourName}</p>
            </div>

            {/* Analog Clock */}
            <div
                ref={containerRef}
                className="relative w-full rounded-full border-2 border-slate-700"
                style={{
                    aspectRatio: '1 / 1',
                    background: `radial-gradient(ellipse at center, #4A5568 0%, #1A202C 100%)`,
                    boxShadow: '0 10px 25px rgba(0,0,0,0.3), inset 0 3px 8px rgba(0,0,0,0.5)'
                }}
            >
                {/* Background Cycle Arcs */}
                <div
                    className="absolute inset-1 rounded-full opacity-30"
                    style={{
                        background: `conic-gradient(
                            from -98.57deg,
                            rgba(255, 215, 0, 0.25) 0deg 120deg,
                            rgba(229, 231, 235, 0.2) 120deg 240deg,
                            rgba(90, 155, 213, 0.25) 240deg 360deg
                        )`,
                    }}
                />
                
                {/* Center Text */}
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-300 text-center z-20">
                     <div className="font-semibold leading-tight tracking-wider" style={{ fontSize: `${centerFontSize}px`, textShadow: '0 0 5px rgba(255,255,255,0.2)' }}>▲<br/>777<br/>YHWH<br/>▼</div>
                </div>

                {/* Hour Labels */}
                {Array.from({ length: 21 }).map((_, i) => {
                    const angle = i * (360 / 21);
                    const labelCycleIndex = Math.floor(i / 7);
                    const color = PREMIUM_HAND_COLORS[labelCycleIndex];
                    return (
                        <div
                            key={i}
                            className="absolute top-1/2 left-1/2 flex justify-center items-center"
                            style={{
                                width: `${hourFontSize*2}px`, height: `${hourFontSize*2}px`, margin: `-${hourFontSize}px`,
                                transform: `rotate(${angle}deg) translate(0, -${hourLabelRadius}px) rotate(-${angle}deg)`
                            }}
                        >
                            <span 
                                className="font-bold"
                                style={{ 
                                  fontSize: `${hourFontSize}px`,
                                  color: color, 
                                  filter: `drop-shadow(0 0 3px ${color}A0)`
                                }}
                            >
                                {i + 1}
                            </span>
                        </div>
                    );
                })}
                
                {/* Hands */}
                <div
                    className="absolute bottom-1/2 left-1/2"
                    style={{
                        width: `${handWidthHour}px`, height: '25%', transformOrigin: 'bottom',
                        transform: `translateX(-50%) rotate(${hoursRotation}deg)`,
                        transition: 'transform 0.1s linear', zIndex: 10,
                        filter: `drop-shadow(0 3px 5px rgba(0,0,0,0.5)) drop-shadow(0 0 5px ${PREMIUM_HAND_COLORS[0]})`
                    }}
                >
                    <div style={{ background: PREMIUM_HAND_COLORS[0], width: '100%', height: '100%', clipPath: 'polygon(30% 0, 70% 0, 100% 100%, 0% 100%)' }} />
                </div>
                <div
                    className="absolute bottom-1/2 left-1/2"
                    style={{
                        width: `${handWidthMinute}px`, height: '35%', transformOrigin: 'bottom',
                        transform: `translateX(-50%) rotate(${minutesRotation}deg)`,
                        transition: 'transform 0.1s linear', zIndex: 11,
                        filter: `drop-shadow(0 3px 5px rgba(0,0,0,0.5)) drop-shadow(0 0 5px ${PREMIUM_HAND_COLORS[1]})`
                    }}
                >
                     <div style={{ background: PREMIUM_HAND_COLORS[1], width: '100%', height: '100%', clipPath: 'polygon(30% 0, 70% 0, 100% 100%, 0% 100%)' }} />
                </div>
                <div
                    className="absolute bottom-1/2 left-1/2"
                    style={{
                        width: `${handWidthSecond}px`, height: '40%', transformOrigin: 'bottom',
                        transform: `translateX(-50%) rotate(${secondsRotation}deg)`,
                        transition: disableSecondsTransition ? 'none' : 'transform 0.1s linear', zIndex: 12
                    }}
                >
                    <div className="w-full h-full" style={{ background: PREMIUM_HAND_COLORS[2], filter: `drop-shadow(0 2px 3px rgba(0,0,0,0.4)) drop-shadow(0 0 5px ${PREMIUM_HAND_COLORS[2]})` }} />
                    <div 
                      className="absolute left-1/2 -translate-x-1/2 rounded-full" 
                      style={{ bottom: `-${size * 0.01}px`, width: `${size * 0.02}px`, height: `${size * 0.02}px`, background: PREMIUM_HAND_COLORS[2] }}
                    />
                </div>

                {/* Pivot */}
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full z-30 border border-gray-900"
                    style={{
                        width: `${pivotSize}px`, height: `${pivotSize}px`,
                        background: 'radial-gradient(circle at 30% 30%, #E5E7EB, #9CA3AF)',
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.2)'
                    }}
                ></div>
            </div>
        </div>
    );
};
