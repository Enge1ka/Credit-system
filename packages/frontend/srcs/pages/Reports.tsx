import React, { useState, useEffect } from 'react';
import { getAgingReport } from '../services/api';
import Card from '../components/Card';
import { Decimal } from 'decimal.js';

const Reports: React.FC = () => {
    const [reportData, setReportData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchReportData = async () => {
            try {
                setIsLoading(true);
                const agingData = await getAgingReport();
                setReportData(agingData);
            } catch (error) {
                console.error("Failed to load report data", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchReportData();
    }, []);

    if (isLoading) {
        return <p>Loading reports...</p>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-gray-800">Aging Report</h1>
            <Card title="Overdue Balances by Aging Bucket">
                <div className="grid grid-cols-4 gap-4 text-center">
                    <div>
                        <h4 className="text-gray-500">1-30 Days</h4>
                        <p className="text-2xl font-semibold">ZMW {new Decimal(reportData['1-30']).toFixed(2)}</p>
                    </div>
                    <div>
                        <h4 className="text-gray-500">31-60 Days</h4>
                        <p className="text-2xl font-semibold">ZMW {new Decimal(reportData['31-60']).toFixed(2)}</p>
                    </div>
                    <div>
                        <h4 className="text-gray-500">61-90 Days</h4>
                        <p className="text-2xl font-semibold">ZMW {new Decimal(reportData['61-90']).toFixed(2)}</p>
                    </div>
                    <div>
                        <h4 className="text-gray-500">91+ Days</h4>
                        <p className="text-2xl font-semibold">ZMW {new Decimal(reportData['91+']).toFixed(2)}</p>
                    </div>
                </div>
            </Card>

            <Card title="Overdue Clients">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client Name</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total Overdue</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {reportData.clients.map((client: any) => (
                            <tr key={client.id}>
                                <td className="px-6 py-4">{client.name}</td>
                                <td className="px-6 py-4 text-right">ZMW {new Decimal(client.overdue).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
    );
};

export default Reports;
