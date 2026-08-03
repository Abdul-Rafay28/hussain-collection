import { viewOrdersService } from '../services/viewOrders.service.js';

export const viewOrdersController = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const data = await viewOrdersService({ page, limit });

        return res.status(200).json({
            success: true,
            message: 'Orders fetched successfully',
            data,
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: 'Unable to load orders',
        });
    }
};
