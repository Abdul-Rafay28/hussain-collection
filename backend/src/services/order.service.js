

export const orderService = async ({ tx, order, customerId }) => {
    const newOrder = await tx.order.create({
        data: {
            customerId: customerId,
            dressType: order.dressType || null,
            quantity: Number(order.quantity),
            fabricColor: order.fabricColor || null,
            designInstructions: order.designInstructions || null,
            status: order.status,
            deliveryDate: order.deliveryDate ? new Date(order.deliveryDate) : null,
        }

    });

    return newOrder

}