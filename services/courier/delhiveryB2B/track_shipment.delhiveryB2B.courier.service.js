require('dotenv').config();
const getDelhiveryB2BApiKey = require('./get_api_key_from_db.delhiveryB2B.courier.service');
const db = require('../../../utils/db');

const trackShipmentDelhiveryB2BCourierService = async (awb) => {
    try{
         if (!awb) throw new Error('AWB is required');
         const [lrns] = await db.query('SELECT lrn FROM SHIPMENTS WHERE awb = ?', [awb]);
         if (!lrns.length) {
             return { status: 404, message: 'AWB not found', success: false };
         }
         const lrn = lrns[0].lrn;
         const delhivery_api_key = await getDelhiveryB2BApiKey()
         const response = await fetch(`https://ltl-clients-api.delhivery.com/lrn/track?lrnum=${lrn}`, {
             headers: {
                 'Authorization': `Bearer ${delhivery_api_key}`,
                 'Accept': 'application/json'
             },
         });
         const data = await response.json();
         return data;
    } catch (error) {
        console.error('Delhivery 500gm track shipment error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = trackShipmentDelhiveryB2BCourierService;