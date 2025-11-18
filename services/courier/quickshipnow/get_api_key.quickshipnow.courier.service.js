require('dotenv').config();

const getApiKeyQuickshipnowCourierService = async () => {
    try{
        const payload = {
            "company_id": process.env.QUICKSHIPNOW_COMPANY_ID,
            "email": process.env.QUICKSHIPNOW_USER_EMAIL,
            "password": process.env.QUICKSHIPNOW_USER_PASSWORD                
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
            console.error('Failed to fetch API key from QuickShipNow', apiKeyData);
            throw new Error('Failed to fetch API key from QuickShipNow');
        }
        return apiKeyData?.data;
    } catch (error) {
        console.error('QuickShipNow get API key error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = getApiKeyQuickshipnowCourierService;