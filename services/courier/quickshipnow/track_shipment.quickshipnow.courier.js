require('dotenv').config();


const trackShipmentQuickShipNowCourierService = async (awb) => {
    try{
        if (!awb) throw new Error('AWB is required');
        const trackingRequest = await fetch(`http://software.quickshipnow.com/api/tracking_api/get_tracking_data?api_company_id=${process.env.QUICKSHIPNOW_COMPANY_ID}&customer_code=${process.env.QUICKSHIPNOW_CUSTOMER_CODE}&tracking_no=${awb}`);
        if (!trackingRequest.ok){
            throw new Error('Failed to fetch tracking information');
        }
        const trackingResponse = await trackingRequest.json()
        return trackingResponse;
    } catch (error) {
        console.error('QuickShipNow track shipment error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = trackShipmentQuickShipNowCourierService;