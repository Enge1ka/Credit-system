import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getSales } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import { Decimal } from 'decimal.js';

interface Sale {
  id: string;
  totalAmount: Decimal;
  status: string;
  createdAt: string;
  client: {
    fullName: string;
  };
}

const Sales: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSales = async () => {
      try {
        setIsLoading(true);
        const data = await getSales();
        setSales(data);
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSales();
  }, []);

  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString();

  return (
    <Card
      title="Sales & Contracts"
      actions={<Button onClick={() => navigate('/sales/create')}>Create Sale</Button>}
    >
      {isLoading && <p>Loading sales...</p>}
      {error && <p className="text-red-500">Error: {error}</p>}
      {!isLoading && !error && (
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sales.map(sale => (
              <tr key={sale.id}>
                <td className="px-6 py-4 whitespace-nowrap">{sale.client.fullName}</td>
                <td className="px-6 py-4 whitespace-nowrap">{formatDate(sale.createdAt)}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                   <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        sale.status === 'active' ? 'bg-blue-100 text-blue-800' :
                        sale.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                        {sale.status}
                    </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">ZMW {new Decimal(sale.totalAmount).toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <Link to={`/sales/${sale.id}`} className="text-indigo-600 hover:text-indigo-900">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
};

export default Sales;
