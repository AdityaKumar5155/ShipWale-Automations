require('dotenv').config();

const trackShipmentPickrrCourierService = async (awb) => {
    try {
        if (!awb) throw new Error('AWB is required');

        const pickrrLogin = await fetch('https://api-cargo.shiprocket.in/api/token/refresh/', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh: process.env.PICKRR_REFRESH_TOKEN }),
        })

        const pickrrLoginData = await pickrrLogin.json()
        const pickrrAccess = pickrrLoginData.access

        console.log('Fetching status for AWB:', awb);
        const response = await fetch(`https://api-cargo.shiprocket.in/api/shipment/track/${awb}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${pickrrAccess}`,
                'Accept': 'application/json'
            }
        });

        let data;
        try{
            data = await response.json();
            // console.log(data);
            // console.log('Response JSON:', data);
        } catch {
            data = await response.text();
            console.log('Response text:', data);
        }

        return data;
    } catch (error) {
        console.error('Pickrr track shipment error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = trackShipmentPickrrCourierService;