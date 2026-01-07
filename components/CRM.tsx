
import React, { useState } from 'react';
import { Customer, Lead, LeadStage, Order } from '../types';

interface CRMProps {
  customers: Customer[];
  leads: Lead[];
  orders: Order[];
  onUpdateLeadStage: (leadId: string, stage: LeadStage) => void;
  onStartOrder: (customerId: string, leadId: string) => void;
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
}

const CRM: React.FC<CRMProps> = ({ customers, leads, onUpdateLeadStage, orders, onStartOrder, setCustomers, setLeads }) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'customers'>('pipeline');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isAddingClient, setIsAddingClient] = useState(false);

  const stages = [
    { id: LeadStage.NEW, label: 'Заявка', color: 'bg-slate-100 border-slate-300' },
    { id: LeadStage.MEASUREMENT, label: 'Замер', color: 'bg-blue-50 border-blue-200' },
    { id: LeadStage.ESTIMATION, label: 'Расчет / КП', color: 'bg-indigo-50 border-indigo-200' },
    { id: LeadStage.CONTRACT, label: 'Договор', color: 'bg-amber-50 border-amber-200' },
    { id: LeadStage.INSTALLATION, label: 'Монтаж', color: 'bg-purple-50 border-purple-200' },
    { id: LeadStage.WON, label: 'Успешно', color: 'bg-emerald-50 border-emerald-200' },
    { id: LeadStage.LOST, label: 'Отказ', color: 'bg-red-50 border-red-200' }
  ];

  const handleAddClient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const newCust: Customer = {
      id: 'c' + Date.now(),
      name: fd.get('name') as string,
      phone: fd.get('phone') as string,
      email: fd.get('email') as string,
      address: fd.get('address') as string,
      totalSpent: 0,
      orderIds: [],
      createdAt: new Date().toISOString()
    };
    setCustomers(prev => [...prev, newCust]);
    
    const newLead: Lead = {
      id: 'l' + Date.now(),
      customerId: newCust.id,
      title: 'Первичный интерес',
      amount: 0,
      stage: LeadStage.NEW,
      managerName: 'Админ',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setLeads(prev => [...prev, newLead]);
    setIsAddingClient(false);
  };

  const moveStage = (leadId: string, currentStage: LeadStage, direction: 'next' | 'prev') => {
    const currentIndex = stages.findIndex(s => s.id === currentStage);
    let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex >= 0 && nextIndex < stages.length) {
      onUpdateLeadStage(leadId, stages[nextIndex].id as LeadStage);
    }
  };

  const getCustomer = (id: string) => customers.find(c => c.id === id);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200">
        <div className="flex space-x-4">
          <button 
            onClick={() => setActiveTab('pipeline')}
            className={`pb-3 px-2 text-sm font-bold transition-all border-b-2 ${activeTab === 'pipeline' ? 'text-blue-600 border-blue-600' : 'text-slate-400 border-transparent'}`}
          >
            Воронка сделок
          </button>
          <button 
            onClick={() => setActiveTab('customers')}
            className={`pb-3 px-2 text-sm font-bold transition-all border-b-2 ${activeTab === 'customers' ? 'text-blue-600 border-blue-600' : 'text-slate-400 border-transparent'}`}
          >
            База клиентов
          </button>
        </div>
        <button 
          onClick={() => setIsAddingClient(true)}
          className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors mb-2"
        >
          + Добавить клиента
        </button>
      </div>

      {activeTab === 'pipeline' ? (
        <div className="flex overflow-x-auto space-x-4 pb-4 min-h-[600px]">
          {stages.map(stage => (
            <div key={stage.id} className="min-w-[280px] w-1/6 flex flex-col space-y-4">
              <div className={`p-3 rounded-lg border-t-4 shadow-sm ${stage.color} sticky top-0 z-10 bg-inherit`}>
                <h4 className="font-bold text-slate-700 flex justify-between items-center">
                  <span className="truncate">{stage.label}</span>
                  <span className="text-xs bg-white/50 px-2 py-0.5 rounded-full flex-shrink-0">{leads.filter(l => l.stage === stage.id).length}</span>
                </h4>
              </div>
              
              <div className="space-y-3">
                {leads.filter(l => l.stage === stage.id).map(lead => {
                  const client = getCustomer(lead.customerId);
                  return (
                    <div 
                      key={lead.id} 
                      className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
                      onClick={() => setSelectedCustomer(client || null)}
                    >
                      <div className="flex justify-between items-start mb-2">
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">#{lead.id}</p>
                         {lead.stage === LeadStage.ESTIMATION && (
                           <span className="animate-pulse bg-indigo-100 text-indigo-600 text-[8px] px-1.5 py-0.5 rounded font-black">НУЖЕН РАСЧЕТ</span>
                         )}
                      </div>
                      <h5 className="font-bold text-slate-800 mb-1 leading-tight group-hover:text-blue-600 transition-colors">{lead.title}</h5>
                      <p className="text-xs text-slate-500 mb-3">{client?.name || 'Клиент удален'}</p>
                      
                      <div className="flex justify-between items-end border-t border-slate-50 pt-3">
                        <p className="font-bold text-slate-700 text-sm">{lead.amount.toLocaleString()} ₽</p>
                        <div className="flex items-center space-x-1">
                          <button 
                            onClick={(e) => { e.stopPropagation(); moveStage(lead.id, lead.stage, 'prev'); }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
                            title="Назад"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); moveStage(lead.id, lead.stage, 'next'); }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
                            title="Вперед"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                          </button>
                        </div>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-1 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onStartOrder(lead.customerId, lead.id); }}
                          className="text-[9px] font-bold bg-blue-600 text-white py-1.5 rounded hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
                          <span>Оформить смету</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Клиент</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Контакты</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Заказов</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Выручка (LTV)</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{c.name}</p>
                    <p className="text-xs text-slate-400">ID: {c.id}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-600">{c.phone}</p>
                    <p className="text-xs text-slate-400">{c.address}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded-full text-xs font-bold">
                      {c.orderIds.length}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="font-bold text-slate-800">{c.totalSpent.toLocaleString()} ₽</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedCustomer(c)}
                      className="text-blue-600 hover:bg-blue-50 px-3 py-1 rounded-md text-xs font-bold transition-all"
                    >Карточка</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100 bg-gradient-to-br from-slate-800 to-slate-900 text-white relative">
              <button 
                onClick={() => setSelectedCustomer(null)}
                className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors text-2xl"
              >&times;</button>
              <div className="flex items-center space-x-6">
                <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-3xl font-bold shadow-xl shadow-blue-500/20">
                  {selectedCustomer.name[0]}
                </div>
                <div>
                  <h3 className="text-3xl font-bold mb-1">{selectedCustomer.name}</h3>
                  <p className="text-slate-400 text-sm flex items-center space-x-4">
                    <span>📞 {selectedCustomer.phone}</span>
                    <span>📍 {selectedCustomer.address}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-3 gap-8 bg-slate-50/30">
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h5 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">Активность</h5>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                       <span className="text-sm text-slate-500">Всего заказов</span>
                       <span className="font-bold">{selectedCustomer.orderIds.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-sm text-slate-500">Общая сумма</span>
                       <span className="font-bold text-green-600">{selectedCustomer.totalSpent.toLocaleString()} ₽</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 space-y-4">
                <h5 className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">История заказов</h5>
                <div className="space-y-3">
                  {orders.filter(o => o.customerId === selectedCustomer.id).map(order => (
                    <div key={order.id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between items-center hover:border-blue-300 transition-colors">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 mb-1">{new Date(order.date).toLocaleDateString()}</p>
                        <p className="font-bold text-slate-800">{order.items.map(i => i.name).join(', ')}</p>
                      </div>
                      <div className="text-right">
                         <p className="font-bold text-slate-900">{order.totalAmount.toLocaleString()} ₽</p>
                         <span className="text-[9px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">{order.status.toUpperCase()}</span>
                      </div>
                    </div>
                  ))}
                  {orders.filter(o => o.customerId === selectedCustomer.id).length === 0 && (
                    <div className="text-center py-10 text-slate-400 text-sm italic">История заказов пуста</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddingClient && (
        <div className="fixed inset-0 bg-slate-900/50 z-[60] flex items-center justify-center p-4">
          <form onSubmit={handleAddClient} className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <h3 className="text-xl font-bold mb-6 text-slate-800">Регистрация клиента</h3>
            <div className="space-y-4">
              <input name="name" placeholder="ФИО клиента" required className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              <input name="phone" placeholder="Телефон" required className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              <input name="email" placeholder="Email" className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              <input name="address" placeholder="Адрес объекта" required className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="mt-6 flex space-x-3">
              <button type="button" onClick={() => setIsAddingClient(false)} className="flex-1 py-2 text-slate-500 font-bold border rounded-lg">Отмена</button>
              <button type="submit" className="flex-1 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-lg shadow-blue-200">Создать</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CRM;
