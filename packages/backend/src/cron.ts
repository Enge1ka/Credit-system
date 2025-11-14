import cron from 'node-cron';
import { dailyOverdueCheck } from './jobs/dailyOverdueCheck';

console.log('Cron job scheduler started.');

// Schedule to run every day at 2:00 AM
cron.schedule('0 2 * * *', () => {
    console.log('--- Running scheduled daily overdue check ---');
    dailyOverdueCheck().catch(error => {
        console.error('Error during scheduled daily overdue check:', error);
    });
});
