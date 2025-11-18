require('dotenv').config();

const getApiKeyDelhiveryB2BCourierService = async () => {
    try{
        const payload = {
                    "username": process.env.DELHIVERYB2B_USERNAME,
                    "password": process.env.DELHIVERYB2B_PASSWORD
                }
        const apiKeyResponse = await fetch(`https://ltl-clients-api.delhivery.com/ums/login`,{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        })
        const apiKeyData = await apiKeyResponse.json();
        if (!apiKeyData?.success){
            console.error('Failed to fetch API key from Delhivery B2B', apiKeyData);
            throw new Error('Failed to fetch API key from Delhivery B2B');
        }
        return apiKeyData?.data;
    } catch (error) {
        console.error('Delhivery B2B get API key error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = getApiKeyDelhiveryB2BCourierService;