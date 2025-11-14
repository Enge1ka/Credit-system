import React, { useState, useEffect } from 'react';
import { getClients, createClient } from '../services/api';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';

interface Client {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  status: string;
}

const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({ fullName: '', phone: '', email: '' });

  const fetchClients = async () => {
    try {
      setIsLoading(true);
      const data = await getClients();
      setClients(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewClient(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createClient(newClient);
      setIsModalOpen(false);
      setNewClient({ fullName: '', phone: '', email: '' });
      fetchClients(); // Refresh the list
    } catch (err: any) {
      alert(`Failed to create client: ${err.message}`);
    }
  };

  return (
    <Card
      title="Manage Clients"
      actions={<Button onClick={() => setIsModalOpen(true)}>Create Client</Button>}
    >
      {isLoading && <p>Loading clients...</p>}
      {error && <p className="text-red-500">Error: {error}</p>}
      {!isLoading && !error && (
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {clients.map(client => (
              <tr key={client.id}>
                <td className="px-6 py-4 whitespace-nowrap">{client.fullName}</td>
                <td className="px-6 py-4 whitespace-nowrap">{client.phone}{client.email && ` | ${client.email}`}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        client.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                        {client.status}
                    </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal title="Create New Client" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name" id="fullName" name="fullName" value={newClient.fullName} onChange={handleInputChange} required />
          <Input label="Phone Number" id="phone" name="phone" value={newClient.phone} onChange={handleInputChange} required />
          <Input label="Email Address" id="email" name="email" type="email" value={newClient.email} onChange={handleInputChange} />
          <div className="flex justify-end pt-4 space-x-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Client</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
};

export default Clients;
