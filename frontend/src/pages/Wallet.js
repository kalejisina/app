import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import { Wallet as WalletIcon, DollarSign, Plus } from 'lucide-react';

const Wallet = ({ user, onLogout }) => {
  const [wallet, setWallet] = useState({ balance: 0 });
  const [amount, setAmount] = useState(100000);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    try {
      const response = await axios.get('/wallet');
      setWallet(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleCharge = async () => {
    if (!amount || amount < 10000) {
      toast.error('مبلغ باید حداقل 10,000 ریال باشد');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/wallet/charge', { amount });
      toast.success('کیف پول با موفقیت شارژ شد');
      fetchWallet();
      setAmount(100000);
    } catch (error) {
      toast.error('خطا در شارژ کیف پول');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
            <WalletIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">کیف پول</h1>
            <p className="text-gray-600">مدیریت اشتراک و شارژ کیف پول</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glass-effect border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                موجودی کیف پول
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-5xl font-bold text-cyan-700 mb-2">
                  {wallet.balance.toLocaleString()}
                </p>
                <p className="text-gray-600">ریال</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                شارژ کیف پول
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    مبلغ شارژ (ریال)
                  </label>
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                    className="text-lg py-6"
                    placeholder="100000"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setAmount(100000)}
                    className="py-6"
                  >
                    100,000
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setAmount(500000)}
                    className="py-6"
                  >
                    500,000
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setAmount(1000000)}
                    className="py-6"
                  >
                    1,000,000
                  </Button>
                </div>

                <Button
                  onClick={handleCharge}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white py-6 text-lg"
                >
                  {loading ? 'در حال پردازش...' : 'پرداخت و شارژ'}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  در نسخه تست، پرداخت به صورت Mock انجام می‌شود
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="glass-effect border-0 shadow-lg">
          <CardHeader>
            <CardTitle>اطلاعات اشتراک</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-cyan-50 rounded-xl">
                <span className="text-gray-700">نوع اشتراک:</span>
                <span className="font-semibold text-cyan-700">دوره تست 30 روزه</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl">
                <span className="text-gray-700">وضعیت:</span>
                <span className="font-semibold text-green-700">فعال</span>
              </div>
              <p className="text-sm text-gray-600 text-center mt-4">
                برای تمدید اشتراک و استفاده از ویژگی‌های پیشرفته، کیف پول خود را شارژ کنید
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Wallet;
