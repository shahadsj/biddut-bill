// ==================== TRANSACTIONS ====================

function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
}

function getTxDayKey(t) {
    var d = typeof parseTxDate === 'function' ? parseTxDate(t.date || t.timestamp) : new Date(t.date || t.timestamp);
    if (!d || Number.isNaN(d.getTime())) return 0;
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function compareTxChronological(a, b) {
    var dayDiff = getTxDayKey(a) - getTxDayKey(b);
    if (dayDiff !== 0) return dayDiff;
    var tsA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
    var tsB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
    if (!Number.isNaN(tsA) && !Number.isNaN(tsB) && tsA !== tsB) return tsA - tsB;
    return String(a.id || '').localeCompare(String(b.id || ''));
}

function getLedgerBaseBalance(transactions, meterData) {
    var list = Array.isArray(transactions) ? transactions : [];
    if (list.length === 0) {
        return round2((meterData && meterData.currentBalance) || 0);
    }
    var sorted = list.slice().sort(compareTxChronological);
    var first = sorted[0];
    if (first && first.balanceAfter !== undefined && first.balanceAfter !== null && !Number.isNaN(Number(first.balanceAfter))) {
        var firstDelta = (first.type === 'recharge')
            ? ((first.deductions && first.deductions.netAmount !== undefined) ? round2(first.deductions.netAmount) : round2(first.amount))
            : -round2(first.amount);
        return round2(Number(first.balanceAfter) - firstDelta);
    }
    return round2((meterData && meterData.initialBalance) || 0);
}

function recalculateMeterLedger(transactions, baseBalance) {
    var sorted = (Array.isArray(transactions) ? transactions.slice() : []).sort(compareTxChronological);
    var runningBalance = round2(baseBalance || 0);
    var totalRecharge = 0;
    var totalExpended = 0;

    for (var i = 0; i < sorted.length; i++) {
        var t = sorted[i];
        t.amount = round2(t.amount);
        t.units = round2(t.units || 0);

        if (t.type === 'recharge') {
            var delta = (t.deductions && t.deductions.netAmount !== undefined)
                ? round2(t.deductions.netAmount)
                : t.amount;
            runningBalance = round2(runningBalance + delta);
            totalRecharge = round2(totalRecharge + t.amount);
        } else {
            runningBalance = round2(runningBalance - t.amount);
            totalExpended = round2(totalExpended + t.amount);
        }

        t.balanceAfter = runningBalance;

        if (t.description && typeof t.description === 'string') {
            t.description = t.description.replace(/(\d{1,12})\.(\d{2})\d{1,15}/g, '$1.$2');
            t.description = t.description.replace(
                /(New Balance|নতুন ব্যালেন্স):\s*[\d.]+(\s*(?:Taka|Tk|টাকা))?/gi,
                function(match, label, unit) {
                    return label + ': ' + runningBalance.toFixed(2) + (unit || '');
                }
            );
        }
    }

    return {
        transactions: sorted,
        currentBalance: Math.max(0, runningBalance),
        totalRecharge: totalRecharge,
        totalExpended: totalExpended
    };
}

function showTransactions() {
    // Auto-resolve activeMeterId if meters exist
    if (!APP.activeMeterId && APP.meters && APP.meters.length > 0) {
        APP.activeMeterId = APP.meters[0].id;
    } else if (!APP.activeMeterId && APP.metersData && Object.keys(APP.metersData).length > 0) {
        var firstKey = Object.keys(APP.metersData)[0];
        if (firstKey) APP.activeMeterId = firstKey;
    }

    if (!APP.activeMeterId) {
        showToast(APP.language === 'en' ? 'Please add a meter first' : 'প্রথমে একটি মিটার যোগ করুন', 'warning');
        navigateTo('meters');
        return;
    }

    var L = APP.language;
    var dateLocale = L === 'en' ? 'en-US' : 'bn-BD';

    var meterData = getActiveMeterData();
    var rawTx = (meterData && meterData.transactions) ? meterData.transactions : [];
    var txList = Array.isArray(rawTx) ? rawTx : (typeof rawTx === 'object' && rawTx ? Object.values(rawTx) : []);

    var transactions = txList.slice().sort(function(a, b) {
        return compareTxChronological(b, a);
    });
    var slabProgressMap = typeof getTransactionSlabProgressMap === 'function'
        ? getTransactionSlabProgressMap(txList, APP.tariffRates)
        : {};

    // Calculate average bill amount for High/Low indicator & collect filter months
    var billSum = 0, billCnt = 0;
    var filterMonthMap = {};
    var monthLabelsEn = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var monthLabelsBn = ['জানু','ফেব্রু','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টে','অক্টো','নভে','ডিসে'];
    transactions.forEach(function(t) {
        if (t.type !== 'recharge' && Number(t.amount) > 0) {
            billSum += Number(t.amount);
            billCnt++;
        }
        var d = typeof parseTxDate === 'function' ? parseTxDate(t.date || t.timestamp) : new Date(t.date || t.timestamp);
        if (d && !Number.isNaN(d.getTime())) {
            var mk = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
            if (!filterMonthMap[mk]) {
                filterMonthMap[mk] = (L === 'en' ? monthLabelsEn[d.getMonth()] : monthLabelsBn[d.getMonth()]) + ' ' + d.getFullYear();
            }
        }
    });
    var avgBillAmt = billCnt > 0 ? (billSum / billCnt) : 0;
    var filterMonthKeys = Object.keys(filterMonthMap).sort(function(a, b) { return a.localeCompare(b); }).reverse();

    var today = new Date().toISOString().split('T')[0];
    var activeMeter = (APP.meters || []).find(function(m) {
        return m.id === APP.activeMeterId || m.meterNumber === APP.activeMeterId || m.meterNo === APP.activeMeterId;
    }) || (meterData && meterData.meterInfo) || { name: 'মিটার', meterNumber: APP.activeMeterId || '-' };

    document.getElementById('pageContent').innerHTML = `
        <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 15px;">
                <h2>${L==='en'?'Transaction Management':'ট্রানজেকশন ম্যানেজমেন্ট'}</h2>
                <button class="btn" onclick="showAddTransactionForm()">+ ${L==='en'?'New Transaction':'নতুন ট্রানজেকশন'}</button>
            </div>

            <!-- Active Meter Info Strip -->
            <div style="background: linear-gradient(135deg, rgba(99,102,241,0.07), rgba(59,130,246,0.07)); border: 1px solid rgba(99,102,241,0.2); border-radius: 10px; padding: 10px 16px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 20px;">⚡</span>
                    <div>
                        <strong style="color: var(--primary); font-size: 15px;">${activeMeter.name || 'মিটার'}</strong>
                        <span style="color: var(--text-light); font-size: 13px; margin-left: 8px;">(${L === 'en' ? 'Meter No' : 'মিটার নং'}: ${activeMeter.meterNumber || '-'})</span>
                    </div>
                </div>
                ${(APP.meters && APP.meters.length > 1) ? `
                    <select onchange="switchMeter(this.value); showTransactions();" class="form-control" style="width: auto; padding: 6px 12px; font-size: 13px;">
                        ${APP.meters.map(function(m) { return `<option value="${m.id}" ${m.id === APP.activeMeterId ? 'selected' : ''}>${getMeterDisplayName(m)} (${m.meterNumber || m.meterNo})</option>`; }).join('')}
                    </select>
                ` : ''}
            </div>

            <!-- Helper Notice -->
            <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 10px 14px; border-radius: 6px; margin-bottom: 20px; font-size: 13px; color: #166534; line-height: 1.5;">
                💡 <strong>${L === 'en' ? 'Note' : 'পরামর্শ'}:</strong> ${L === 'en' ? 'After recharging via bKash, Nagad or vending station, enter the amount below and click "Add Monthly Recharge" to calculate VAT, Demand Charge & Rebate automatically.' : 'বিকাশ, নগদ বা ভেন্ডিং থেকে রিচার্জ করার পর নিচের "মাসিক রিচার্জ" ঘরে টাকার পরিমাণ লিখে "মাসিক রিচার্জ যোগ করুন" চাপুন—ভ্যাট, ডিমান্ড ও রিবেট স্বয়ংক্রিয়ভাবে ব্যালেন্সে যুক্ত হবে।'}
            </div>

            <!-- Quick Recharge & Balance Update Forms -->
            <div class="tx-forms-grid">
                
                <!-- Monthly Recharge -->
                <div style="background: linear-gradient(135deg, #e8f5e9, #c8e6c9); border-radius: 12px; padding: 20px; box-shadow: var(--shadow);">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 15px;">
                        <h3 style="color: #2e7d32; margin: 0; display: flex; align-items: center; gap: 8px; font-size: 18px;">💰 ${L==='en'?'Monthly Recharge':'মাসিক রিচার্জ'}</h3>
                        <button type="button" onclick="toggleDescoSmsBox()" style="background: #ffffff; color: #166534; border: 1px solid #86efac; border-radius: 8px; padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,0.06);">📋 ${L==='en'?'Paste Recharge SMS':'রিচার্জ SMS পেস্ট'}</button>
                    </div>
                    <div id="descoSmsBox" style="display: none; background: rgba(255,255,255,0.92); border: 1px dashed #22c55e; border-radius: 10px; padding: 10px; margin-bottom: 12px;">
                        <label for="descoSmsInput" style="font-size: 12px; font-weight: 600; color: #166534; display: block; margin-bottom: 5px;">${L==='en'?'Paste your DESCO / WZPDCL Prepaid SMS below:':'আপনার DESCO / WZPDCL প্রিপেইড SMS এখানে পেস্ট করুন:'}</label>
                        <textarea id="descoSmsInput" rows="3" oninput="parseDescoSmsInput()" placeholder="${L==='en'?'e.g. Vending Amt:2700.00,Enrg Cost:2460.02,Meter Rent 1P:40,Demand Charge:84,VAT:128.57,Rebate:-12.59':'যেমন: Vending Amt:2700.00,Enrg Cost:2460.02,Meter Rent 1P:40,Demand Charge:84,VAT:128.57,Rebate:-12.59'}" style="width: 100%; border-radius: 8px; border: 1px solid #cbd5e1; padding: 8px; font-size: 12px; box-sizing: border-box; resize: vertical;"></textarea>
                        <div id="descoSmsPreview" style="margin-top: 6px; font-size: 11.5px; font-weight: 600;"></div>
                    </div>
                    <div class="form-group">
                        <label for="quickRechargeAmount" style="font-weight: 600; display: block; margin-bottom: 5px;">${L==='en'?'Recharge Amount':'রিচার্জের টাকার পরিমাণ'}</label>
                        <input type="number" class="form-control" id="quickRechargeAmount" placeholder="${L==='en'?'e.g. 500':'যেমন: 500'}" min="0" step="0.01" style="background: white;">
                    </div>
                    <div class="form-group">
                        <label for="quickRechargeDate" style="font-weight: 600; display: block; margin-bottom: 5px;">${L==='en'?'Select Date':'তারিখ নির্বাচন করুন'}</label>
                        <input type="date" class="form-control" id="quickRechargeDate" value="${today}" style="background: white;">
                    </div>
                    <button class="btn" onclick="addMonthlyRecharge()" style="background: linear-gradient(135deg, #43e97b, #38f9d7); color: #1a1a2e; font-weight: bold; width: 100%; font-size: 16px; padding: 12px;">➕ ${L==='en'?'Add Monthly Recharge':'মাসিক রিচার্জ যোগ করুন'}</button>
                    <div id="quickRechargeStatus" style="margin-top: 10px; font-weight: 500;"></div>
                </div>

                <!-- Balance Update -->
                <div style="background: linear-gradient(135deg, #e3f2fd, #bbdefb); border-radius: 12px; padding: 20px; box-shadow: var(--shadow);">
                    <h3 style="color: #1565c0; margin-bottom: 15px; display: flex; align-items: center; gap: 8px; font-size: 18px;">⚖️ ${L==='en'?'Balance Update':'ব্যালেন্স আপডেট'}</h3>
                    <div class="form-group">
                        <label for="quickBalanceAmount" style="font-weight: 600; display: block; margin-bottom: 5px;">${L==='en'?'Enter New Balance':'নতুন ব্যালেন্স ইনপুট দিন'}</label>
                        <input type="number" class="form-control" id="quickBalanceAmount" placeholder="${L==='en'?'e.g. 1000':'যেমন: 1000'}" min="0" step="0.01" style="background: white;" inputmode="decimal">
                    </div>
                    <div class="form-group">
                        <label for="quickBalanceDate" style="font-weight: 600; display: block; margin-bottom: 5px;">${L==='en'?'Select Date':'তারিখ নির্বাচন করুন'}</label>
                        <input type="date" class="form-control" id="quickBalanceDate" value="${today}" style="background: white;">
                    </div>
                    <button class="btn" onclick="updateBalance()" style="background: linear-gradient(135deg, #667eea, #764ba2); font-weight: bold; width: 100%; font-size: 16px; padding: 12px;">🔄 ${L==='en'?'Update Balance':'ব্যালেন্স আপডেট করুন'}</button>
                    <div id="quickBalanceStatus" style="margin-top: 10px; font-weight: 500;"></div>
                </div>
            </div>

            <!-- All Transactions Table -->
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
                <h3 style="margin: 0; color: var(--text); font-size: 18px;">📋 ${L==='en'?'All Transactions':'সব ট্রানজেকশন'}</h3>
                <span id="txFilteredCount" style="font-size: 12px; font-weight: 600; color: #6366f1; background: #eef2ff; padding: 3px 10px; border-radius: 999px;">${transactions.length} ${L==='en'?'records':'টি রেকর্ড'}</span>
            </div>
            <div class="tx-filter-bar" id="txFilterBar">
                <input type="text" id="txSearchInput" class="tx-filter-search" oninput="filterTransactionsTable()" placeholder="🔍 ${L==='en'?'Search by amount, slab, date...':'টাকা, স্ল্যাব বা তারিখ দিয়ে খুঁজুন...'}">
                <select id="txMonthFilter" onchange="filterTransactionsTable()">
                    <option value="all">${L==='en'?'All Months':'সব মাস'}</option>
                    ${filterMonthKeys.map(function(mk) { return '<option value="'+mk+'">'+filterMonthMap[mk]+'</option>'; }).join('')}
                </select>
                <select id="txTypeFilter" onchange="filterTransactionsTable()">
                    <option value="all">${L==='en'?'All Types':'সব ধরন'}</option>
                    <option value="bill">${L==='en'?'Electricity Bill':'বিদ্যুৎ বিল'}</option>
                    <option value="recharge">${L==='en'?'Recharge':'রিচার্জ'}</option>
                </select>
            </div>
            <div class="table-container table-scroll-container">
                <table class="transactions-full-table">
                    <thead>
                        <tr>
                            <th>${L==='en'?'Date':'তারিখ'}</th>
                            <th>${L==='en'?'Type':'ধরন'}</th>
                            <th>${L==='en'?'Amount':'পরিমাণ'}</th>
                            <th>${L==='en'?'Units':'ইউনিট'}</th>
                            <th>${L==='en'?'Balance':'ব্যালেন্স'}</th>
                            <th>${L==='en'?'Description':'বিবরণ'}</th>
                            <th style="text-align: right;">${L==='en'?'Actions':'অ্যাকশন'}</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${transactions.map(function(t) {
                            var dateStr = t.date || t.timestamp;
                            var displayDate = typeof formatAppDate === 'function' ? formatAppDate(dateStr) : (dateStr || '-');
                            var txParsedD = typeof parseTxDate === 'function' ? parseTxDate(dateStr) : new Date(dateStr);
                            var txMonthKey = (txParsedD && !Number.isNaN(txParsedD.getTime())) ? (txParsedD.getFullYear() + '-' + String(txParsedD.getMonth() + 1).padStart(2, '0')) : '';
                            
                            // ✅ ইউনিট দেখান (যদি থাকে)
                            var unitsDisplay = (t.units !== undefined && t.units !== null && t.units > 0) ? t.units.toFixed(2) : '-';
                            
                            // ✅ ডিসক্রিপশন ক্লিন করুন (দশমিকের সমস্যা)
                            var description = t.description || '-';
                            // 44.620000000000005 → 44.62
                            description = description.replace(/(\d{1,12})\.(\d{2})\d{1,15}/g, '$1.$2');
                            
                            var isBill = t.type !== 'recharge';
                            var typeLabel = isBill ? (L==='en'?'Bill':'বিল') : (L==='en'?'Recharge':'রিচার্জ');
                            var badgeClass = isBill ? 'badge-warning tx-badge-amber' : 'badge-success tx-badge-green';
                            var amountClass = isBill ? 'tx-amount-bill' : 'tx-amount-recharge';

                            var usageBadgeHtml = '';
                            if (isBill && avgBillAmt > 0 && Number(t.amount) > 0) {
                                if (Number(t.amount) > avgBillAmt * 1.25) {
                                    usageBadgeHtml = '<span class="tx-usage-badge tx-usage-high" title="'+(L==='en'?'Higher than average':'গড়ের চেয়ে বেশি')+'">▲</span>';
                                } else if (Number(t.amount) < avgBillAmt * 0.75) {
                                    usageBadgeHtml = '<span class="tx-usage-badge tx-usage-low" title="'+(L==='en'?'Lower than average':'গড়ের চেয়ে কম')+'">▼</span>';
                                }
                            }
                            var searchHaystack = (displayDate + ' ' + typeLabel + ' ' + (t.amount || 0).toFixed(2) + ' ' + description).toLowerCase().replace(/"/g, '&quot;');
                            
                            return `
                            <tr class="tx-data-row" data-month="${txMonthKey}" data-type="${isBill ? 'bill' : 'recharge'}" data-search="${searchHaystack}">
                                <td class="tx-cell-date">${displayDate}</td>
                                <td class="tx-cell-type"><span class="badge ${badgeClass}">${typeLabel}</span></td>
                                <td class="tx-cell-amt ${amountClass}">${__('taka')} ${(t.amount || 0).toFixed(2)}${usageBadgeHtml}</td>
                                <td class="tx-cell-units">${unitsDisplay}</td>
                                <td class="tx-cell-balance">${__('taka')} ${(t.balanceAfter || 0).toFixed(2)}</td>
                                <td class="tx-cell-desc" title="${(description || '').replace(/"/g, '&quot;')}">${formatTxDescription(description, t, slabProgressMap[String(t.id)])}</td>
                                <td class="tx-cell-actions">
                                    <div class="tx-actions-wrap">
                                        <button class="tx-btn-action tx-btn-edit" onclick="editTransaction('${t.id}')" title="${L==='en'?'Edit':'এডিট'}">&#x270F;&#xFE0F; ${L==='en'?'Edit':'এডিট'}</button>
                                        <button class="tx-btn-action tx-btn-delete" onclick="deleteTransaction('${t.id}')" title="${L==='en'?'Delete':'ডিলিট'}">&#x1F5D1;&#xFE0F; ${L==='en'?'Delete':'ডিলিট'}</button>
                                    </div>
                                </td>
                            </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                ${transactions.length === 0 ? '<p style="text-align: center; padding: 20px; color: var(--text-light);">'+(L==='en'?'No transactions found':'কোন ট্রানজেকশন নেই')+'</p>' : ''}
            </div>
        </div>
    `;
}

function filterTransactionsTable() {
    var L = APP.language || 'bn';
    var q = (document.getElementById('txSearchInput') ? document.getElementById('txSearchInput').value : '').trim().toLowerCase();
    var monthVal = document.getElementById('txMonthFilter') ? document.getElementById('txMonthFilter').value : 'all';
    var typeVal = document.getElementById('txTypeFilter') ? document.getElementById('txTypeFilter').value : 'all';
    var rows = document.querySelectorAll('.transactions-full-table tbody tr.tx-data-row');
    var shown = 0;
    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var m = r.getAttribute('data-month') || '';
        var tp = r.getAttribute('data-type') || '';
        var hay = r.getAttribute('data-search') || '';
        var ok = (monthVal === 'all' || m === monthVal) &&
                 (typeVal === 'all' || tp === typeVal) &&
                 (!q || hay.indexOf(q) !== -1);
        r.style.display = ok ? '' : 'none';
        if (ok) shown++;
    }
    var countEl = document.getElementById('txFilteredCount');
    if (countEl) {
        countEl.textContent = shown + ' ' + (L === 'en' ? 'records' : 'টি রেকর্ড');
    }
}

function toggleDescoSmsBox() {
    var box = document.getElementById('descoSmsBox');
    if (!box) return;
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
    if (box.style.display === 'block') {
        var inp = document.getElementById('descoSmsInput');
        if (inp) inp.focus();
    }
}

function parseDescoSmsInput() {
    var L = APP.language || 'bn';
    var rawText = (document.getElementById('descoSmsInput') ? document.getElementById('descoSmsInput').value : '').trim();
    var raw = rawText.replace(/[\r\n]+/g, ' ').replace(/(\d{1,10})\.\s{1,10}(\d{1,6})/g, '$1.$2');
    var preview = document.getElementById('descoSmsPreview');
    window._parsedDescoSms = null;
    if (!raw) {
        if (preview) preview.innerHTML = '';
        return;
    }

    var amtMatch = raw.match(/(?:Vending\s*Amt|Amount)\s*:\s*(\d+(?:\.\d+)?)/i);
    if (!amtMatch) {
        if (preview) {
            preview.style.color = '#dc2626';
            preview.textContent = L === 'en' ? '⚠️ Could not detect Vending Amt from SMS.' : '⚠️ SMS থেকে টাকার পরিমাণ (Vending Amt) পাওয়া যায়নি।';
        }
        return;
    }

    var amount = round2(Number.parseFloat(amtMatch[1]));
    var mrMatch = raw.match(/Meter\s*Rent(?:\s*1P|\s*3P)?\s*:\s*(\d+(?:\.\d+)?)/i);
    var dcMatch = raw.match(/Demand\s*Charge\s*:\s*(\d+(?:\.\d+)?)/i);
    var duesMatch = raw.match(/Dues\s*:\s*(\d+(?:\.\d+)?)/i);
    var vatMatch = raw.match(/VAT\s*:\s*(\d+(?:\.\d+)?)/i);
    var rebMatch = raw.match(/Rebate\s*:\s*-?(\d+(?:\.\d+)?)/i);
    var netMatch = raw.match(/Enrg\s*Cost\s*:\s*(\d+(?:\.\d+)?)/i);

    var mr = mrMatch ? round2(Number.parseFloat(mrMatch[1])) : 0;
    var dc = dcMatch ? round2(Number.parseFloat(dcMatch[1])) : 0;
    var dues = duesMatch ? round2(Number.parseFloat(duesMatch[1])) : 0;
    var vat = vatMatch ? round2(Number.parseFloat(vatMatch[1])) : round2(amount * (APP.settings.vatRate || 5) / (100 + (APP.settings.vatRate || 5)));
    var reb = rebMatch ? round2(Number.parseFloat(rebMatch[1])) : round2(Math.max(0, amount - vat - dc - mr - dues) * 1 / 101);
    var net = netMatch ? round2(Number.parseFloat(netMatch[1])) : round2(amount - dc - mr - dues - vat + reb);

    window._parsedDescoSms = {
        amount: amount,
        demandCharge: dc + dues,
        meterRent: mr,
        vat: vat,
        rebate: reb,
        netAmount: net
    };

    var amtInput = document.getElementById('quickRechargeAmount');
    if (amtInput) amtInput.value = amount.toFixed(2);

    if (preview) {
        preview.style.color = '#15803d';
        preview.innerHTML = '✅ ' + (L === 'en' ? 'Detected:' : 'শনাক্ত:') +
            ' ৳' + amount.toFixed(2) +
            (mr > 0 ? ' | Rent: ৳' + mr.toFixed(2) : '') +
            (dues > 0 ? ' | Dues: ৳' + dues.toFixed(2) : '') +
            ' | DC: ৳' + dc.toFixed(2) +
            ' | VAT: ৳' + vat.toFixed(2) +
            ' | Rebate: ৳' + reb.toFixed(2) +
            ' | Net: <strong>৳' + net.toFixed(2) + '</strong>';
    }
}

function showAddTransactionForm(transactionId) {
    var L = APP.language;
    var meterData = getActiveMeterData();
    var transaction = null;
    
    if (transactionId) {
        var txs = meterData.transactions || [];
        for (var i = 0; i < txs.length; i++) {
            if (String(txs[i].id) === String(transactionId)) {
                transaction = txs[i];
                break;
            }
        }
    }
    
    var defaultDate = new Date().toISOString().split('T')[0];
    var transDate = defaultDate;
    if (transaction) {
        if (transaction.date) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(String(transaction.date).trim())) {
                transDate = String(transaction.date).trim();
            } else if (typeof parseTxDate === 'function') {
                var pd = parseTxDate(transaction.date);
                if (pd && !Number.isNaN(pd.getTime())) {
                    transDate = pd.getFullYear() + '-' + String(pd.getMonth() + 1).padStart(2, '0') + '-' + String(pd.getDate()).padStart(2, '0');
                }
            }
        } else if (transaction.timestamp) {
            try {
                transDate = new Date(transaction.timestamp).toISOString().split('T')[0];
            } catch(e) {
                transDate = defaultDate;
            }
        }
    }
    
    document.getElementById('modalContent').innerHTML = `
        <h2>${transaction ? (L==='en'?'Edit Transaction':'ট্রানজেকশন এডিট') : (L==='en'?'New Transaction':'নতুন ট্রানজেকশন')}</h2>
        <div class="form-group">
            <label>${L==='en'?'Type':'ধরন'}</label>
            <select class="form-control" id="transType">
                <option value="recharge" ${transaction && transaction.type === 'recharge' ? 'selected' : ''}>${L==='en'?'Recharge':'রিচার্জ'}</option>
                <option value="electricity_bill" ${transaction && (transaction.type === 'electricity_bill' || transaction.type === 'bill') ? 'selected' : ''}>${L==='en'?'Electricity Bill':'বিদ্যুৎ বিল'}</option>
            </select>
        </div>
        <div class="form-group">
            <label>${L==='en'?'Amount (Taka)':'পরিমাণ (টাকা)'}</label>
            <input type="number" class="form-control" id="transAmount" value="${transaction && transaction.amount !== undefined && transaction.amount !== null ? Number(transaction.amount).toFixed(2) : ''}" placeholder="${L==='en'?'Enter amount':'টাকার পরিমাণ'}" step="0.01">
        </div>
        <div class="form-group">
            <label>${L==='en'?'Units (optional)':'ইউনিট (ঐচ্ছিক)'}</label>
            <input type="number" class="form-control" id="transUnits" value="${transaction && transaction.units ? Number(transaction.units).toFixed(2) : ''}" placeholder="${L==='en'?'Enter units':'ইউনিট সংখ্যা'}" step="0.01">
        </div>
        <div class="form-group">
            <label>${L==='en'?'Date':'তারিখ'}</label>
            <input type="date" class="form-control" id="transDate" value="${transDate}">
        </div>
        <div class="form-group">
            <label>${L==='en'?'Description (optional)':'বিবরণ (ঐচ্ছিক)'}</label>
            <input type="text" class="form-control" id="transDesc" value="${transaction && transaction.description ? transaction.description.replace(/(\d{1,12})\.(\d{2})\d{1,15}/g, '$1.$2').replace(/"/g, '&quot;').replace(/'/g, '&#39;') : ''}" placeholder="${L==='en'?'Description':'বিবরণ'}">
        </div>
        <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button class="btn" onclick="saveTransaction('${transactionId || ''}')">${L==='en'?'Save':'সংরক্ষণ'}</button>
            <button class="btn btn-outline" onclick="closeModal()">${L==='en'?'Cancel':'বাতিল'}</button>
        </div>
    `;
    document.getElementById('modal').classList.add('active');
}

function saveTransaction(transactionId) {
    var L = APP.language || 'bn';
    
    if (!APP.activeMeterId) {
        showToast(L === 'en' ? 'Please add a meter first' : 'প্রথমে একটি মিটার যোগ করুন', 'error');
        return;
    }

    var amount = round2(Number.parseFloat(document.getElementById('transAmount').value));
    var units = round2(Number.parseFloat(document.getElementById('transUnits').value) || 0);
    var type = document.getElementById('transType').value;
    var date = document.getElementById('transDate').value;
    var description = (document.getElementById('transDesc').value || '').trim();

    if (!amount || amount <= 0) {
        showToast(L === 'en' ? 'Please enter a valid amount' : 'সঠিক পরিমাণ লিখুন', 'error');
        return;
    }

    if (!date) {
        showToast(L === 'en' ? 'Please select a date' : 'তারিখ নির্বাচন করুন', 'error');
        return;
    }

    var meterData = getActiveMeterData();
    if (!meterData) {
        showToast(L === 'en' ? 'Meter data not found' : 'মিটার ডাটা পাওয়া যায়নি', 'error');
        return;
    }

    var transactions = meterData.transactions ? JSON.parse(JSON.stringify(meterData.transactions)) : [];
    var baseBalance = getLedgerBaseBalance(transactions, meterData);

    var oldTrans = null;
    var oldIndex = -1;
    if (transactionId) {
        for (var i = 0; i < transactions.length; i++) {
            if (String(transactions[i].id) === String(transactionId)) {
                oldIndex = i;
                oldTrans = transactions[i];
                break;
            }
        }
    }

    // Preserve deductions/timestamp when editing existing transaction
    var preservedDeductions = null;
    var preservedIsFirst = false;
    var preservedTimestamp = new Date().toISOString();
    var preservedSlab = '';
    var preservedRate = '';

    if (oldTrans) {
        preservedTimestamp = (oldTrans.date === date && oldTrans.timestamp) ? oldTrans.timestamp : new Date().toISOString();
        preservedSlab = oldTrans.slab || '';
        preservedRate = oldTrans.rate || '';

        // If editing a bill's amount without manually changing units, scale units proportionally
        if (type !== 'recharge' && oldTrans.type !== 'recharge') {
            var oldAmtRound = round2(oldTrans.amount);
            var oldUnitsRound = round2(oldTrans.units || 0);
            if (Math.abs(amount - oldAmtRound) >= 0.005 && Math.abs(units - oldUnitsRound) < 0.005 && oldAmtRound > 0 && oldUnitsRound > 0) {
                units = round2(amount * (oldUnitsRound / oldAmtRound));
            }
        }

        // If editing a monthly recharge that had deductions, recalculate VAT/Rebate/Net
        if (type === 'recharge' && oldTrans.type === 'recharge' && oldTrans.deductions) {
            preservedIsFirst = !!oldTrans.isFirstOfMonth;
            var dcAmt = round2(oldTrans.deductions.demandCharge || 0);
            var mrAmt = round2(oldTrans.deductions.meterRent || 0);
            var activeM = (APP.meters || []).find(function(m) { return m.id === APP.activeMeterId; });
            var vatR = APP.settings.vatRate || 5;
            var rebR = (activeM && activeM.rebateRate !== undefined && activeM.rebateRate !== '') ? Number(activeM.rebateRate) : ((APP.settings.rebateRate && Math.abs(APP.settings.rebateRate - 0.85) >= 0.005 && Math.abs(APP.settings.rebateRate - 0.6) >= 0.005) ? APP.settings.rebateRate : 1);
            var newVat = round2(amount * vatR / (100 + vatR));
            var afterVat = Math.max(0, round2(amount - newVat - dcAmt - mrAmt));
            var newReb = round2(afterVat * rebR / (100 + rebR));
            var newNet = round2(amount - dcAmt - mrAmt - newVat + newReb);
            preservedDeductions = {
                demandCharge: dcAmt,
                meterRent: mrAmt,
                vat: newVat,
                rebate: newReb,
                netAmount: newNet
            };
        }

        // Sync auto-generated description chips if user kept the structured description
        if (description) {
            var formattedEditDate = typeof formatAppDate === 'function' ? formatAppDate(date) : date;
            description = description.replace(/(\d{1,12})\.(\d{2})\d{1,15}/g, '$1.$2');
            description = description.replace(
                /(Electricity Bill|বিদ্যুৎ বিল|Monthly Recharge|মাসিক রিচার্জ|Balance Update \(Recharge\)|ব্যালেন্স আপডেট \(রিচার্জ\)|Recharge|রিচার্জ)\s*-\s*[\d.]+(\s*(?:Taka|Tk|টাকা))?/gi,
                function(m, lbl, u) { return lbl + ' - ' + amount.toFixed(2) + (u || ''); }
            );
            description = description.replace(
                /(Units|ইউনিট):\s*[\d.]+(\s*kWh)?/gi,
                function(m, lbl, u) { return lbl + ': ' + units.toFixed(2) + (u || ''); }
            );
            if (preservedDeductions) {
                description = description
                    .replace(/(VAT|ভ্যাট):\s*[\d.]+(\s*(?:Taka|Tk|টাকা))?/gi, function(m, l, u) { return l + ': ' + preservedDeductions.vat.toFixed(2) + (u || ''); })
                    .replace(/(Rebate|রিবেট):\s*[\d.]+(\s*(?:Taka|Tk|টাকা))?/gi, function(m, l, u) { return l + ': ' + preservedDeductions.rebate.toFixed(2) + (u || ''); })
                    .replace(/(Net|নেট):\s*[\d.]+(\s*(?:Taka|Tk|টাকা))?/gi, function(m, l, u) { return l + ': ' + preservedDeductions.netAmount.toFixed(2) + (u || ''); });
            }
            description = description.replace(/📅\s*[^|]+/g, '📅 ' + formattedEditDate);
        }
    }

    var transaction = {
        id: transactionId || Date.now().toString(),
        meterId: APP.activeMeterId,
        type: type,
        amount: amount,
        units: units,
        balanceAfter: 0,
        date: date,
        description: description || (type === 'recharge' ?
            (L === 'en' ? 'Recharge' : 'রিচার্জ') + ' - ' + amount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') :
            (L === 'en' ? 'Electricity Bill' : 'বিদ্যুৎ বিল') + ' - ' + amount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা')),
        timestamp: preservedTimestamp
    };
    if (preservedSlab) transaction.slab = preservedSlab;
    if (preservedRate) transaction.rate = preservedRate;
    if (preservedDeductions) {
        transaction.isFirstOfMonth = preservedIsFirst;
        transaction.deductions = preservedDeductions;
    }

    if (oldIndex !== -1) {
        transactions[oldIndex] = transaction;
    } else {
        transactions.push(transaction);
    }

    var ledger = recalculateMeterLedger(transactions, baseBalance);
    var savedTx = ledger.transactions.find(function(t) { return String(t.id) === String(transaction.id); }) || transaction;
    var balanceAfter = savedTx.balanceAfter;

    // Update meter data
    var updatedData = {
        transactions: ledger.transactions,
        currentBalance: ledger.currentBalance,
        totalRecharge: ledger.totalRecharge,
        totalExpended: ledger.totalExpended,
        meterInfo: meterData.meterInfo,
        monthlyRecharges: meterData.monthlyRecharges || [],
        lastDemandChargeMonth: meterData.lastDemandChargeMonth || "",
        initialBalance: baseBalance,
        lastUpdated: new Date().toISOString()
    };

    updateActiveMeterData(updatedData);
    closeModal();
    
    // Log transaction activity
    var dateStr = typeof formatAppDate === 'function' ? formatAppDate(date) : date;
    if (type === 'recharge') {
        logActivity('recharge', (L === 'en' ? 'Recharge: ৳' : 'রিচার্জ: ৳') + amount.toFixed(2) + ' - ' + (L === 'en' ? 'Balance after: ৳' : 'ব্যালেন্স পর: ৳') + balanceAfter.toFixed(2) + ' - ' + dateStr);
    } else {
        logActivity('bill', (L === 'en' ? 'Bill paid: ৳' : 'বিল পরিশোধ: ৳') + amount.toFixed(2) + ' - ' + (L === 'en' ? 'Balance after: ৳' : 'ব্যালেন্স পর: ৳') + balanceAfter.toFixed(2) + ' - ' + dateStr);
    }
    
    // Check badges
    checkBadges();
    
    // Save to cloud
    if (typeof syncAllToCloud === 'function') {
        syncAllToCloud();
    }
    
    // Refresh transactions view
    showTransactions();
    showToast(L === 'en' ? 'Transaction saved successfully' : 'ট্রানজেকশন সফলভাবে সংরক্ষিত', 'success');
}

function editTransaction(transactionId) {
    showAddTransactionForm(transactionId);
}

// ==================== DELETE TRANSACTION ====================
function deleteTransaction(transactionId) {
    var L = APP.language;
    if (!confirm(L==='en'?'Are you sure you want to delete this transaction?':'আপনি কি নিশ্চিত এই ট্রানজেকশন ডিলিট করতে?')) {
        return;
    }

    var meterData = getActiveMeterData();
    if (!meterData) {
        showToast(L==='en'?'Meter data not found':'মিটার ডাটা পাওয়া যায়নি', 'error');
        return;
    }

    var transaction = null;
    var txs = meterData.transactions || [];
    var transactionIndex = -1;
    for (var i = 0; i < txs.length; i++) {
        if (String(txs[i].id) === String(transactionId)) {
            transaction = txs[i];
            transactionIndex = i;
            break;
        }
    }
    
    if (!transaction) {
        showToast(L==='en'?'Transaction not found':'ট্রানজেকশন পাওয়া যায়নি', 'error');
        return;
    }

    var baseBalance = getLedgerBaseBalance(txs, meterData);

    // ✅ ট্রানজেকশন রিমুভ করুন
    var transactions = [];
    for (var i = 0; i < txs.length; i++) {
        if (i !== transactionIndex) {
            transactions.push(JSON.parse(JSON.stringify(txs[i])));
        }
    }

    var ledger = recalculateMeterLedger(transactions, baseBalance);
    var newBalance = ledger.currentBalance;

    // ✅ মিটার ডাটা আপডেট করুন
    var updatedData = {
        transactions: ledger.transactions,
        currentBalance: newBalance,
        totalRecharge: ledger.totalRecharge,
        totalExpended: ledger.totalExpended,
        meterInfo: meterData.meterInfo,
        monthlyRecharges: meterData.monthlyRecharges || [],
        lastDemandChargeMonth: meterData.lastDemandChargeMonth || "",
        initialBalance: baseBalance,
        lastUpdated: new Date().toISOString()
    };

    updateActiveMeterData(updatedData);
    
    // ✅ ক্লাউডে সেভ করুন
    if (typeof syncAllToCloud === 'function') {
        syncAllToCloud();
    }
    
    showTransactions();
    showToast(
        L==='en' 
            ? '✅ Transaction deleted. Balance: ৳' + newBalance.toFixed(2) 
            : '✅ ট্রানজেকশন ডিলিট করা হয়েছে। ব্যালেন্স: ৳' + newBalance.toFixed(2), 
        'success'
    );
}

// ==================== CALCULATE TOTALS ====================
function calculateTotals(transactions) {
    var totalRecharge = 0;
    var totalExpense = 0;
    
    for (var i = 0; i < transactions.length; i++) {
        var t = transactions[i];
        if (t.type === 'recharge') {
            totalRecharge += t.amount || 0;
        } else if (t.type === 'electricity_bill' || t.type === 'bill') {
            totalExpense += t.amount || 0;
        }
    }
    
    return {
        totalRecharge: round2(totalRecharge),
        totalExpense: round2(totalExpense)
    };
}

// ==================== RECALCULATE BALANCE (শুধু রিচার্জের জন্য) ====================
function recalculateBalance() {
    var meterData = getActiveMeterData();
    if (!meterData) return;
    
    var transactions = meterData.transactions || [];
    var activeMeter = (APP.meters || []).find(function(m) { return m.id === APP.activeMeterId; });
    var vatRate = APP.settings.vatRate || 5;
    var rebateRate = (activeMeter && activeMeter.rebateRate !== undefined && activeMeter.rebateRate !== '')
        ? Number(activeMeter.rebateRate)
        : ((APP.settings.rebateRate && Math.abs(APP.settings.rebateRate - 0.85) >= 0.005 && Math.abs(APP.settings.rebateRate - 0.6) >= 0.005) ? APP.settings.rebateRate : 1);
    var demandCharge = (activeMeter && activeMeter.demandCharge !== undefined && activeMeter.demandCharge !== '')
        ? Number(activeMeter.demandCharge)
        : (APP.settings.demandCharge || 210);
    var meterRentCharge = (activeMeter && activeMeter.meterRent !== undefined && activeMeter.meterRent !== '')
        ? Number(activeMeter.meterRent)
        : 0;
    
    // Sort transactions by date (oldest first)
    var sorted = transactions.slice().sort(function(a, b) {
        var da = new Date(a.date || a.timestamp);
        var db = new Date(b.date || b.timestamp);
        return da - db;
    });
    
    if (sorted.length === 0) {
        meterData.currentBalance = 0;
        meterData.totalRecharge = 0;
        meterData.totalExpended = 0;
        updateActiveMeterData(meterData);
        return;
    }
    
    // Track which months already had demand charge
    var monthlyDC = {};
    
    // Get initial balance
    var initialBalance = meterData.initialBalance;
    if (initialBalance === undefined || initialBalance === null) {
        initialBalance = 0;
    }
    
    // Recalculate from scratch using initialBalance
    var balance = initialBalance;
    var totalRechargeAmount = 0;
    var totalExpenseAmount = 0;
    
    for (var i = 0; i < sorted.length; i++) {
        var t = sorted[i];
        if (t.type === 'recharge') {
            var d = new Date(t.date || t.timestamp);
            if (Number.isNaN(d.getTime())) continue;
            var monthKey = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
            
            var dcAmount = 0;
            if (!monthlyDC[monthKey]) {
                dcAmount = demandCharge;
                monthlyDC[monthKey] = true;
                t.isFirstOfMonth = true;
            } else {
                t.isFirstOfMonth = false;
            }
            
            // NBR / Utility standard: VAT is included in gross vending amount
            var vatDeduction = Math.round((t.amount * vatRate / (100 + vatRate)) * 100) / 100;
            // DESCO Prepaid standard: Rebate is calculated on net energy amount after VAT & Demand Charge
            var afterVat = Math.max(0, t.amount - vatDeduction - dcAmount);
            var rebateDeduction = Math.round((afterVat * rebateRate / (100 + rebateRate)) * 100) / 100;
            
            var netAmount = Math.round((t.amount - dcAmount - vatDeduction + rebateDeduction) * 100) / 100;
            t.netCredit = netAmount;
            t.deductions = { demandCharge: dcAmount, vat: vatDeduction, rebate: rebateDeduction, netAmount: netAmount };
            
            balance += netAmount;
            totalRechargeAmount += t.amount;
            t.balanceAfter = Math.round(balance * 100) / 100;
            
        } else if (t.type === 'electricity_bill' || t.type === 'bill') {
            balance -= t.amount;
            totalExpenseAmount += t.amount;
            t.balanceAfter = balance;
        }
    }
    
    // Save to meterData
    meterData.initialBalance = initialBalance;
    meterData.currentBalance = Math.max(0, balance);
    meterData.totalRecharge = totalRechargeAmount;
    meterData.totalExpended = totalExpenseAmount;
    
    updateActiveMeterData(meterData);
}

// ==================== ADD MONTHLY RECHARGE ====================
function addMonthlyRecharge() {
    var L = APP.language || 'bn';
    
    if (!APP.activeMeterId) {
        showToast(L === 'en' ? 'Please add a meter first' : 'প্রথমে একটি মিটার যোগ করুন', 'warning');
        navigateTo('meters');
        return;
    }

    var amount = Number.parseFloat(document.getElementById('quickRechargeAmount').value);
    var date = document.getElementById('quickRechargeDate').value;

    if (!amount || amount <= 0) {
        document.getElementById('quickRechargeStatus').innerHTML = '❌ ' + (L === 'en' ? 'Please enter a valid amount!' : 'দয়া করে সঠিক টাকার পরিমাণ দিন!');
        document.getElementById('quickRechargeStatus').style.color = 'red';
        return;
    }
    if (!date) {
        document.getElementById('quickRechargeStatus').innerHTML = '❌ ' + (L === 'en' ? 'Please select a date!' : 'দয়া করে তারিখ নির্বাচন করুন!');
        document.getElementById('quickRechargeStatus').style.color = 'red';
        return;
    }

    var meterData = getActiveMeterData();
    if (!meterData) {
        showToast(L === 'en' ? 'Meter data not found' : 'মিটার ডাটা পাওয়া যায়নি', 'error');
        return;
    }

    var currentBalance = meterData.currentBalance || 0;
    var totalRecharge = meterData.totalRecharge || 0;
    var transactions = meterData.transactions ? JSON.parse(JSON.stringify(meterData.transactions)) : [];

    var activeMeter = (APP.meters || []).find(function(m) { return m.id === APP.activeMeterId; });
    var vatRate = APP.settings.vatRate || 5;
    var rebateRate = (activeMeter && activeMeter.rebateRate !== undefined && activeMeter.rebateRate !== '')
        ? Number(activeMeter.rebateRate)
        : ((APP.settings.rebateRate && Math.abs(APP.settings.rebateRate - 0.85) >= 0.005 && Math.abs(APP.settings.rebateRate - 0.6) >= 0.005) ? APP.settings.rebateRate : 1);
    var demandCharge = (activeMeter && activeMeter.demandCharge !== undefined && activeMeter.demandCharge !== '')
        ? Number(activeMeter.demandCharge)
        : (APP.settings.demandCharge || 210);
    var meterRentCharge = (activeMeter && activeMeter.meterRent !== undefined && activeMeter.meterRent !== '')
        ? Number(activeMeter.meterRent)
        : 0;

    var d = new Date(date);
    var monthKey = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    var hasDemandChargeThisMonth = false;
    for (var i = 0; i < transactions.length; i++) {
        var t = transactions[i];
        if (t.type !== 'recharge') continue;
        var td = typeof parseTxDate === 'function' ? parseTxDate(t.date || t.timestamp) : new Date(t.date || t.timestamp);
        if (!td || Number.isNaN(td.getTime())) continue;
        var tk = td.getFullYear() + '-' + String(td.getMonth() + 1).padStart(2, '0');
        if (tk === monthKey && t.isFirstOfMonth === true) {
            hasDemandChargeThisMonth = true;
            break;
        }
    }

    var dcAmount = 0;
    var mrAmount = 0;
    if (!hasDemandChargeThisMonth) {
        dcAmount = demandCharge;
        mrAmount = meterRentCharge;
    }
    
    // NBR / Utility standard: VAT is included in gross vending amount
    var vatDeduction = Math.round((amount * vatRate / (100 + vatRate)) * 100) / 100;
    // Prepaid standard: Rebate is calculated on net energy amount after VAT, Demand Charge & Meter Rent
    var afterVat = Math.max(0, amount - vatDeduction - dcAmount - mrAmount);
    var rebateDeduction = Math.round((afterVat * rebateRate / (100 + rebateRate)) * 100) / 100;
    var netAmount = Math.round((amount - dcAmount - mrAmount - vatDeduction + rebateDeduction) * 100) / 100;

    // If user pasted an exact DESCO / WZPDCL SMS matching this amount, use the SMS values directly
    if (window._parsedDescoSms && Math.abs(round2(window._parsedDescoSms.amount) - round2(amount)) < 0.005) {
        dcAmount = window._parsedDescoSms.demandCharge;
        mrAmount = window._parsedDescoSms.meterRent || 0;
        vatDeduction = window._parsedDescoSms.vat;
        rebateDeduction = window._parsedDescoSms.rebate;
        netAmount = window._parsedDescoSms.netAmount;
        window._parsedDescoSms = null;
    }
    var balanceAfter = Math.round((currentBalance + netAmount) * 100) / 100;
    totalRecharge = round2(totalRecharge + amount);

    var dateObj = typeof parseTxDate === 'function' ? parseTxDate(date) : new Date(date);
    var formattedDate = typeof formatAppDate === 'function' ? formatAppDate(dateObj) : dateObj.toLocaleDateString(L === 'en' ? 'en-US' : 'bn-BD');

    var descriptionParts = [];
    descriptionParts.push('💰 ' + (L === 'en' ? 'Monthly Recharge' : 'মাসিক রিচার্জ') + ' - ' + amount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা'));
    if (dcAmount > 0) {
        descriptionParts.push((L === 'en' ? 'Demand Charge' : 'ডিমান্ড চার্জ') + ': ' + dcAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা'));
    } else {
        descriptionParts.push((L === 'en' ? 'Demand Charge' : 'ডিমান্ড চার্জ') + ': 0.00 (Already deducted)');
    }
    if (mrAmount > 0) {
        descriptionParts.push((L === 'en' ? 'Meter Rent' : 'মিটার ভাড়া') + ': ' + mrAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা'));
    }
    descriptionParts.push((L === 'en' ? 'VAT' : 'ভ্যাট') + ': ' + vatDeduction.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা'));
    descriptionParts.push((L === 'en' ? 'Rebate' : 'রিবেট') + ': ' + rebateDeduction.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') + ' (' + (L === 'en' ? 'Discount' : 'ছাড়') + ')');
    descriptionParts.push((L === 'en' ? 'Net' : 'নেট') + ': ' + netAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা'));
    descriptionParts.push('📅 ' + formattedDate);

    var transaction = {
        id: 'recharge_' + Date.now().toString(),
        meterId: APP.activeMeterId,
        type: 'recharge',
        amount: amount,
        units: 0,
        balanceAfter: balanceAfter,
        date: date,
        isFirstOfMonth: !hasDemandChargeThisMonth,
        deductions: { demandCharge: dcAmount, meterRent: mrAmount, vat: vatDeduction, rebate: rebateDeduction, netAmount: netAmount },
        description: descriptionParts.join(' | '),
        timestamp: new Date().toISOString()
    };

    transactions.push(transaction);

    var updatedData = {
        transactions: transactions,
        currentBalance: balanceAfter,
        totalRecharge: totalRecharge,
        totalExpended: meterData.totalExpended || 0,
        meterInfo: meterData.meterInfo,
        monthlyRecharges: meterData.monthlyRecharges || [],
        lastDemandChargeMonth: meterData.lastDemandChargeMonth || "",
        initialBalance: meterData.initialBalance || 0,
        lastUpdated: new Date().toISOString()
    };

    updateActiveMeterData(updatedData);
    
    document.getElementById('quickRechargeAmount').value = '';
    var detailsHtml = '✅ ' + (L === 'en' ? 'Recharge' : 'রিচার্জ') + ': ' + amount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') +
        (dcAmount > 0 ? '<br>⚡ ' + (L === 'en' ? 'Demand Charge' : 'ডিমান্ড চার্জ') + ': ' + dcAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') : '') +
        (mrAmount > 0 ? '<br>🏠 ' + (L === 'en' ? 'Meter Rent' : 'মিটার ভাড়া') + ': ' + mrAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') : '') +
        '<br>🧾 ' + (L === 'en' ? 'VAT' : 'ভ্যাট') + ': ' + vatDeduction.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') +
        '<br>💰 ' + (L === 'en' ? 'Rebate' : 'রিবেট') + ': ' + rebateDeduction.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') +
        '<br>📊 ' + (L === 'en' ? 'Net' : 'নেট') + ': ' + netAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') +
        '<br>📅 ' + (L === 'en' ? 'New Balance' : 'নতুন ব্যালেন্স') + ': ' + balanceAfter.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা');
    
    document.getElementById('quickRechargeStatus').innerHTML = detailsHtml;
    document.getElementById('quickRechargeStatus').style.color = '#2e7d32';
    
    logActivity('recharge', (L === 'en' ? 'Monthly Recharge: ৳' : 'মাসিক রিচার্জ: ৳') + amount.toFixed(2) + ' | ' + (L === 'en' ? 'Net' : 'নেট') + ': ৳' + netAmount.toFixed(2) + ' | ' + (L === 'en' ? 'Balance after' : 'ব্যালেন্স পর') + ': ৳' + balanceAfter.toFixed(2));
    
    checkBadges();
    
    if (typeof syncAllToCloud === 'function') {
        syncAllToCloud();
    }
    
    showToast((L === 'en' ? '✅ Recharge added: ' : '✅ রিচার্জ হয়েছে: ') + amount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') + ', ' + (L === 'en' ? 'Net' : 'নেট') + ': ' + netAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা'), 'success');
    
    showTransactions();
}

// ==================== QUICK BALANCE UPDATE ====================
function updateBalance() {
    var L = APP.language || 'bn';
    
    if (!APP.activeMeterId) {
        showToast(L === 'en' ? 'Please add a meter first' : 'প্রথমে একটি মিটার যোগ করুন', 'warning');
        navigateTo('meters');
        return;
    }

    var rawAmount = document.getElementById('quickBalanceAmount').value.trim();
    var amount = round2(Number.parseFloat(rawAmount.replace(/,/g, '')));
    var date = document.getElementById('quickBalanceDate').value;

    if (Number.isNaN(amount) || amount === undefined || amount === null || amount < 0) {
        document.getElementById('quickBalanceStatus').innerHTML = '❌ ' + (L === 'en' ? 'Please enter a valid balance!' : 'দয়া করে সঠিক ব্যালেন্স ইনপুট দিন!');
        document.getElementById('quickBalanceStatus').style.color = 'red';
        return;
    }
    if (!date) {
        document.getElementById('quickBalanceStatus').innerHTML = '❌ ' + (L === 'en' ? 'Please select a date!' : 'দয়া করে তারিখ নির্বাচন করুন!');
        document.getElementById('quickBalanceStatus').style.color = 'red';
        return;
    }

    var meterData = getActiveMeterData();
    if (!meterData) {
        showToast(L === 'en' ? 'Meter data not found' : 'মিটার ডাটা পাওয়া যায়নি', 'error');
        return;
    }

    var currentBalance = round2(meterData.currentBalance || 0);
    var transactions = meterData.transactions ? JSON.parse(JSON.stringify(meterData.transactions)) : [];

    var dateObj = typeof parseTxDate === 'function' ? parseTxDate(date) : new Date(date);
    var formattedDate = typeof formatAppDate === 'function' ? formatAppDate(dateObj) : dateObj.toLocaleDateString(L === 'en' ? 'en-US' : 'bn-BD');

    var diffAmount = round2(Math.abs(amount - currentBalance));
    var estimatedUnits = 0;
    
    // ✅ শুধু খরচ হলে ইউনিট ক্যালকুলেট করুন (স্ল্যাব ভিত্তিক)
    if (amount < currentBalance) {
        estimatedUnits = calculateUnitsFromAmount(amount, currentBalance, APP.activeMeterId, date);
        console.log('⚡ Estimated Units (Slab based):', estimatedUnits);
    }

    if (amount >= currentBalance) {
        // রিচার্জ - ইউনিট লাগবে না
        var rechargeAmount = diffAmount;
        var balanceAfter = amount;
        var description = '💰 ' + (L === 'en' ? 'Balance Update (Recharge)' : 'ব্যালেন্স আপডেট (রিচার্জ)') + 
            ' - ' + rechargeAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') + 
            ' - ' + (L === 'en' ? 'New Balance' : 'নতুন ব্যালেন্স') + ': ' + amount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') + 
            ' - ' + formattedDate;
        
        var transaction = {
            id: 'balance_update_' + Date.now().toString(),
            meterId: APP.activeMeterId,
            type: 'recharge',
            amount: rechargeAmount,
            units: 0,
            balanceAfter: balanceAfter,
            date: date,
            description: description,
            timestamp: new Date().toISOString()
        };
        transactions.push(transaction);
        
        var updatedData = {
            transactions: transactions,
            currentBalance: round2(amount),
            totalRecharge: round2((meterData.totalRecharge || 0) + rechargeAmount),
            totalExpended: round2(meterData.totalExpended || 0),
            meterInfo: meterData.meterInfo,
            monthlyRecharges: meterData.monthlyRecharges || [],
            lastDemandChargeMonth: meterData.lastDemandChargeMonth || "",
            initialBalance: meterData.initialBalance || 0,
            lastUpdated: new Date().toISOString()
        };
        updateActiveMeterData(updatedData);
        
    } else {
        // খরচ - ইউনিট, স্ল্যাব ও রেট বিস্তারিত
        var spentAmount = diffAmount;
        var balanceAfter = amount;
        
        var slabDetails = calculateSlabDetailsFromAmount(amount, currentBalance, APP.activeMeterId, date);
        estimatedUnits = slabDetails.totalUnits;
        var slabName = slabDetails.slabNames;
        var slabRate = slabDetails.rateTexts;
        
        var descParts = [];
        descParts.push('📊 ' + (L === 'en' ? 'Electricity Bill' : 'বিদ্যুৎ বিল') + ' - ' + spentAmount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা'));
        if (estimatedUnits > 0) {
            descParts.push('⚡ ' + (L === 'en' ? 'Units' : 'ইউনিট') + ': ' + estimatedUnits.toFixed(2) + ' kWh');
        }
        if (slabName) {
            descParts.push('🏷️ ' + (L === 'en' ? 'Slab' : 'স্ল্যাব') + ': ' + slabName);
        }
        if (slabRate) {
            descParts.push('💲 ' + (L === 'en' ? 'Rate' : 'রেট') + ': ' + slabRate);
        }
        descParts.push('💰 ' + (L === 'en' ? 'New Balance' : 'নতুন ব্যালেন্স') + ': ' + amount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা'));
        descParts.push('📅 ' + formattedDate);
        
        var description = descParts.join(' | ');
        
        var transaction = {
            id: 'balance_update_' + Date.now().toString(),
            meterId: APP.activeMeterId,
            type: 'electricity_bill',
            amount: spentAmount,
            units: estimatedUnits,
            slab: slabName,
            rate: slabRate,
            balanceAfter: balanceAfter,
            date: date,
            description: description,
            timestamp: new Date().toISOString()
        };
        transactions.push(transaction);
        
        var updatedData = {
            transactions: transactions,
            currentBalance: round2(amount),
            totalRecharge: round2(meterData.totalRecharge || 0),
            totalExpended: round2((meterData.totalExpended || 0) + spentAmount),
            meterInfo: meterData.meterInfo,
            monthlyRecharges: meterData.monthlyRecharges || [],
            lastDemandChargeMonth: meterData.lastDemandChargeMonth || "",
            initialBalance: meterData.initialBalance || 0,
            lastUpdated: new Date().toISOString()
        };
        updateActiveMeterData(updatedData);
    }

    document.getElementById('quickBalanceAmount').value = '';
    
    document.getElementById('quickBalanceStatus').innerHTML = '✅ ' + (L === 'en' ? 'Balance updated' : 'ব্যালেন্স আপডেট হয়েছে') + 
        ': ' + amount.toFixed(2) + ' ' + (L === 'en' ? 'Taka' : 'টাকা') + 
        ', ' + (L === 'en' ? 'Date' : 'তারিখ') + ': ' + formattedDate + 
        (estimatedUnits > 0 ? ' (Units: ' + estimatedUnits + ' kWh)' : '');
    document.getElementById('quickBalanceStatus').style.color = '#1565c0';
    
    var logType = amount >= currentBalance ? 'recharge' : 'bill';
    var logAction = amount >= currentBalance ? 
        (L === 'en' ? 'Balance Update (Recharge)' : 'ব্যালেন্স আপডেট (রিচার্জ)') : 
        (L === 'en' ? 'Balance Update (Expense)' : 'ব্যালেন্স আপডেট (খরচ)');
    logActivity(logType, logAction + ': ৳' + diffAmount.toFixed(2) + 
        ' - ' + (L === 'en' ? 'New Balance' : 'নতুন ব্যালেন্স') + ': ৳' + amount.toFixed(2) + 
        ' - ' + formattedDate + 
        (estimatedUnits > 0 ? ' (Units: ' + estimatedUnits + ' kWh)' : ''));
    
    checkBadges();
    
    if (typeof syncAllToCloud === 'function') {
        syncAllToCloud();
    }
    
    showToast('✅ ' + (L === 'en' ? 'Balance updated successfully' : 'ব্যালেন্স সফলভাবে আপডেট হয়েছে'), 'success');
    showTransactions();
}