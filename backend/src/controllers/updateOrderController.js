import { updateOrderService } from "../services/updateOrder.service.js";

export const updateOrderController = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { order, measurement, payment } = req.body;

        const data = await updateOrderService({ orderId, order, measurement, payment });

        return res.status(200).json({
            success: true,
            message: 'Order updated successfully',
        })

    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message : 'Internal server error',
        })
    }
}