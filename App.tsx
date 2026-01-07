
import React, { useState, useEffect, useMemo } from 'react';
import { View, Product, ServiceKit, Order, Document, Customer, Lead, LeadStage } from './types';
import { Icons } from './constants';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import ServiceKits from './components/ServiceKits';
import OrderManager from './components/OrderManager';
import Procurement from './components/Procurement';
import Documents from './components/Documents';
import CRM from './components/CRM';

const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Профиль ПВХ 60мм (белый)', sku: 'PR-60-W', category: 'Профили', stock: 120, minStock: 200, purchasePrice: 450, unit: 'м.п.' },
  { id: 'p2', name: 'Стеклопакет 2-кам (4-10-4-10-4)', sku: 'GL-DBL-S', category: 'Стекло', stock: 15, minStock: 10, purchasePrice: 2800, unit: 'шт' },
  { id: 'p3', name: 'Пена монтажная (проф. 750мл)', sku: 'FOAM-PRO', category: 'Расходники', stock: 48, minStock: 24, purchasePrice: 650, unit: 'бал.' },
  { id: 'p4', name: 'Комплект фурнитуры (поворот-откид)', sku: 'FURN-SET', category: 'Фурнитура', stock: 25, minStock: 15, purchasePrice: 1800, unit: 'компл' },
  { id: 'p5', name: 'Подоконник 300мм (белый)', sku: 'SILL-300-W', category: 'Комплектующие', stock: 40, minStock: 50, purchasePrice: 320, unit: 'м.п.' },
  { id: 'p6', name: 'Сетка москитная (стандарт)', sku: 'NET-STD', category: 'Аксессуары', stock: 8, minStock: 20, purchasePrice: 450, unit: 'шт' },
  { id: 'p7', name: 'Отлив 150мм (оцинкованный)', sku: 'EBB-150', category: 'Комплектующие', stock: 60, minStock: 40, purchasePrice: 180, unit: 'м.п.' },
  { id: 'p8', name: 'Ручка оконная (белая)', sku: 'HNDL-W', category: 'Фурнитура', stock: 100, minStock: 50, purchasePrice: 120, unit: 'шт' },
];

const INITIAL_KITS: ServiceKit[] = [
  { 
    id: 'k1', 
    name: 'Окно "Стандарт" (1300x1400) под ключ', 
    description: 'Полный комплект для установки стандартного двухстворчатого окна с монтажом', 
    components: [
      { productId: 'p1', quantity: 6 },
      { productId: 'p2', quantity: 2 },
      { productId: 'p3', quantity: 3 },
      { productId: 'p4', quantity: 1 },
      { productId: 'p5', quantity: 1.5 },
    ], 
    baseSalePrice: 18500 
  },
  { 
    id: 'k2', 
    name: 'Остекление лоджии (3 метра)', 
    description: 'Профильная система 60мм, 4 створки, стандартный набор комплектующих', 
    components: [
      { productId: 'p1', quantity: 12 },
      { productId: 'p2', quantity: 4 },
      { productId: 'p3', quantity: 6 },
      { productId: 'p4', quantity: 2 },
      { productId: 'p7', quantity: 3 },
    ], 
    baseSalePrice: 42000 
  },
  { 
    id: 'k3', 
    name: 'Эконом-пакет (Дачный)', 
    description: 'Облегченная фурнитура, однокамерный пакет, без монтажа', 
    components: [
      { productId: 'p1', quantity: 5 },
      { productId: 'p2', quantity: 1 },
      { productId: 'p4', quantity: 1 },
      { productId: 'p8', quantity: 1 },
    ], 
    baseSalePrice: 9500 
  }
];

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Иван Сергеевич Петров', phone: '8-900-111-22-33', email: 'ivan@mail.ru', address: 'ул. Ленина, 45-12', totalSpent: 25000, orderIds: [], createdAt: new Date().toISOString() },
  { id: 'c2', name: 'Мария Павловна', phone: '8-999-555-44-33', email: 'maria@gmail.com', address: 'пр-т Мира, 10-4', totalSpent: 0, orderIds: [], createdAt: new Date().toISOString() },
  { id: 'c3', name: 'ООО "СтройМастер"', phone: '8-495-777-00-11', email: 'info@stroy.ru', address: 'Офисный центр "Альфа"', totalSpent: 150000, orderIds: [], createdAt: new Date().toISOString() },
];

