let scheduleData = [];
        
        function formatKSh(amount) {
            return 'KSh ' + new Intl.NumberFormat('en-KE').format(Math.round(amount));
        }
        
        function formatDate(year, month) {
            const date = new Date(year, month - 1);
            return date.toLocaleDateString('en-KE', { 
                year: 'numeric', 
                month: 'short' 
            });
        }
        
        function calculateSchedule() {
            const loanBalance = parseFloat(document.getElementById('loanBalance').value);
            const principalPayment = parseFloat(document.getElementById('principalPayment').value);
            const monthlyInterestRate = parseFloat(document.getElementById('interestRate').value) / 100;
            const loanTerm = parseInt(document.getElementById('loanTerm').value);
            const arrears = parseFloat(document.getElementById('arrears').value);
            const arrearsStrategy = document.getElementById('arrearsStrategy').value;
            const startDate = document.getElementById('startDate').value;
            
            const [startYear, startMonth] = startDate.split('-').map(Number);
            
            // Calculate arrears payment plan
            let arrearsPayment = 0;
            let arrearsMonths = 0;
            
            if (arrearsStrategy === 'lump') {
                arrearsPayment = arrears;
                arrearsMonths = 1;
            } else if (arrearsStrategy === 'spread6') {
                arrearsPayment = arrears / 6;
                arrearsMonths = 6;
            } else if (arrearsStrategy === 'spread12') {
                arrearsPayment = arrears / 12;
                arrearsMonths = 12;
            } else if (arrearsStrategy === 'spread24') {
                arrearsPayment = arrears / 24;
                arrearsMonths = 24;
            }
            
            // Show arrears information
            if (arrearsStrategy !== 'none') {
                document.getElementById('arrearsInfo').style.display = 'block';
                let arrearsText = '';
                if (arrearsStrategy === 'lump') {
                    arrearsText = `<strong>Lump Sum Payment:</strong> ${formatKSh(arrears)} to be paid in Month 1 alongside regular payment.`;
                } else {
                    const months = arrearsStrategy.replace('spread', '');
                    arrearsText = `<strong>Spread Payment:</strong> ${formatKSh(arrearsPayment)} per month for ${months} months, added to regular payment.`;
                }
                document.getElementById('arrearsDetails').innerHTML = arrearsText;
            } else {
                document.getElementById('arrearsInfo').style.display = 'none';
            }
            
            // Generate payment schedule
            scheduleData = [];
            let currentBalance = loanBalance;
            let totalInterestPaid = 0;
            let totalPrincipalPaid = 0;
            let totalArrearsPayments = 0;
            let totalPayments = 0;
            
            let currentYear = startYear;
            let currentMonth = startMonth;
            
            for (let month = 1; month <= loanTerm && currentBalance > 0; month++) {
                const openingBalance = currentBalance;
                const interestPayment = openingBalance * monthlyInterestRate;
                const actualPrincipal = Math.min(principalPayment, currentBalance);
                const arrearsThisMonth = (month <= arrearsMonths) ? arrearsPayment : 0;
                const totalPayment = interestPayment + actualPrincipal + arrearsThisMonth;
                
                currentBalance -= actualPrincipal;
                totalInterestPaid += interestPayment;
                totalPrincipalPaid += actualPrincipal;
                totalArrearsPayments += arrearsThisMonth;
                totalPayments += totalPayment;
                
                scheduleData.push({
                    month: month,
                    date: formatDate(currentYear, currentMonth),
                    openingBalance: openingBalance,
                    interest: interestPayment,
                    principal: actualPrincipal,
                    arrears: arrearsThisMonth,
                    totalPayment: totalPayment,
                    closingBalance: currentBalance,
                    hasArrears: arrearsThisMonth > 0
                });
                
                // Move to next month
                currentMonth++;
                if (currentMonth > 12) {
                    currentMonth = 1;
                    currentYear++;
                }
            }
            
            // Update key information cards
            const actualTerm = scheduleData.length;
            const lastPaymentDate = scheduleData[scheduleData.length - 1]?.date || 'N/A';
            
            document.getElementById('keyInfo').innerHTML = `
                <div class="info-card">
                    <h3>📅 Loan Term</h3>
                    <div class="info-value">${actualTerm} months</div>
                </div>
                <div class="info-card">
                    <h3>💰 Total Interest</h3>
                    <div class="info-value">${formatKSh(totalInterestPaid)}</div>
                </div>
                <div class="info-card">
                    <h3>💳 Total Principal</h3>
                    <div class="info-value">${formatKSh(totalPrincipalPaid)}</div>
                </div>
                <div class="info-card">
                    <h3>⚠️ Total Arrears</h3>
                    <div class="info-value">${formatKSh(totalArrearsPayments)}</div>
                </div>
                <div class="info-card">
                    <h3>📊 Grand Total Paid</h3>
                    <div class="info-value">${formatKSh(totalPayments)}</div>
                </div>
                <div class="info-card">
                    <h3>🏁 Final Payment</h3>
                    <div class="info-value">${lastPaymentDate}</div>
                </div>
            `;
            
            // Check if loan will be paid off in 35 months
            if (currentBalance > 0) {
                document.getElementById('keyInfo').insertAdjacentHTML('beforeend', `
                    <div class="warning">
                        <strong>⚠️ Warning:</strong> With payments of KSh ${principalPayment.toLocaleString()}, 
                        this loan will not be fully paid off in 35 months. 
                        Remaining balance after 35 months: ${formatKSh(currentBalance)}
                    </div>
                `);
            }
            
            // Update schedule table
            updateScheduleTable();
        }
        
        function updateScheduleTable() {
            const tbody = document.getElementById('scheduleBody');
            tbody.innerHTML = '';
            
            let totalInterest = 0;
            let totalPrincipal = 0;
            let totalArrears = 0;
            let totalPayments = 0;
            
            scheduleData.forEach((payment) => {
                const row = tbody.insertRow();
                if (payment.hasArrears) row.classList.add('highlight');
                
                totalInterest += payment.interest;
                totalPrincipal += payment.principal;
                totalArrears += payment.arrears;
                totalPayments += payment.totalPayment;
                
                row.innerHTML = `
                    <td><strong>${payment.month}</strong></td>
                    <td>${payment.date}</td>
                    <td class="currency">${formatKSh(payment.openingBalance)}</td>
                    <td class="currency">${formatKSh(payment.interest)}</td>
                    <td class="currency">${formatKSh(payment.principal)}</td>
                    <td class="currency">${payment.arrears > 0 ? formatKSh(payment.arrears) : '-'}</td>
                    <td class="currency"><strong>${formatKSh(payment.totalPayment)}</strong></td>
                    <td class="currency ${payment.closingBalance === 0 ? 'status-paid' : ''}">${formatKSh(payment.closingBalance)}</td>
                `;
            });
            
            // Add totals row
            const totalsRow = tbody.insertRow();
            totalsRow.classList.add('total-row');
            totalsRow.innerHTML = `
                <td><strong>TOTALS</strong></td>
                <td>-</td>
                <td>-</td>
                <td class="currency"><strong>${formatKSh(totalInterest)}</strong></td>
                <td class="currency"><strong>${formatKSh(totalPrincipal)}</strong></td>
                <td class="currency"><strong>${totalArrears > 0 ? formatKSh(totalArrears) : '-'}</strong></td>
                <td class="currency"><strong>${formatKSh(totalPayments)}</strong></td>
                <td>-</td>
            `;
        }
        
        function exportToCSV() {
            if (scheduleData.length === 0) return;
            
            let csv = 'Month,Date,Opening Balance,Interest,Principal,Arrears,Total Payment,Closing Balance\n';
            
            scheduleData.forEach(payment => {
                csv += `${payment.month},${payment.date},${payment.openingBalance},${payment.interest},${payment.principal},${payment.arrears},${payment.totalPayment},${payment.closingBalance}\n`;
            });
            
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'loan_schedule.csv';
            a.click();
            window.URL.revokeObjectURL(url);
        }
        
        // Calculate on page load
        calculateSchedule();