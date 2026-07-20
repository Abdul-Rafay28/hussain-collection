
export const measurementService = async ({ tx, measurement, orderId }) => {
    const createMeasurement = await tx.measurement.create({

        data: {
            orderId: orderId,
            length: measurement.length || null,
            shoulder: measurement.shoulder || null,
            chest: measurement.chest || null,
            waist: measurement.waist || null,
            hip: measurement.hip || null,
            sleeve: measurement.sleeve|| null,
            collar: measurement.collar || null,
            armhole: measurement.armhole || null,
            cuff: measurement.cuff || null,
            thighs: measurement.thighs || null,
            fly: measurement.fly || null,
            trouserLength: measurement.trouserLength || null,
            bottomPancha: measurement.bottomPancha || null,
            shalwarLength: measurement.shalwarLength || null,
            kameezLength: measurement.kameezLength || null,
            extraMeasurementNotes: measurement.extraMeasurementNotes || null,
           
        }

    })

    return createMeasurement;

}