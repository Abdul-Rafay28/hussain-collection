import { customerSlipService } from "../services/customerSlip.service.js";

export const customerSlipController = async (req, res) => {
    try {
        const { orderId } = req.params;

        const data = await customerSlipService({ orderId });

        return res.status(200).json({
            success: true,
            data,
        })
    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message : 'Internal server error',
        })
    }
}