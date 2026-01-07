
import React, { useState } from 'react';
import { ServiceKit, Product, KitComponent } from '../types';

interface ServiceKitsProps {
  kits: ServiceKit[];
  products: Product[];
  setKits: React.Dispatch<React.SetStateAction<ServiceKit[]>>;
}

const ServiceKits: React.FC<ServiceKitsProps> = ({ kits, products, setKits }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newKit, setNewKit] = useState<Partial<ServiceKit>>({
    name: '',
    description: '',
    components: [],
    baseSalePrice: 0
  });

  const calculateCost = (comps: KitComponent[]) => {
    return comps.reduce((acc, comp) => {
      const product = products.find(p => p.id === comp.productId);
      return acc + (product ? product.purchasePrice * comp.quantity : 0);
    }, 0);
  };

  const handleAddComponent = () => {
    setNewKit(prev => ({
      ...prev,
      components: [...(prev.components || []), { productId: products[0].id, quantity: 1 }]
    }));
  };

  const handleUpdateComponent = (index: number, field: keyof KitComponent, value: string | number) => {
    setNewKit(prev => {
      const comps = [...(prev.components || [])];
      comps[index] = { ...comps[index], [field]: value };
      return { ...prev, components: comps };
    });
  };

  const handleSave = () => {
    if (newKit.name && newKit.components?.length) {
      setKits(prev => [...prev, {
        ...newKit as ServiceKit,
        id: Math.random().toString(36).substr(2, 9)
      }]);
      setIsAdding(false);
      setNewKit({ name: '', description: '', components: [], baseSalePrice: 0 });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800">Комплекты</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          <span>Создать комплект</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kits.map(kit => {
          const cost = calculateCost(kit.components);
          const profit = kit.baseSalePrice - cost;
          return (
            <div key={kit.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button className="p-2 text-slate-400 hover:text-indigo-600"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></button>
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-2">{kit.name}</h4>
              <p className="text-sm text-slate-500 line-clamp-2 mb-4">{kit.description}</p>
              
              <div className="space-y-2 mb-6">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Состав комплекта</p>
                {kit.components.map((comp, idx) => {
                  const product = products.find(p => p.id === comp.productId);
                  return (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-slate-600">{product?.name || 'Неизвестно'}</span>
                      <span className="font-semibold">{comp.quantity} {product?.unit}</span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Себестоимость</p>
                  <p className="font-semibold text-slate-700">{cost.toLocaleString()} ₽</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-indigo-400 uppercase">Цена продажи</p>
                  <p className="text-lg font-bold text-indigo-600">{kit.baseSalePrice.toLocaleString()} ₽</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                 <span className="text-xs font-medium text-slate-500">Маржа за ед.</span>
                 <span className={`text-sm font-bold ${profit > 0 ? 'text-green-600' : 'text-red-600'}`}>
                   +{profit.toLocaleString()} ₽
                 </span>
              </div>
            </div>
          );
        })}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">Проектирование нового комплекта</h3>
              <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600">&times;</button>
            </div>
            
            <div className="p-6 space-y-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Название комплекта</label>
                  <input 
                    value={newKit.name}
                    onChange={(e) => setNewKit({ ...newKit, name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Описание услуги</label>
                  <textarea 
                    value={newKit.description}
                    onChange={(e) => setNewKit({ ...newKit, description: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  ></textarea>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-slate-400 uppercase">Составляющие компоненты</label>
                  <button 
                    onClick={handleAddComponent}
                    className="text-indigo-600 text-xs font-bold hover:underline"
                  >+ Добавить позицию</button>
                </div>
                {newKit.components?.map((comp, idx) => (
                  <div key={idx} className="flex space-x-2 items-end">
                    <div className="flex-1">
                      <select 
                        value={comp.productId}
                        onChange={(e) => handleUpdateComponent(idx, 'productId', e.target.value)}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-32">
                      <input 
                        type="number"
                        placeholder="Кол-во"
                        value={comp.quantity}
                        onChange={(e) => handleUpdateComponent(idx, 'quantity', Number(e.target.value))}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <button 
                      onClick={() => setNewKit(prev => ({ ...prev, components: prev.components?.filter((_, i) => i !== idx) }))}
                      className="p-2 text-red-400 hover:text-red-600"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">Расчетная себестоимость</p>
                  <p className="text-xl font-bold text-slate-700">{calculateCost(newKit.components || []).toLocaleString()} ₽</p>
                </div>
                <div className="w-1/2">
                  <label className="block text-xs font-bold text-indigo-400 uppercase mb-1">Реком. цена продажи</label>
                  <input 
                    type="number"
                    value={newKit.baseSalePrice}
                    onChange={(e) => setNewKit({ ...newKit, baseSalePrice: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-indigo-600" 
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 flex space-x-3">
              <button onClick={() => setIsAdding(false)} className="flex-1 py-3 text-slate-600 font-bold border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Сбросить</button>
              <button onClick={handleSave} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">Сохранить комплект</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceKits;
