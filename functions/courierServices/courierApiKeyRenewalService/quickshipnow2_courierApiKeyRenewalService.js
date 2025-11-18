const getApiKeyQuickshipnow2CourierService = require('../../../services/courier/quickshipnow2/get_api_key.quickshipnow2.courier.service');
const db = require('../../../utils/db');
require('dotenv').config();

module.exports.handler = async (event) => {
    console.log('QuickShipNow 2 API key renewal invoked', { time: new Date().toISOString() });
    try {
        const apiKeyData = await getApiKeyQuickshipnow2CourierService();
        const token = apiKeyData?.token;
        if (!token) {
            console.error('No API key received from QuickShipNow 2');
            return;
        }
        await db.query("UPDATE DYNAMIC_APIS SET quickshipnow2 = ?", [token]);
        console.log('QuickShipNow 2 API key updated successfully');
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'QuickShipNow 2 API key updated successfully' }),
        }
    } catch (error) {
        console.error('Error fetching API keys:', error);
        return;
    }
}