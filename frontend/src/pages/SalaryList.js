import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import { FileText, Calculator, Eye } from 'lucide-react';

const SalaryList = ({ user, onLogout }) => {
  const [employees, setEmployees] = useState([]);
  const [calculations, setCalculations] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedMonth]);

  const fetchData = async () => {
    try {
      const [empRes, calcRes] = await Promise.all([
        axios.get('/employees'),
        axios.get(`/salary-calculations?month=${selectedMonth.split('-')[1]}&year=${selectedMonth.split('-')[0]}`)
      ]);
      setEmployees(empRes.data);
      setCalculations(calcRes.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleCalculateSalary = async (employeeId) => {
    setLoading(true);
    try {
      const [year, month] = selectedMonth.split('-');
      await axios.post('/salary-calculations/calculate', null, {
        params: { employee_id: employeeId, month, year: parseInt(year) }
      });
      toast.success('حقوق محاسبه شد');
      fetchData();
    } catch (error) {
      toast.error('خطا در محاسبه');
    } finally {
      setLoading(false);
    }
  };

  const handleCalculateAll = async () => {
    setLoading(true);
    try {
      const [year, month] = selectedMonth.split('-');
      for (const emp of employees) {
        await axios.post('/salary-calculations/calculate', null, {
          params: { employee_id: emp.id, month, year: parseInt(year) }
        });
      }
      toast.success('حقوق همه پرسنل محاسبه شد');
      fetchData();
    } catch (error) {
      toast.error('خطا در محاسبه');
    } finally {
      setLoading(false);
    }
  };

  const getCalculation = (employeeId) => {
    return calculations.find(c => c.employee_id === employeeId);
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">لیست حقوق و دستمزد</h1>
              <p className="text-gray-600">محاسبه و مشاهده حقوق پرسنل</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-48"
            />
            <Button 
              onClick={handleCalculateAll}
              disabled={loading}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Calculator className="ml-2" />
              محاسبه همه
            </Button>
          </div>
        </div>

        <Card className="glass-effect border-0 shadow-lg">
          <CardHeader>
            <CardTitle>جدول حقوق</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4">پرسنل</th>
                    <th className="text-right p-4">حقوق پایه</th>
                    <th className="text-right p-4">اضافه‌کاری</th>
                    <th className="text-right p-4">ناخالص</th>
                    <th className="text-right p-4">کسورات</th>
                    <th className="text-right p-4">خالص</th>
                    <th className="text-right p-4">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => {
                    const calc = getCalculation(emp.id);
                    
                    return (
                      <tr key={emp.id} className="border-b hover:bg-gray-50">
                        <td className="p-4 font-medium">{emp.first_name} {emp.last_name}</td>
                        <td className="p-4">{emp.base_salary.toLocaleString()} ر</td>
                        {calc ? (
                          <>
                            <td className="p-4 text-blue-600">{calc.overtime_pay.toLocaleString()} ر</td>
                            <td className="p-4 font-semibold text-cyan-700">{calc.gross_salary.toLocaleString()} ر</td>
                            <td className="p-4 text-red-600">{calc.total_deductions.toLocaleString()} ر</td>
                            <td className="p-4 font-bold text-green-700 text-lg">{calc.net_salary.toLocaleString()} ر</td>
                            <td className="p-4">
                              <Link to={`/pay-slip/${emp.id}?month=${selectedMonth.split('-')[1]}&year=${selectedMonth.split('-')[0]}`}>
                                <Button size="sm" variant="outline">
                                  <Eye className="w-4 h-4 ml-1" />
                                  فیش
                                </Button>
                              </Link>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="p-4 text-gray-400" colSpan={4}>محاسبه نشده</td>
                            <td className="p-4">
                              <Button 
                                size="sm" 
                                onClick={() => handleCalculateSalary(emp.id)}
                                disabled={loading}
                                variant="outline"
                              >
                                <Calculator className="w-4 h-4 ml-1" />
                                محاسبه
                              </Button>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}</tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SalaryList;
