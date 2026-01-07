
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Product, Order } from '../types';

interface DashboardProps {
  stats: {
    totalInventoryValue: number;
    lowStockCount: number;
    totalRevenue: number;
    margin: number;
  };
  orders: Order[];
  products: Product[];
}

const Dashboard: React.FC<DashboardProps> = ({ stats, orders, products }) => {
  const chartData = orders.slice(0, 7).map(o => ({
    name: o.date.split('T')[0],
    revenue: o.totalAmount,
    profit: o.totalAmount - o.totalCost
  }));

  const stockCategoryData = products.reduce((acc: any[], p) => {
    const existing = acc.find(a => a.name === p.category);
    if (existing) {
      existing.value += p.stock;
    } else {
      acc.push({ name: p.category, value: p.stock });
    }
    return acc;
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Стоимость склада" value={`${stats.totalInventoryValue.toLocaleString()} ₽`} icon="📦" trend="+2.5% к прошлому месяцу" />
        <StatCard title="Общая выручка" value={`${stats.totalRevenue.toLocaleString()} ₽`} icon="💰" trend="+12% за неделю" />
        <StatCard title="Валовая прибыль" value={`${stats.margin.toLocaleString()} ₽`} icon="📈" trend="+5.4%" />
        <StatCard title="Дефицитные товары" value={stats.lowStockCount} icon="⚠️" trend="Требуют внимания" isWarning={stats.lowStockCount > 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">Динамика показателей</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#64748b' }} />
                <Tooltip 
                  formatter={(value: number) => [`${value.toLocaleString()} ₽`]}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="revenue" name="Выручка" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Прибыль" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">Запасы по категориям</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockCategoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stockCategoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {stockCategoryData.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                  <span className="text-slate-600">{d.name}</span>
                </div>
                <span className="font-semibold">{d.value} ед.</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: string; trend: string; isWarning?: boolean }> = ({ title, value, icon, trend, isWarning }) => (
  <div className={`bg-white p-6 rounded-xl border ${isWarning ? 'border-red-200 bg-red-50/10' : 'border-slate-200'} shadow-sm`}>
    <div className="flex items-center justify-between mb-4">
      <span className="text-2xl">{icon}</span>
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isWarning ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
        {trend}
      </span>
    </div>
    <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
    <p className="text-2xl font-bold text-slate-800">{value}</p>
  </div>
);

export default Dashboard;
