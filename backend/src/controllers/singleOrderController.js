import { getSingleOrderService } from "../services/getSingleOrder.service.js";

export const getSingleOrderController = async (req, res) => {
    try {
        const order = await getSingleOrderService({
            orderId: req.params.orderId,
        });

        return res.status(200).json({
            success: true,
            message: "Order fetched successfully",
            data: order,
        });

    } catch (err) {
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message : 'Internal server error'
        });
    }
};