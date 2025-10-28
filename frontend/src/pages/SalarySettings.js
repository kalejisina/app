import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { DollarSign, Save } from 'lucide-react';

const SalarySettings = ({ user, onLogout }) => {
  const [settings, setSettings] = useState({
    employee_insurance_rate: 7.0,
    employer_insurance_rate: 23.0,
    tax_rate: 10.0,
    housing_allowance: 0,
    food_allowance: 0,
    transport_allowance: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/salary-settings');
      if (response.data && Object.keys(response.data).length > 0) {
        setSettings(response.data);
      }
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
      await axios.put('/salary-settings', settings);
      toast.success('تنظیمات حقوق ذخیره شد');
    } catch (error) {
      toast.error('خطا در ذخیره');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">تنظیمات حقوق</h1>
            <p className="text-gray-600">مدیریت تنظیمات پایه حقوق و دستمزد</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="glass-effect border-0 shadow-lg">
            <CardHeader>
              <CardTitle>تنظیمات پایه</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div>
                <h3 className="text-lg font-semibold mb-4 text-gray-900">بیمه و مالیات</h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label>درصد بیمه کارمند (%)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={settings.employee_insurance_rate}
                      onChange={(e) => setSettings({...settings, employee_insurance_rate: parseFloat(e.target.value)})}
                      className="text-lg py-6"
                    />
                    <p className="text-xs text-gray-500">معمولاً 7%</p>
                  </div>

                  <div className="space-y-2">
                    <Label>درصد بیمه کارفرما (%)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={settings.employer_insurance_rate}
                      onChange={(e) => setSettings({...settings, employer_insurance_rate: parseFloat(e.target.value)})}
                      className="text-lg py-6"
                    />
                    <p className="text-xs text-gray-500">معمولاً 23%</p>
                  </div>

                  <div className="space-y-2">
                    <Label>درصد مالیات (%)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={settings.tax_rate}
                      onChange={(e) => setSettings({...settings, tax_rate: parseFloat(e.target.value)})}
                      className="text-lg py-6"
                    />
                    <p className="text-xs text-gray-500">بر اساس قانون کار</p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-8">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">مزایا و کمک‌هزینه‌ها</h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label>حق مسکن (ریال)</Label>
                    <Input
                      type="number"
                      value={settings.housing_allowance}
                      onChange={(e) => setSettings({...settings, housing_allowance: parseInt(e.target.value) || 0})}
                      className="text-lg py-6"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>بن خواربار (ریال)</Label>
                    <Input
                      type="number"
                      value={settings.food_allowance}
                      onChange={(e) => setSettings({...settings, food_allowance: parseInt(e.target.value) || 0})}
                      className="text-lg py-6"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>مزایای ایاب و ذهاب (ریال)</Label>
                    <Input
                      type="number"
                      value={settings.transport_allowance}
                      onChange={(e) => setSettings({...settings, transport_allowance: parseInt(e.target.value) || 0})}
                      className="text-lg py-6"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white px-8 py-6 text-lg rounded-xl"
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

export default SalarySettings;
