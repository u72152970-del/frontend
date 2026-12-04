import { useState } from "react";

const emptyRow = {
  itemName: "",
  itemCode: "",
  unitPrice: "",
  quantity: "",
};

function App() {
  const [rows, setRows] = useState([emptyRow]);

  function updateRow(index, field, value) {
    setRows((currentRows) =>
      currentRows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row
      )
    );
  }

  const total = rows.reduce((sum, row) => {
    return sum + Number(row.unitPrice || 0) * Number(row.quantity || 0);
  }, 0);

  return (
    <main className="min-h-screen bg-blue-100 p-6">
      <div className="mx-auto max-w-5xl rounded-xl bg-white p-6 shadow">
        <h1 className="mb-6 text-2xl font-bold">Invoice</h1>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-3">Item Name</th>
                <th className="p-3">Item Code</th>
                <th className="p-3">Unit Price</th>
                <th className="p-3">Quantity</th>
                <th className="p-3 text-right">Price</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const price =
                  Number(row.unitPrice || 0) * Number(row.quantity || 0);

                return (
                  <tr key={index} className="border-t">
                    <td className="p-3">
                      <input
                        className="w-full rounded border p-2"
                        value={row.itemName}
                        onChange={(event) =>
                          updateRow(index, "itemName", event.target.value)
                        }
                      />
                    </td>
                    <td className="p-3">
                      <input
                        className="w-full rounded border p-2"
                        value={row.itemCode}
                        onChange={(event) =>
                          updateRow(index, "itemCode", event.target.value)
                        }
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        className="w-full rounded border p-2"
                        value={row.unitPrice}
                        onChange={(event) =>
                          updateRow(index, "unitPrice", event.target.value)
                        }
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        className="w-full rounded border p-2"
                        value={row.quantity}
                        onChange={(event) =>
                          updateRow(index, "quantity", event.target.value)
                        }
                      />
                    </td>
                    <td className="p-3 text-right">₹{price.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 text-right text-xl font-bold">
          Total: ₹{total.toFixed(2)}
        </div>
      </div>
    </main>
  );
}

export default App;