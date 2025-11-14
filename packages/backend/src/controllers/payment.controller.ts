import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Decimal } from 'decimal.js';
import { RecordPaymentInput } from '../schemas/payment.schema';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const recordPayment = async (req: AuthenticatedRequest, res: Response) => {
    const { saleId, amount, ...paymentData } = req.body as RecordPaymentInput;
    const createdBy = req.user?.id;

    let remainingAmount = new Decimal(amount);

    try {
        const result = await prisma.$transaction(async (tx) => {
            // 1. Fetch all unpaid schedules for the sale, oldest first
            const schedules = await tx.schedule.findMany({
                where: {
                    saleId: saleId,
                    status: { in: ['pending', 'overdue'] },
                },
                orderBy: { dueDate: 'asc' },
            });

            if (schedules.length === 0) {
                throw new Error("No outstanding schedules found for this sale.");
            }

            let appliedToFees = new Decimal(0);
            let appliedToInterest = new Decimal(0);
            let appliedToPrincipal = new Decimal(0);

            // 2. Iterate and allocate payment
            for (const schedule of schedules) {
                if (remainingAmount.isZero()) break;

                // Prioritize Late Fees
                const unpaidLateFee = new Decimal(schedule.lateFeeApplied).minus(schedule.paidLateFee);
                const toFee = Decimal.min(remainingAmount, unpaidLateFee);
                if (toFee.greaterThan(0)) {
                    await tx.schedule.update({ where: { id: schedule.id }, data: { paidLateFee: { increment: toFee } } });
                    appliedToFees = appliedToFees.plus(toFee);
                    remainingAmount = remainingAmount.minus(toFee);
                }

                // Then Accrued Interest
                const unpaidInterest = new Decimal(schedule.accruedInterest).minus(schedule.paidInterest);
                const toInterest = Decimal.min(remainingAmount, unpaidInterest);
                if (toInterest.greaterThan(0)) {
                    await tx.schedule.update({ where: { id: schedule.id }, data: { paidInterest: { increment: toInterest } } });
                    appliedToInterest = appliedToInterest.plus(toInterest);
                    remainingAmount = remainingAmount.minus(toInterest);
                }

                // Then Principal
                const unpaidPrincipal = new Decimal(schedule.principalDue).minus(schedule.paidPrincipal);
                const toPrincipal = Decimal.min(remainingAmount, unpaidPrincipal);
                if (toPrincipal.greaterThan(0)) {
                    await tx.schedule.update({ where: { id: schedule.id }, data: { paidPrincipal: { increment: toPrincipal } } });
                    appliedToPrincipal = appliedToPrincipal.plus(toPrincipal);
                    remainingAmount = remainingAmount.minus(toPrincipal);
                }

                // Update schedule status if fully paid
                const updatedSchedule = await tx.schedule.findUnique({ where: { id: schedule.id } });
                const isFullyPaid = new Decimal(updatedSchedule!.paidLateFee).gte(updatedSchedule!.lateFeeApplied) &&
                                    new Decimal(updatedSchedule!.paidInterest).gte(updatedSchedule!.accruedInterest) &&
                                    new Decimal(updatedSchedule!.paidPrincipal).gte(updatedSchedule!.principalDue);
                if (isFullyPaid) {
                    await tx.schedule.update({ where: { id: schedule.id }, data: { status: 'paid' } });
                }
            }

            // 4. Create the master payment record
            const payment = await tx.payment.create({
                data: {
                    ...paymentData,
                    saleId,
                    clientId: (await tx.sale.findUnique({ where: { id: saleId } }))!.clientId,
                    amount,
                    appliedToFees,
                    appliedToInterest,
                    appliedToPrincipal,
                    createdBy,
                }
            });

            // 5. Check if the entire sale is paid off
            const remainingSchedules = await tx.schedule.count({
                where: { saleId: saleId, status: { in: ['pending', 'overdue'] } },
            });

            if (remainingSchedules === 0) {
                await tx.sale.update({ where: { id: saleId }, data: { status: 'paid' } });
            }

            return payment;
        });

        res.status(201).json(result);

    } catch (error: any) {
        console.error('Error recording payment:', error);
        res.status(500).json({ message: error.message || 'Internal server error recording payment' });
    }
};

export const getPaymentsBySale = async (req: Request, res: Response) => {
    try {
        const { saleId } = req.params;
        const payments = await prisma.payment.findMany({
            where: { saleId },
            orderBy: { createdAt: 'desc' }
        });
        res.status(200).json(payments);
    } catch (error) {
        console.error("Error fetching payments:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
