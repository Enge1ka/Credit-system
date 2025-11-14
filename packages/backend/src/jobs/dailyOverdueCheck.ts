import { PrismaClient } from '@prisma/client';
import { Decimal } from 'decimal.js';

const prisma = new PrismaClient();

// Load settings from environment or a config file/table
const GRACE_PERIOD_DAYS = parseInt(process.env.GRACE_PERIOD_DAYS || '3');
const LATE_FEE_TYPE = process.env.LATE_FEE_TYPE || 'percent';
const LATE_FEE_VALUE = new Decimal(process.env.LATE_FEE_VALUE || '5');
const ANNUAL_LATE_INTEREST_PCT = new Decimal(process.env.ANNUAL_LATE_INTEREST_PCT || '36');

const dailyRate = ANNUAL_LATE_INTEREST_PCT.div(100).div(365);

async function applyLateFee(schedule: any, sale: any) {
    if (new Decimal(schedule.lateFeeApplied).isZero()) {
        if (sale.lateFeeType === 'flat') {
            return new Decimal(sale.lateFeeValue);
        } else { // percent
            return new Decimal(schedule.expectedAmount).mul(new Decimal(sale.lateFeeValue)).div(100).toDecimalPlaces(2);
        }
    }
    return new Decimal(schedule.lateFeeApplied);
}

async function accrueInterest(schedule: any, sale: any) {
    const principalOverdue = new Decimal(schedule.principalDue).minus(schedule.paidPrincipal);
    if (principalOverdue.isNegative() || principalOverdue.isZero()) {
        return new Decimal(schedule.accruedInterest);
    }
    // For simplicity, we calculate interest from grace end date to now, assuming job runs daily.
    // A more robust solution might track the "last accrued date".
    const graceEndDate = new Date(schedule.dueDate);
    graceEndDate.setDate(graceEndDate.getDate() + GRACE_PERIOD_DAYS);

    const daysOverdue = Math.floor((new Date().getTime() - graceEndDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysOverdue <= 0) {
        return new Decimal(schedule.accruedInterest);
    }

    const interest = principalOverdue.mul(dailyRate).mul(daysOverdue);
    return interest.toDecimalPlaces(2);
}


export async function dailyOverdueCheck() {
    console.log('Running daily overdue check job...');
    const today = new Date();

    // 1. Find newly overdue schedules
    const gracePeriodDate = new Date();
    gracePeriodDate.setDate(today.getDate() - GRACE_PERIOD_DAYS);

    const newlyOverdueSchedules = await prisma.schedule.findMany({
        where: {
            status: 'pending',
            dueDate: { lt: gracePeriodDate },
        },
        include: { sale: true },
    });

    console.log(`Found ${newlyOverdueSchedules.length} newly overdue schedules.`);

    for (const schedule of newlyOverdueSchedules) {
        const lateFee = await applyLateFee(schedule, schedule.sale);
        await prisma.schedule.update({
            where: { id: schedule.id },
            data: {
                status: 'overdue',
                overdueMarkedAt: today,
                lateFeeApplied: lateFee,
            },
        });
        console.log(`Marked schedule ${schedule.id} as overdue and applied a late fee of ${lateFee}.`);
    }

    // 2. Accrue interest for all existing overdue schedules
    const existingOverdueSchedules = await prisma.schedule.findMany({
        where: { status: 'overdue' },
        include: { sale: true }
    });

    console.log(`Found ${existingOverdueSchedules.length} existing overdue schedules to accrue interest.`);

    for (const schedule of existingOverdueSchedules) {
        const interest = await accrueInterest(schedule, schedule.sale);
        await prisma.schedule.update({
            where: { id: schedule.id },
            data: { accruedInterest: interest },
        });
         console.log(`Accrued interest of ${interest} for schedule ${schedule.id}.`);
    }

    console.log('Daily overdue check job finished.');
}

// Allow running the script directly
if (require.main === module) {
    dailyOverdueCheck()
        .catch(e => {
            console.error(e);
            process.exit(1);
        })
        .finally(async () => {
            await prisma.$disconnect();
        });
}
