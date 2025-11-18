require('dotenv').config();


const trackShipmentWorldFirstInternationalCourierService = async (awb) => {
    try {
        if (!awb) throw new Error('AWB number is required');
        const payload = {
            "UserID": process.env.WORLD_FIRST_USER_ID,
            "Password": process.env.WORLD_FIRST_PASSWORD,
            "AWBNo": awb,
            "Type": "A"
        }

        const response = await fetch(`https://xpresion.worldfirst.in/api/v1/Tracking/Tracking`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(payload),
        })

        if (!response.ok) {
            throw new Error('Failed to fetch tracking information');
        }

        const data = await response.json();

        return data;
    } catch (error) {
        throw new Error('Error tracking shipment with UPS: ' + error.message);
    }
}

module.exports = trackShipmentWorldFirstInternationalCourierService;