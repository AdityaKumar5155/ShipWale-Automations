require('dotenv').config();

const trackShipmentDelhivery500gmCourierService = async (awb) => {
    try{
        if (!awb) throw new Error('AWB is required');
        
        const trackingResponse = await fetch(`https://track.delhivery.com/api/v1/packages/json/?waybill=${awb}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': `Token ${process.env.DELHIVERY_500GM_SURFACE_KEY}`
            }
        });

        if (!trackingResponse.ok) throw new Error('Failed to fetch tracking information');

        const trackingData = await trackingResponse.json();
        return trackingData;
    } catch (error) {
        console.error('Delhivery 500gm track shipment error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = trackShipmentDelhivery500gmCourierService;