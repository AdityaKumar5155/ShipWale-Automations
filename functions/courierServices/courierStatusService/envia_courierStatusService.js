const createCodRemittance = require('../../../non_lambda_functions/cod_remittance_functions/create_cod_remittance.function');
const trackShipmentEnviaCourierService = require('../../../services/courier/envia/track_shipment.envia.courier.service');
const db = require('../../../utils/db');
require('dotenv').config();


// Lambda handler to periodically check non-delivered shipments for Envia service
module.exports.handler = async (event) => {
    console.log('Courier status poll invoked', { time: new Date().toISOString() });
    try {
        const [shipments] = await db.query(`
            SELECT s.ord_id, s.awb, s.uid, sr.status, s.cod_amount, s.pay_method
            FROM SHIPMENTS s
            JOIN SHIPMENT_REPORTS sr ON sr.ord_id = s.ord_id
            JOIN EXPENSES e ON e.expense_order = s.ord_id
            WHERE sr.status NOT IN ('DELIVERED','RTO DELIVERED','CANCELLED', 'LOST')
            AND s.serviceId = 6
            AND s.awb IS NOT NULL AND s.awb != ''
            ORDER BY e.date
            LIMIT 500
        `);
        console.log('Fetched shipments count', shipments.length);

        const updateShipmentStatus = async (batch) => {
            try {
                const awbs = batch.map(shipment => shipment.awb);
                console.log('Preprocessed AWBs:', awbs);
                const shipmentTrackingData = await trackShipmentEnviaCourierService(awbs);
                const statusDatas = shipmentTrackingData?.data;
                for (const statusData of statusDatas) {
                    let status;
                    if (statusData?.deliveredAt){
                        status = 'DELIVERED';
                    } else if (statusData?.shippedAt){
                        status = 'IN TRANSIT';
                    } else if (statusData?.pickupDate){
                        status = 'PICKED UP';
                    } else {
                        status = statusData?.status;
                    }
                    if (!status) {
                        console.warn('No status found for AWB:', statusData?.trackingNumber);
                        continue;
                    }
                    const awb = statusData?.trackingNumber;
                    const upperCaseStatus = status.toUpperCase();
                    let finalStatus = upperCaseStatus;
                    switch (upperCaseStatus) {
                        case 'CREATED':
                        case 'MANIFESTED':
                            finalStatus = 'MANIFESTED';
                            break;
                        case 'IN TRANSIT':
                        case 'SHIPPED':
                            finalStatus = 'IN TRANSIT';
                            break;
                        case 'DELIVERED':
                            finalStatus = 'DELIVERED';
                            break;
                        case 'DELIVERED AT ORIGIN':
                        case 'RTO DELIVERED':
                        case 'RETURNED':
                            finalStatus = 'RTO DELIVERED';
                            break;
                        case 'CANCELLED':
                        case 'CANCELED':
                            finalStatus = 'CANCELLED';
                            break;
                    }
                console.log(`AWB: ${awb}, Fetched Status: ${finalStatus}`);
                await db.query(`UPDATE SHIPMENT_REPORTS sr JOIN SHIPMENTS s ON sr.ord_id = s.ord_id SET sr.status = ? WHERE s.awb = ?`, [finalStatus, awb]);
                const shipment = batch.find(sh => sh.awb === awb);
                if (finalStatus === 'DELIVERED' && shipment?.pay_method === 'COD') {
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
                }
            } catch (error) {
                console.error('Error updating shipment status for AWB:', error);
            }
        }

        const batchSize = 10; // Define the batch size
        for (let i = 0; i < shipments.length; i += batchSize) {
            const batch = shipments.slice(i, i + batchSize);
            await updateShipmentStatus(batch);
        }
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