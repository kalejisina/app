import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import { Shield, Building2, CreditCard, Award } from 'lucide-react';

const SuperAdmin = ({ user, onLogout }) => {
  const [companies, setCompanies] = useState([]);
  const [gateways, setGateways] = useState([]);
  const [badges, setBadges] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [companiesRes, gatewaysRes, badgesRes, statsRes] = await Promise.all([
        axios.get('/admin/companies'),
        axios.get('/admin/payment-gateways'),
        axios.get('/admin/legal-badges'),
        axios.get('/dashboard/stats')
      ]);
      setCompanies(companiesRes.data);
      setGateways(gatewaysRes.data);
      setBadges(badgesRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleUpdateSubscription = async (companyId, days) => {
    try {
      await axios.put(`/admin/companies/${companyId}/subscription`, { days });
      toast.success('اشتراک به‌روزرسانی شد');
      fetchAllData();
    } catch (error) {
      toast.error('خطا در به‌روزرسانی');
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">پنل سوپر ادمین</h1>
            <p className="text-gray-600">مدیریت کل سیستم</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">تعداد شرکت‌ها</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.total_companies || 0}</p>
                </div>
                <Building2 className="w-12 h-12 text-cyan-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">شرکت‌های فعال</p>
                  <p className="text-3xl font-bold text-green-600">{stats.active_companies || 0}</p>
                </div>
                <Building2 className="w-12 h-12 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">کل کاربران</p>
                  <p className="text-3xl font-bold text-purple-600">{stats.total_users || 0}</p>
                </div>
                <Shield className="w-12 h-12 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="companies" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="companies">شرکت‌ها</TabsTrigger>
            <TabsTrigger value="gateways">درگاه‌های پرداخت</TabsTrigger>
            <TabsTrigger value="badges">نمادهای قانونی</TabsTrigger>
          </TabsList>

          <TabsContent value="companies">
            <Card className="glass-effect border-0 shadow-lg">
              <CardHeader>
                <CardTitle>لیست شرکت‌ها</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right p-4">نام شرکت</th>
                        <th className="text-right p-4">تلفن</th>
                        <th className="text-right p-4">وضعیت</th>
                        <th className="text-right p-4">انقضای اشتراک</th>
                        <th className="text-right p-4">عملیات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {companies.map((company) => (
                        <tr key={company.id} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-medium">{company.name}</td>
                          <td className="p-4">{company.phone || '-'}</td>
                          <td className="p-4">
                            {company.is_active ? (
                              <span className="text-green-600 font-semibold">فعال</span>
                            ) : (
                              <span className="text-red-600 font-semibold">غیرفعال</span>
                            )}
                          </td>
                          <td className="p-4">{new Date(company.subscription_expires_at).toLocaleDateString('fa-IR')}</td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUpdateSubscription(company.id, 30)}
                              >
                                +30 روز
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUpdateSubscription(company.id, 365)}
                              >
                                +1 سال
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gateways">
            <Card className="glass-effect border-0 shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>درگاه‌های پرداخت</CardTitle>
                  <Button className="bg-gradient-to-r from-cyan-500 to-teal-500">
                    افزودن درگاه
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {gateways.length === 0 && (
                    <div className="text-center py-12">
                      <CreditCard className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-500">هنوز درگاهی ثبت نشده</p>
                      <p className="text-sm text-gray-400 mt-2">درگاه زرین‌پال به صورت پیش‌فرض در سیستم موجود است</p>
                    </div>
                  )}
                  {gateways.map((gateway) => (
                    <div key={gateway.id} className="flex items-center justify-between p-4 bg-white rounded-xl border">
                      <div>
                        <h4 className="font-semibold">{gateway.name}</h4>
                        <p className="text-sm text-gray-500">Merchant ID: {gateway.merchant_id}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {gateway.is_default && (
                          <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                            پیش‌فرض
                          </span>
                        )}
                        {gateway.is_active && (
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                            فعال
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="badges">
            <Card className="glass-effect border-0 shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>نمادهای قانونی</CardTitle>
                  <Button className="bg-gradient-to-r from-cyan-500 to-teal-500">
                    افزودن نماد
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  {badges.length === 0 && (
                    <div className="col-span-3 text-center py-12">
                      <Award className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-500">هنوز نمادی ثبت نشده</p>
                    </div>
                  )}
                  {badges.map((badge) => (
                    <div key={badge.id} className="p-4 bg-white rounded-xl border text-center">
                      <div className="w-20 h-20 mx-auto mb-3 bg-gray-100 rounded-xl flex items-center justify-center">
                        <Award className="w-10 h-10 text-gray-400" />
                      </div>
                      <h4 className="font-semibold text-sm">{badge.name}</h4>
                      <p className="text-xs text-gray-500 mt-1">ترتیب: {badge.order}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default SuperAdmin;
