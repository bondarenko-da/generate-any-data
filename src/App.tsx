import { useState } from 'react';
import { Database, Download, FileJson, Settings2, Play, Table as TableIcon } from 'lucide-react';
import { generatePreviewData, generateCSV } from './utils/generator';

function App() {
    const [columnsStr, setColumnsStr] = useState('ID; FIO; Address; OrderSum');
    const [rowCount, setRowCount] = useState<number>(100);
    const [delimiter, setDelimiter] = useState(';');
    const [allowEmpty, setAllowEmpty] = useState(false);

    const [previewHeaders, setPreviewHeaders] = useState<string[]>([]);
    const [previewData, setPreviewData] = useState<Record<string, string | number>[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const [isExporting, setIsExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState(0);

    const handleGenerate = () => {
        if (!columnsStr.trim()) return;
        
        setIsGenerating(true);
        // Add tiny timeout to allow UI to update loading state if needed
        setTimeout(() => {
            const cols = columnsStr.split(';').map(c => c.trim()).filter(Boolean);
            const data = generatePreviewData(cols, allowEmpty, rowCount);
            
            setPreviewHeaders(cols);
            setPreviewData(data);
            setIsGenerating(false);
        }, 50);
    };

    const handleDownload = async () => {
        if (!previewHeaders.length) return;
        
        setIsExporting(true);
        setExportProgress(0);
        
        try {
            const blob = await generateCSV(
                previewHeaders,
                Math.min(rowCount, 500000), // Max 500k rows
                delimiter || ';',
                allowEmpty,
                (progress) => setExportProgress(progress)
            );
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `generated_data_${new Date().getTime()}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000); // Prevent empty file download bug
        } catch (error) {
            console.error('Export failed:', error);
            alert('Произошла ошибка при экспорте.');
        } finally {
            setIsExporting(false);
            setExportProgress(0);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header */}
                <header className="flex items-center gap-3 pb-6 border-b border-slate-200">
                    <div className="bg-indigo-600 p-2.5 rounded-xl">
                        <Database className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Generate Any DATA</h1>
                        <p className="text-slate-500 font-medium">Мощный генератор фиктивных данных для тестирования</p>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    
                    {/* Controls Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                                <Settings2 className="w-5 h-5 text-indigo-500" />
                                Настройки генерации
                            </h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Названия полей (через ;)
                                    </label>
                                    <textarea 
                                        rows={3}
                                        value={columnsStr}
                                        onChange={(e) => setColumnsStr(e.target.value)}
                                        placeholder="ID;FIO; Address; OrderSum"
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none text-sm"
                                    />
                                    <p className="text-xs text-slate-400 mt-1">Пример: ID; FIO; Address; OrderSum</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Количество строк
                                    </label>
                                    <input 
                                        type="number" 
                                        value={rowCount}
                                        onChange={(e) => setRowCount(Math.min(500000, Math.max(1, parseInt(e.target.value) || 1)))}
                                        min={1}
                                        max={500000}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
                                    />
                                    <p className="text-xs text-slate-400 mt-1">От 1 до 500 000</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">
                                            Разделитель CSV
                                        </label>
                                        <input 
                                            type="text" 
                                            value={delimiter}
                                            onChange={(e) => setDelimiter(e.target.value)}
                                            maxLength={5}
                                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm text-center font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">
                                            Пустые значения
                                        </label>
                                        <div className="h-9 flex items-center">
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={allowEmpty}
                                                    onChange={(e) => setAllowEmpty(e.target.checked)}
                                                    className="sr-only peer" 
                                                />
                                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                                <span className="ml-3 text-sm font-medium text-slate-700">
                                                    {allowEmpty ? 'Да' : 'Нет'}
                                                </span>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2">
                                    <button
                                        onClick={handleGenerate}
                                        disabled={isGenerating || isExporting}
                                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-indigo-200"
                                    >
                                        {isGenerating ? (
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <Play className="w-5 h-5" />
                                        )}
                                        Сгенерировать
                                    </button>
                                </div>
                            </div>
                        </div>

                        {previewData.length > 0 && (
                            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center space-y-4">
                                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
                                    <FileJson className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900">Готово к экспорту</h3>
                                    <p className="text-sm text-slate-500 mt-1">
                                        Сгенерировано {Math.min(100, rowCount)} строк для предпросмотра.
                                        При скачивании будет экспортировано {rowCount.toLocaleString('ru-RU')} строк.
                                    </p>
                                </div>
                                <div className="w-full">
                                    <button
                                        onClick={handleDownload}
                                        disabled={isExporting}
                                        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-emerald-200"
                                    >
                                        {isExporting ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Экспорт {exportProgress}%
                                            </>
                                        ) : (
                                            <>
                                                <Download className="w-5 h-5" />
                                                Скачать CSV файл
                                            </>
                                        )}
                                    </button>
                                    {isExporting && (
                                        <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
                                            <div 
                                                className="bg-emerald-500 h-1.5 transition-all duration-300 ease-out rounded-full" 
                                                style={{ width: `${exportProgress}%` }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Table Preview Section */}
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[calc(100vh-12rem)] min-h-[500px]">
                            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <h2 className="text-lg font-semibold flex items-center gap-2">
                                    <TableIcon className="w-5 h-5 text-indigo-500" />
                                    Предпросмотр данных
                                </h2>
                                {previewData.length > 0 && (
                                    <span className="text-sm font-medium text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                                        Показано: {previewData.length} из {rowCount}
                                    </span>
                                )}
                            </div>

                            <div className="flex-1 overflow-auto bg-white p-0 relative">
                                {previewData.length === 0 ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                                        <TableIcon className="w-16 h-16 mb-4 opacity-20" />
                                        <p className="text-lg font-medium text-slate-500 mb-1">Нет данных для отображения</p>
                                        <p className="text-sm max-w-md">
                                            Введите названия полей слева и нажмите "Сгенерировать", чтобы увидеть предпросмотр первых 100 строк.
                                        </p>
                                    </div>
                                ) : (
                                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                                        <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap border-r border-slate-200 w-16 text-center">
                                                    #
                                                </th>
                                                {previewHeaders.map((header, idx) => (
                                                    <th 
                                                        key={idx} 
                                                        className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider whitespace-nowrap border-r border-slate-200 last:border-r-0"
                                                    >
                                                        {header}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-100">
                                            {previewData.map((row, rowIndex) => (
                                                <tr key={rowIndex} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-4 py-2.5 whitespace-nowrap text-slate-400 border-r border-slate-100 text-center font-mono text-xs">
                                                        {rowIndex + 1}
                                                    </td>
                                                    {previewHeaders.map((header, colIndex) => (
                                                        <td 
                                                            key={colIndex} 
                                                            className="px-4 py-2.5 whitespace-nowrap text-slate-700 border-r border-slate-100 last:border-r-0 truncate max-w-xs"
                                                            title={String(row[header] || '')}
                                                        >
                                                            {row[header]}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;