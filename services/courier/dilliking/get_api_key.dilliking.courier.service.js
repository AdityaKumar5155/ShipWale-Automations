require('dotenv').config();

const getApiKeyDillikingCourierService = async () => {
    try{
        const payload = new URLSearchParams();
        payload.append("email", "xpressjupiter@gmail.com");
        payload.append("password", "aKSHAY@7188");
        const apiKeyResponse = await fetch(`https://dilliking.com/integration/auth/token`,{
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: payload.toString()
        })
        const apiKeyData = await apiKeyResponse.json();
        if (!apiKeyData?.status){
            console.error('Failed to fetch API key from Dilliking', apiKeyData);
            throw new Error('Failed to fetch API key from Dilliking');
        }
        console.log('Dilliking API key fetched successfully', apiKeyData);
        return apiKeyData?.data;
    } catch (error) {
        console.error('Dilliking get API key error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = getApiKeyDillikingCourierService;