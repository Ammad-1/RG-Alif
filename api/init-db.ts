import { sql } from '@vercel/postgres';

export const config = {
    runtime: 'edge',
};

export default async function handler(request: Request) {
    try {
        // Initialize the receipts table if it doesn't exist
        await sql`
      CREATE TABLE IF NOT EXISTS receipts (
        id VARCHAR(20) PRIMARY KEY,
        receipt_number VARCHAR(50) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        date DATE NOT NULL,
        
        customer_name VARCHAR(255) NOT NULL,
        customer_cnic VARCHAR(20),
        customer_phone VARCHAR(20),
        customer_address TEXT,
        
        product_description TEXT,
        asset_model TEXT,
        
        amount DECIMAL(15,2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'PKR',
        total_financed_amount DECIMAL(15,2),
        balance_remaining DECIMAL(15,2),
        
        payment_type VARCHAR(50) NOT NULL,
        payment_method VARCHAR(50) NOT NULL,
        bank_reference VARCHAR(100),
        transaction_id VARCHAR(100),
        
        installment_number INTEGER,
        total_installments INTEGER,
        installment_due_date DATE,
        
        description TEXT,
        received_by VARCHAR(255)
      )
    `;

        return new Response(
            JSON.stringify({ success: true, message: 'Database initialized successfully' }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        console.error('Database initialization error:', error);
        return new Response(
            JSON.stringify({ success: false, error: String(error) }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
}
