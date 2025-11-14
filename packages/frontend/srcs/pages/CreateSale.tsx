import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClients, getItems, createSale } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import { Decimal } from 'decimal.js';

const CreateSale: React.FC = () => {
    const [step, setStep] = useState(1);
    const navigate = useNavigate();

    // Data from API
    const [clients, setClients] = useState<any[]>([]);
    const [items, setItems] = useState<any[]>([]);

    // Form state
    const [selectedClientId, setSelectedClientId] = useState('');
    const [cart, setCart] = useState<any[]>([]);
    const [terms, setTerms] = useState({ downPayment: '0', months: 1, startDate: new Date().toISOString().split('T')[0] });

    useEffect(() => {
        // Fetch clients and items when component mounts
        const fetchData = async () => {
            try {
                const clientsData = await getClients();
                const itemsData = await getItems();
                setClients(clientsData);
                setItems(itemsData);
            } catch (error) {
                alert("Failed to load necessary data. Please try again.");
            }
        };
        fetchData();
    }, []);

    const handleAddItem = (item: any) => {
        setCart(prev => [...prev, { ...item, quantity: 1 }]);
    };

    const totalAmount = cart.reduce((sum, item) => sum.plus(new Decimal(item.unitPrice).times(item.quantity)), new Decimal(0));
    const principal = totalAmount.minus(terms.downPayment);
    const monthlyNominal = principal.gt(0) && terms.months > 0 ? principal.div(terms.months).toFixed(2) : '0.00';

    const handleSubmit = async () => {
        const saleData = {
            clientId: selectedClientId,
            downPayment: terms.downPayment,
            months: Number(terms.months),
            startDate: new Date(terms.startDate),
            items: cart.map(item => ({ itemId: item.id, quantity: item.quantity })),
        };
        try {
            await createSale(saleData);
            alert("Sale created successfully!");
            navigate('/sales');
        } catch (error: any) {
            alert(`Error creating sale: ${error.message}`);
        }
    };

    return (
        <Card title={`Create New Sale - Step ${step} of 3`}>
            {step === 1 && (
                <div>
                    <h3 className="text-lg font-medium mb-4">Select Client and Items</h3>
                    {/* Client Selection */}
                    <div className="mb-4">
                        <label>Client</label>
                        <select onChange={(e) => setSelectedClientId(e.target.value)} className="w-full p-2 border rounded">
                            <option>Select a client</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.fullName}</option>)}
                        </select>
                    </div>
                    {/* Item Selection */}
                    <div>
                        <label>Add Items</label>
                        <div className="space-y-2">
                           {items.map(item => <Button key={item.id} onClick={() => handleAddItem(item)} variant="secondary">{item.name}</Button>)}
                        </div>
                    </div>
                    <Button onClick={() => setStep(2)} disabled={!selectedClientId || cart.length === 0}>Next</Button>
                </div>
            )}
            {step === 2 && (
                 <div>
                    <h3 className="text-lg font-medium mb-4">Financial Terms</h3>
                    {/* Terms form */}
                    <div className="space-y-4">
                        <input type="number" placeholder="Down Payment" onChange={e => setTerms(t => ({ ...t, downPayment: e.target.value }))} className="w-full p-2 border rounded" />
                        <input type="number" placeholder="Months" onChange={e => setTerms(t => ({ ...t, months: Number(e.target.value) }))} className="w-full p-2 border rounded" />
                        <input type="date" onChange={e => setTerms(t => ({ ...t, startDate: e.target.value }))} className="w-full p-2 border rounded" />
                    </div>
                    <Button onClick={() => setStep(1)}>Back</Button>
                    <Button onClick={() => setStep(3)}>Next</Button>
                </div>
            )}
            {step === 3 && (
                <div>
                    <h3 className="text-lg font-medium mb-4">Review and Confirm</h3>
                    <p><strong>Total Sale Amount:</strong> ZMW {totalAmount.toFixed(2)}</p>
                    <p><strong>Monthly Payment:</strong> ~ZMW {monthlyNominal}</p>
                    <Button onClick={() => setStep(2)}>Back</Button>
                    <Button onClick={handleSubmit}>Create Sale</Button>
                </div>
            )}
        </Card>
    );
};

export default CreateSale;
