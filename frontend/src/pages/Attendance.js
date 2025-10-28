import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';

const Attendance = ({ user, onLogout }) => {
  const [employees, setEmployees] = useState([]);
  const [workingHours, setWorkingHours] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [selectedMonth]);

  const fetchData = async () => {
    try {
      const [empRes, whRes] = await Promise.all([
        axios.get('/employees'),
        axios.get(`/working-hours?month=${selectedMonth}`)
      ]);
      setEmployees(empRes.data);
      setWorkingHours(whRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceData = () => {
    const daysInMonth = new Date(selectedMonth.split('-')[0], selectedMonth.split('-')[1], 0).getDate();
    const dates = Array.from({ length: daysInMonth }, (_, i) => {
      const day = String(i + 1).padStart(2, '0');
      return `${selectedMonth}-${day}`;
    });

    return employees.map(emp => {
      const empHours = workingHours.filter(wh => wh.employee_id === emp.id);
      const attendance = dates.map(date => {
        const dayRecord = empHours.find(wh => wh.date === date);
        if (!dayRecord) return { status: 'absent', late: false };
        if (!dayRecord.check_in) return { status: 'absent', late: false };
        return { 
          status: 'present', 
          late: dayRecord.is_late || false,
          lateMinutes: dayRecord.late_minutes || 0
        };
      });

      const presentDays = attendance.filter(a => a.status === 'present').length;
      const absentDays = attendance.filter(a => a.status === 'absent').length;
      const lateDays = attendance.filter(a => a.late).length;

      return {
        employee: emp,
        attendance,
        presentDays,
        absentDays,
        lateDays
      };
    });
  };

  const attendanceData = getAttendanceData();

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">حضور و غیاب</h1>
              <p className="text-gray-600">گزارش حضور ماهانه پرسنل</p>
            </div>
          </div>

          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-48"
          />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">مجموع حضور</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {attendanceData.reduce((sum, d) => sum + d.presentDays, 0)}
                  </p>
                </div>
                <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-7 h-7 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">مجموع غیاب</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">
                    {attendanceData.reduce((sum, d) => sum + d.absentDays, 0)}
                  </p>
                </div>
                <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center">
                  <XCircle className="w-7 h-7 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">مجموع تأخیر</p>
                  <p className="text-3xl font-bold text-amber-600 mt-2">
                    {attendanceData.reduce((sum, d) => sum + d.lateDays, 0)}
                  </p>
                </div>
                <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-7 h-7 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Table */}
        <Card className="glass-effect border-0 shadow-lg">
          <CardHeader>
            <CardTitle>جدول حضور و غیاب</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4 sticky right-0 bg-white">پرسنل</th>
                    <th className="text-center p-4">حضور</th>
                    <th className="text-center p-4">غیاب</th>
                    <th className="text-center p-4">تأخیر</th>
                    <th className="text-center p-4">درصد حضور</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceData.map((data) => {
                    const totalDays = data.attendance.length;
                    const attendanceRate = totalDays > 0 ? ((data.presentDays / totalDays) * 100).toFixed(1) : 0;
                    
                    return (
                      <tr key={data.employee.id} className="border-b hover:bg-gray-50">
                        <td className="p-4 sticky right-0 bg-white font-medium">
                          {data.employee.first_name} {data.employee.last_name}
                        </td>
                        <td className="text-center p-4">
                          <span className="inline-flex items-center gap-1 text-green-600 font-semibold">
                            <CheckCircle className="w-4 h-4" />
                            {data.presentDays}
                          </span>
                        </td>
                        <td className="text-center p-4">
                          <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                            <XCircle className="w-4 h-4" />
                            {data.absentDays}
                          </span>
                        </td>
                        <td className="text-center p-4">
                          <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                            <Clock className="w-4 h-4" />
                            {data.lateDays}
                          </span>
                        </td>
                        <td className="text-center p-4">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                                style={{ width: `${attendanceRate}%` }}
                              ></div>
                            </div>
                            <span className="font-semibold text-sm">{attendanceRate}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {attendanceData.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  هیچ داده‌ای یافت نشد
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Attendance;
