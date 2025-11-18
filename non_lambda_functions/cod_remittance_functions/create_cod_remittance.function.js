const db = require('../../utils/db');

const createCodRemittance = async ({ ord_id, uid, amount }) => {
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            await db.query(
                `INSERT INTO COD_REMITTANCE_HISTORY (ord_id, uid, amount, status) VALUES (?, ?, ?, ?)`,
                [ord_id, uid, amount, 'PENDING']
            );
            console.log(`COD remittance record created for Order ID: ${ord_id}, UID: ${uid}, Amount: ${amount} (Attempt ${attempt})`);
            return { success: true };
        } catch (err) {
            lastError = err;
            console.error(`Error in createCodRemittance (Attempt ${attempt}):`, err);
            if (attempt < 3) {
                await new Promise(res => setTimeout(res, 1000)); // Wait 1 second before retrying
            }
        }
    }
    return { success: false, error: lastError ? lastError.message : 'Unknown error' };
}

module.exports = createCodRemittance;