const INITIAL_LEADS: Lead[] = [
  { id: 'l1', customerId: 'c1', title: 'Замена окон на кухне', amount: 22000, stage: LeadStage.ESTIMATION, managerName: 'Алексей', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'l2', customerId: 'c2', title: 'Остекление лоджии', amount: 45000, stage: LeadStage.NEW, managerName: 'Марина', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'l3', customerId: 'c3', title: 'Тендер на БЦ Речной', amount: 850000, stage: LeadStage.MEASUREMENT, managerName: 'Алексей', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [kits, setKits] = useState<ServiceKit[]>(INITIAL_KITS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  
  const [sharedContext, setSharedContext] = useState<{ customerId?: string; leadId?: string } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('window_master_v3_data');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.products) setProducts(data.products);
      if (data.kits) setKits(data.kits);
      if (data.orders) setOrders(data.orders);
      if (data.documents) setDocuments(data.documents);
      if (data.customers) setCustomers(data.customers);
      if (data.leads) setLeads(data.leads);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('window_master_v3_data', JSON.stringify({ products, kits, orders, documents, customers, leads }));
  }, [products, kits, orders, documents, customers, leads]);

  const stats = useMemo(() => {
    const totalInventoryValue = products.reduce((acc, p) => acc + (p.stock * p.purchasePrice), 0);
    const lowStockCount = products.filter(p => p.stock < p.minStock).length;
    const deliveredOrders = orders.filter(o => o.status === 'delivered');
    const totalRevenue = deliveredOrders.reduce((acc, o) => acc + o.totalAmount, 0);
    const totalCost = deliveredOrders.reduce((acc, o) => acc + o.totalCost, 0);
    
    return {
      totalInventoryValue,
      lowStockCount,
      totalRevenue,
      margin: totalRevenue - totalCost,
      leadsCount: leads.length,
      activeLeads: leads.filter(l => l.stage !== LeadStage.WON && l.stage !== LeadStage.LOST).length
    };
  }, [products, orders, leads]);

  const updateProductStock = (productId: string, delta: number) => {
    setProducts(prev => prev.map(p => 
      p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
    ));
  };

  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
    
    if (order.leadId && order.status === 'delivered') {
      setLeads(prev => prev.map(l => l.id === order.leadId ? { ...l, stage: LeadStage.WON, updatedAt: new Date().toISOString() } : l));
    }

    setCustomers(prev => prev.map(c => 
      c.id === order.customerId 
        ? { ...c, totalSpent: c.totalSpent + order.totalAmount, orderIds: [...c.orderIds, order.id] } 
        : c
    ));

    if (order.status !== 'draft') {
      order.items.forEach(item => {
        if (item.type === 'product') {
          updateProductStock(item.targetId, -item.quantity);
        } else if (item.type === 'kit') {
          const comps = item.manualComponents || [];
          comps.forEach(c => {
            updateProductStock(c.productId, -(c.quantity * item.quantity));
          });
        }
      });
    }
  };

  const handleAddCustomer = (customer: Customer) => {
    setCustomers(prev => [...prev, customer]);
  };

  const startOrderFromLead = (customerId: string, leadId: string) => {
    setSharedContext({ customerId, leadId });
    setCurrentView(View.ORDERS);
  };

  const navItems = [
    { view: View.DASHBOARD, label: 'Обзор', icon: Icons.Dashboard },
    { view: View.CRM, label: 'CRM и Клиенты', icon: Icons.CRM },
    { view: View.INVENTORY, label: 'Склад деталей', icon: Icons.Inventory },
    { view: View.SERVICE_KITS, label: 'Комплекты', icon: Icons.Kits },
    { view: View.ORDERS, label: 'Продажи / Сметы', icon: Icons.Orders },
    { view: View.PROCUREMENT, label: 'Закупки', icon: Icons.Procurement },
    { view: View.DOCUMENTS, label: 'Документооборот', icon: Icons.Documents },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen z-20">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            WindowMaster
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">Система управления</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => {
                setCurrentView(item.view);
                if (item.view !== View.ORDERS) setSharedContext(null);
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                currentView === item.view
                  ? 'bg-blue-50 text-blue-600 font-medium shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              <item.icon />
              <span>{item.label}</span>
              {item.view === View.PROCUREMENT && stats.lowStockCount > 0 && (
                <span className="ml-auto bg-red-100 text-red-600 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {stats.lowStockCount}
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            {navItems.find(i => i.view === currentView)?.label}
          </h2>
          <div className="flex items-center space-x-6">
             <div className="flex flex-col items-end">
               <span className="text-[10px] text-slate-400 font-bold uppercase">Склад</span>
               <span className="text-sm font-bold text-blue-600">{stats.totalInventoryValue.toLocaleString()} ₽</span>
             </div>
             <div className="flex flex-col items-end">
               <span className="text-[10px] text-slate-400 font-bold uppercase">Лиды</span>
               <span className="text-sm font-bold text-indigo-600">{stats.activeLeads} активных</span>
             </div>
          </div>
        </header>

        <div className="p-8">
          {currentView === View.DASHBOARD && <Dashboard stats={stats} orders={orders} products={products} />}
          {currentView === View.CRM && (
            <CRM 
              customers={customers} 
              leads={leads} 
              onUpdateLeadStage={(id, stage) => setLeads(prev => prev.map(l => l.id === id ? {...l, stage, updatedAt: new Date().toISOString()} : l))} 
              orders={orders}
              onStartOrder={startOrderFromLead}
              setCustomers={setCustomers}
              setLeads={setLeads}
            />
          )}
          {currentView === View.INVENTORY && <Inventory products={products} setProducts={setProducts} />}
          {currentView === View.SERVICE_KITS && <ServiceKits kits={kits} products={products} setKits={setKits} />}
          {currentView === View.ORDERS && (
            <OrderManager 
              orders={orders} 
              products={products} 
              kits={kits} 
              customers={customers}
              initialContext={sharedContext}
              onAddOrder={addOrder} 
              onAddDocument={(doc) => setDocuments(prev => [doc, ...prev])}
              onAddCustomer={handleAddCustomer}
            />
          )}
          {currentView === View.PROCUREMENT && <Procurement products={products} onUpdateStock={updateProductStock} />}
          {currentView === View.DOCUMENTS && <Documents documents={documents} setDocuments={setDocuments} />}
        </div>
      </main>
    </div>
  );
};

export default App;
