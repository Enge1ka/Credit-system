import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateClientInput, UpdateClientInput } from '../schemas/client.schema';

const prisma = new PrismaClient();

export const createClient = async (req: Request<{}, {}, CreateClientInput>, res: Response) => {
  try {
    const client = await prisma.client.create({
      data: req.body,
    });
    res.status(201).json(client);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating client' });
  }
};

export const getAllClients = async (req: Request, res: Response) => {
  try {
    const clients = await prisma.client.findMany();
    res.status(200).json(clients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching clients' });
  }
};

export const getClientById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = await prisma.client.findUnique({ where: { id } });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.status(200).json(client);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching client' });
  }
};

export const updateClient = async (req: Request<{ id: string }, {}, UpdateClientInput>, res: Response) => {
  try {
    const { id } = req.params;
    const client = await prisma.client.update({
      where: { id },
      data: req.body,
    });
    res.status(200).json(client);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating client' });
  }
};

export const deleteClient = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.client.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting client' });
  }
};
