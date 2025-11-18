

const trackShipmentEnviaCourierService = async (awbs) => {
    try {
        if (!awbs) throw new Error('AWB is required');

        const response = await fetch(`https://api.envia.com/ship/generaltrack/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                "trackingNumbers": awbs,
            })
        });
        let data;
        try{
            data = await response.json();
            console.log(data);
        } catch {
            data = await response.text();
            console.log('Response text:', data);
        }


        return data;
    } catch (error) {
        console.error('Envia track shipment error', error);
        throw new Error(error.message || 'Something Went Wrong!');
    }
}

module.exports = trackShipmentEnviaCourierService;