const getApiKeyM5CCourierService = require('../../../services/courier/m5c/get_api_key.m5c.courier.service');
const db = require('../../../utils/db');
require('dotenv').config();

module.exports.handler = async (event) => {
    console.log('M5C API key renewal invoked', { time: new Date().toISOString() });
    try {
        const apiKeyData = await getApiKeyM5CCourierService();
        const token = apiKeyData?.access_token;
        if (!token) {
            console.error('No API key received from M5C');
            return;
        }
        await db.query("UPDATE DYNAMIC_APIS SET m5c = ?", [token]);
        console.log('M5C API key updated successfully');
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'M5C API key updated successfully' }),
        }
    } catch (error) {
        console.error('Error fetching API keys:', error);
        return;
    }
}