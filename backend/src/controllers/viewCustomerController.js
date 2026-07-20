import { singleCustomerService } from "../services/singleCustomer.service.js";
import { viewCustomerService } from "../services/viewCustomers.service.js";


export const viewCustomerController = async (req, res) => {
    try {
        const { page = 1, limit = 20, search = "" } = req.query;

        const data = await viewCustomerService({
            page: Number(page),
            limit: Number(limit),
            search
        })

        return res.status(200).json({
            success: true,
            message: 'Fetching data successfully',
            data
        })


    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message : 'Internal server error'
        })
    }
}


export const singleCustomerController = async (req, res) => {
    try {
        const { customerId } = req.params;

        if (!customerId) {
            return res.status(400).json({
                success: false,
                message: 'Customer Selection is missing. Please try again!'
            })
        }

        const data = await singleCustomerService({ customerId })

        res.status(200).json({
            success: true,
            data,
        })

    } catch (err) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        })
    }
}