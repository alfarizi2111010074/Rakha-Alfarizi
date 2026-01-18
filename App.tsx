
import React, { useState, useEffect } from 'react';
import { BookingStep, User, BookingData } from './types';
import { VENUE_NAME } from './constants';
import AuthForm from './components/AuthForm';
import Header from './components/Header';
import BookingFlow from './components/BookingFlow';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentStep, setCurrentStep] = useState<BookingStep>(BookingStep.SELECT_DATE);
  const [bookingData, setBookingData] = useState<Partial<BookingData>>({});

  useEffect(() => {
    const savedUser = localStorage.getItem('azka_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('azka_user', JSON.stringify(userData));
    setCurrentStep(BookingStep.SELECT_DATE);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('azka_user');
    setCurrentStep(BookingStep.SELECT_DATE);
    setBookingData({});
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header user={null} onLogout={() => {}} />
        <main className="flex-grow flex items-center justify-center p-4">
          <AuthForm onAuthSuccess={handleLogin} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header user={user} onLogout={handleLogout} />
      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
        <BookingFlow 
          currentStep={currentStep} 
          setCurrentStep={setCurrentStep}
          bookingData={bookingData}
          setBookingData={setBookingData}
        />
      </main>
      <footer className="bg-white border-t py-8 text-center">
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">&copy; {new Date().getFullYear()} {VENUE_NAME}</p>
        <p className="text-slate-300 text-[10px] mt-1 italic">Dikelola oleh Azka Sport Management Indonesia</p>
      </footer>
    </div>
  );
};

export default App;
