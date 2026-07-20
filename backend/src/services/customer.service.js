export const customerService = async ({ tx, customer }) => {
    const existingCustomer = await tx.customer.findUnique({
        where: {
            customerCode: customer.customerCode,
        },
    })


    if (existingCustomer) {
        const error = new Error('Customer ID already exists enter unique id');
        error.statusCode = 400;
        throw error

    }

    const newCustomer = await tx.customer.create({
        data: {
            customerCode: customer.customerCode,
            firstName: customer.firstName,
            lastName: customer.lastName,
            phone: customer.phone,
            address: customer.address || null,
            city: customer.city || null,
        }

    })

    return newCustomer;
}
    

