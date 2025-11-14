import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSales, recordPayment } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { Decimal } from 'decimal.js';

const RecordPayment: React.FC = () => {
    const [sales, setSales] = useState<any[]>([]);
    const [selectedSaleId, setSelectedSaleId] = useState('');
    const [amount, setAmount] = useState('');
    const [method, setMethod] = useState('Cash');
    const [reference, setReference] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchActiveSales = async () => {
            try {
                const allSales = await getSales();
                // Filter for sales that are not fully paid
                const activeSales = allSales.filter((s: any) => s.status !== 'paid');
                setSales(activeSales);
            } catch (error) {
                alert("Failed to load sales data.");
            }
        };
        fetchActiveSales();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSaleId) {
            alert("Please select a sale.");
            return;
        }
        try {
            await recordPayment({
                saleId: selectedSaleId,
                amount: new Decimal(amount),
                method,
                reference
            });
            alert("Payment recorded successfully!");
            navigate(`/sales/${selectedSaleId}`);
        } catch (error: any) {
            alert(`Error recording payment: ${error.message}`);
        }
    };

    const selectedSale = sales.find(s => s.id === selectedSaleId);
    const outstandingBalance = selectedSale ? new Decimal(selectedSale.principal).minus(selectedSale.Payments?.reduce((sum: Decimal, p: any) => sum.plus(p.appliedToPrincipal), new Decimal(0)) || 0) : new Decimal(0);


    return (
        <Card title="Record New Payment">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="sale" className="block text-sm font-medium text-gray-700">Select Sale</label>
                    <select id="sale" value={selectedSaleId} onChange={e => setSelectedSaleId(e.target.value)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                        <option value="">-- Select a Sale --</option>
                        {sales.map(sale => (
                            <option key={sale.id} value={sale.id}>
                                {sale.client.fullName} - Total: {new Decimal(sale.totalAmount).toFixed(2)}
                            </option>
                        ))}
                    </select>
                </div>

                {selectedSale && (
                    <div className="p-4 bg-gray-50 rounded-md">
                        <h4 className="font-medium text-gray-700">Sale Summary</h4>
                        <p>Outstanding Balance: ~ZMW {outstandingBalance.toFixed(2)}</p>
                    </div>
                )}

                <Input label="Payment Amount" id="amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} required />

                <div>
                    <label htmlFor="method" className="block text-sm font-medium text-gray-700">Payment Method</label>
                    <select id="method" value={method} onChange={e => setMethod(e.target.value)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                        <option>Cash</option>
                        <option>Bank Transfer</option>
                        <option>Mobile Money</option>
                    </select>
                </div>

                <Input label="Reference (Optional)" id="reference" type="text" value={reference} onChange={e => setReference(e.target.value)} />

                <div className="flex justify-end">
                    <Button type="submit">Record Payment</Button>
                </div>
            </form>
        </Card>
    );
};

export default RecordPayment;
