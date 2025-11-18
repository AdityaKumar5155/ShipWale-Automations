require('dotenv').config();

const trackShipmentM5CCourierService = async (awb) => {
    try{
        if (!awb) throw new Error('AWB is required');
        const m5cAccountCode = process.env.M5C_ACCOUNT_CODE;
        const m5cUsername = process.env.M5C_USERNAME;
        const m5cPassword = process.env.M5C_PASSWORD;
        const m5cAccessKey = process.env.M5C_ACCESS_KEY
        if (!m5cAccountCode || !m5cUsername || !m5cPassword || !m5cAccessKey){
            throw new Error('M5C Courier credentials are not set properly');
        }
        const trackingRequestPayload = {
            "ValidateAccount": [
              {
                "AccountCode": m5cAccountCode,
                "Username": m5cUsername,
                "Password": m5cPassword,
                "AccessKey": m5cAccessKey
              }
            ],
            "Awbno": awb
        }
        const trackingRequest = await fetch('http://apiv2.m5clogs.com/api/Track/GetTrackings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(trackingRequestPayload)
        })
        if (!trackingRequest.ok){
            throw new Error('Failed to fetch tracking information');
        }
        const trackingResponse = await trackingRequest.json()
        return trackingResponse;
    } catch (error) {
        console.error('M5C track shipment error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = trackShipmentM5CCourierService;