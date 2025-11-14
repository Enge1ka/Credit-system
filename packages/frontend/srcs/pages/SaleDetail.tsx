import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getSaleById } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import { Decimal } from 'decimal.js';

const SaleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [sale, setSale] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      const fetchSale = async () => {
        try {
          setIsLoading(true);
          const data = await getSaleById(id);
          setSale(data);
          setError(null);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      };
      fetchSale();
    }
  }, [id]);

  const handleGenerateInvoice = () => {
    window.open(`/api/v1/invoices/${id}`, '_blank');
  };

  if (isLoading) return <p>Loading sale details...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;
  if (!sale) return <p>Sale not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-800">Sale Details</h1>
        <Button onClick={handleGenerateInvoice}>Generate Invoice</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Client Information" className="md:col-span-1">
          <p><strong>Name:</strong> {sale.client.fullName}</p>
          <p><strong>Phone:</strong> {sale.client.phone}</p>
          <p><strong>Email:</strong> {sale.client.email}</p>
        </Card>
        <Card title="Sale Summary" className="md:col-span-2">
            <p><strong>Total Amount:</strong> ZMW {new Decimal(sale.totalAmount).toFixed(2)}</p>
            <p><strong>Down Payment:</strong> ZMW {new Decimal(sale.downPayment).toFixed(2)}</p>
            <p><strong>Principal Financed:</strong> ZMW {new Decimal(sale.principal).toFixed(2)}</p>
            <p><strong>Terms:</strong> {sale.months} months</p>
            <p><strong>Status:</strong> <span className="capitalize font-semibold">{sale.status}</span></p>
        </Card>
      </div>

      <Card title="Items Purchased">
        <table className="min-w-full">
            <thead className="bg-gray-50"><tr><th>Item</th><th>Qty</th><th className="text-right">Price</th></tr></thead>
            <tbody>
                {sale.SaleItem.map((item: any) => (
                    <tr key={item.id}>
                        <td>{item.item.name}</td>
                        <td>{item.quantity}</td>
                        <td className="text-right">ZMW {new Decimal(item.price).toFixed(2)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
      </Card>

      <Card title="Payment Schedule">
        <table className="min-w-full">
            <thead className="bg-gray-50"><tr><th>Due Date</th><th>Status</th><th className="text-right">Amount</th></tr></thead>
            <tbody>
                {sale.Schedule.map((s: any) => (
                    <tr key={s.id}>
                        <td>{new Date(s.dueDate).toLocaleDateString()}</td>
                        <td><span className="capitalize">{s.status}</span></td>
                        <td className="text-right">ZMW {new Decimal(s.expectedAmount).toFixed(2)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
      </Card>
    </div>
  );
};

export default SaleDetail;
