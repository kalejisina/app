import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Printer } from 'lucide-react';

const PaySlip = ({ user, onLogout }) => {
  const { employeeId } = useParams();
  const [searchParams] = useSearchParams();
  const month = searchParams.get('month');
  const year = searchParams.get('year');
  const [data, setData] = useState(null);
  const printRef = useRef();

  useEffect(() => {
    fetchPaySlip();
  }, []);

  const fetchPaySlip = async () => {
    try {
      const response = await axios.get(`/salary-calculations/${employeeId}`, {
        params: { month, year }
      });
      setData(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!data) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
        </div>
      </Layout>
    );
  }

  const { calculation, employee } = data;

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <h1 className="text-3xl font-bold text-gray-900">فیش حقوقی</h1>
          <Button onClick={handlePrint} className="bg-gradient-to-r from-cyan-500 to-teal-500">
            <Printer className="ml-2" />
            پرینت فیش
          </Button>
        </div>

        <Card ref={printRef} className="glass-effect border-0 shadow-lg print-area">
          <CardContent className="p-8">
            <div className="text-center mb-8 border-b pb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">فیش حقوق و دستمزد</h2>
              <p className="text-gray-600">ماه {month} سال {year}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">مشخصات پرسنل</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-600">نام و نام خانوادگی:</span> <span className="font-medium">{employee.first_name} {employee.last_name}</span></p>
                  <p><span className="text-gray-600">شماره پرسنلی:</span> <span className="font-medium">{employee.employee_number}</span></p>
                  <p><span className="text-gray-600">سمت:</span> <span className="font-medium">{employee.position || '-'}</span></p>
                  <p><span className="text-gray-600">کد ملی:</span> <span className="font-medium">{employee.national_id || '-'}</span></p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">اطلاعات بانکی و بیمه</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-600">شماره حساب:</span> <span className="font-medium">{employee.account_number || '-'}</span></p>
                  <p><span className="text-gray-600">شماره بیمه:</span> <span className="font-medium">{employee.insurance_number || '-'}</span></p>
                </div>
              </div>
            </div>

            <div className="border-t pt-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">جزئیات حقوق</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-3 bg-cyan-50">شرح</th>
                    <th className="text-left p-3 bg-cyan-50">مبلغ (ریال)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3">حقوق پایه</td>
                    <td className="p-3 text-left font-medium">{calculation.base_salary.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">پرداخت اضافه‌کاری</td>
                    <td className="p-3 text-left font-medium text-blue-600">{calculation.overtime_pay.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">پرداخت شب‌کاری</td>
                    <td className="p-3 text-left font-medium text-purple-600">{calculation.night_shift_pay.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">پرداخت تعطیل‌کاری</td>
                    <td className="p-3 text-left font-medium text-green-600">{calculation.holiday_pay.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">حق مسکن</td>
                    <td className="p-3 text-left font-medium">{calculation.housing_allowance.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">بن خواربار</td>
                    <td className="p-3 text-left font-medium">{calculation.food_allowance.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">ایاب و ذهاب</td>
                    <td className="p-3 text-left font-medium">{calculation.transport_allowance.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b bg-cyan-50">
                    <td className="p-3 font-bold">جمع ناخالص</td>
                    <td className="p-3 text-left font-bold text-cyan-700 text-lg">{calculation.gross_salary.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="border-t pt-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">کسورات</h3>
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b">
                    <td className="p-3">بیمه تأمین اجتماعی</td>
                    <td className="p-3 text-left font-medium text-red-600">{calculation.employee_insurance.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">مالیات</td>
                    <td className="p-3 text-left font-medium text-red-600">{calculation.tax_amount.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b bg-red-50">
                    <td className="p-3 font-bold">جمع کسورات</td>
                    <td className="p-3 text-left font-bold text-red-700 text-lg">{calculation.total_deductions.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="border-t pt-6">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-gray-900">خالص پرداختی:</span>
                  <span className="text-3xl font-bold text-green-700">{calculation.net_salary.toLocaleString()} ریال</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t text-center text-sm text-gray-500">
              <p>این فیش حقوقی از سیستم مدیریت منابع انسانی صادر شده است</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default PaySlip;
