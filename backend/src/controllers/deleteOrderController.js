import {deleteCustomerService, deleteOrderService } from "../services/deleteOrder.service.js";

export const deleteOrderController = async (req, res)=>{
    try{

        const {orderId} = req.params;

        await deleteOrderService({orderId});

        return res.status(200).json({
            success: true,
            message: 'Order deleted successfully',
        })

        
        
    }catch(err){
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message : 'Internal server error'
        })
    }
}

export const deleteCustomerController = async (req, res)=>{
    try{
        const {customerId} = req.params;
        await deleteCustomerService({customerId});

        return res.status(200).json({
            success: true,
            message: 'Customer deleted sucessfully'
        })

    }catch(er){
        returnres.status(err.statusCode || 500).json({
            success: false,
            message: err.statusCode ? err.message : 'Internal server error'
        })
    }
}