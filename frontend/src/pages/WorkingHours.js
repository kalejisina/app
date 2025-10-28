import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { Clock, Plus } from 'lucide-react';

const WorkingHours = ({ user, onLogout }) => {
  const [employees, setEmployees] = useState([]);
  const [workingHours, setWorkingHours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [formData, setFormData] = useState({
    employee_id: '',
    date: new Date().toISOString().slice(0, 10),
    check_in: '',
    check_out: ''
  });

  useEffect(() => {
    fetchEmployees();
    fetchWorkingHours();
  }, [selectedMonth]);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchWorkingHours = async () => {
    try {
      const response = await axios.get(`/working-hours?month=${selectedMonth}`);
      setWorkingHours(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/working-hours', formData);
      toast.success('ساعات کاری ثبت شد');
      setDialogOpen(false);
      resetForm();
      fetchWorkingHours();
    } catch (error) {
      toast.error('خطا در ثبت');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      employee_id: '',
      date: new Date().toISOString().slice(0, 10),
      check_in: '',
      check_out: ''
    });
  };

  const getEmployeeName = (empId) => {
    const emp = employees.find(e => e.id === empId);
    return emp ? `${emp.first_name} ${emp.last_name}` : '-';
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">ثبت ساعات کاری</h1>
              <p className="text-gray-600">ثبت ورود و خروج پرسنل</p>
            </div>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600" onClick={resetForm}>
                <Plus className="ml-2" />
                ثبت ساعات
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>ثبت ساعات کاری جدید</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>پرسنل *</Label>
                  <Select value={formData.employee_id} onValueChange={(value) => setFormData({...formData, employee_id: value})} required>
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب پرسنل" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map(emp => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.first_name} {emp.last_name} ({emp.employee_number})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>تاریخ *</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>ساعت ورود *</Label>
                    <Input
                      type="time"
                      value={formData.check_in}
                      onChange={(e) => setFormData({...formData, check_in: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>ساعت خروج *</Label>
                    <Input
                      type="time"
                      value={formData.check_out}
                      onChange={(e) => setFormData({...formData, check_out: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>لغو</Button>
                  <Button type="submit" disabled={loading}>{loading ? 'در حال ثبت...' : 'ثبت'}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="glass-effect border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>لیست ساعات کاری</CardTitle>
              <Input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-48"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4">پرسنل</th>
                    <th className="text-right p-4">تاریخ</th>
                    <th className="text-right p-4">ورود</th>
                    <th className="text-right p-4">خروج</th>
                    <th className="text-right p-4">کارکرد عادی</th>
                    <th className="text-right p-4">اضافه‌کاری</th>
                    <th className="text-right p-4">شب‌کاری</th>
                    <th className="text-right p-4">تعطیل‌کاری</th>
                    <th className="text-right p-4">تأخیر</th>
                  </tr>
                </thead>
                <tbody>
                  {workingHours.map((wh) => (
                    <tr key={wh.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">{getEmployeeName(wh.employee_id)}</td>
                      <td className="p-4">{wh.date}</td>
                      <td className="p-4">{wh.check_in || '-'}</td>
                      <td className="p-4">{wh.check_out || '-'}</td>
                      <td className="p-4">{wh.regular_hours} ساعت</td>
                      <td className="p-4 text-blue-600 font-semibold">{wh.overtime_hours} ساعت</td>
                      <td className="p-4 text-purple-600 font-semibold">{wh.night_shift_hours} ساعت</td>
                      <td className="p-4 text-green-600 font-semibold">{wh.holiday_hours} ساعت</td>
                      <td className="p-4">
                        {wh.is_late ? (
                          <span className="text-red-600 font-semibold">{wh.late_minutes} دقیقه</span>
                        ) : (
                          <span className="text-green-600">بدون تأخیر</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {workingHours.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  هیچ ساعت کاری ثبت نشده
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default WorkingHours;
