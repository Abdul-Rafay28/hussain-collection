import prisma from "../config/prisma.js"

export const updateCustomerService = async ({customerId, customer})=>{
    const existingCustomer = await prisma.customer.findUnique({
        where: {
            id: Number(customerId)
        }
    });

    if(!existingCustomer){
        const error = new Error('Customer not found!');
        error.statusCode = 404;
        throw error;
    }

    const duplicateCustomerCode = await prisma.customer.findFirst({
        where: {
            customerCode: customer.customerCode,
            NOT: {
                id: Number(customerId),
            }
        }
    });

    if(duplicateCustomerCode){
        const error = new Error('Customer ID already exists!');
        error.statusCode = 400;
        throw error;
    }


    const updateCustomer = await prisma.customer.update({
        where: {
            id: Number(customerId),
        },

        data: {
            firstName: customer.firstName,
            lastName: customer.lastName,
            customerCode: customer.customerCode,
            phone: customer.phone,
            address: customer.address,
            city: customer.city,

        },

        select: {
            id: true,
            firstName: true,
            lastName: true,
            customerCode: true,
            phone: true,
            address: true,
            city: true,

        }
    });

    return updateCustomer;


}