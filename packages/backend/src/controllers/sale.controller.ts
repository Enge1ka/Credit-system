import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Decimal } from 'decimal.js';
import { CreateSaleInput } from '../schemas/sale.schema';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const createSale = async (req: AuthenticatedRequest, res: Response) => {
  const { clientId, downPayment, months, startDate, items: saleItems, ...saleOverrides } = req.body as CreateSaleInput;
  const createdBy = req.user?.id;

  try {
    // 1. Fetch item details from DB to ensure price integrity
    const itemIds = saleItems.map((item) => item.itemId);
    const dbItems = await prisma.item.findMany({ where: { id: { in: itemIds } } });

    if (dbItems.length !== itemIds.length) {
      return res.status(400).json({ message: 'One or more items not found' });
    }

    // 2. Calculate total amount
    const totalAmount = saleItems.reduce((sum, saleItem) => {
      const dbItem = dbItems.find((item) => item.id === saleItem.itemId)!;
      return sum.plus(new Decimal(dbItem.unitPrice).times(saleItem.quantity));
    }, new Decimal(0));

    // 3. Calculate principal
    const principal = totalAmount.minus(downPayment);
    if (principal.isNegative()) {
      return res.status(400).json({ message: 'Down payment cannot exceed total amount' });
    }

    // 4. Calculate monthly nominal payment & generate schedule data
    const monthlyNominal = principal.dividedBy(months).toDecimalPlaces(2, Decimal.ROUND_DOWN);
    const lastPayment = principal.minus(monthlyNominal.times(months - 1));

    const schedules = Array.from({ length: months }, (_, i) => {
        const expectedAmount = (i === months - 1) ? lastPayment : monthlyNominal;
        return {
            dueDate: new Date(new Date(startDate).setMonth(startDate.getMonth() + i + 1)),
            expectedAmount: expectedAmount,
            principalDue: expectedAmount, // Simple interest, so expected is all principal initially
        };
    });


    // 5. Create all records in a single transaction
    const sale = await prisma.sale.create({
      data: {
        client: { connect: { id: clientId } },
        totalAmount,
        downPayment,
        principal,
        months,
        startDate,
        monthlyNominal,
        createdBy,
        ...saleOverrides,
        SaleItem: {
          create: saleItems.map(item => ({
            quantity: item.quantity,
            price: dbItems.find(dbItem => dbItem.id === item.itemId)!.unitPrice,
            item: { connect: { id: item.itemId } },
          }))
        },
        Schedule: {
          create: schedules
        },
      },
      include: {
        Schedule: true,
        SaleItem: true,
      }
    });

    res.status(201).json(sale);
  } catch (error) {
    console.error('Error creating sale:', error);
    res.status(500).json({ message: 'Internal server error creating sale' });
  }
};

export const getAllSales = async (req: Request, res: Response) => {
    try {
        const sales = await prisma.sale.findMany({
            include: { client: true, Schedule: true }
        });
        res.status(200).json(sales);
    } catch (error) {
        console.error('Error fetching sales:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getSaleById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const sale = await prisma.sale.findUnique({
            where: { id },
            include: { client: true, Schedule: true, Payments: true, SaleItem: { include: { item: true } } }
        });

        if (!sale) {
            return res.status(404).json({ message: 'Sale not found' });
        }
        res.status(200).json(sale);
    } catch (error) {
        console.error('Error fetching sale:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
