import React, { useState, useEffect } from 'react';
import { getClients, getOutstandingBalances, getAgingReport } from '../services/api';
import Card from '../components/Card';
import { Decimal } from 'decimal.js';

const KPICard = ({ title, value, isLoading }: { title: string, value: string, isLoading: boolean }) => (
    <Card className="text-center">
        <h3 className="text-lg font-medium text-gray-500">{title}</h3>
        {isLoading ? (
            <p className="mt-2 text-3xl font-semibold text-gray-900">...</p>
        ) : (
            <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
        )}
    </Card>
);


const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<any>({ clients: 0, outstanding: '0.00', overdueClients: 0 });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setIsLoading(true);
                const [clientsData, outstandingData, agingData] = await Promise.all([
                    getClients(),
                    getOutstandingBalances(),
                    getAgingReport()
                ]);
                setStats({
                    clients: clientsData.length,
                    outstanding: outstandingData.totalOutstanding,
                    overdueClients: agingData.clients.length,
                });
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-800 mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KPICard title="Total Clients" value={stats.clients} isLoading={isLoading} />
                <KPICard title="Total Outstanding" value={`ZMW ${new Decimal(stats.outstanding).toFixed(2)}`} isLoading={isLoading} />
                <KPICard title="Clients with Overdue Payments" value={stats.overdueClients} isLoading={isLoading} />
            </div>
            {/* Additional charts or tables can be added here */}
        </div>
    );
};

export default Dashboard;
