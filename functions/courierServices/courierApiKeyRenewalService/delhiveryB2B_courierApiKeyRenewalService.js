const getApiKeyDekhiveryB2BCourierService = require('../../../services/courier/delhiveryB2B/get_api_key.delhiveryB2B.courier.service');
const db = require('../../../utils/db');
require('dotenv').config();

module.exports.handler = async (event) => {
    console.log('Dilliking API key renewal invoked', { time: new Date().toISOString() });
    try {
        const apiKeyData = await getApiKeyDekhiveryB2BCourierService();
        const token = apiKeyData?.jwt;
        if (!token) {
            console.error('No API key received from Delhivery B2B');
            return;
        }
        await db.query("UPDATE DYNAMIC_APIS SET DelhiveryB2B = ?", [token]);
        console.log('Delhivery B2B API key updated successfully');
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Delhivery B2B API key updated successfully' }),
        }
    } catch (error) {
        console.error('Error fetching API keys:', error);
        return;
    }
}