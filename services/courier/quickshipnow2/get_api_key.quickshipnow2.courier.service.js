require('dotenv').config();

const getApiKeyQuickshipnow2CourierService = async () => {
    try{
        const payload = {
            "company_id": process.env.QUICKSHIPNOW2_COMPANY_ID,
            "email": process.env.QUICKSHIPNOW2_USER_EMAIL,
            "password": process.env.QUICKSHIPNOW2_USER_PASSWORD                
        }
        const apiKeyResponse = await fetch(`http://portal.quickshipnow.com/docket_api/get_token`,{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        })
        const apiKeyData = await apiKeyResponse.json();
        if (!apiKeyData?.success){
            console.error('Failed to fetch API key from QuickShipNow 2', apiKeyData);
            throw new Error('Failed to fetch API key from QuickShipNow 2');
        }
        return apiKeyData?.data;
    } catch (error) {
        console.error('QuickShipNow 2 get API key error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = getApiKeyQuickshipnow2CourierService;