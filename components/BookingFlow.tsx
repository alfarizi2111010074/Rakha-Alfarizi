
import React, { useState, useEffect, useMemo } from 'react';
import { BookingStep, BookingData } from '../types';
import { 
  COURTS, 
  getAvailableStartHours, 
  getPersistentBookings,
  saveBookingToDb,
  MIN_DATE, 
  MAX_DATE,
  VENUE_NAME,
  PRICE_PER_HOUR,
  SavedBooking
} from '../constants';
import StepIndicator from './StepIndicator';

interface BookingFlowProps {
  currentStep: BookingStep;
  setCurrentStep: (step: BookingStep) => void;
  bookingData: Partial<BookingData>;
  setBookingData: React.Dispatch<React.SetStateAction<Partial<BookingData>>>;
}

const BookingFlow: React.FC<BookingFlowProps> = ({ currentStep, setCurrentStep, bookingData, setBookingData }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [dbBookings, setDbBookings] = useState<SavedBooking[]>([]);

  // Load bookings whenever we are at a step that needs it
  useEffect(() => {
    setDbBookings(getPersistentBookings());
  }, [currentStep]);

  const handleDateSelect = (date: string) => {
    setBookingData({ date });
    setCurrentStep(BookingStep.SELECT_TIME);
  };

  const handleTimeSelect = (timeSlot: string) => {
    setBookingData({ ...bookingData, timeSlot });
    setCurrentStep(BookingStep.SELECT_DURATION);
  };

  const handleDurationSelect = (duration: number) => {
    setBookingData({ ...bookingData, duration, price: duration * PRICE_PER_HOUR });
    setCurrentStep(BookingStep.SELECT_COURT);
  };

  const handleCourtSelect = (courtId: string) => {
    const court = COURTS.find(c => c.id === courtId);
    if (!court) return;
    setBookingData({ ...bookingData, courtId: court.id, courtName: court.name });
    setCurrentStep(BookingStep.SUMMARY);
  };

  const handleFinalConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate API delay
    setTimeout(() => {
      // PERSIST THE BOOKING
      const newEntry: SavedBooking = {
        date: bookingData.date!,
        courtId: bookingData.courtId!,
        startHour: parseInt(bookingData.timeSlot!.split(':')[0]),
        duration: bookingData.duration!
      };
      saveBookingToDb(newEntry);
      
      setBookingData({ ...bookingData, status: 'Menunggu Konfirmasi' });
      setCurrentStep(BookingStep.SUCCESS);
      setIsProcessing(false);
    }, 1500);
  };

  // AVAILABILITY LOGIC
  const checkIsCourtOccupiedAtHour = (courtId: string, date: string, hour: number) => {
    return dbBookings.some(b => {
      if (b.date !== date || b.courtId !== courtId) return false;
      const endHour = b.startHour + b.duration;
      return hour >= b.startHour && hour < endHour;
    });
  };

  const isCourtAvailableForBlock = (courtId: string, date: string, startTime: string, duration: number) => {
    const startH = parseInt(startTime.split(':')[0]);
    for (let i = 0; i < duration; i++) {
      if (checkIsCourtOccupiedAtHour(courtId, date, startH + i)) return false;
    }
    return true;
  };

  const countAvailableCourtsForBlock = (date: string, startTime: string, duration: number) => {
    return COURTS.filter(c => isCourtAvailableForBlock(c.id, date, startTime, duration)).length;
  };

  const getMaxDurationAllowed = (startTime: string) => {
    const startH = parseInt(startTime.split(':')[0]);
    return Math.min(4, 24 - startH); // Close at midnight
  };

  const renderContent = () => {
    switch (currentStep) {
      case BookingStep.SELECT_DATE:
        return (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center tracking-tight">
              <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center mr-3 text-xs shadow-lg shadow-emerald-100">1</span>
              Pilih Tanggal
            </h3>
            <input 
              type="date" 
              min={MIN_DATE} 
              max={MAX_DATE}
              value={bookingData.date || ""}
              onChange={(e) => handleDateSelect(e.target.value)}
              className="w-full p-5 border-2 border-slate-50 rounded-2xl focus:border-emerald-500 outline-none text-xl font-black text-slate-800 bg-slate-50 mb-4 transition-all"
            />
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-start space-x-3">
               <svg className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               <p className="text-[11px] font-bold text-emerald-800 leading-relaxed uppercase tracking-tight">
                 Admin: Jadwal tersedia Jan - Jul 2026. Booking yang sudah lunas akan otomatis menutup slot lapangan.
               </p>
            </div>
          </div>
        );

      case BookingStep.SELECT_TIME:
        const startHours = getAvailableStartHours(bookingData.date!);
        return (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-slate-800 flex items-center tracking-tight">
                <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center mr-3 text-xs shadow-lg shadow-emerald-100">2</span>
                Mulai Jam
              </h3>
              <button onClick={() => setCurrentStep(BookingStep.SELECT_DATE)} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline">Ubah Tanggal</button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {startHours.map(hour => {
                const availableCount = countAvailableCourtsForBlock(bookingData.date!, hour, 1);
                const isFull = availableCount === 0;
                return (
                  <button
                    key={hour}
                    disabled={isFull}
                    onClick={() => handleTimeSelect(hour)}
                    className={`p-4 border-2 rounded-2xl transition-all text-sm font-black flex flex-col items-center
                      ${isFull 
                        ? 'bg-slate-50 border-slate-50 text-slate-300 line-through cursor-not-allowed opacity-50' 
                        : 'border-slate-50 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 bg-slate-50'
                      }`}
                  >
                    <span>{hour}</span>
                    {!isFull && <span className="text-[9px] text-emerald-600 mt-1 uppercase tracking-tighter">{availableCount} Slot</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case BookingStep.SELECT_DURATION:
        const maxDur = getMaxDurationAllowed(bookingData.timeSlot!);
        return (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-slate-800 flex items-center tracking-tight">
                <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center mr-3 text-xs shadow-lg shadow-emerald-100">3</span>
                Berapa Jam?
              </h3>
              <button onClick={() => setCurrentStep(BookingStep.SELECT_TIME)} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline">Ubah Jam</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(d => {
                const isPossible = d <= maxDur;
                const courtsAvailable = isPossible ? countAvailableCourtsForBlock(bookingData.date!, bookingData.timeSlot!, d) : 0;
                const isDisabled = courtsAvailable === 0;

                return (
                  <button
                    key={d}
                    disabled={isDisabled}
                    onClick={() => handleDurationSelect(d)}
                    className={`p-6 border-2 rounded-2xl transition-all text-left group
                      ${isDisabled 
                        ? 'bg-slate-50 border-slate-50 text-slate-300 opacity-50' 
                        : 'border-slate-50 hover:border-emerald-500 hover:bg-white text-slate-800 bg-slate-50'
                      }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                       <span className={`text-2xl font-black ${isDisabled ? 'text-slate-300' : 'text-slate-800'}`}>{d} Jam</span>
                    </div>
                    <p className={`text-[10px] font-black uppercase tracking-widest ${isDisabled ? 'text-slate-300' : 'text-emerald-600'}`}>
                      {isDisabled ? (d > maxDur ? 'TUTUP' : 'PENUH') : `${courtsAvailable} LAPANGAN`}
                    </p>
                    {!isDisabled && <div className="mt-4 text-xs font-bold text-slate-500">Rp {(d * PRICE_PER_HOUR).toLocaleString('id-ID')}</div>}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case BookingStep.SELECT_COURT:
        return (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-slate-800 flex items-center tracking-tight">
                <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center mr-3 text-xs shadow-lg shadow-emerald-100">4</span>
                Pilih Lapangan
              </h3>
              <button onClick={() => setCurrentStep(BookingStep.SELECT_DURATION)} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline">Ubah Durasi</button>
            </div>

            <div className="space-y-4">
              {COURTS.map(court => {
                const isAvailable = isCourtAvailableForBlock(court.id, bookingData.date!, bookingData.timeSlot!, bookingData.duration!);
                return (
                  <button
                    key={court.id}
                    disabled={!isAvailable}
                    onClick={() => handleCourtSelect(court.id)}
                    className={`w-full flex justify-between items-center p-6 border-2 rounded-3xl transition-all
                      ${!isAvailable 
                        ? 'bg-slate-50 border-slate-50 text-slate-200 cursor-not-allowed grayscale' 
                        : 'bg-slate-50 border-slate-50 hover:border-emerald-500 hover:bg-white'
                      }`}
                  >
                    <div className="text-left">
                      <h4 className="text-lg font-black text-slate-800">{court.name}</h4>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Premium Vinyl Floor</p>
                    </div>
                    <div className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest
                      ${!isAvailable ? 'bg-rose-100 text-rose-400' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-100'}`}>
                      {isAvailable ? 'Pilih' : 'Terpakai'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case BookingStep.SUMMARY:
        return (
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 animate-in zoom-in-95 duration-500">
            <h3 className="text-2xl font-black text-slate-900 mb-8 text-center italic tracking-tighter">REVIEW PESANAN</h3>
            <div className="space-y-5 mb-8 bg-slate-900 text-white p-8 rounded-[32px] relative overflow-hidden shadow-2xl">
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-emerald-500/20 blur-3xl rounded-full"></div>
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">TEMPAT</span>
                <span className="font-black text-emerald-400 text-sm">{VENUE_NAME}</span>
              </div>
              <div className="flex justify-between items-start py-1">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">JADWAL</span>
                <div className="text-right">
                    <p className="font-black text-sm">{new Date(bookingData.date!).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                    <p className="text-xs text-emerald-400 font-bold">{bookingData.timeSlot} — {parseInt(bookingData.timeSlot!.split(':')[0]) + bookingData.duration!}:00</p>
                </div>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">LAPANGAN</span>
                <span className="font-black text-sm">{bookingData.courtName}</span>
              </div>
              <div className="flex justify-between items-center pt-6 mt-4 border-t border-white/20">
                <span className="text-white font-black text-lg italic">TOTAL</span>
                <span className="text-3xl font-black text-emerald-400 tracking-tighter">Rp {bookingData.price!.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setCurrentStep(BookingStep.SELECT_COURT)} className="py-4 text-slate-400 text-xs font-black uppercase tracking-widest hover:text-slate-600 transition-colors">Batal</button>
              <button onClick={() => setCurrentStep(BookingStep.PAYMENT)} className="py-4 bg-emerald-600 text-white text-xs font-black rounded-2xl shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all uppercase tracking-widest">Lanjut Bayar</button>
            </div>
          </div>
        );

      case BookingStep.PAYMENT:
        return (
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 animate-in fade-in duration-500">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">PEMBAYARAN</h3>
              <p className="text-slate-500 text-xs font-medium">Mohon transfer sesuai nominal:</p>
              <div className="my-4 text-4xl font-black text-emerald-600 tracking-tighter italic">Rp {bookingData.price!.toLocaleString('id-ID')}</div>
            </div>

            <div className="bg-slate-50 border-2 border-slate-100 p-6 rounded-3xl mb-8 space-y-4">
               <div className="flex justify-between items-center">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">BANK</span>
                 <span className="font-black text-slate-800 text-sm">MANDIRI</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">REKENING</span>
                 <span className="font-black text-emerald-700 text-lg">900-11-22-334455</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">NAMA</span>
                 <span className="font-black text-slate-800 text-[10px]">AZKA SPORT MANAGEMENT</span>
               </div>
            </div>

            <form onSubmit={handleFinalConfirmation} className="space-y-6">
              <div className="relative">
                <input type="file" className="hidden" id="proof" required onChange={(e) => setBookingData({...bookingData, paymentProof: e.target.files?.[0]?.name})} />
                <label htmlFor="proof" className="w-full flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-100 rounded-[32px] bg-slate-50 hover:bg-white hover:border-emerald-400 transition-all cursor-pointer group">
                   <svg className="h-10 w-10 text-slate-200 group-hover:text-emerald-500 mb-3 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-emerald-600">{bookingData.paymentProof || "Upload Bukti Transfer"}</span>
                </label>
              </div>
              <button
                type="submit"
                disabled={isProcessing || !bookingData.paymentProof}
                className={`w-full py-5 rounded-[24px] font-black text-xs text-white shadow-2xl transition-all uppercase tracking-widest
                  ${isProcessing || !bookingData.paymentProof ? 'bg-slate-300' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100 active:scale-95'}`}
              >
                {isProcessing ? 'MEMPROSES...' : 'KONFIRMASI PEMBAYARAN'}
              </button>
            </form>
          </div>
        );

      case BookingStep.SUCCESS:
        return (
          <div className="bg-white p-12 rounded-[50px] shadow-2xl border border-slate-50 text-center animate-in zoom-in-90 duration-700">
             <div className="w-24 h-24 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-200">
                <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="4"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
             </div>
             <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter italic uppercase">BOOKING DONE!</h3>
             <p className="text-slate-400 text-xs font-bold mb-10 leading-relaxed max-w-xs mx-auto uppercase tracking-tighter">Lapangan Anda telah diamankan. Admin akan memverifikasi dalam beberapa menit.</p>
             
             <button
                onClick={() => {
                  setBookingData({});
                  setCurrentStep(BookingStep.SELECT_DATE);
                }}
                className="w-full py-5 bg-slate-900 text-white font-black rounded-[24px] hover:bg-slate-800 transition-all uppercase tracking-widest text-[10px]"
              >
                KEMBALI KE BERANDA
              </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <StepIndicator currentStep={currentStep} />
      <div className="mt-8">
        {renderContent()}
      </div>
    </div>
  );
};

export default BookingFlow;
