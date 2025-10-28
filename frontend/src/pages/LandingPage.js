import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Building2, Users, DollarSign, Clock, FileText, TrendingUp, Shield, Zap } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-cyan-500 via-teal-500 to-cyan-600 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
        
        <div className="container relative z-10 mx-auto px-6 py-20">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="flex-1 text-right animate-fade-in">
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                سیستم جامع مدیریت
                <br />
                <span className="text-cyan-100">حقوق و دستمزد</span>
              </h1>
              <p className="text-xl text-cyan-50 mb-8 leading-relaxed">
                مدیریت کامل پرسنل، ساعات کاری، حضور و غیاب، محاسبه حقوق و فیش حقوقی
              </p>
              <div className="flex gap-4">
                <Link to="/login">
                  <Button size="lg" className="bg-white text-cyan-600 hover:bg-cyan-50 px-8 py-6 text-lg font-semibold rounded-2xl shadow-xl">
                    ورود به سیستم
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-cyan-600 px-8 py-6 text-lg rounded-2xl">
                    دمو رایگان
                </Button>
              </div>
            </div>
            
            <div className="flex-1 relative">
              <div className="glass-effect rounded-3xl p-8 transform hover:scale-105 transition-all duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Users className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-2xl font-bold">500+</div>
                    <div className="text-sm">شرکت</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Building2 className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-2xl font-bold">10K+</div>
                    <div className="text-sm">پرسنل</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Clock className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-2xl font-bold">24/7</div>
                    <div className="text-sm">پشتیبانی</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Shield className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-2xl font-bold">100%</div>
                    <div className="text-sm">امن</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">امکانات ویژه</h2>
            <p className="text-xl text-gray-600">همه چیزی که برای مدیریت HR نیاز دارید</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="card-hover bg-gradient-to-br from-cyan-50 to-teal-50 rounded-2xl p-8 border border-cyan-100">
              <div className="w-14 h-14 bg-cyan-500 rounded-xl flex items-center justify-center mb-4">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">ثبت ساعات کاری</h3>
              <p className="text-gray-600 leading-relaxed">
                ثبت ورود و خروج و محاسبه خودکار ساعات کارکرد، اضافه‌کاری، شب‌کاری و تعطیل‌کاری
              </p>
            </div>

            <div className="card-hover bg-gradient-to-br from-teal-50 to-cyan-50 rounded-2xl p-8 border border-teal-100">
              <div className="w-14 h-14 bg-teal-500 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">حضور و غیاب</h3>
              <p className="text-gray-600 leading-relaxed">
                تشخیص خودکار حضور، غیاب و تأخیر پرسنل با گزارش‌های جامع ماهانه
              </p>
            </div>

            <div className="card-hover bg-gradient-to-br from-cyan-50 to-teal-50 rounded-2xl p-8 border border-cyan-100">
              <div className="w-14 h-14 bg-cyan-600 rounded-xl flex items-center justify-center mb-4">
                <DollarSign className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">محاسبه حقوق</h3>
              <p className="text-gray-600 leading-relaxed">
                محاسبه دقیق حقوق با اعمال بیمه، مالیات، مزایا و کسورات
              </p>
            </div>

            <div className="card-hover bg-gradient-to-br from-teal-50 to-cyan-50 rounded-2xl p-8 border border-teal-100">
              <div className="w-14 h-14 bg-teal-600 rounded-xl flex items-center justify-center mb-4">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">فیش حقوقی</h3>
              <p className="text-gray-600 leading-relaxed">
                صدور و پرینت فیش حقوقی حرفه‌ای با جزئیات کامل
              </p>
            </div>

            <div className="card-hover bg-gradient-to-br from-cyan-50 to-teal-50 rounded-2xl p-8 border border-cyan-100">
              <div className="w-14 h-14 bg-cyan-700 rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">گزارش‌ها</h3>
              <p className="text-gray-600 leading-relaxed">
                گزارش‌های تحلیلی و نمودارهای آماری جامع
              </p>
            </div>

            <div className="card-hover bg-gradient-to-br from-teal-50 to-cyan-50 rounded-2xl p-8 border border-teal-100">
              <div className="w-14 h-14 bg-teal-700 rounded-xl flex items-center justify-center mb-4">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">سرعت بالا</h3>
              <p className="text-gray-600 leading-relaxed">
                پردازش سریع و عملکرد بهینه برای هزاران پرسنل
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-cyan-500 to-teal-500 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-6">آماده شروع هستید؟</h2>
          <p className="text-xl text-cyan-50 mb-8">
            اکنون ثبت‌نام کنید و 30 روز رایگان استفاده کنید
          </p>
          <Link to="/login">
            <Button size="lg" className="bg-white text-cyan-600 hover:bg-cyan-50 px-10 py-7 text-xl font-bold rounded-2xl shadow-2xl">
              شروع رایگان
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-6 text-center">
          <p className="text-lg">تمامی حقوق محفوظ است © 2025</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
