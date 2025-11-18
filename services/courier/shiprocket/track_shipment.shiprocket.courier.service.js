const db = require('../../../utils/db');
require('dotenv').config();

const trackShipmentShiprocketCourierService = async (awb) => {
    try {
        if (!awb) throw new Error('AWB is required');

        const [apiKeys] = await db.query("SELECT shiprocket FROM DYNAMIC_APIS");
        const apiKey = apiKeys?.[0]?.shiprocket;
        console.log('Using Shiprocket API Key:', apiKey);
        console.log('Fetching status for AWB:', awb);
        const response = await fetch(`https://apiv2.shiprocket.in/v1/external/courier/track/awb/${awb}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Accept': 'application/json'
            }
        });

        let data;
        try{
            data = await response.json();
            // console.log(data);
            // console.log('Response JSON:', data);
        } catch {
            data = await response.text();
            console.log('Response text:', data);
        }

        return data;
    } catch (error) {
        console.error('Shiprocket track shipment error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = trackShipmentShiprocketCourierService;