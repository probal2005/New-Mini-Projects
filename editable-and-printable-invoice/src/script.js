       // Logo upload handling
        document.getElementById('logoUpload').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    document.getElementById('logoImage').src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });

        // Add new row to invoice
        function addRow() {
            const tbody = document.querySelector('#invoiceTable tbody');
            const newRow = document.createElement('tr');
            newRow.className = 'item-row';
            newRow.innerHTML = `
                <td><div class="editable" contenteditable="true">Item description</div></td>
                <td><div class="editable" contenteditable="true" onblur="calculateRow(this)">1</div></td>
                <td><div class="editable" contenteditable="true" onblur="calculateRow(this)">0.00</div></td>
                <td><div class="editable" contenteditable="true">0.00</div></td>
                <td class="delete-row no-print" onclick="deleteRow(this)">×</td>
            `;
            tbody.appendChild(newRow);
        }

        // Delete row from invoice
        function deleteRow(element) {
            element.parentElement.remove();
            calculateTotal();
        }

        // Calculate row total
        function calculateRow(element) {
            const row = element.closest('tr');
            const quantity = parseFloat(row.cells[1].querySelector('.editable').textContent) || 0;
            const unitPrice = parseFloat(row.cells[2].querySelector('.editable').textContent) || 0;
            const total = (quantity * unitPrice).toFixed(2);
            row.cells[3].querySelector('.editable').textContent = total;
            calculateTotal();
        }

        // Calculate invoice total
        function calculateTotal() {
            const rows = document.querySelectorAll('.item-row');
            let total = 0;
            rows.forEach(row => {
                total += parseFloat(row.cells[3].querySelector('.editable').textContent) || 0;
            });
            document.getElementById('totalAmount').textContent = total.toFixed(2);
        }