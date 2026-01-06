import { sql } from '@vercel/postgres';

export const config = {
    runtime: 'edge',
};

// GET: Fetch all receipts
// POST: Create a new receipt
export default async function handler(request: Request) {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers });
    }

    try {
        if (request.method === 'GET') {
            // Fetch all receipts ordered by most recent
            const result = await sql`
        SELECT * FROM receipts 
        ORDER BY created_at DESC
      `;

            // Convert snake_case to camelCase for frontend
            const receipts = result.rows.map(row => ({
                id: row.id,
                timestamp: new Date(row.created_at).getTime(),
                receiptNumber: row.receipt_number,
                date: row.date,
                customerName: row.customer_name,
                customerCNIC: row.customer_cnic,
                customerPhone: row.customer_phone,
                customerAddress: row.customer_address,
                productDescription: row.product_description,
                assetModel: row.asset_model,
                amount: parseFloat(row.amount),
                currency: row.currency,
                totalFinancedAmount: row.total_financed_amount ? parseFloat(row.total_financed_amount) : undefined,
                balanceRemaining: row.balance_remaining ? parseFloat(row.balance_remaining) : undefined,
                paymentType: row.payment_type,
                paymentMethod: row.payment_method,
                bankReference: row.bank_reference,
                transactionId: row.transaction_id,
                installmentNumber: row.installment_number,
                totalInstallments: row.total_installments,
                installmentDueDate: row.installment_due_date,
                description: row.description,
                receivedBy: row.received_by,
            }));

            return new Response(JSON.stringify(receipts), { status: 200, headers });
        }

        if (request.method === 'POST') {
            const data = await request.json();

            // Insert new receipt
            await sql`
        INSERT INTO receipts (
          id, receipt_number, date,
          customer_name, customer_cnic, customer_phone, customer_address,
          product_description, asset_model,
          amount, currency, total_financed_amount, balance_remaining,
          payment_type, payment_method, bank_reference, transaction_id,
          installment_number, total_installments, installment_due_date,
          description, received_by
        ) VALUES (
          ${data.id}, ${data.receiptNumber}, ${data.date},
          ${data.customerName}, ${data.customerCNIC || null}, ${data.customerPhone || null}, ${data.customerAddress || null},
          ${data.productDescription || null}, ${data.assetModel || null},
          ${data.amount}, ${data.currency || 'PKR'}, ${data.totalFinancedAmount || null}, ${data.balanceRemaining || null},
          ${data.paymentType}, ${data.paymentMethod}, ${data.bankReference || null}, ${data.transactionId || null},
          ${data.installmentNumber || null}, ${data.totalInstallments || null}, ${data.installmentDueDate || null},
          ${data.description || null}, ${data.receivedBy || null}
        )
        ON CONFLICT (id) DO UPDATE SET
          receipt_number = EXCLUDED.receipt_number,
          date = EXCLUDED.date,
          customer_name = EXCLUDED.customer_name,
          customer_cnic = EXCLUDED.customer_cnic,
          customer_phone = EXCLUDED.customer_phone,
          customer_address = EXCLUDED.customer_address,
          product_description = EXCLUDED.product_description,
          asset_model = EXCLUDED.asset_model,
          amount = EXCLUDED.amount,
          currency = EXCLUDED.currency,
          total_financed_amount = EXCLUDED.total_financed_amount,
          balance_remaining = EXCLUDED.balance_remaining,
          payment_type = EXCLUDED.payment_type,
          payment_method = EXCLUDED.payment_method,
          bank_reference = EXCLUDED.bank_reference,
          transaction_id = EXCLUDED.transaction_id,
          installment_number = EXCLUDED.installment_number,
          total_installments = EXCLUDED.total_installments,
          installment_due_date = EXCLUDED.installment_due_date,
          description = EXCLUDED.description,
          received_by = EXCLUDED.received_by,
          updated_at = CURRENT_TIMESTAMP
      `;

            return new Response(
                JSON.stringify({ success: true, id: data.id }),
                { status: 201, headers }
            );
        }

        if (request.method === 'DELETE') {
            const url = new URL(request.url);
            const ids = url.searchParams.get('ids');

            if (!ids) {
                return new Response(
                    JSON.stringify({ error: 'No IDs provided' }),
                    { status: 400, headers }
                );
            }

            const idArray = ids.split(',');

            // Delete receipts with matching IDs
            for (const id of idArray) {
                await sql`DELETE FROM receipts WHERE id = ${id}`;
            }

            return new Response(
                JSON.stringify({ success: true, deleted: idArray.length }),
                { status: 200, headers }
            );
        }

        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers }
        );
    } catch (error) {
        console.error('API Error:', error);
        return new Response(
            JSON.stringify({ success: false, error: String(error) }),
            { status: 500, headers }
        );
    }
}
