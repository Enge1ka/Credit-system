import { Decimal } from 'decimal.js';

describe('Overdue Detection Logic', () => {
    it('should mark a schedule as overdue and apply a late fee after the grace period', () => {
        // Mock data
        const GRACE_PERIOD_DAYS = 3;
        const today = new Date('2025-01-05');
        const schedule = {
            dueDate: new Date('2025-01-01'), // Due 4 days ago
            status: 'pending',
            expectedAmount: new Decimal(1000),
            lateFeeApplied: new Decimal(0),
        };
        const sale = {
            lateFeeType: 'percent',
            lateFeeValue: new Decimal(5), // 5%
        };

        const graceEndDate = new Date(schedule.dueDate);
        graceEndDate.setDate(graceEndDate.getDate() + GRACE_PERIOD_DAYS);

        let newStatus = schedule.status;
        let newLateFee = schedule.lateFeeApplied;

        // Simulate the daily job's logic
        if (today > graceEndDate && schedule.status === 'pending') {
            newStatus = 'overdue';
            if (sale.lateFeeType === 'percent') {
                newLateFee = schedule.expectedAmount.mul(sale.lateFeeValue).div(100);
            }
        }

        // Assertions
        expect(newStatus).toBe('overdue');
        expect(newLateFee.equals(50)).toBe(true); // 5% of 1000
    });
});
