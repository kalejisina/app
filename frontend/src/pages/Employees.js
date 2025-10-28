import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { Users, Plus, Edit, Trash2, Search } from 'lucide-react';

const Employees = ({ user, onLogout }) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    employee_number: '',
    first_name: '',
    last_name: '',
    national_id: '',
    phone: '',
    email: '',
    position: '',
    base_salary: 0,
    account_number: '',
    insurance_number: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/employees');
      setEmployees(response.data);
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
      if (editingEmployee) {
        await axios.put(`/employees/${editingEmployee.id}`, formData);
        toast.success('پرسنل با موفقیت ویرایش شد');
      } else {
        await axios.post('/employees', formData);
        toast.success('پرسنل با موفقیت اضافه شد');
      }
      setDialogOpen(false);
      resetForm();
      fetchEmployees();
    } catch (error) {
      toast.error('خطا در ذخیره اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData(employee);
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('آیا از حذف این پرسنل مطمئن هستید؟')) {
      try {
        await axios.delete(`/employees/${id}`);
        toast.success('پرسنل حذف شد');
        fetchEmployees();
      } catch (error) {
        toast.error('خطا در حذف');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      employee_number: '',
      first_name: '',
      last_name: '',
      national_id: '',
      phone: '',
      email: '',
      position: '',
      base_salary: 0,
      account_number: '',
      insurance_number: ''
    });
    setEditingEmployee(null);
  };

  const filteredEmployees = employees.filter(emp => 
    emp.first_name?.includes(searchTerm) ||
    emp.last_name?.includes(searchTerm) ||
    emp.employee_number?.includes(searchTerm)
  );

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">مدیریت پرسنل</h1>
              <p className="text-gray-600">مشاهده و مدیریت اطلاعات کارکنان</p>
            </div>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600" onClick={resetForm}>
                <Plus className="ml-2" />
                افزودن پرسنل
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingEmployee ? 'ویرایش پرسنل' : 'افزودن پرسنل جدید'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>شماره پرسنلی *</Label>
                    <Input value={formData.employee_number} onChange={(e) => setFormData({...formData, employee_number: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>نام *</Label>
                    <Input value={formData.first_name} onChange={(e) => setFormData({...formData, first_name: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>نام خانوادگی *</Label>
                    <Input value={formData.last_name} onChange={(e) => setFormData({...formData, last_name: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>کد ملی</Label>
                    <Input value={formData.national_id} onChange={(e) => setFormData({...formData, national_id: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>شماره تماس</Label>
                    <Input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>ایمیل</Label>
                    <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>سمت</Label>
                    <Input value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>حقوق پایه (ریال) *</Label>
                    <Input type="number" value={formData.base_salary} onChange={(e) => setFormData({...formData, base_salary: parseInt(e.target.value)})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>شماره حساب</Label>
                    <Input value={formData.account_number} onChange={(e) => setFormData({...formData, account_number: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>شماره بیمه</Label>
                    <Input value={formData.insurance_number} onChange={(e) => setFormData({...formData, insurance_number: e.target.value})} />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>لغو</Button>
                  <Button type="submit" disabled={loading}>{loading ? 'در حال ذخیره...' : 'ذخیره'}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="glass-effect border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="جستجو..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4">شماره پرسنلی</th>
                    <th className="text-right p-4">نام و نام خانوادگی</th>
                    <th className="text-right p-4">سمت</th>
                    <th className="text-right p-4">حقوق پایه</th>
                    <th className="text-right p-4">تماس</th>
                    <th className="text-right p-4">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">{emp.employee_number}</td>
                      <td className="p-4">{emp.first_name} {emp.last_name}</td>
                      <td className="p-4">{emp.position || '-'}</td>
                      <td className="p-4">{emp.base_salary?.toLocaleString()} ریال</td>
                      <td className="p-4">{emp.phone || '-'}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleEdit(emp)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600" onClick={() => handleDelete(emp.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredEmployees.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  هیچ پرسنلی یافت نشد
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Employees;
