
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { AdorisClock } from './components/AdorisClock';
import { RomanAdorisClock } from './components/RomanAdorisClock';
import { CalendarHeader, MonthGrid } from './components/CalendarComponents';
import { YearPickerModal } from './components/YearPickerModal';
import { TaskModal } from './components/TaskModal';
import { CountryPickerModal } from './components/CountryPickerModal';
import { FeaturedClockDisplay } from './components/FeaturedClockDisplay';
import { AlarmModal } from './components/AlarmModal';
import { SettingsModal } from './components/SettingsModal';
import { UpcomingTasksDropdown } from './components/UpcomingTasksDropdown';
import { useAdorisTime } from './hooks/useAdorisTime';
import { useTasks } from './hooks/useTasks';
import { useTaskNotifications } from './hooks/useTaskNotifications';
import { useCalendarPreferences } from './hooks/useCalendarPreferences';
import { generateYear, convertAdorisTimeToMillis } from './utils/calendar';
import { TIMEZONES, PERFECT_YEAR_DAYS_PER_MONTH, ADORIS_DAYS_PER_YEAR, GREGORIAN_EPOCH_DATE } from './constants';
import type { DayIdentifier, TimeZone, Task } from './types';
import { BellIcon, SettingsIcon } from './components/icons';

function App() {
  const { adorisTime, adorisDate, totalAdorisDays } = useAdorisTime(); // Local time
  
  const [viewedYear, setViewedYear] = useState(adorisDate.year);
  const [viewedMonthIndex, setViewedMonthIndex] = useState(adorisDate.monthIndex);
  const [isAnimating, setIsAnimating] = useState(false);

  const { preferences, setTheme, setShowTaskCount, setShowSpiritualAttributes } = useCalendarPreferences();

  useEffect(() => {
    setViewedYear(adorisDate.year);
    setViewedMonthIndex(adorisDate.monthIndex);
  }, [adorisDate.year, adorisDate.monthIndex]);

  const yearCalendar = useMemo(() => generateYear(viewedYear), [viewedYear]);
  const currentMonth = yearCalendar.months[viewedMonthIndex];

  const [isYearPickerOpen, setYearPickerOpen] = useState(false);
  const [isTaskModalOpen, setTaskModalOpen] = useState(false);
  const [isCountryPickerOpen, setCountryPickerOpen] = useState(false);
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [isUpcomingTasksOpen, setIsUpcomingTasksOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DayIdentifier | null>(null);
  const [featuredTimeZone, setFeaturedTimeZone] = useState<TimeZone | null>(null);

  const { tasks, addTask, toggleTask, deleteTask } = useTasks();
  const { upcomingTasks, ringingTask, dismissAlarm, initializeAudio } = useTaskNotifications(tasks);
  
  // Initialise le contexte audio lors de la première interaction de l'utilisateur
  useEffect(() => {
    const initAudioOnFirstInteraction = () => {
        initializeAudio();
        window.removeEventListener('click', initAudioOnFirstInteraction);
        window.removeEventListener('touchstart', initAudioOnFirstInteraction);
    };

    window.addEventListener('click', initAudioOnFirstInteraction);
    window.addEventListener('touchstart', initAudioOnFirstInteraction);

    return () => {
        window.removeEventListener('click', initAudioOnFirstInteraction);
        window.removeEventListener('touchstart', initAudioOnFirstInteraction);
    };
  }, [initializeAudio]);


  const tasksForSelectedDay = useMemo(() => {
    if (!selectedDay) return [];
    return tasks.filter(task => 
      task.year === selectedDay.year &&
      task.monthIndex === selectedDay.monthIndex &&
      task.dayOfMonth === selectedDay.dayOfMonth
    );
  }, [tasks, selectedDay]);
  
  const handleAddTask = useCallback((taskData: Omit<Task, 'id' | 'isCompleted' | 'reminderDateTime'>) => {
    const getDayOfYear = (monthIndex: number, dayOfMonth: number): number => {
        let dayOfYear = 0;
        for (let i = 0; i < monthIndex; i++) {
            dayOfYear += PERFECT_YEAR_DAYS_PER_MONTH[i];
        }
        return dayOfYear + dayOfMonth - 1;
    };

    const targetDayId = {
        year: taskData.year,
        monthIndex: taskData.monthIndex,
        dayOfMonth: taskData.dayOfMonth,
    };

    const targetDayOfYear = getDayOfYear(targetDayId.monthIndex, targetDayId.dayOfMonth);
    const currentDayOfYear = getDayOfYear(adorisDate.monthIndex, adorisDate.day);

    const dayDelta = targetDayOfYear - currentDayOfYear;
    const yearDelta = targetDayId.year - adorisDate.year;
    const totalDayDifference = dayDelta + (yearDelta * ADORIS_DAYS_PER_YEAR);
    const targetTotalAdorisDays = totalAdorisDays + totalDayDifference;

    const gregorianDayStartMillis = GREGORIAN_EPOCH_DATE.getTime() + (targetTotalAdorisDays * 24 * 60 * 60 * 1000);
    
    const [taskHour, taskMinute] = taskData.time.split(':').map(Number);
    const gregorianMillisIntoDay = convertAdorisTimeToMillis(taskHour, taskMinute);
    
    const reminderDateTime = new Date(gregorianDayStartMillis + gregorianMillisIntoDay).toISOString();

    addTask({ ...taskData, reminderDateTime });
  }, [adorisDate, totalAdorisDays, addTask]);

  const changeMonth = (newIndexCallback: (prev: number) => number) => {
    setIsAnimating(true);
    setTimeout(() => {
      setViewedMonthIndex(newIndexCallback);
      setIsAnimating(false);
    }, 150);
  };
  const goToNextMonth = () => changeMonth(prev => (prev + 1) % yearCalendar.months.length);
  const goToPrevMonth = () => changeMonth(prev => (prev - 1 + yearCalendar.months.length) % yearCalendar.months.length);

  const selectYear = (year: number) => {
    setViewedYear(year);
    setYearPickerOpen(false);
  };

  const openTaskModal = useCallback((day: number, isEnabled: boolean) => {
    if (!isEnabled) return;
    setSelectedDay({ year: viewedYear, monthIndex: viewedMonthIndex, dayOfMonth: day });
    setTaskModalOpen(true);
  }, [viewedYear, viewedMonthIndex]);

  const selectTimeZone = (tz: TimeZone) => {
    setFeaturedTimeZone(tz);
    setCountryPickerOpen(false);
  }

  return (
    <div className="bg-slate-900 min-h-screen font-sans text-gray-200">
      <header className="bg-slate-900/70 backdrop-blur-md sticky top-0 z-20 shadow-lg shadow-black/20 p-4 flex justify-between items-center border-b border-slate-700">
        <h1 className="text-xl sm:text-2xl font-bold text-indigo-300" style={{textShadow: '0 0 8px rgba(165, 180, 252, 0.4)'}}>Calendrier ADORIS</h1>
        <div className="flex items-center gap-4">
          <div className="relative">
            <button 
                onClick={() => setIsUpcomingTasksOpen(prev => !prev)}
                className="text-gray-400 hover:text-indigo-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:ring-indigo-400 rounded-full p-1"
                aria-label="Voir les rappels à venir"
            >
                <BellIcon className="h-7 w-7"/>
                {upcomingTasks.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-xs items-center justify-center">
                      {upcomingTasks.length > 9 ? '9+' : upcomingTasks.length}
                    </span>
                  </span>
                )}
            </button>
          </div>
          <button onClick={() => setSettingsOpen(true)} className="text-gray-400 hover:text-indigo-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:ring-indigo-400 rounded-full p-1" aria-label="Préférences">
            <SettingsIcon className="h-7 w-7" />
          </button>
        </div>
      </header>

      <main className="container mx-auto p-2 sm:p-4 md:p-6 flex flex-col items-center gap-6 md:gap-8">
        
        <section className="flex flex-wrap justify-center items-start gap-4 sm:gap-8 w-full">
            <div className="w-full md:w-auto flex-grow flex flex-col items-center">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 text-center text-indigo-200">Horloge Spirituelle (Heure Locale)</h2>
                <div className="w-full max-w-[280px] sm:max-w-[320px] mx-auto">
                    <AdorisClock time={adorisTime} />
                </div>
            </div>
             <div className="w-full md:w-auto flex-grow flex flex-col items-center">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 text-center text-indigo-200">Horloge Romaine (Heure Locale)</h2>
                <div className="w-full max-w-[280px] sm:max-w-[320px] mx-auto">
                    <RomanAdorisClock time={adorisTime} />
                </div>
            </div>
        </section>

        <section className="w-full max-w-7xl bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-lg p-2 sm:p-4 md:p-6 border border-slate-700">
           <CalendarHeader 
              monthIndex={viewedMonthIndex}
              monthName={currentMonth.name}
              year={viewedYear}
              onPrevMonth={goToPrevMonth}
              onNextMonth={goToNextMonth}
              onYearClick={() => setYearPickerOpen(true)}
            />
            <div className={`transition-opacity duration-150 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
                <MonthGrid 
                    month={currentMonth}
                    onDayClick={openTaskModal}
                    tasks={tasks}
                    viewedYear={viewedYear}
                    currentDate={adorisDate}
                    preferences={preferences}
                />
            </div>
        </section>
        
        <section className="w-full max-w-7xl text-center p-4">
            <h2 className="text-xl sm:text-2xl font-semibold mb-4 text-indigo-200">Explorateur du Temps Mondial</h2>
            <button 
                onClick={() => setCountryPickerOpen(true)}
                className="bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-500 transition-all duration-300 transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:ring-indigo-400 shadow-lg"
            >
                Choisir un lieu
            </button>
            <div className="mt-6">
                <FeaturedClockDisplay featuredTimeZone={featuredTimeZone} />
            </div>
        </section>

      </main>

      <UpcomingTasksDropdown
        isOpen={isUpcomingTasksOpen}
        onClose={() => setIsUpcomingTasksOpen(false)}
        tasks={upcomingTasks}
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setSettingsOpen(false)}
        preferences={preferences}
        setTheme={setTheme}
        setShowTaskCount={setShowTaskCount}
        setShowSpiritualAttributes={setShowSpiritualAttributes}
      />

      {isYearPickerOpen && (
          <YearPickerModal 
              isOpen={isYearPickerOpen}
              onClose={() => setYearPickerOpen(false)}
              currentYear={viewedYear}
              onSelectYear={selectYear}
          />
      )}
      
      {isTaskModalOpen && selectedDay && (
          <TaskModal 
              isOpen={isTaskModalOpen}
              onClose={() => setTaskModalOpen(false)}
              dayId={selectedDay}
              tasks={tasksForSelectedDay}
              addTask={handleAddTask}
              toggleTask={toggleTask}
              deleteTask={deleteTask}
          />
      )}

      {isCountryPickerOpen && (
          <CountryPickerModal
              isOpen={isCountryPickerOpen}
              onClose={() => setCountryPickerOpen(false)}
              timezones={TIMEZONES}
              onSelect={selectTimeZone}
          />
      )}

      <AlarmModal 
        isOpen={!!ringingTask}
        onClose={dismissAlarm}
        task={ringingTask}
      />
    </div>
  );
}

export default App;
