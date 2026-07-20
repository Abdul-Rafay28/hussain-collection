import { updateCustomerService } from "../services/updateCustomerService.js";

export const updateCustomerController = async (req, res) => {
    try {
        const { customerId } = req.params;
        const {customer} = req.body;

        const result = await updateCustomerService({ customerId, customer });

        return res.status(200).json({
            success: true,
            message: 'Customer updated successfully'
        })


    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message :  'Internal server error'

        })
    }
}