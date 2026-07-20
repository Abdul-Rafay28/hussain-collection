import { createCustomerOrderService } from "../services/customerOrder.service.js";
import { existingCustomerService } from "../services/existingCustomerOrder.service.js";



export const customerOrderCreate = async (req, res) => {
    try {
        const { customer, order, measurement, payment } = req.body;

        if (!customer) {
            return res.status(400).json({
                success: false,
                message: 'Customer data is required'
            })
        }

        if(!customer.customerCode?.trim()){
            return res.status(400).json({
                success: false,
                message: 'Customer id is required!'
            })
        }

        if (!customer.firstName?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Customer firstName is required'
            })
        }

        if (!customer.lastName?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Customer lastName is required'
            })
        }

        if (!customer.customerCode?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Customer Id is required'
            })
        }

        if (!customer.phone?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Phone number is required'
            })
        }

        if (!order) {
            return res.status(400).json({
                success: false,
                message: 'Order is required'
            })
        }

        if (order.quantity === undefined || order.quantity === null || order.quantity === "") {
            return res.status(400).json({
                success: false,
                message: 'Order quantity is required'
            })
        }

        if (!order.status?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Order status is required'
            })
        }

        if (!measurement) {
            return res.status(400).json({
                success: false,
                message: 'Measurement is required'
            })
        }

        const isMeasurementEmpty = Object.values(measurement).every(
            (value) => !value || String(value).trim() === ""
        );

        if (isMeasurementEmpty) {
            return res.status(400).json({
                success: false,
                message: "Measurement is required"
            })
        }

        if (!payment) {
            return res.status(400).json({
                success: false,
                message: "Amount details are required"
            })
        }

        if (
            payment.totalAmount === undefined ||
            payment.totalAmount === null ||
            payment.totalAmount === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Total amount is required"
            })
        }

        const data = await createCustomerOrderService({
            customer,
            order,
            measurement,
            payment
        });

        res.status(201).json({
            message: 'Customer and Order created  successfully',
            success: true,
            customerData: data
        })


    } catch (err) {
        if(err.code === "P2002"){
            return res.status(400).json({
                success: false,
                message: 'Customer id already exists!'
            });
        }

        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message : 'Internal server error'
        })
    }
}

export const existingCustomerOrderCreate = async (req, res) => {
    try {
        const { customerCode, order, measurement, payment } = req.body;

        if (!customerCode?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please select the customer again!'
            })
        }

        if (!order) {
            return res.status(400).json({
                success: false,
                message: 'Order is required'
            })
        }

        if (order.quantity === undefined || order.quantity === null || order.quantity === "") {
            return res.status(400).json({
                success: false,
                message: 'Order quantity is required'
            })
        }

        if (!order.status?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Order status is required'
            })
        }

        if (!measurement) {
            return res.status(400).json({
                success: false,
                message: 'Measurement is required'
            })
        }

        const isMeasurementEmpty = Object.values(measurement).every(
            (value) => !value || String(value).trim() === ""
        );

        if (isMeasurementEmpty) {
            return res.status(400).json({
                success: false,
                message: "Measurement is required"
            })
        }

        if (!payment) {
            return res.status(400).json({
                success: false,
                message: "Amount details are required"
            })
        }

        if (
            payment.totalAmount === undefined ||
            payment.totalAmount === null ||
            payment.totalAmount === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Total amount is required"
            })
        }

        const data = await existingCustomerService({
            customerCode,
            order,
            measurement,
            payment
        })

        res.status(200).json({
            success: true,
            message: "Order addedd successfullly"
        })



    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message : 'Internal server error'
        })
    }
}