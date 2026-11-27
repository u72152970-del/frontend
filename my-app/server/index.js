import { createServer } from 'node:http'
import { Pool } from 'pg'

const port = Number(process.env.API_PORT || 3001)
const invoiceNumber = 'ARI-2026-001'

if (!process.env.PGDATABASE || !process.env.PGUSER || !process.env.PGPASSWORD) {
  throw new Error('Set PGDATABASE, PGUSER, and PGPASSWORD in .env.local')
}

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
})

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost')
  if (url.pathname !== `/api/invoices/${invoiceNumber}`) {
    response.writeHead(404, { 'Content-Type': 'application/json' })
    return response.end(JSON.stringify({ error: 'Route not found' }))
  }

  if (request.method !== 'PUT') {
    response.setHeader('Allow', 'PUT')
    response.writeHead(405, { 'Content-Type': 'application/json' })
    return response.end(JSON.stringify({ error: 'Method not allowed' }))
  }

  let client

  try {
    let body = ''
    for await (const chunk of request) {
      body += chunk
    }
    const invoice = JSON.parse(body)

    client = await pool.connect()
    await client.query('BEGIN')
    await client.query(
      `INSERT INTO invoices (invoice_number, status, currency, total_amount)
       VALUES ($1, 'draft', 'INR', $2)
       ON CONFLICT (invoice_number) DO UPDATE SET
         status = EXCLUDED.status,
         currency = EXCLUDED.currency,
         total_amount = EXCLUDED.total_amount`,
      [invoiceNumber, invoice.totalAmount],
    )
    await client.query(
      'DELETE FROM invoice_items WHERE invoice_number = $1',
      [invoiceNumber],
    )

    for (const item of invoice.items) {
      await client.query(
        `INSERT INTO invoice_items
           (invoice_number, line_number, item_name, item_code, unit_price, quantity, line_total)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          invoiceNumber,
          item.lineNumber,
          item.itemName,
          item.itemCode,
          item.unitPrice,
          item.quantity,
          item.lineTotal,
        ],
      )
    }

    await client.query('COMMIT')
    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ message: 'Invoice saved' }))
  } catch (error) {
    if (error instanceof SyntaxError) {
      response.writeHead(400, { 'Content-Type': 'application/json' })
      return response.end(
        JSON.stringify({ error: 'Request body must be valid JSON' }),
      )
    }

    if (client) {
      try {
        await client.query('ROLLBACK')
      } catch (rollbackError) {
        console.error('Invoice transaction rollback failed:', rollbackError)
      }
    }

    console.error('Invoice API request failed:', error)
    response.writeHead(500, { 'Content-Type': 'application/json' })
    response.end(
      JSON.stringify({
        error: 'Invoice operation failed. Check the API server logs.',
      }),
    )
  } finally {
    if (client) client.release()
  }
})

server.listen(port, '127.0.0.1')
console.log(`Invoice API listening on http://127.0.0.1:${port}`)
