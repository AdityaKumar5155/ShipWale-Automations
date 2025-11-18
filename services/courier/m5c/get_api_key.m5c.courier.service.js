require('dotenv').config();

const getApiKeyM5CCourierService = async () => {
    try{
        const payload = new URLSearchParams({
          UserName: process.env.M5C_USERNAME,
          Password: process.env.M5C_PASSWORD,
          grant_type: "password",
        });
        const apiKeyResponse = await fetch(`http://apiv2.m5clogs.com/token`,{
            method: 'POST',
            headers: {
                'Content-Type': 'x-www-form-urlencoded'
            },
            body: payload.toString()
        })
        const apiKeyData = await apiKeyResponse.json();
        if (!apiKeyData?.access_token){
            console.error('Failed to fetch API key from M5C', apiKeyData);
            throw new Error('Failed to fetch API key from M5C');
        }
        return apiKeyData;
    } catch (error) {
        console.error('M5C get API key error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = getApiKeyM5CCourierService;