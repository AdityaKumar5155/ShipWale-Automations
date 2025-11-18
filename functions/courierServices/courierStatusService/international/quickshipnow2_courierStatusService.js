const trackShipmentQuickShipNow2CourierService = require('../../../../services/courier/quickshipnow2/track_shipment.quickshipnow2.courier');
const db = require('../../../../utils/db');
require('dotenv').config();

// Lambda handler to periodically check non-delivered shipments for Quickshipnow2 service
module.exports.handler = async (event) => {
    console.log('Courier status poll invoked', { time: new Date().toISOString() });
    try {
        const [shipments] = await db.query(`
            SELECT s.iid, s.awb, s.uid, sr.status
            FROM INTERNATIONAL_SHIPMENTS s
            JOIN INTERNATIONAL_SHIPMENT_REPORTS sr ON sr.iid = s.iid
            JOIN EXPENSES e ON e.expense_order = s.iid
            WHERE sr.status NOT IN ('DELIVERED','RTO DELIVERED','CANCELLED','LOST')
            AND s.service = 13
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
                const ord_id = shipment.iid;
                const awb = shipment.awb;
                console.log(`Processing AWB: ${awb} for Order ID: ${ord_id}`);
                const shipmentTrackingData = await trackShipmentQuickShipNow2CourierService(awb);
                console.log('Shipment Tracking Data:', shipmentTrackingData);
                const statusData = shipmentTrackingData;
                const status = statusData?.[0]?.docket_events?.[0]?.event_description;
                if (!status) {
                    console.warn('No status found for AWB:', awb);
                    return null;
                }
                const upperCaseStatus = status.toUpperCase();
                let finalStatus = upperCaseStatus;
                switch (upperCaseStatus) {
                    case 'SHIPMENT FORWARDED TO HUB':
                    case 'RECORD CREATED.':
                    case 'MANIFESTED':
                        finalStatus = 'MANIFESTED';
                        break;
                    case 'PICKED UP':
                    case 'SHIPMENT ARRIVED AT ORIGIN':
                    case 'RECEIVED AT ORIGIN FACILITY':
                        finalStatus = 'PICKED UP';
                        break;
                    case 'DELIVERED':
                    case 'SHIPMENT DELIVERED':
                        finalStatus = 'DELIVERED';
                        break;
                    case 'CANCELLED':
                    case 'SHIPMENT HAS BEEN CANCELLED':
                        finalStatus = 'CANCELLED';
                        break;
                    case 'DISPATCHED':
                    case 'OUT FOR DELIVERY':
                        finalStatus = 'OUT FOR DELIVERY';
                        break;
                }
                console.log(`AWB: ${awb}, Current Status: ${shipment.status}, Fetched Status: ${finalStatus}`);
                await db.query(`UPDATE INTERNATIONAL_SHIPMENT_REPORTS SET status = ? WHERE iid = ?`, [finalStatus, ord_id]);
                return status;
            } catch (error) {
                console.error('Error updating shipment status for AWB:', shipment.awb, error);
            }
        }

        const batchSize = 1; // Define the batch size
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