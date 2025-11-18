require('dotenv').config();

const trackShipmentDillikingCourierService = async (awb) => {
    try{
        if (!awb) throw new Error('AWB is required');
        
        const trackingResponse = await fetch(`https://dilliking.com/integration/tracking/v1/tracking.php?key=${process.env.DILLIKING_SECRET_KEY}&airway_bill=${awb}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            }
        });

        if (!trackingResponse.ok) throw new Error('Failed to fetch tracking information');

        const trackingData = await trackingResponse.json();
        return trackingData;
    } catch (error) {
        console.error('Dilliking track shipment error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = trackShipmentDillikingCourierService;