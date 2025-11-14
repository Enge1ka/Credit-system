import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Decimal } from 'decimal.js';

const prisma = new PrismaClient();

// GET /api/v1/reports/outstanding
export const getOutstandingBalances = async (req: Request, res: Response) => {
    try {
        const activeSchedules = await prisma.schedule.findMany({
            where: {
                status: { in: ['pending', 'overdue'] }
            }
        });

        const totals = activeSchedules.reduce((acc, schedule) => {
            const principalDue = new Decimal(schedule.principalDue);
            const paidPrincipal = new Decimal(schedule.paidPrincipal);
            const interestDue = new Decimal(schedule.accruedInterest);
            const paidInterest = new Decimal(schedule.paidInterest);
            const feesDue = new Decimal(schedule.lateFeeApplied);
            const paidFees = new Decimal(schedule.paidLateFee);

            acc.outstandingPrincipal = acc.outstandingPrincipal.plus(principalDue.minus(paidPrincipal));
            acc.outstandingInterest = acc.outstandingInterest.plus(interestDue.minus(paidInterest));
            acc.outstandingFees = acc.outstandingFees.plus(feesDue.minus(paidFees));

            return acc;
        }, {
            outstandingPrincipal: new Decimal(0),
            outstandingInterest: new Decimal(0),
            outstandingFees: new Decimal(0),
        });

        totals.totalOutstanding = totals.outstandingPrincipal.plus(totals.outstandingInterest).plus(totals.outstandingFees);

        res.status(200).json({
            outstandingPrincipal: totals.outstandingPrincipal.toFixed(2),
            outstandingInterest: totals.outstandingInterest.toFixed(2),
            outstandingFees: totals.outstandingFees.toFixed(2),
            totalOutstanding: totals.totalOutstanding.toFixed(2),
        });

    } catch (error) {
        console.error("Error generating outstanding balances report:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

// GET /api/v1/reports/aging
export const getAgingReport = async (req: Request, res: Response) => {
    try {
        const today = new Date();
        const overdueSchedules = await prisma.schedule.findMany({
            where: { status: 'overdue' },
            include: { client: true }
        });

        const agingBuckets = {
            '1-30': new Decimal(0),
            '31-60': new Decimal(0),
            '61-90': new Decimal(0),
            '91+': new Decimal(0),
            clients: {} as any
        };

        overdueSchedules.forEach(schedule => {
            const daysOverdue = Math.floor((today.getTime() - new Date(schedule.dueDate).getTime()) / (1000 * 3600 * 24));
            const overdueAmount = new Decimal(schedule.expectedAmount)
                .plus(schedule.accruedInterest)
                .plus(schedule.lateFeeApplied)
                .minus(schedule.paidPrincipal)
                .minus(schedule.paidInterest)
                .minus(schedule.paidLateFee);

            if (daysOverdue <= 30) agingBuckets['1-30'] = agingBuckets['1-30'].plus(overdueAmount);
            else if (daysOverdue <= 60) agingBuckets['31-60'] = agingBuckets['31-60'].plus(overdueAmount);
            else if (daysOverdue <= 90) agingBuckets['61-90'] = agingBuckets['61-90'].plus(overdueAmount);
            else agingBuckets['91+'] = agingBuckets['91+'].plus(overdueAmount);

            if (!agingBuckets.clients[schedule.clientId]) {
                agingBuckets.clients[schedule.clientId] = { name: schedule.client.fullName, overdue: new Decimal(0) };
            }
            agingBuckets.clients[schedule.clientId].overdue = agingBuckets.clients[schedule.clientId].overdue.plus(overdueAmount);
        });

        res.status(200).json({
            '1-30': agingBuckets['1-30'].toFixed(2),
            '31-60': agingBuckets['31-60'].toFixed(2),
            '61-90': agingBuckets['61-90'].toFixed(2),
            '91+': agingBuckets['91+'].toFixed(2),
            clients: Object.values(agingBuckets.clients).map((c: any) => ({ ...c, overdue: c.overdue.toFixed(2) }))
        });

    } catch (error) {
        console.error("Error generating aging report:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

// GET /api/v1/reports/payments?from=&to=
export const getPaymentsByDateRange = async (req: Request, res: Response) => {
    try {
        const { from, to } = req.query;
        if (!from || !to) {
            return res.status(400).json({ message: "Please provide 'from' and 'to' date query parameters." });
        }

        const fromDate = new Date(from as string);
        const toDate = new Date(to as string);

        const payments = await prisma.payment.findMany({
            where: {
                createdAt: {
                    gte: fromDate,
                    lte: toDate
                }
            },
            include: { client: true },
            orderBy: { createdAt: 'desc' }
        });

        const total = payments.reduce((sum, p) => sum.plus(p.amount), new Decimal(0));

        res.status(200).json({ total: total.toFixed(2), count: payments.length, payments });
    } catch (error) {
        console.error("Error generating payments report:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
