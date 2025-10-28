import { useState } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import { Building2, Mail, Phone, Lock } from 'lucide-react';

const LoginPage = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shownOtp, setShownOtp] = useState('');

  const handleGoogleLogin = () => {
    const redirectUrl = `${window.location.origin}/dashboard`;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      toast.error('لطفاً شماره تلفن معتبر وارد کنید');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/auth/sms/send', { phone });
      setShownOtp(response.data.otp);
      setOtpSent(true);
      toast.success('کد تأیید ارسال شد');
    } catch (error) {
      toast.error('خطا در ارسال کد');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error('لطفاً کد 6 رقمی را وارد کنید');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/auth/sms/verify', { phone, code: otp });
      onLogin(response.data.user, response.data.token);
      toast.success('ورود موفقیت‌آمیز!');
    } catch (error) {
      toast.error('کد نامعتبر است');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-teal-50 to-cyan-100 p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-2xl mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">سیستم HR</h1>
          <p className="text-gray-600">ورود به حساب کاربری</p>
        </div>

        <Card className="glass-effect border-0 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">خوش آمدید</CardTitle>
            <CardDescription>برای ورود یکی از روش‌ها را انتخاب کنید</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="google" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="google">ورود با گوگل</TabsTrigger>
                <TabsTrigger value="sms">ورود با پیامک</TabsTrigger>
              </TabsList>

              <TabsContent value="google" className="space-y-4">
                <Button 
                  onClick={handleGoogleLogin}
                  className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white py-6 text-lg rounded-xl"
                  data-testid="google-login-btn"
                >
                  <Mail className="ml-2" />
                  ورود با حساب گوگل
                </Button>
                <p className="text-sm text-gray-500 text-center">
                  با ورود، شرایط و قوانین را می‌پذیرید
                </p>
              </TabsContent>

              <TabsContent value="sms" className="space-y-4">
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        شماره تلفن همراه
                      </label>
                      <div className="relative">
                        <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          type="tel"
                          placeholder="09123456789"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="pr-12 py-6 text-lg rounded-xl"
                          data-testid="phone-input"
                        />
                      </div>
                    </div>
                    <Button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white py-6 text-lg rounded-xl"
                      data-testid="send-otp-btn"
                    >
                      {loading ? 'در حال ارسال...' : 'ارسال کد تأیید'}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    {shownOtp && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
                        <p className="text-sm text-yellow-800 mb-1">کد تستی (برای دمو)</p>
                        <p className="text-2xl font-bold text-yellow-900">{shownOtp}</p>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        کد تأیید
                      </label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          type="text"
                          placeholder="123456"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          maxLength={6}
                          className="pr-12 py-6 text-lg text-center rounded-xl tracking-widest"
                          data-testid="otp-input"
                        />
                      </div>
                    </div>
                    <Button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white py-6 text-lg rounded-xl"
                      data-testid="verify-otp-btn"
                    >
                      {loading ? 'در حال بررسی...' : 'تأیید و ورود'}
                    </Button>
                    <Button 
                      type="button"
                      variant="ghost"
                      onClick={() => { setOtpSent(false); setOtp(''); }}
                      className="w-full"
                    >
                      برگشت
                    </Button>
                  </form>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
