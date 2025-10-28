import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { ChevronRight, ChevronLeft, Calendar } from 'lucide-react';

const PersianCalendar = ({ onDateSelect }) => {
  const [currentMonth, setCurrentMonth] = useState(10); // مهر
  const [currentYear, setCurrentYear] = useState(1403);
  const [holidays, setHolidays] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);

  const monthNames = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ];

  const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  useEffect(() => {
    fetchHolidays();
  }, [currentMonth, currentYear]);

  const fetchHolidays = async () => {
    try {
      const response = await axios.get(`/calendar/holidays?month=${currentMonth}&year=${currentYear}`);
      setHolidays(response.data);
    } catch (error) {
      console.error('Error fetching holidays:', error);
    }
  };

  const getDaysInMonth = (month, year) => {
    if (month <= 6) return 31;
    if (month <= 11) return 30;
    return isLeapYear(year) ? 30 : 29;
  };

  const isLeapYear = (year) => {
    const cycle = [1, 5, 9, 13, 17, 22, 26, 30];
    return cycle.includes(year % 33);
  };

  const isHoliday = (day) => {
    return holidays.some(h => {
      const parts = h.date.split('/');
      return parseInt(parts[2]) === day;
    });
  };

  const getHolidayName = (day) => {
    const holiday = holidays.find(h => {
      const parts = h.date.split('/');
      return parseInt(parts[2]) === day;
    });
    return holiday ? holiday.name : null;
  };

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleDateClick = async (day) => {
    const jalaliDate = `${currentYear}/${String(currentMonth).padStart(2, '0')}/${String(day).padStart(2, '0')}`;
    setSelectedDate(jalaliDate);
    
    // تبدیل به میلادی
    try {
      const response = await axios.post('/calendar/convert', { jalali: jalaliDate });
      if (onDateSelect) {
        onDateSelect(response.data.gregorian, jalaliDate);
      }
    } catch (error) {
      console.error('Error converting date:', error);
    }
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <Card className="glass-effect border-0 shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={handleNextMonth}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <CardTitle className="text-center flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            {monthNames[currentMonth - 1]} {currentYear}
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={handlePrevMonth}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* روزهای هفته */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDays.map((day, index) => (
            <div
              key={index}
              className={`text-center font-semibold text-sm ${
                index === 6 ? 'text-red-600' : 'text-gray-700'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* روزهای ماه */}
        <div className="grid grid-cols-7 gap-2">
          {days.map((day) => {
            const isHolidayDay = isHoliday(day);
            const holidayName = getHolidayName(day);
            const jalaliDate = `${currentYear}/${String(currentMonth).padStart(2, '0')}/${String(day).padStart(2, '0')}`;
            const isSelected = selectedDate === jalaliDate;

            return (
              <button
                key={day}
                onClick={() => handleDateClick(day)}
                className={`
                  aspect-square rounded-lg text-sm font-medium
                  transition-all duration-200
                  ${isSelected ? 'bg-cyan-500 text-white scale-110' : ''}
                  ${isHolidayDay && !isSelected ? 'bg-red-50 text-red-600 hover:bg-red-100' : ''}
                  ${!isHolidayDay && !isSelected ? 'hover:bg-gray-100' : ''}
                  relative group
                `}
                title={holidayName || ''}
              >
                {day}
                {holidayName && (
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                    <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                      {holidayName}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* لیست تعطیلات */}
        {holidays.length > 0 && (
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">تعطیلات این ماه:</h4>
            <div className="space-y-2">
              {holidays.map((holiday, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between text-sm bg-red-50 px-3 py-2 rounded-lg"
                >
                  <span className="text-red-700 font-medium">{holiday.name}</span>
                  <span className="text-gray-600">{holiday.date.split('/')[2]} {monthNames[currentMonth - 1]}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PersianCalendar;
