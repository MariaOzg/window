
import React from 'react';
import { Product } from '../types';

interface ProcurementProps {
  products: Product[];
  onUpdateStock: (productId: string, delta: number) => void;
}

const Procurement: React.FC<ProcurementProps> = ({ products, onUpdateStock }) => {
  const lowStockProducts = products.filter(p => p.stock < p.minStock);

  const handleRefill = (id: string) => {
    const qtyStr = prompt('Укажите количество поступивших материалов:');
    if (qtyStr !== null) {
      const qty = parseFloat(qtyStr);
      if (!isNaN(qty) && qty > 0) {
        onUpdateStock(id, qty);
        alert('Запас успешно пополнен');
      } else {
        alert('Пожалуйста, введите корректное число');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">План закупа комплектующих</h3>
          <p className="text-sm text-slate-500">Автоматически сформированный список материалов для бесперебойного производства окон.</p>
        </div>
        <div className="bg-amber-100 text-amber-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2">
          <span>⚠️</span>
          <span>Дефицит: {lowStockProducts.length} позиций</span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {lowStockProducts.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
             Запасы профиля и пены в норме. Завод готов к работе! 🏗️
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Наименование</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">На складе</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Несниж. остаток</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">К закупу</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Сумма закупа</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lowStockProducts.map(p => {
                const shortage = p.minStock - p.stock;
                const cost = shortage * p.purchasePrice;
                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.sku}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-red-600 font-bold">{p.stock} {p.unit}</span>
                    </td>
                    <td className="px-6 py-4 text-center text-slate-600">
                      {p.minStock} {p.unit}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-red-50 text-red-700 px-2 py-1 rounded text-xs font-bold">
                        +{shortage}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-600">
                      {cost.toLocaleString()} ₽
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleRefill(p.id)}
                        className="bg-blue-600 text-white hover:bg-blue-700 px-3 py-1 rounded-md text-xs font-bold transition-all shadow-sm"
                      >
                        Принять
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg">
          <h4 className="font-bold text-slate-400 uppercase text-xs mb-4 tracking-widest">Инвестиции в сырье</h4>
          <p className="text-3xl font-bold mb-2">
            {lowStockProducts.reduce((acc, p) => acc + (p.minStock - p.stock) * p.purchasePrice, 0).toLocaleString()} ₽
          </p>
          <p className="text-slate-400 text-sm">Бюджет для доукомплектации склада до регламентированных норм.</p>
          <button className="mt-6 w-full py-3 bg-white text-slate-900 rounded-lg font-bold hover:bg-slate-200 transition-colors">
            Выгрузить заказ поставщику
          </button>
        </div>
        
        <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl">
          <h4 className="font-bold text-blue-400 uppercase text-xs mb-4 tracking-widest">Совет отдела снабжения</h4>
          <p className="text-blue-900 text-sm leading-relaxed mb-4">
            В сезон (июль-сентябрь) рекомендуется увеличить неснижаемый остаток по профилю и стеклопакетам на 30%, так как сроки поставки у заводов увеличиваются.
          </p>
          <div className="flex space-x-2">
             <span className="w-2 h-2 rounded-full bg-blue-300"></span>
             <span className="w-2 h-2 rounded-full bg-blue-300"></span>
             <span className="w-2 h-2 rounded-full bg-blue-100"></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Procurement;
