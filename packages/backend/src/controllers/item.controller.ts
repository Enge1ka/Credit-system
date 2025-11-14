import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateItemInput, UpdateItemInput } from '../schemas/item.schema';

const prisma = new PrismaClient();

export const createItem = async (req: Request<{}, {}, CreateItemInput>, res: Response) => {
  try {
    const item = await prisma.item.create({
      data: req.body,
    });
    res.status(201).json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating item' });
  }
};

export const getAllItems = async (req: Request, res: Response) => {
  try {
    const items = await prisma.item.findMany();
    res.status(200).json(items);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching items' });
  }
};

export const getItemById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const item = await prisma.item.findUnique({ where: { id } });
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.status(200).json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching item' });
  }
};

export const updateItem = async (req: Request<{ id: string }, {}, UpdateItemInput>, res: Response) => {
  try {
    const { id } = req.params;
    const item = await prisma.item.update({
      where: { id },
      data: req.body,
    });
    res.status(200).json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating item' });
  }
};

export const deleteItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.item.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting item' });
  }
};
