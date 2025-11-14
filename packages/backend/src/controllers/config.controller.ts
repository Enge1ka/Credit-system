import { Request, Response } from 'express';
import { UpdateConfigInput } from '../schemas/config.schema';

// GET /api/v1/config
export const getConfig = (req: Request, res: Response) => {
    res.status(200).json({
        GRACE_PERIOD_DAYS: process.env.GRACE_PERIOD_DAYS,
        LATE_FEE_TYPE: process.env.LATE_FEE_TYPE,
        LATE_FEE_VALUE: process.env.LATE_FEE_VALUE,
        ANNUAL_LATE_INTEREST_PCT: process.env.ANNUAL_LATE_INTEREST_PCT,
        MAX_INTEREST_DAYS_CAP: process.env.MAX_INTEREST_DAYS_CAP,
    });
};


// PUT /api/v1/config
export const updateConfig = (req: Request<{}, {}, UpdateConfigInput>, res: Response) => {
    try {
        const newConfig = req.body;

        // In-memory update of process.env.
        // NOTE: This is not persistent and will be lost on restart.
        // A database-backed config table would be a better long-term solution.
        Object.entries(newConfig).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                process.env[key] = String(value);
            }
        });

        res.status(200).json({
            message: "Configuration updated successfully. Changes will be lost on restart.",
            newConfig: {
                GRACE_PERIOD_DAYS: process.env.GRACE_PERIOD_DAYS,
                LATE_FEE_TYPE: process.env.LATE_FEE_TYPE,
                LATE_FEE_VALUE: process.env.LATE_FEE_VALUE,
                ANNUAL_LATE_INTEREST_PCT: process.env.ANNUAL_LATE_INTEREST_PCT,
                MAX_INTEREST_DAYS_CAP: process.env.MAX_INTEREST_DAYS_CAP,
            }
        });
    } catch (error) {
        console.error("Error updating configuration:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
