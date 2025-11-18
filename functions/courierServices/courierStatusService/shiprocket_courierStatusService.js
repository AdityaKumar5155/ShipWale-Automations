const createCodRemittance = require('../../../non_lambda_functions/cod_remittance_functions/create_cod_remittance.function');
const trackShipmentShiprocketCourierService = require('../../../services/courier/shiprocket/track_shipment.shiprocket.courier.service');
const db = require('../../../utils/db');
require('dotenv').config();


// Lambda handler to periodically check non-delivered shipments for Shiprocket service
module.exports.handler = async (event) => {
    console.log('Courier status poll invoked', { time: new Date().toISOString() });
    try {
        const [shipments] = await db.query(`
            SELECT s.ord_id, s.awb, s.uid, sr.status, s.cod_amount, s.pay_method
            FROM SHIPMENTS s
            JOIN SHIPMENT_REPORTS sr ON sr.ord_id = s.ord_id
            JOIN EXPENSES e ON e.expense_order = s.ord_id
            WHERE sr.status NOT IN ('DELIVERED','RTO DELIVERED','CANCELLED','LOST')
            AND s.serviceId = 5
            AND s.awb IS NOT NULL AND s.awb != ''
            ORDER BY e.date DESC
            LIMIT 500
        `);
        console.log('Fetched shipments count', shipments.length);

        const updateShipmentStatus = async (shipment, index) => {
            console.log(`Updating shipment status for index: ${index}`);
            try{
                if (!shipment) {
                    console.warn('No shipment data provided');
                    return null;
                }
                const ord_id = shipment.ord_id;
                const awb = shipment.awb;
                console.log(`Processing AWB: ${awb} for Order ID: ${ord_id}`);
                const shipmentTrackingData = await trackShipmentShiprocketCourierService(awb);
                console.log('Shipment Tracking Data:', shipmentTrackingData);
                const statusData = shipmentTrackingData?.tracking_data?.shipment_track?.[0];
                let status = statusData?.current_status;
                if (shipmentTrackingData?.message === "Ohh! This AWB has been cancelled.") {
                    status = "CANCELLED";
                }
                if (!status) {
                    console.warn('No status found for AWB:', awb);
                    return null;
                }
                const upperCaseStatus = status.toUpperCase();
                let finalStatus = upperCaseStatus;
                switch (upperCaseStatus) {
                    case 'MANIFESTED':
                        finalStatus = 'MANIFESTED';
                        break;
                    case 'DELIVERED':
                        finalStatus = 'DELIVERED';
                        break;
                    case 'RTO DELIVERED':
                    case 'RETURNED':
                    case 'DELIVERED AT ORIGIN':
                        finalStatus = 'RTO DELIVERED';
                        break;
                    case 'CANCELLED':
                        finalStatus = 'CANCELLED';
                        break;
                    case 'DISPATCHED':
                    case 'OUT FOR DELIVERY':
                        finalStatus = 'OUT FOR DELIVERY';
                        break;
                    case 'NOT PICKED':
                        finalStatus = 'NOT PICKED';
                        break;
                    case 'PENDING':
                    case 'SHIPPED':
                    case 'IN TRANSIT':
                        finalStatus = 'IN TRANSIT';
                        break;
                    case 'RTO':
                        finalStatus = 'RTO';
                        break;
                }
                console.log(`AWB: ${awb}, Current Status: ${shipment.status}, Fetched Status: ${finalStatus}`);
                await db.query(`UPDATE SHIPMENT_REPORTS SET status = ? WHERE ord_id = ?`, [finalStatus, ord_id]);
                if (finalStatus === 'DELIVERED' && shipment.pay_method === 'COD') {
                    const codRemittanceResponse = await createCodRemittance({
                        ord_id: shipment.ord_id,
                        uid: shipment.uid,
                        amount: shipment.cod_amount
                    });
                    if (!codRemittanceResponse.success) {
                        console.error('Error creating COD remittance:', codRemittanceResponse.error);
                    } else {
                        console.log(`COD remittance created for Order ID: ${ord_id}`);
                    }
                }
                return status;
            } catch (error) {
                console.error('Error updating shipment status for AWB:', shipment.awb, error);
            }
        }

        const batchSize = 1;
        for (let i = 0; i < shipments.length; i += batchSize) {
            const batch = shipments.slice(i, i + batchSize);
            await Promise.allSettled(batch.map(updateShipmentStatus));
        }

        console.log('updated number of shipments', shipments.length);

        return {
            statusCode: 200,
            body: JSON.stringify({ count: shipments.length }),
        };
    } catch (error) {
        console.error('Status poll error', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ message: error.message || 'Something Went Wrong!' }),
        };
    }
};