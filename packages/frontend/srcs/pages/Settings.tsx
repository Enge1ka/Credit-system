import React, { useState, useEffect } from 'react';
import { getConfig, updateConfig } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

const Settings: React.FC = () => {
    const [config, setConfig] = useState<any>({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                setIsLoading(true);
                const data = await getConfig();
                setConfig(data);
            } catch (error) {
                console.error("Failed to load config", error);
                alert("You must be an admin to view this page.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchConfig();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setConfig((prev: any) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await updateConfig(config);
            alert("Settings updated successfully!");
        } catch (error: any) {
            alert(`Failed to update settings: ${error.message}`);
        }
    };

    if (isLoading) {
        return <p>Loading settings...</p>;
    }

    return (
        <Card title="System Settings">
            <form onSubmit={handleSubmit} className="space-y-6">
                <Input label="Grace Period (Days)" name="GRACE_PERIOD_DAYS" type="number" value={config.GRACE_PERIOD_DAYS || ''} onChange={handleChange} />

                <div>
                    <label className="block text-sm font-medium text-gray-700">Late Fee Type</label>
                    <select name="LATE_FEE_TYPE" value={config.LATE_FEE_TYPE || 'percent'} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                        <option value="percent">Percent</option>
                        <option value="flat">Flat</option>
                    </select>
                </div>

                <Input label="Late Fee Value" name="LATE_FEE_VALUE" type="number" value={config.LATE_FEE_VALUE || ''} onChange={handleChange} />
                <Input label="Annual Late Interest %" name="ANNUAL_LATE_INTEREST_PCT" type="number" value={config.ANNUAL_LATE_INTEREST_PCT || ''} onChange={handleChange} />

                <div className="flex justify-end">
                    <Button type="submit">Save Settings</Button>
                </div>
            </form>
        </Card>
    );
};

export default Settings;
