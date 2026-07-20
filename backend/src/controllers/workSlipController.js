import { workSlipService } from "../services/workSlip.service.js";

export const workSlipController = async (req, res) => {
    try {
        const { orderId } = req.params;

        const data = await workSlipService({ orderId });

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