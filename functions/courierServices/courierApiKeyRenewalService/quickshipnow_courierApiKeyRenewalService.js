const getApiKeyQuickshipnowCourierService = require('../../../services/courier/quickshipnow/get_api_key.quickshipnow.courier.service');
const db = require('../../../utils/db');
require('dotenv').config();

module.exports.handler = async (event) => {
    console.log('QuickShipNow API key renewal invoked', { time: new Date().toISOString() });
    try {
        const apiKeyData = await getApiKeyQuickshipnowCourierService();
        const token = apiKeyData?.token;
        if (!token) {
            console.error('No API key received from QuickShipNow');
            return;
        }
        await db.query("UPDATE DYNAMIC_APIS SET quickshipnow = ?", [token]);
        console.log('QuickShipNow API key updated successfully');
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'QuickShipNow API key updated successfully' }),
        }
    } catch (error) {
        console.error('Error fetching API keys:', error);
        return;
    }
}