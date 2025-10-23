
import React from 'react';
import type { TimeZone } from '../types';
import { useAdorisTime } from '../hooks/useAdorisTime';
import { AdorisClock } from './AdorisClock';

interface FeaturedClockDisplayProps {
    featuredTimeZone: TimeZone | null;
}

export const FeaturedClockDisplay: React.FC<FeaturedClockDisplayProps> = ({ featuredTimeZone }) => {
    // This component will have its own time calculation based on the selected timezone
    const { adorisTime } = useAdorisTime(featuredTimeZone?.timeZone);
    
    return (
        <div className={`transition-all duration-500 ease-in-out grid ${featuredTimeZone ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden">
                {featuredTimeZone && (
                    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-lg p-4 sm:p-6 border border-slate-700 flex flex-col items-center">
                        <div className="text-center mb-4">
                            <p className="text-3xl">{featuredTimeZone.flag}</p>
                            <p className="text-2xl font-bold text-indigo-300">{featuredTimeZone.city}</p>
                            <p className="text-md text-gray-400">{featuredTimeZone.country}</p>
                        </div>
                        <div className="w-full max-w-[280px] sm:max-w-[320px]">
                            <AdorisClock time={adorisTime} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
