import { viewOrdersService } from '../services/viewOrders.service.js';

export const viewOrdersController = async (req, res) => {
    try {
        const data = await viewOrdersService();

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
