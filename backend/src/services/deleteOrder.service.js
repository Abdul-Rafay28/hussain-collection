import prisma from "../config/prisma.js"

export const deleteOrderService = async ({orderId})=>{
    const order = await prisma.order.findUnique({
        where: {
            id: Number(orderId)
        }
    });

    if(!order){
        const error = new Error('Order not found');
        error.statusCode = 404;
        throw error;
    }

    const deleteOrder = await prisma.order.delete({
        where: {
            id: Number(orderId)
        }
    });

    return true;
}


export const deleteCustomerService = async ({ customerId }) => {
  const id = Number(customerId);

  const customer = await prisma.customer.findUnique({
    where: { id },
    select: {
      id: true,
      customerCode: true,
      orders: {
        select: { id: true }
      }
    }
  });

  if (!customer) {
    const error = new Error("Customer not found!");
    error.statusCode = 404;
    throw error;
  }

  const orderIds = customer.orders.map((order) => order.id);

  await prisma.$transaction(async (tx) => {
    if (orderIds.length > 0) {
      await tx.measurement.deleteMany({
        where: {
          orderId: { in: orderIds }
        }
      });

      await tx.payment.deleteMany({
        where: {
          orderId: { in: orderIds }
        }
      });

      await tx.order.deleteMany({
        where: {
          customerId: id
        }
      });
    }

    await tx.customer.delete({
      where: { id }
    });
  });

  return {
    customerId: id,
    customerCode: customer.customerCode,
    deletedOrders: orderIds.length
  };
};