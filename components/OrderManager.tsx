
import React, { useState, useEffect } from 'react';
import { Order, Product, ServiceKit, OrderItem, Document, Customer, KitComponent } from '../types';

interface OrderManagerProps {
  orders: Order[];
  products: Product[];
  kits: ServiceKit[];
  customers: Customer[];
  initialContext: { customerId?: string; leadId?: string } | null;
  onAddOrder: (order: Order) => void;
  onAddDocument: (doc: Document) => void;
  onAddCustomer: (customer: Customer) => void;
}

const OrderManager: React.FC<OrderManagerProps> = ({ orders, products, kits, customers, initialContext, onAddOrder, onAddDocument, onAddCustomer }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [newOrder, setNewOrder] = useState<Partial<Order>>({
    customerId: '',
    items: [],
    status: 'draft'
  });

  useEffect(() => {
    if (initialContext) {
      setNewOrder({
        customerId: initialContext.customerId,
        leadId: initialContext.leadId,
        items: [],
        status: 'draft'
      });
      setIsAdding(true);
    }
  }, [initialContext]);

  const addItemToOrder = (type: 'product' | 'kit', id: string) => {
    let item: Partial<OrderItem> = { id: 'oi' + Date.now() + Math.random().toString(36).substr(2, 5), type, targetId: id, quantity: 1 };
    
    if (type === 'product') {
      const p = products.find(prod => prod.id === id);
      if (p) {
        item.name = p.name;
        item.pricePerUnit = p.purchasePrice * 1.6;
        item.costPerUnit = p.purchasePrice;
      }
    } else {
      const k = kits.find(kit => kit.id === id);
      if (k) {
        item.name = k.name;
        item.pricePerUnit = k.baseSalePrice;
        item.costPerUnit = k.components.reduce((acc, comp) => {
          const p = products.find(prod => prod.id === comp.productId);
          return acc + (p ? p.purchasePrice * comp.quantity : 0);
        }, 0);
        item.manualComponents = k.components.map(c => ({ ...c }));
      }
    }

    setNewOrder(prev => ({
      ...prev,
      items: [...(prev.items || []), item as OrderItem]
    }));
  };

  const addComponentToKit = (itemIdx: number) => {
    setNewOrder(prev => {
      const items = [...(prev.items || [])];
      if (items[itemIdx].manualComponents) {
        items[itemIdx].manualComponents = [
          ...items[itemIdx].manualComponents!,
          { productId: products[0].id, quantity: 1 }
        ];
        recalculateKitCost(items[itemIdx]);
      }
      return { ...prev, items };
    });
  };

  const removeComponentFromKit = (itemIdx: number, compIdx: number) => {
    setNewOrder(prev => {
      const items = [...(prev.items || [])];
      if (items[itemIdx].manualComponents) {
        items[itemIdx].manualComponents = items[itemIdx].manualComponents!.filter((_, i) => i !== compIdx);
        recalculateKitCost(items[itemIdx]);
      }
      return { ...prev, items };
    });
  };

  const updateKitComponent = (itemIdx: number, compIdx: number, field: keyof KitComponent, value: string | number) => {
    setNewOrder(prev => {
      const items = [...(prev.items || [])];
      if (items[itemIdx].manualComponents) {
        const comps = [...items[itemIdx].manualComponents!];
        comps[compIdx] = { ...comps[compIdx], [field]: value };
        items[itemIdx].manualComponents = comps;
        recalculateKitCost(items[itemIdx]);
      }
      return { ...prev, items };
    });
  };

  const recalculateKitCost = (item: OrderItem) => {
    if (item.manualComponents) {
      item.costPerUnit = item.manualComponents.reduce((acc, comp) => {
        const p = products.find(prod => prod.id === comp.productId);
        return acc + (p ? p.purchasePrice * comp.quantity : 0);
      }, 0);
    }
  };

  const handleCreateCustomer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const customerId = 'c' + Date.now();
    const newCust: Customer = {
      id: customerId,
      name: fd.get('name') as string,
      phone: fd.get('phone') as string,
      email: fd.get('email') as string,
      address: fd.get('address') as string,
      totalSpent: 0,
      orderIds: [],
      createdAt: new Date().toISOString()
    };
    
    onAddCustomer(newCust);
    setNewOrder(prev => ({ ...prev, customerId }));
    setIsAddingCustomer(false);
  };

  const calculateTotals = (items: OrderItem[]) => {
    return items.reduce((acc, item) => ({
      amount: acc.amount + (item.pricePerUnit * item.quantity),
      cost: acc.cost + (item.costPerUnit * item.quantity)
    }), { amount: 0, cost: 0 });
  };

  const finalizeOrder = (status: 'confirmed' | 'delivered') => {
    if (!newOrder.customerId || !newOrder.items?.length) {
      alert('Выберите клиента и добавьте товары');
      return;
    }
    
    const totals = calculateTotals(newOrder.items);
    const client = customers.find(c => c.id === newOrder.customerId);

    const order: Order = {
      id: `ОКНО-${Date.now().toString().slice(-6)}`,
      customerId: newOrder.customerId,
      customerName: client?.name || 'Неизвестный',
      leadId: newOrder.leadId,
      date: new Date().toISOString(),
      status,
      items: newOrder.items,
      totalAmount: totals.amount,
      totalCost: totals.cost
    };

    onAddOrder(order);
    
    onAddDocument({
      id: `DOC-${Date.now()}`,
      type: 'invoice',
      relatedOrderId: order.id,
      number: `СФ-${order.id}`,
      date: order.date,
      amount: order.totalAmount,
      fileName: `invoice_${order.id}.pdf`
    });

    if (status === 'delivered') {
      onAddDocument({
        id: `UPD-${Date.now()}`,
        type: 'invoice',
        relatedOrderId: order.id,
        number: `УПД-${order.id}`,
        date: order.date,
        amount: order.totalAmount,
        fileName: `upd_${order.id}.pdf`
      });
    }

    setIsAdding(false);
    setNewOrder({ customerId: '', items: [], status: 'draft' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Заказы и Сметы</h3>
          <p className="text-xs text-slate-500">Управление продажами и расчет материалов</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-200 flex items-center space-x-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          <span>Создать реализацию</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between hover:shadow-md transition-all">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded tracking-tighter">#{order.id}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {order.status === 'delivered' ? 'Выполнено' : 'В работе'}
                </span>
              </div>
              <h4 className="text-lg font-bold text-slate-800">{order.customerName}</h4>
              <p className="text-xs text-slate-500 mt-1">
                {new Date(order.date).toLocaleDateString()} &bull; Позиций: {order.items.length}
              </p>
            </div>
            
            <div className="flex items-center space-x-12">
               <div className="text-right">
                 <p className="text-[10px] font-bold text-slate-400 uppercase">Сумма заказа</p>
                 <p className="text-xl font-black text-slate-900">{order.totalAmount.toLocaleString()} ₽</p>
               </div>
               <div className="text-right">
                 <p className="text-[10px] font-bold text-slate-400 uppercase">Прибыль</p>
                 <p className="text-lg font-bold text-emerald-600">+{(order.totalAmount - order.totalCost).toLocaleString()} ₽</p>
               </div>
               <div className="flex space-x-2">
                 <button className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-blue-600 rounded-lg transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                 </button>
               </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="text-center py-20 bg-white border-2 border-dashed border-slate-100 rounded-3xl text-slate-300 font-bold uppercase tracking-widest">
            Заказов пока нет
          </div>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-4 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-emerald-600 text-white">
              <div>
                <h3 className="text-xl font-bold">Оформление новой сметы</h3>
                <p className="text-emerald-100 text-xs">Все списания материалов произойдут автоматически</p>
              </div>
              <button onClick={() => setIsAdding(false)} className="bg-white/20 hover:bg-white/40 p-2 rounded-full transition-colors">&times;</button>
            </div>
            
            <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
              <div className="w-full lg:w-1/3 border-r border-slate-100 bg-slate-50/50 p-6 overflow-y-auto">
                <h5 className="text-[10px] font-black text-slate-400 uppercase mb-6 tracking-widest">Каталог решений</h5>
                
                <div className="space-y-8">
                   <section>
                      <p className="text-xs font-bold text-indigo-600 mb-3 border-b border-indigo-100 pb-1">Комплекты (услуги)</p>
                      <div className="grid grid-cols-1 gap-2">
                        {kits.map(k => (
                          <button 
                            key={k.id} 
                            onClick={() => addItemToOrder('kit', k.id)} 
                            className="text-left p-3 bg-white border border-slate-200 rounded-xl hover:border-emerald-500 hover:shadow-sm transition-all flex flex-col"
                          >
                            <span className="font-bold text-sm text-slate-800">{k.name}</span>
                            <span className="text-[10px] text-slate-400 font-bold">{k.baseSalePrice.toLocaleString()} ₽</span>
                          </button>
                        ))}
                      </div>
                   </section>

                   <section>
                      <p className="text-xs font-bold text-blue-600 mb-3 border-b border-blue-100 pb-1">Отдельные детали</p>
                      <div className="grid grid-cols-1 gap-2">
                        {products.map(p => (
                          <button 
                            key={p.id} 
                            onClick={() => addItemToOrder('product', p.id)} 
                            className="text-left p-3 bg-white border border-slate-200 rounded-xl hover:border-emerald-500 hover:shadow-sm transition-all flex justify-between items-center"
                          >
                            <div className="flex flex-col">
                              <span className="font-bold text-sm text-slate-800">{p.name}</span>
                              <span className="text-[10px] text-slate-400">Остаток: {p.stock} {p.unit}</span>
                            </div>
                            <span className="text-[10px] font-black text-blue-600">{(p.purchasePrice * 1.6).toLocaleString()} ₽</span>
                          </button>
                        ))}
                      </div>
                   </section>
                </div>
              </div>

              <div className="flex-1 p-8 flex flex-col overflow-y-auto bg-white">
                <div className="mb-8 p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center space-x-4">
                  <div className="flex-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Заказчик</label>
                    <select 
                      value={newOrder.customerId}
                      onChange={(e) => setNewOrder({...newOrder, customerId: e.target.value})}
                      className="w-full bg-transparent text-2xl font-black text-slate-900 border-none outline-none cursor-pointer focus:text-emerald-600 transition-colors"
                    >
                      <option value="">Выберите клиента...</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <button 
                    onClick={() => setIsAddingCustomer(true)}
                    className="p-3 bg-white border-2 border-slate-200 rounded-xl text-slate-400 hover:text-emerald-600 hover:border-emerald-200 transition-all"
                    title="Новый клиент"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>
                  </button>
                </div>

                <div className="flex-1 space-y-6">
                  {newOrder.items?.map((item, idx) => (
                    <div key={item.id} className="bg-white border-2 border-slate-100 rounded-2xl p-6 relative group hover:border-emerald-200 transition-colors">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase ${item.type === 'kit' ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'}`}>
                            {item.type === 'kit' ? 'КОМПЛЕКТ' : 'ДЕТАЛЬ'}
                          </span>
                          <h6 className="font-black text-slate-800 text-lg">{item.name}</h6>
                        </div>
                        <button 
                          onClick={() => setNewOrder(prev => ({...prev, items: prev.items?.filter((_, i) => i !== idx)}))}
                          className="w-8 h-8 flex items-center justify-center text-red-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                        >&times;</button>
                      </div>

                      {item.type === 'kit' && (
                        <div className="mb-6 p-4 bg-indigo-50/30 rounded-xl space-y-3 border border-indigo-100">
                          <div className="flex justify-between items-center mb-2">
                             <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Состав списания:</p>
                             <button 
                              onClick={() => addComponentToKit(idx)}
                              className="text-[9px] font-bold text-indigo-600 hover:underline"
                             >+ Добавить деталь</button>
                          </div>
                          {item.manualComponents?.map((comp, cIdx) => (
                              <div key={cIdx} className="flex items-center space-x-3 text-xs">
                                <select 
                                  value={comp.productId}
                                  onChange={(e) => updateKitComponent(idx, cIdx, 'productId', e.target.value)}
                                  className="flex-1 bg-white border border-indigo-100 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-400"
                                >
                                  {products.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                  ))}
                                </select>
                                <div className="flex items-center space-x-1">
                                  <input 
                                    type="number"
                                    value={comp.quantity}
                                    onChange={(e) => updateKitComponent(idx, cIdx, 'quantity', Number(e.target.value))}
                                    className="w-16 bg-white border border-indigo-100 rounded px-2 py-1 text-center font-bold text-indigo-600 focus:ring-1 focus:ring-indigo-400 outline-none"
                                  />
                                  <span className="text-slate-400 font-bold w-8 text-center">{products.find(p => p.id === comp.productId)?.unit}</span>
                                </div>
                                <button 
                                  onClick={() => removeComponentFromKit(idx, cIdx)}
                                  className="text-red-300 hover:text-red-500 font-bold"
                                >
                                  &times;
                                </button>
                              </div>
                            )
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-8">
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Цена продажи</label>
                          <div className="relative">
                            <input 
                              type="number"
                              value={item.pricePerUnit}
                              onChange={(e) => {
                                const newItems = [...(newOrder.items || [])];
                                newItems[idx].pricePerUnit = Number(e.target.value);
                                setNewOrder({...newOrder, items: newItems});
                              }}
                              className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 font-black text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                            />
                            <span className="absolute right-3 top-2 text-slate-300 font-bold">₽</span>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Кол-во наборов</label>
                          <input 
                            type="number"
                            value={item.quantity}
                            onChange={(e) => {
                              const newItems = [...(newOrder.items || [])];
                              newItems[idx].quantity = Number(e.target.value);
                              setNewOrder({...newOrder, items: newItems});
                            }}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 font-black text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none text-center"
                          />
                        </div>
                        <div className="text-right">
                          <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Сумма позиции</label>
                          <p className="text-2xl font-black text-emerald-600 pt-1">{(item.pricePerUnit * item.quantity).toLocaleString()} ₽</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!newOrder.items || newOrder.items.length === 0) && (
                    <div className="h-64 flex flex-col items-center justify-center border-4 border-dashed border-slate-50 rounded-3xl">
                       <p className="text-slate-300 font-black text-xl uppercase italic">Пустая смета</p>
                       <p className="text-slate-400 text-sm">Выберите комплекты или детали слева</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-8 border-t border-slate-100 bg-slate-50/80 backdrop-blur flex items-center justify-between">
              <div className="flex space-x-12">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Итог к оплате</p>
                  <p className="text-4xl font-black text-slate-900">
                    {calculateTotals(newOrder.items || []).amount.toLocaleString()} <span className="text-slate-400 font-normal">₽</span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Маржа</p>
                  <p className="text-2xl font-black text-emerald-600">
                    +{(calculateTotals(newOrder.items || []).amount - calculateTotals(newOrder.items || []).cost).toLocaleString()} ₽
                  </p>
                </div>
              </div>
              <div className="flex space-x-4">
                 <button onClick={() => finalizeOrder('confirmed')} className="px-8 py-4 bg-white text-slate-600 font-black border-2 border-slate-200 rounded-2xl hover:bg-slate-100 transition-all">В черновик</button>
                 <button onClick={() => finalizeOrder('delivered')} className="px-10 py-4 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200">Подтвердить и списать</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddingCustomer && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <form onSubmit={handleCreateCustomer} className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-2xl font-black mb-6 text-slate-800">Новый клиент</h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">ФИО / Название</label>
                <input name="name" required className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Телефон</label>
                <input name="phone" required className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Email</label>
                <input name="email" type="email" className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Адрес</label>
                <input name="address" required className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
            </div>
            <div className="mt-8 flex space-x-3">
              <button type="button" onClick={() => setIsAddingCustomer(false)} className="flex-1 py-3 text-slate-500 font-bold border-2 border-slate-100 rounded-2xl hover:bg-slate-50 transition-all">Отмена</button>
              <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all">Сохранить</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default OrderManager;
