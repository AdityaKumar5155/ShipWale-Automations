const getApiKeyDillikingCourierService = require('../../../services/courier/dilliking/get_api_key.dilliking.courier.service');
const db = require('../../../utils/db');
require('dotenv').config();

module.exports.handler = async (event) => {
    console.log('Dilliking API key renewal invoked', { time: new Date().toISOString() });
    try {
        const apiKeyData = await getApiKeyDillikingCourierService();
        const token = apiKeyData?.token;
        if (!token) {
            console.error('No API key received from Dilliking');
            return;
        }
        await db.query("UPDATE DYNAMIC_APIS SET dilliking = ?", [token]);
        console.log('Dilliking API key updated successfully');
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Dilliking API key updated successfully' }),
        }
    } catch (error) {
        console.error('Error fetching API keys:', error);
        return;
    }
}