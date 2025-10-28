import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Building2, Save } from 'lucide-react';

const CompanySettings = ({ user, onLogout }) => {
  const [settings, setSettings] = useState({
    name: '',
    address: '',
    phone: '',
    registration_number: '',
    work_start_time: '08:00',
    work_end_time: '17:00',
    overtime_rate: 1.4,
    night_shift_rate: 1.35,
    holiday_rate: 1.4
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      if (user.company_id) {
        const response = await axios.get(`/companies/${user.company_id}`);
        setSettings(response.data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (user.company_id) {
        await axios.put(`/companies/${user.company_id}`, settings);
        toast.success('تنظیمات با موفقیت ذخیره شد');
      } else {
        const response = await axios.post('/companies', settings);
        toast.success('شرکت با موفقیت ایجاد شد');
        window.location.reload();
      }
    } catch (error) {
      toast.error('خطا در ذخیره تنظیمات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">تنظیمات شرکت</h1>
            <p className="text-gray-600">مدیریت اطلاعات پایه و تنظیمات شرکت</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="glass-effect border-0 shadow-lg">
            <CardHeader>
              <CardTitle>اطلاعات پایه شرکت</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>نام شرکت *</Label>
                  <Input
                    value={settings.name}
                    onChange={(e) => setSettings({...settings, name: e.target.value})}
                    required
                    className="text-lg py-6"
                  />
                </div>

                <div className="space-y-2">
                  <Label>شماره ثبت</Label>
                  <Input
                    value={settings.registration_number}
                    onChange={(e) => setSettings({...settings, registration_number: e.target.value})}
                    className="text-lg py-6"
                  />
                </div>

                <div className="space-y-2">
                  <Label>شماره تماس</Label>
                  <Input
                    value={settings.phone}
                    onChange={(e) => setSettings({...settings, phone: e.target.value})}
                    className="text-lg py-6"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>آدرس</Label>
                  <Input
                    value={settings.address}
                    onChange={(e) => setSettings({...settings, address: e.target.value})}
                    className="text-lg py-6"
                  />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">ساعات کاری</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>ساعت شروع کار</Label>
                    <Input
                      type="time"
                      value={settings.work_start_time}
                      onChange={(e) => setSettings({...settings, work_start_time: e.target.value})}
                      className="text-lg py-6"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>ساعت پایان کار</Label>
                    <Input
                      type="time"
                      value={settings.work_end_time}
                      onChange={(e) => setSettings({...settings, work_end_time: e.target.value})}
                      className="text-lg py-6"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">نرخ‌های کاری</h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label>ضریب اضافه‌کاری</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={settings.overtime_rate}
                      onChange={(e) => setSettings({...settings, overtime_rate: parseFloat(e.target.value)})}
                      className="text-lg py-6"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>ضریب شب‌کاری</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={settings.night_shift_rate}
                      onChange={(e) => setSettings({...settings, night_shift_rate: parseFloat(e.target.value)})}
                      className="text-lg py-6"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>ضریب تعطیل‌کاری</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={settings.holiday_rate}
                      onChange={(e) => setSettings({...settings, holiday_rate: parseFloat(e.target.value)})}
                      className="text-lg py-6"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white px-8 py-6 text-lg rounded-xl"
                >
                  <Save className="ml-2" />
                  {loading ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </Layout>
  );
};

export default CompanySettings;
