
import React, { useState, useRef } from 'react';
import { Document } from '../types';

interface DocumentsProps {
  documents: Document[];
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
}

const Documents: React.FC<DocumentsProps> = ({ documents, setDocuments }) => {
  const [filter, setFilter] = useState<'all' | 'invoice' | 'bill'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredDocs = documents.filter(doc => filter === 'all' || doc.type === filter);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newDoc: Document = {
        id: 'doc-' + Date.now(),
        type: filter === 'bill' ? 'bill' : 'invoice',
        number: `ЗГ-${Math.floor(Math.random() * 10000)}`,
        date: new Date().toISOString(),
        amount: 0,
        fileName: file.name
      };
      setDocuments(prev => [newDoc, ...prev]);
      alert(`Документ "${file.name}" успешно загружен в систему.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Электронный документооборот</h3>
          <p className="text-xs text-slate-500">Управление закрывающими документами и загрузка внешних актов</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex bg-white border border-slate-200 rounded-lg p-1">
            <button 
              onClick={() => setFilter('all')}
              className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${filter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
            >Все</button>
            <button 
              onClick={() => setFilter('invoice')}
              className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${filter === 'invoice' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
            >Продажи</button>
            <button 
              onClick={() => setFilter('bill')}
              className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${filter === 'bill' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
            >Закупки</button>
          </div>
          <button 
            onClick={handleUploadClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-md shadow-blue-200 flex items-center space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <span>Загрузить</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileChange}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {filteredDocs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
             В данной категории документов пока не найдено.
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">№ Документа</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Имя файла</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Тип</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Дата</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Сумма</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDocs.map(doc => (
                <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded ${doc.number.startsWith('ЗГ') ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
                      </div>
                      <span className="font-bold text-slate-700">{doc.number}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center text-xs text-slate-500 italic">
                    {doc.fileName}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      doc.type === 'invoice' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'
                    }`}>
                      {doc.type === 'invoice' ? 'Продажа' : 'Закупка'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center text-slate-500 text-sm">
                    {new Date(doc.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-800">
                    {doc.amount > 0 ? `${doc.amount.toLocaleString()} ₽` : '—'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-400 hover:text-blue-600 transition-colors" title="Открыть/Просмотреть">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Documents;
