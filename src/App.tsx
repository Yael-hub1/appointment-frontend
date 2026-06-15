import { useState, useEffect } from 'react';
import { Calendar, Clock, User, CheckCircle, ChevronRight } from 'lucide-react';

export default function App() {
  // ניהול שלבי הטופס (1: פרטים, 2: זמן, 3: אישור)
  const [stage, setStage] = useState(1);
  const [customerName, setCustomerName] = useState('');

  // תאריך התחלתי מותאם לדאטה-בייס שלך
  const [selectedDate, setSelectedDate] = useState('2026-06-14');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<{ time: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const businessId = "biz1";

  // קרוסלת ימים שמתחילה ב-14 לחודש
  const daysCarousel = [
    { dateStr: '2026-06-14', label: 'ראשון', dayNum: '14' },
    { dateStr: '2026-06-15', label: 'שני', dayNum: '15' },
    { dateStr: '2026-06-16', label: 'שלישי', dayNum: '16' },
    { dateStr: '2026-06-17', label: 'רביעי', dayNum: '17' },
    { dateStr: '2026-06-18', label: 'חמישי', dayNum: '18' },
    { dateStr: '2026-06-19', label: 'שישי', dayNum: '19' },
  ];

  useEffect(() => {
    const fetchAvailableSlots = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`http://localhost:3000/appointments/slots?businessId=${businessId}&dateStr=${selectedDate}`);
        if (!response.ok) throw new Error('נכשלה משיכת השעות מהשרת');
        const slots = await response.json();
        setAvailableSlots(slots);
      } catch (err: any) {
        setError(err.message);
        setAvailableSlots([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAvailableSlots();
  }, [selectedDate]);

  const handleConfirmAppointment = async () => {
    if (selectedDate && selectedTime) {
      try {
        const response = await fetch('http://localhost:3000/appointments/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            businessId: businessId,
            customerName: customerName,
            startTime: `${selectedDate}T${selectedTime}:00.000Z`,
          }),
        });

        if (!response.ok) throw new Error('נכשלה קביעת התור');
        setStage(3);
      } catch (err: any) {
        setError(`שגיאה בקביעת התור: ${err.message}`);
      }
    }
  };

  // --- שלב 1: הזנת שם ---
  if (stage === 1) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border-t-4 border-sky-600">
          <h1 className="text-3xl font-bold text-slate-800 text-center mb-6">ברוכים הבאים</h1>
          <p className="text-slate-600 text-center mb-6">אנא הכניסי את שמך המלא כדי להזמין תור</p>
          <div className="relative mb-6">
            <User className="absolute right-3 top-3.5 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="שם מלא"
              className="w-full pr-10 pl-4 py-3 border border-slate-300 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <button
            onClick={() => customerName.trim() && setStage(2)}
            disabled={!customerName.trim()}
            className="w-full py-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl text-lg transition-all disabled:opacity-50"
          >
            המשך לבחירת שעה
          </button>
        </div>
      </div>
    );
  }

  // --- שלב 2: בחירת שעה ---
  if (stage === 2) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8" dir="rtl">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-md p-6">
          <header className="flex items-center justify-between pb-6 border-b border-slate-100 mb-6">
            <h1 className="text-2xl font-bold text-slate-800">בחירת מועד לתור</h1>
            <button onClick={() => setStage(1)} className="text-sm text-sky-600 flex items-center gap-1 hover:underline">
              <ChevronRight className="w-4 h-4" /> חזרה לשלב הקודם
            </button>
          </header>

          {/* קרוסלת ימים */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-sky-600" /> בחרי יום:
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {daysCarousel.map((day) => (
                <button
                  key={day.dateStr}
                  onClick={() => { setSelectedDate(day.dateStr); setSelectedTime(null); }}
                  className={`flex-shrink-0 w-20 h-24 rounded-xl flex flex-col items-center justify-center border transition-all
                    ${selectedDate === day.dateStr
                      ? 'bg-sky-600 text-white border-sky-600 shadow-md'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'}`}
                >
                  <span className="text-xs opacity-80">{day.label}</span>
                  <span className="text-2xl font-bold my-1">{day.dayNum}</span>
                  <span className="text-xs">יוני</span>
                </button>
              ))}
            </div>
          </div>

          {/* בחירת שעות */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-sky-600" /> השעות הפנויות ליום זה:
            </h2>
            {isLoading ? (
              <div className="text-center py-6 text-slate-500">טוען שעות...</div>
            ) : error ? (
              <div className="text-center py-6 text-red-500 bg-red-50 rounded-xl">שגיאה: {error}</div>
            ) : availableSlots.length === 0 ? (
              <div className="text-center py-6 text-slate-500 bg-slate-50 rounded-xl">אין שעות פנויות ביום זה.</div>
            ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {availableSlots.map((slot) => (
                        <button
                          key={slot.time}
                          onClick={() => setSelectedTime(slot.time)}
                          className={`py-3 rounded-xl font-medium border text-center transition-all
                      ${selectedTime === slot.time
                              ? 'bg-sky-700 text-white border-sky-700'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400'}`}
                        >
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  )}
          </div>

          <button
            onClick={handleConfirmAppointment}
            disabled={!selectedTime}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-lg transition-all disabled:opacity-50"
          >
            אישור וקביעת תור סופית
          </button>
        </div>
      </div>
    );
  }

  // --- שלב 3: הצלחה ---
  if (stage === 3) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center border-t-4 border-emerald-500">
          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-slate-800 mb-2">התור נקבע בהצלחה!</h1>
          <p className="text-slate-600 mb-6">תודה, {customerName}. קיבלנו את פנייתך.</p>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-right space-y-2 mb-6">
            <div><span className="text-slate-500 text-sm">תאריך:</span> <span className="font-semibold text-slate-800">{selectedDate.split('-')[2]}/06/2026</span></div>
            <div><span className="text-slate-500 text-sm">שעה:</span> <span className="font-semibold text-slate-800">{selectedTime}</span></div>
          </div>
          <button onClick={() => { setStage(1); setCustomerName(''); setSelectedTime(null); }} className="text-sky-600 hover:underline text-sm font-medium">
            לקביעת תור חדש
          </button>
        </div>
      </div>
    );
  }

  return null;
}