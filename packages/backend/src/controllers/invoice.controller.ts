import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import pdfService from '../services/pdf.service';

const prisma = new PrismaClient();

export const generateInvoice = async (req: Request, res: Response) => {
    const { saleId } = req.params;

    try {
        // 1. Fetch comprehensive sale data
        const saleData = await prisma.sale.findUnique({
            where: { id: saleId },
            include: {
                client: true,
                SaleItem: { include: { item: true } },
                Schedule: { orderBy: { dueDate: 'asc' } },
            },
        });

        if (!saleData) {
            return res.status(404).json({ message: 'Sale not found' });
        }

        // 2. Generate PDF
        const pdfBuffer = await pdfService.generateInvoicePdf(saleData);

        // 3. Send PDF as response
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=invoice-${saleId}.pdf`);
        res.send(pdfBuffer);

    } catch (error) {
        console.error('Error generating invoice PDF:', error);
        res.status(500).json({ message: 'Failed to generate invoice PDF' });
    }
};
