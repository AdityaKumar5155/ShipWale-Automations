const db = require('../../../utils/db');

const getDelhiveryB2BApiKey = async () => {
    const [apiKeys] = await db.query('SELECT DelhiveryB2B FROM DYNAMIC_APIS');
    const apiKey = apiKeys[0].DelhiveryB2B;
    return apiKey;
}

module.exports = getDelhiveryB2BApiKey;