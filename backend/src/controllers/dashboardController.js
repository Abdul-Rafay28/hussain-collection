import { dashboardService } from '../services/dashboard.service.js';

export const dashboardController = async (req, res) => {
    try {
        const data = await dashboardService();

        return res.status(200).json({
            success: true,
            message: 'Dashboard data fetched successfully',
            data,
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: 'Unable to load dashboard data',
        });
    }
};
