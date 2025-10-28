import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Building2, Users, DollarSign, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = ({ user, onLogout }) => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const mockChartData = [
    { month: 'فروردین', پرسنل: 45 },
    { month: 'اردیبهشت', پرسنل: 52 },
    { month: 'خرداد', پرسنل: 48 },
    { month: 'تیر', پرسنل: 61 },
    { month: 'مرداد', پرسنل: 55 },
    { month: 'شهریور', پرسنل: 67 },
  ];

  if (loading) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-8" data-testid="dashboard">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">داشبورد</h1>
          <p className="text-gray-600">خوش آمدید {user.name}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="card-hover glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">تعداد پرسنل</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {stats.total_employees || 0}
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center">
                  <Users className="w-7 h-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">حاضر امروز</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {stats.present_today || 0}
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <Clock className="w-7 h-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">غایب امروز</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">
                    {stats.absent_today || 0}
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-500 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-7 h-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover glass-effect border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">موجودی کیف پول</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {(stats.wallet_balance || 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">ریال</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-7 h-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link to="/employees">
            <Card className="card-hover glass-effect border-0 shadow-lg h-full cursor-pointer group">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center group-hover:bg-cyan-500 transition-colors">
                    <Users className="w-6 h-6 text-cyan-600 group-hover:text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">مدیریت پرسنل</CardTitle>
                    <CardDescription>مشاهده و مدیریت کارکنان</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/working-hours">
            <Card className="card-hover glass-effect border-0 shadow-lg h-full cursor-pointer group">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center group-hover:bg-teal-500 transition-colors">
                    <Clock className="w-6 h-6 text-teal-600 group-hover:text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">ساعات کاری</CardTitle>
                    <CardDescription>ثبت ورود و خروج</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/attendance">
            <Card className="card-hover glass-effect border-0 shadow-lg h-full cursor-pointer group">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-500 transition-colors">
                    <TrendingUp className="w-6 h-6 text-green-600 group-hover:text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">حضور و غیاب</CardTitle>
                    <CardDescription>گزارش حضور پرسنل</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/salary-settings">
            <Card className="card-hover glass-effect border-0 shadow-lg h-full cursor-pointer group">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                    <DollarSign className="w-6 h-6 text-blue-600 group-hover:text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">تنظیمات حقوق</CardTitle>
                    <CardDescription>مدیریت تنظیمات حقوقی</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/salary-list">
            <Card className="card-hover glass-effect border-0 shadow-lg h-full cursor-pointer group">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-500 transition-colors">
                    <Building2 className="w-6 h-6 text-purple-600 group-hover:text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">لیست حقوق</CardTitle>
                    <CardDescription>محاسبه و مشاهده</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/wallet">
            <Card className="card-hover glass-effect border-0 shadow-lg h-full cursor-pointer group">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center group-hover:bg-amber-500 transition-colors">
                    <DollarSign className="w-6 h-6 text-amber-600 group-hover:text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">کیف پول</CardTitle>
                    <CardDescription>شارژ و مدیریت اشتراک</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        </div>

        {/* Chart */}
        <Card className="glass-effect border-0 shadow-lg">
          <CardHeader>
            <CardTitle>روند رشد پرسنل</CardTitle>
            <CardDescription>آمار 6 ماه اخیر</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="پرسنل" 
                    stroke="#14b8a6" 
                    strokeWidth={3}
                    dot={{ fill: '#14b8a6', r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
