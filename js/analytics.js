// ==================== CHECK CHART.JS ====================
function isChartJsLoaded() {
    return typeof Chart !== 'undefined';
}

// ==================== ANALYTICS ====================
function showAnalytics() {
    // Chart.js চেক করুন
    if (!isChartJsLoaded()) {
        console.warn('Chart.js not loaded! Trying to load from CDN...');
        loadChartJsFromCDN();
        return;
    }
    
    var L = APP.language;
    // Auto-resolve activeMeterId if meters exist
    if (!APP.activeMeterId && APP.meters && APP.meters.length > 0) {
        APP.activeMeterId = APP.meters[0].id;
    }
    if (!APP.activeMeterId || APP.meters.length === 0) {
        showToast(L === 'en' ? 'Please add a meter first' : 'প্রথমে একটি মিটার যোগ করুন', 'warning');
        navigateTo('meters');
        return;
    }

    var meterData = getActiveMeterData();
    var transactions = meterData.transactions || [];
    var summary = getMonthlySummary(APP.activeMeterId);
    var keys = Object.keys(summary);

    var totalRecharge = meterData.totalRecharge || 0;
    var totalExpense = meterData.totalExpended || 0;
    var currentBalance = meterData.currentBalance || 0;
    var monthCount = keys.length || 1;
    var avgRecharge = totalRecharge / monthCount;
    var avgExpense = totalExpense / monthCount;

    // Get last 6 months for trend
    var last6Months = keys.slice(-6);
    var trendLabels = [];
    var trendRecharge = [];
    var trendExpense = [];
    var trendBalance = [];
    var trendUnits = [];

    last6Months.forEach(function(key) {
        var m = summary[key];
        if (m) {
            trendLabels.push(m.displayMonth || key);
            trendRecharge.push(m.recharge || 0);
            trendExpense.push(m.bill || 0);
            trendBalance.push(m.endBalance !== undefined ? m.endBalance : (m.balance !== undefined ? m.balance : (m.recharge - m.bill)));
            trendUnits.push(m.units || 0);
        }
    });

    if (trendLabels.length === 0) {
        var months = L === 'en' ? 
            ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] : 
            ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন'];
        trendLabels = months;
        trendRecharge = [0, 0, 0, 0, 0, 0];
        trendExpense = [0, 0, 0, 0, 0, 0];
        trendUnits = [0, 0, 0, 0, 0, 0];
    }

    // Get yearly data
    var yearlyData = {};
    keys.forEach(function(key) {
        var m = summary[key];
        if (m) {
            var year = m.displayMonth ? m.displayMonth.split(' ').pop() : '2024';
            if (!yearlyData[year]) {
                yearlyData[year] = { recharge: 0, expense: 0, units: 0, count: 0 };
            }
            yearlyData[year].recharge += m.recharge || 0;
            yearlyData[year].expense += m.bill || 0;
            yearlyData[year].units += m.units || 0;
            yearlyData[year].count++;
        }
    });

    var yearLabels = Object.keys(yearlyData);
    var yearExpense = yearLabels.map(function(y) { return yearlyData[y].expense || 0; });

    if (yearLabels.length === 0) {
        yearLabels = ['2024', '2025', '2026'];
        yearExpense = [0, 0, 0];
    }

    // Cost breakdown
    var rechargeTotal = 0,
        netRechargeTotal = 0,
        expenseTotal = 0,
        demandTotal = 0,
        vatTotal = 0,
        rebateTotal = 0;

    transactions.forEach(function(t) {
        if (t.type === 'recharge' || t.deductions) {
            rechargeTotal += (Number(t.amount) || 0);
            if (t.deductions) {
                netRechargeTotal += (Number(t.deductions.netAmount) || 0);
                demandTotal += (Number(t.deductions.demandCharge) || 0);
                vatTotal += (Number(t.deductions.vat) || 0);
                rebateTotal += (Number(t.deductions.rebate) || 0);
            } else {
                netRechargeTotal += (Number(t.amount) || 0);
            }
        } else if (t.type === 'electricity_bill' || t.type === 'bill') {
            expenseTotal += (Number(t.amount) || 0);
        }
    });

    var hasData = transactions.length > 0;
    var taka = '৳';

    // Same-period Month-to-Month Comparison (Days 1..today of current month vs previous month)
    var nowDt = new Date();
    var curY = nowDt.getFullYear();
    var curM = nowDt.getMonth();
    var todayDay = nowDt.getDate();
    var prevMDate = new Date(curY, curM - 1, 1);
    var prevY = prevMDate.getFullYear();
    var prevM = prevMDate.getMonth();

    var curPeriodExp = 0, curPeriodKwh = 0, prevPeriodExp = 0, prevPeriodKwh = 0;
    var weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
    var weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
    var dailyMonthKeyMap = {};

    transactions.forEach(function(t) {
        if (t.type !== 'electricity_bill' && t.type !== 'bill') return;
        var d = typeof parseTxDate === 'function' ? parseTxDate(t.date || t.timestamp) : new Date(t.date || t.timestamp);
        if (!d || Number.isNaN(d.getTime())) return;
        var amt = Number(t.amount) || 0;
        var u = Number(t.units) || 0;
        var y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
        var mk = y + '-' + String(m + 1).padStart(2, '0');
        dailyMonthKeyMap[mk] = true;

        if (day <= todayDay) {
            if (y === curY && m === curM) {
                curPeriodExp += amt;
                curPeriodKwh += u;
            } else if (y === prevY && m === prevM) {
                prevPeriodExp += amt;
                prevPeriodKwh += u;
            }
        }
        var wd = d.getDay();
        weekdayTotals[wd] += amt;
        weekdayCounts[wd] += 1;
    });

    var dailyMonthKeys = Object.keys(dailyMonthKeyMap).sort(function(a, b) { return b.localeCompare(a); });
    var curMonthKeyNow = curY + '-' + String(curM + 1).padStart(2, '0');
    if (dailyMonthKeys.indexOf(curMonthKeyNow) === -1) {
        dailyMonthKeys.unshift(curMonthKeyNow);
    }
    var selectedDailyMonthKey = dailyMonthKeys.find(function(k) { return dailyMonthKeyMap[k]; }) || curMonthKeyNow;
    var mFullEn = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var mFullBn = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
    function formatMonthKeyLabel(mk) {
        var parts = String(mk).split('-');
        var yr = parts[0] || '';
        var mi = Math.max(0, Math.min(11, (Number(parts[1]) || 1) - 1));
        if (L === 'en') return mFullEn[mi] + ' ' + yr;
        var bnYr = typeof formatToBengaliNumerals === 'function' ? formatToBengaliNumerals(yr) : yr;
        return mFullBn[mi] + ' ' + bnYr;
    }

    var expDiffPct = prevPeriodExp > 0 ? (((curPeriodExp - prevPeriodExp) / prevPeriodExp) * 100) : null;
    var kwhDiffPct = prevPeriodKwh > 0 ? (((curPeriodKwh - prevPeriodKwh) / prevPeriodKwh) * 100) : null;
    var mNamesEn = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var mNamesBn = ['জানু','ফেব্রু','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টে','অক্টো','নভে','ডিসে'];
    var curPeriodLabel = '1-' + todayDay + ' ' + (L === 'en' ? mNamesEn[curM] : mNamesBn[curM]);
    var prevPeriodLabel = '1-' + todayDay + ' ' + (L === 'en' ? mNamesEn[prevM] : mNamesBn[prevM]);

    var wdNamesEn = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    var wdNamesBn = ['রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র','শনি'];
    var weekdayAvgs = weekdayTotals.map(function(tot, idx) {
        return weekdayCounts[idx] > 0 ? (tot / weekdayCounts[idx]) : 0;
    });
    var maxWdAvg = Math.max.apply(null, weekdayAvgs) || 1;
    var peakWdIdx = 0;
    for (var wi = 1; wi < 7; wi++) {
        if (weekdayAvgs[wi] > weekdayAvgs[peakWdIdx]) peakWdIdx = wi;
    }
    var peakWdName = L === 'en' ? wdNamesEn[peakWdIdx] : wdNamesBn[peakWdIdx];

    document.getElementById('pageContent').innerHTML = `
        <!-- TOP HEADER -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px 25px; border-radius: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
            <div style="display: flex; align-items: center; gap: 15px;">
                <span style="font-size: 32px;">📊</span>
                <div>
                    <h2 style="color: white; margin: 0; font-size: 22px;">${L === 'en' ? 'Analytics Dashboard' : 'এনালিটিক্স ড্যাশবোর্ড'}</h2>
                    <p style="color: rgba(255,255,255,0.8); margin: 0; font-size: 13px;">${L === 'en' ? 'Real-time data analysis' : 'রিয়েল-টাইম ডেটা বিশ্লেষণ'}</p>
                </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
                <span style="background: rgba(255,255,255,0.2); color: white; padding: 5px 15px; border-radius: 20px; font-size: 13px;">⚡ ${L === 'en' ? 'Live' : 'লাইভ'}</span>
                <button class="btn" style="background: white; color: #667eea; padding: 8px 18px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;" onclick="exportAnalytics()">📥 ${L === 'en' ? 'Export Excel' : 'এক্সপোর্ট এক্সেল'}</button>
            </div>
        </div>

        ${!hasData ? `
        <div style="text-align: center; padding: 40px; background: white; border-radius: 16px; margin-bottom: 20px;">
            <span style="font-size: 48px;">📭</span>
            <h3 style="color: #2d3748; margin: 15px 0 10px;">${L === 'en' ? 'No Data Available' : 'কোন ডাটা নেই'}</h3>
            <p style="color: #718096;">${L === 'en' ? 'Add some transactions to see analytics' : 'এনালিটিক্স দেখতে ট্রানজেকশন যোগ করুন'}</p>
            <button class="btn" onclick="navigateTo('transactions')" style="margin-top: 10px;">${L === 'en' ? 'Add Transaction' : 'ট্রানজেকশন যোগ করুন'}</button>
        </div>
        ` : `
        <!-- 4 COLUMN STATS GRID -->
        <div class="analytics-stats-grid">
            <div style="background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 14px; padding: 20px; color: white; text-align: center;">
                <div style="font-size: 12px; opacity: 0.8;">${L === 'en' ? 'Avg Monthly Recharge' : 'গড় মাসিক রিচার্জ'}</div>
                <div style="font-size: 28px; font-weight: 700; margin: 5px 0;">${taka} ${avgRecharge.toFixed(2)}</div>
                <div style="font-size: 11px; opacity: 0.7;">${L === 'en' ? 'Based on ' + monthCount + ' months' : monthCount + ' মাসের ভিত্তিতে'}</div>
            </div>
            <div style="background: linear-gradient(135deg, #f093fb, #f5576c); border-radius: 14px; padding: 20px; color: white; text-align: center;">
                <div style="font-size: 12px; opacity: 0.8;">${L === 'en' ? 'Avg Monthly Expense' : 'গড় মাসিক খরচ'}</div>
                <div style="font-size: 28px; font-weight: 700; margin: 5px 0;">${taka} ${avgExpense.toFixed(2)}</div>
                <div style="font-size: 11px; opacity: 0.7;">${L === 'en' ? 'Based on ' + monthCount + ' months' : monthCount + ' মাসের ভিত্তিতে'}</div>
            </div>
            <div style="background: linear-gradient(135deg, #4facfe, #00f2fe); border-radius: 14px; padding: 20px; color: white; text-align: center;">
                <div style="font-size: 12px; opacity: 0.8;">${L === 'en' ? 'Total Months' : 'মোট মাস'}</div>
                <div style="font-size: 28px; font-weight: 700; margin: 5px 0;">${monthCount}</div>
                <div style="font-size: 11px; opacity: 0.7;">${L === 'en' ? 'Data period' : 'ডাটা পিরিয়ড'}</div>
            </div>
            <div style="background: linear-gradient(135deg, #43e97b, #38f9d7); border-radius: 14px; padding: 20px; color: #1a1a2e; text-align: center;">
                <div style="font-size: 12px; opacity: 0.8;">${L === 'en' ? 'Current Balance' : 'বর্তমান ব্যালেন্স'}</div>
                <div style="font-size: 28px; font-weight: 700; margin: 5px 0;">${taka} ${currentBalance.toFixed(2)}</div>
                <div style="font-size: 11px; opacity: 0.7;">${L === 'en' ? 'Available balance' : 'উপলব্ধ ব্যালেন্স'}</div>
            </div>
        </div>

        <!-- 2x2 GRID FOR CHARTS -->
        <div class="analytics-charts-2col">

            <!-- ROW 1 COL 1: MONTHLY TREND -->
            <div style="background: white; border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-top: 4px solid #667eea;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                    <span style="font-size: 24px;">📈</span>
                    <div>
                        <div style="font-weight: 700; font-size: 16px; color: #2d3748;">${L === 'en' ? 'Monthly Trend' : 'মাসিক ট্রেন্ড'}</div>
                        <div style="font-size: 11px; color: #888;">${L === 'en' ? 'Last 6 months' : 'সর্বশেষ ৬ মাস'}</div>
                    </div>
                </div>
                <div style="height: 220px; width: 100%;">
                    <canvas id="monthlyTrendChart" style="width: 100% !important; height: 100% !important;"></canvas>
                </div>
            </div>

            <!-- ROW 1 COL 2: YEARLY COMPARISON -->
            <div style="background: white; border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-top: 4px solid #f5576c;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                    <span style="font-size: 24px;">📊</span>
                    <div>
                        <div style="font-weight: 700; font-size: 16px; color: #2d3748;">${L === 'en' ? 'Yearly Overview' : 'বার্ষিক ওভারভিউ'}</div>
                        <div style="font-size: 11px; color: #888;">${L === 'en' ? 'Year by year' : 'বছর ভিত্তিক'}</div>
                    </div>
                </div>
                <div style="height: 220px; width: 100%;">
                    <canvas id="yearlyChart" style="width: 100% !important; height: 100% !important;"></canvas>
                </div>
            </div>

            <!-- ROW 2 COL 1: COST BREAKDOWN -->
            <div style="background: white; border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-top: 4px solid #43e97b;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                    <span style="font-size: 24px;">💰</span>
                    <div>
                        <div style="font-weight: 700; font-size: 16px; color: #2d3748;">${L === 'en' ? 'Cost Breakdown' : 'খরচ বিশ্লেষণ'}</div>
                        <div style="font-size: 11px; color: #888;">${L === 'en' ? 'All time' : 'সর্বমোট'}</div>
                    </div>
                </div>
                <div style="height: 220px; width: 100%;">
                    <canvas id="costChart" style="width: 100% !important; height: 100% !important;"></canvas>
                </div>
            </div>

            <!-- ROW 2 COL 2: MONTHLY OVERVIEW -->
            <div style="background: white; border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-top: 4px solid #4facfe;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                    <span style="font-size: 24px;">📋</span>
                    <div>
                        <div style="font-weight: 700; font-size: 16px; color: #2d3748;">${L === 'en' ? 'Monthly Stats' : 'মাসিক পরিসংখ্যান'}</div>
                        <div style="font-size: 11px; color: #888;">${L === 'en' ? 'Last 6 months' : 'সর্বশেষ ৬ মাস'}</div>
                    </div>
                </div>
                <div style="max-height: 200px; overflow-y: auto; font-size: 13px;">
                    ${trendLabels.map(function(label, i) {
                        var recharge = trendRecharge[i] || 0;
                        var expense = trendExpense[i] || 0;
                        var balance = trendBalance[i] !== undefined ? trendBalance[i] : (recharge - expense);
                        return `
                            <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f0f0f0;">
                                <span style="font-weight: 500;">${label}</span>
                                <div style="display: flex; gap: 12px;">
                                    <span style="color: #27ae60;">+${taka}${recharge.toFixed(2)}</span>
                                    <span style="color: #e74c3c;">-${taka}${expense.toFixed(2)}</span>
                                    <span style="font-weight: 600; color: #667eea;">${taka}${balance.toFixed(2)}</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #f0f0f0; display: flex; justify-content: space-between; font-size: 12px; background: #f7fafc; padding: 8px 12px; border-radius: 8px;">
                    <span style="font-weight: 600;">${L === 'en' ? 'Total' : 'মোট'}</span>
                    <span style="font-weight: 700;">${taka} ${totalRecharge.toFixed(2)}</span>
                    <span style="font-weight: 700; color: #e74c3c;">${taka} ${totalExpense.toFixed(2)}</span>
                    <span style="font-weight: 700; color: #667eea;">${taka} ${currentBalance.toFixed(2)}</span>
                </div>
            </div>

        </div>

        <!-- SMART COMPARISON & WEEKDAY INSIGHTS ROW -->
        <div class="analytics-charts-2col" style="margin-top: 20px;">
            <!-- Same-Period Month-to-Month Comparison -->
            <div style="background: white; border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-top: 4px solid #8b5cf6;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 22px;">⚖️</span>
                        <div>
                            <div style="font-weight: 700; font-size: 15px; color: #2d3748;">${L === 'en' ? 'Month-to-Month Comparison' : 'গত মাস বনাম চলতি মাস'}</div>
                            <div style="font-size: 11px; color: #888;">${prevPeriodLabel} vs ${curPeriodLabel}</div>
                        </div>
                    </div>
                    ${expDiffPct !== null ? `<span style="font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: ${expDiffPct > 0 ? '#fee2e2' : '#dcfce7'}; color: ${expDiffPct > 0 ? '#dc2626' : '#16a34a'};">${expDiffPct > 0 ? '▲ +' : '▼ '}${expDiffPct.toFixed(1)}%</span>` : ''}
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                    <div style="background: #f8fafc; border-radius: 10px; padding: 12px; border: 1px solid #e2e8f0;">
                        <div style="font-size: 11px; color: #64748b; font-weight: 600;">${prevPeriodLabel}</div>
                        <div style="font-size: 17px; font-weight: 700; color: #334155; margin-top: 4px;">${taka} ${prevPeriodExp.toFixed(2)}</div>
                        <div style="font-size: 12px; color: #6366f1; font-weight: 600;">${prevPeriodKwh.toFixed(2)} kWh</div>
                    </div>
                    <div style="background: #f5f3ff; border-radius: 10px; padding: 12px; border: 1px solid #ddd6fe;">
                        <div style="font-size: 11px; color: #6d28d9; font-weight: 600;">${curPeriodLabel}</div>
                        <div style="font-size: 17px; font-weight: 700; color: #4c1d95; margin-top: 4px;">${taka} ${curPeriodExp.toFixed(2)}</div>
                        <div style="font-size: 12px; color: #7c3aed; font-weight: 600;">${curPeriodKwh.toFixed(2)} kWh ${kwhDiffPct !== null ? `(${kwhDiffPct > 0 ? '+' : ''}${kwhDiffPct.toFixed(1)}%)` : ''}</div>
                    </div>
                </div>
            </div>

            <!-- Day-of-Week Usage Insight -->
            <div style="background: white; border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-top: 4px solid #f59e0b;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 22px;">📅</span>
                        <div>
                            <div style="font-weight: 700; font-size: 15px; color: #2d3748;">${L === 'en' ? 'Day-of-Week Usage' : 'সপ্তাহের দিন অনুযায়ী ব্যবহার'}</div>
                            <div style="font-size: 11px; color: #888;">${L === 'en' ? 'Average daily bill by weekday' : 'বার অনুযায়ী দৈনিক গড় খরচ'}</div>
                        </div>
                    </div>
                    <span style="font-size: 11.5px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: #fef3c7; color: #b45309;">🔥 ${L === 'en' ? 'Peak:' : 'সর্বোচ্চ:'} ${peakWdName} (${taka}${weekdayAvgs[peakWdIdx].toFixed(0)})</span>
                </div>
                <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; align-items: end; height: 90px; padding-top: 10px;">
                    ${weekdayAvgs.map(function(avg, idx) {
                        var hPct = maxWdAvg > 0 ? Math.max(8, Math.round((avg / maxWdAvg) * 100)) : 8;
                        var isPeak = idx === peakWdIdx && avg > 0;
                        var wLabel = L === 'en' ? wdNamesEn[idx] : wdNamesBn[idx];
                        return `
                            <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; justify-content: flex-end;" title="${wLabel}: ${taka}${avg.toFixed(2)}">
                                <div style="font-size: 10px; font-weight: 600; color: ${isPeak ? '#d97706' : '#64748b'};">${avg > 0 ? avg.toFixed(0) : '-'}</div>
                                <div style="width: 100%; max-width: 24px; height: ${Math.max(6, Math.round(hPct * 0.55))}px; border-radius: 6px 6px 3px 3px; background: ${isPeak ? 'linear-gradient(180deg, #f59e0b, #d97706)' : 'linear-gradient(180deg, #818cf8, #6366f1)'}; opacity: ${avg > 0 ? 1 : 0.25};"></div>
                                <div style="font-size: 11px; font-weight: ${isPeak ? '700' : '500'}; color: ${isPeak ? '#b45309' : '#475569'};">${wLabel}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>

        <!-- MONTHLY DAILY EXPENSE ARCHIVE (MONTH-WISE) -->
        <div style="background: white; border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-top: 4px solid #7c3aed; margin-top: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 10px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 22px;">📈</span>
                    <div>
                        <div style="font-weight: 700; font-size: 16px; color: #2d3748;">${L === 'en' ? 'Monthly Daily Expense Summary' : 'মাসভিত্তিক দৈনিক খরচ সারাংশ'}</div>
                        <div style="font-size: 11px; color: #888;">${L === 'en' ? 'Day-by-day history of any month' : 'যেকোনো মাসের প্রতিদিনের খরচের গ্রাফ'}</div>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                    <div id="analyticsDailySummaryStats" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;"></div>
                    <select id="analyticsDailyMonthSelect" onchange="renderAnalyticsDailyExpenseChart(this.value)" style="padding: 6px 12px; border-radius: 8px; border: 1.5px solid #ddd6fe; background: #f5f3ff; color: #5b21b6; font-weight: 600; font-size: 13px; cursor: pointer; outline: none;">
                        ${dailyMonthKeys.map(function(mk) {
                            return `<option value="${mk}"${mk === selectedDailyMonthKey ? ' selected' : ''}>${formatMonthKeyLabel(mk)}</option>`;
                        }).join('')}
                    </select>
                </div>
            </div>
            <div style="width: 100%; overflow-x: auto;">
                <div style="height: 230px; min-width: 560px; width: 100%; position: relative;">
                    <canvas id="analyticsDailyExpenseChart" style="width: 100% !important; height: 100% !important;"></canvas>
                </div>
            </div>
        </div>

        <!-- BOTTOM STATS -->
        <div class="analytics-stats-grid-bottom">
            <div style="background: #f0faf0; border-radius: 12px; padding: 15px; text-align: center; border: 1px solid #d4edda;">
                <div style="font-size: 12px; color: #666;">${L === 'en' ? 'Total Recharge' : 'সর্বমোট রিচার্জ'}</div>
                <div style="font-size: 24px; font-weight: 700; color: #27ae60;">${taka} ${totalRecharge.toFixed(2)}</div>
            </div>
            <div style="background: #fce4ec; border-radius: 12px; padding: 15px; text-align: center; border: 1px solid #f8d7da;">
                <div style="font-size: 12px; color: #666;">${L === 'en' ? 'Total Expense' : 'সর্বমোট খরচ'}</div>
                <div style="font-size: 24px; font-weight: 700; color: #e74c3c;">${taka} ${totalExpense.toFixed(2)}</div>
            </div>
            <div style="background: #fff8e1; border-radius: 12px; padding: 15px; text-align: center; border: 1px solid #ffe082;">
                <div style="font-size: 12px; color: #666;">${L === 'en' ? 'Transactions' : 'মোট ট্রানজেকশন'}</div>
                <div style="font-size: 24px; font-weight: 700; color: #f39c12;">${transactions.length}</div>
            </div>
            <div style="background: #e3f2fd; border-radius: 12px; padding: 15px; text-align: center; border: 1px solid #bbdefb;">
                <div style="font-size: 12px; color: #666;">${L === 'en' ? 'Data Period' : 'ডাটা পিরিয়ড'}</div>
                <div style="font-size: 20px; font-weight: 700; color: #3498db;">${monthCount} ${L === 'en' ? 'months' : 'মাস'}</div>
            </div>
        </div>
        `}
    `;

    // ===== DRAW CHARTS (with delay and check) =====
    if (hasData) {
        setTimeout(function() {
            // Check if Chart.js is loaded
            if (typeof Chart === 'undefined') {
                console.warn('Chart.js not loaded, retrying...');
                setTimeout(function() {
                    drawAnalyticsCharts(trendLabels, trendRecharge, trendExpense, yearLabels, yearExpense, rechargeTotal, expenseTotal, demandTotal, vatTotal, rebateTotal);
                    renderAnalyticsDailyExpenseChart(selectedDailyMonthKey);
                }, 1000);
                return;
            }
            drawAnalyticsCharts(trendLabels, trendRecharge, trendExpense, yearLabels, yearExpense, rechargeTotal, expenseTotal, demandTotal, vatTotal, rebateTotal);
            renderAnalyticsDailyExpenseChart(selectedDailyMonthKey);
        }, 600);
    }
}

// ==================== DRAW ANALYTICS CHARTS ====================
function drawAnalyticsCharts(trendLabels, trendRecharge, trendExpense, yearLabels, yearExpense, rechargeTotal, expenseTotal, demandTotal, vatTotal, rebateTotal) {
    var L = (typeof APP !== 'undefined' && APP && APP.language) ? APP.language : 'bn';
    console.log('Drawing charts with L =', L);

    // ===== CHECK IF CHART.JS IS LOADED =====
    if (typeof Chart === 'undefined') {
        console.error('Chart.js is not loaded!');
        return;
    }

    // ===== HELPER: Destroy chart safely =====
    function destroyChart(chartInstance) {
        if (chartInstance && typeof chartInstance === 'object' && typeof chartInstance.destroy === 'function') {
            try {
                chartInstance.destroy();
                console.log('✅ Chart destroyed successfully');
            } catch(e) {
                console.warn('Chart destroy error:', e);
            }
        }
        return null;
    }

    // ===== CHART 1: Monthly Trend =====
    var ctx1 = document.getElementById('monthlyTrendChart');
    if (ctx1) {
        try {
            // Safely destroy existing chart
            if (window.monthlyTrendChart) {
                if (typeof window.monthlyTrendChart.destroy === 'function') {
                    window.monthlyTrendChart.destroy();
                }
                window.monthlyTrendChart = null;
            }
            
            window.monthlyTrendChart = new Chart(ctx1, {
                type: 'line',
                data: {
                    labels: trendLabels,
                    datasets: [{
                        label: 'রিচার্জ',
                        data: trendRecharge,
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102,126,234,0.1)',
                        tension: 0.3,
                        fill: true,
                        pointRadius: 4,
                        pointBackgroundColor: '#667eea'
                    }, {
                        label: 'খরচ',
                        data: trendExpense,
                        borderColor: '#f5576c',
                        backgroundColor: 'rgba(245,87,108,0.1)',
                        tension: 0.3,
                        fill: true,
                        pointRadius: 4,
                        pointBackgroundColor: '#f5576c'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { boxWidth: 12, padding: 10, font: { size: 10 } }
                        }
                    },
                    scales: {
                        y: { beginAtZero: true, ticks: { font: { size: 9 } } },
                        x: { ticks: { font: { size: 9 } } }
                    }
                }
            });
            console.log('✅ Monthly Trend Chart drawn');
        } catch(e) {
            console.error('Monthly Trend Chart error:', e);
            window.monthlyTrendChart = null;
        }
    }

    // ===== CHART 2: Yearly =====
    var ctx2 = document.getElementById('yearlyChart');
    if (ctx2) {
        try {
            // Safely destroy existing chart
            if (window.yearlyChart) {
                if (typeof window.yearlyChart.destroy === 'function') {
                    window.yearlyChart.destroy();
                }
                window.yearlyChart = null;
            }
            
            var colors = ['rgba(102,126,234,0.7)', 'rgba(245,87,108,0.7)', 'rgba(79,172,254,0.7)'];
            var borderColors = ['#667eea', '#f5576c', '#4facfe'];
            
            window.yearlyChart = new Chart(ctx2, {
                type: 'bar',
                data: {
                    labels: yearLabels,
                    datasets: [{
                        label: 'বার্ষিক খরচ',
                        data: yearExpense,
                        backgroundColor: colors.slice(0, yearLabels.length),
                        borderColor: borderColors.slice(0, yearLabels.length),
                        borderWidth: 1,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { boxWidth: 12, padding: 10, font: { size: 10 } }
                        }
                    },
                    scales: {
                        y: { beginAtZero: true, ticks: { font: { size: 9 } } },
                        x: { ticks: { font: { size: 9 } } }
                    }
                }
            });
            console.log('✅ Yearly Chart drawn');
        } catch(e) {
            console.error('Yearly Chart error:', e);
            window.yearlyChart = null;
        }
    }

    // ===== CHART 3: Cost Breakdown =====
    var ctx3 = document.getElementById('costChart');
    if (ctx3) {
        try {
            // Safely destroy existing chart
            if (window.costChart) {
                if (typeof window.costChart.destroy === 'function') {
                    window.costChart.destroy();
                }
                window.costChart = null;
            }
            
            var costLabels = [L === 'en' ? 'Electricity Bill' : 'বিদ্যুৎ বিল', L === 'en' ? 'Demand Charge' : 'ডিমান্ড চার্জ', L === 'en' ? 'VAT' : 'ভ্যাট'];
            var costData = [expenseTotal, demandTotal, vatTotal];
            var costColors = ['#e74c3c', '#f39c12', '#3498db'];
            if (rebateTotal > 0) {
                costLabels.push(L === 'en' ? 'Rebate (Credit)' : 'রিবেট (ছাড়)');
                costData.push(rebateTotal);
                costColors.push('#27ae60');
            }
            var hasCostData = costData.some(function(v) { return v > 0; });
            
            if (!hasCostData) {
                costLabels = ['কোন ডাটা নেই'];
                costData = [1];
                costColors = ['#cbd5e1'];
            }

            window.costChart = new Chart(ctx3, {
                type: 'doughnut',
                data: {
                    labels: costLabels,
                    datasets: [{
                        data: costData,
                        backgroundColor: costColors,
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { boxWidth: 12, padding: 10, font: { size: 10 } }
                        }
                    },
                    cutout: '60%'
                }
            });
            console.log('✅ Cost Chart drawn');
        } catch(e) {
            console.error('Cost Chart error:', e);
            window.costChart = null;
        }
    }
}

// ===== Chart.js CDN থেকে লোড করার ফাংশন =====
function loadChartJsFromCDN() {
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
    script.integrity = 'sha384-e6nUZLBkQ86NJ6TVVKAeSaK8jWa3NhkYWZFomE39AvDbQWeie9PlQqM3pmYW5d1g';
    script.crossOrigin = 'anonymous';
    script.onload = function() {
        console.log('✅ Chart.js loaded from CDN');
        showToast('Chart.js লোড হয়েছে!', 'success');
        showAnalytics();
    };
    script.onerror = function() {
        console.error('Failed to load Chart.js');
        showToast('Chart.js লোড করতে ব্যর্থ!', 'error');
    };
    document.head.appendChild(script);
}

// ==================== EXPORT ANALYTICS (EXCEL) ====================
function exportAnalytics() {
    var L = APP.language || 'bn';
    var meterData = (typeof getActiveMeterData === 'function') ? getActiveMeterData() : ((APP.activeMeterId && APP.metersData) ? APP.metersData[APP.activeMeterId] : null);
    var meter = (typeof getActiveMeter === 'function') ? getActiveMeter() : (APP.meters ? APP.meters.find(function(m) { return m.id === APP.activeMeterId; }) : null);
    var meterNo = meter ? (meter.meterNumber || meter.meterNo || 'meter') : 'meter';
    var transactions = (meterData && meterData.transactions) ? meterData.transactions : [];

    if (transactions.length === 0) {
        showToast(L === 'en' ? 'No analytics data to export' : 'এক্সপোর্ট করার মতো কোনো ডেটা নেই', 'warning');
        return;
    }

    if (typeof XLSX === 'undefined') {
        showToast(L === 'en' ? 'Excel library not ready. Printing instead...' : 'এক্সেল লাইব্রেরি প্রস্তুত নয়। প্রিন্ট করা হচ্ছে...', 'info');
        window.print();
        return;
    }

    try {
        var wb = XLSX.utils.book_new();

        // 1. Monthly Summary Sheet
        var monthlySummary = (typeof getMonthlySummary === 'function') ? getMonthlySummary(APP.activeMeterId) : {};
        var monthlyRows = Object.keys(monthlySummary).sort(function(a, b) { return a.localeCompare(b); }).reverse().map(function(k) {
            var m = monthlySummary[k];
            var row = {};
            row[L === 'en' ? 'Month' : 'মাস'] = m.displayMonth || k;
            row[L === 'en' ? 'Recharge (Taka)' : 'রিচার্জ (টাকা)'] = Number(m.recharge || 0).toFixed(2);
            row[L === 'en' ? 'Electricity Bill (Taka)' : 'বিদ্যুৎ বিল (টাকা)'] = Number(m.bill || 0).toFixed(2);
            row[L === 'en' ? 'End Balance (Taka)' : 'মাস শেষের ব্যালেন্স (টাকা)'] = Number(m.endBalance !== undefined ? m.endBalance : (m.recharge - m.bill)).toFixed(2);
            row[L === 'en' ? 'Units Used (kWh)' : 'ব্যবহৃত ইউনিট (kWh)'] = Number(m.units || 0).toFixed(2);
            return row;
        });
        
        if (monthlyRows.length > 0) {
            var wsMonthly = XLSX.utils.json_to_sheet(monthlyRows);
            XLSX.utils.book_append_sheet(wb, wsMonthly, L === 'en' ? 'Monthly Stats' : 'মাসিক পরিসংখ্যান');
        }

        // 2. Cost Breakdown Sheet
        var rechargeTotal = 0, netRechargeTotal = 0, demandTotal = 0, vatTotal = 0, rebateTotal = 0, billTotal = 0;
        transactions.forEach(function(t) {
            if (t.type === 'recharge' || t.deductions) {
                rechargeTotal += (Number(t.amount) || 0);
                if (t.deductions) {
                    netRechargeTotal += (Number(t.deductions.netAmount) || 0);
                    demandTotal += (Number(t.deductions.demandCharge) || 0);
                    vatTotal += (Number(t.deductions.vat) || 0);
                    rebateTotal += (Number(t.deductions.rebate) || 0);
                } else {
                    netRechargeTotal += (Number(t.amount) || 0);
                }
            } else if (t.type === 'electricity_bill' || t.type === 'bill') {
                billTotal += (Number(t.amount) || 0);
            }
        });

        var costRows = [
            { [L === 'en' ? 'Item' : 'বিবরণ']: (L === 'en' ? 'Total Electricity Energy Bill' : 'বিদ্যুৎ ব্যবহারের মূল বিল'), [L === 'en' ? 'Amount (Taka)' : 'পরিমাণ (টাকা)']: billTotal.toFixed(2) },
            { [L === 'en' ? 'Item' : 'বিবরণ']: (L === 'en' ? 'Total Demand Charge Deductions' : 'মোট ডিমান্ড চার্জ কর্তন'), [L === 'en' ? 'Amount (Taka)' : 'পরিমাণ (টাকা)']: demandTotal.toFixed(2) },
            { [L === 'en' ? 'Item' : 'বিবরণ']: (L === 'en' ? 'Total Govt VAT' : 'মোট সরকারি ভ্যাট'), [L === 'en' ? 'Amount (Taka)' : 'পরিমাণ (টাকা)']: vatTotal.toFixed(2) },
            { [L === 'en' ? 'Item' : 'বিবরণ']: (L === 'en' ? 'Total Prepaid Rebate Discount' : 'মোট প্রিপেইড রিবেট ছাড়'), [L === 'en' ? 'Amount (Taka)' : 'পরিমাণ (টাকা)']: rebateTotal.toFixed(2) },
            { [L === 'en' ? 'Item' : 'বিবরণ']: (L === 'en' ? 'Total Gross Recharge' : 'সর্বমোট মোট রিচার্জ'), [L === 'en' ? 'Amount (Taka)' : 'পরিমাণ (টাকা)']: rechargeTotal.toFixed(2) },
            { [L === 'en' ? 'Item' : 'বিবরণ']: (L === 'en' ? 'Total Net Recharge Usable' : 'ব্যবহারযোগ্য মোট রিচার্জ'), [L === 'en' ? 'Amount (Taka)' : 'পরিমাণ (টাকা)']: netRechargeTotal.toFixed(2) },
            { [L === 'en' ? 'Item' : 'বিবরণ']: (L === 'en' ? 'Current Meter Balance' : 'বর্তমান মিটার ব্যালেন্স'), [L === 'en' ? 'Amount (Taka)' : 'পরিমাণ (টাকা)']: Number(meterData.currentBalance || 0).toFixed(2) }
        ];
        var wsCost = XLSX.utils.json_to_sheet(costRows);
        XLSX.utils.book_append_sheet(wb, wsCost, L === 'en' ? 'Cost Breakdown' : 'খরচ বিশ্লেষণ');

        var fileName = (L === 'en' ? 'Analytics_' : 'এনালিটিক্স_') + meterNo + '_' + new Date().toISOString().split('T')[0] + '.xlsx';
        XLSX.writeFile(wb, fileName);
        showToast(L === 'en' ? '📊 Analytics exported to Excel successfully!' : '📊 এনালিটিক্স সফলভাবে এক্সেলে এক্সপোর্ট হয়েছে!', 'success');
    } catch(err) {
        console.error('Export error:', err);
        showToast(L === 'en' ? 'Failed to export analytics' : 'এনালিটিক্স এক্সপোর্ট করতে ব্যর্থ হয়েছে', 'error');
    }
}

// ==================== MONTHLY DAILY EXPENSE ARCHIVE CHART ====================
function renderAnalyticsDailyExpenseChart(monthKey) {
    if (typeof Chart === 'undefined') return;
    var canvas = document.getElementById('analyticsDailyExpenseChart');
    if (!canvas) return;

    var L = (typeof APP !== 'undefined' && APP && APP.language) ? APP.language : 'bn';
    var isEn = L === 'en';
    var meterData = typeof getActiveMeterData === 'function' ? getActiveMeterData() : null;
    var transactions = (meterData && Array.isArray(meterData.transactions)) ? meterData.transactions : [];

    var parts = String(monthKey || '').split('-');
    var now = new Date();
    var targetYear = Number(parts[0]) || now.getFullYear();
    var targetMonth = (Number(parts[1]) || (now.getMonth() + 1)) - 1;
    var isCurrentMonth = (targetYear === now.getFullYear() && targetMonth === now.getMonth());
    var maxDay = isCurrentMonth ? now.getDate() : new Date(targetYear, targetMonth + 1, 0).getDate();

    var monthNamesEn = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var monthNamesBn = ['জানু','ফেব্রু','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টে','অক্টো','নভে','ডিসে'];
    var mShort = isEn ? monthNamesEn[targetMonth] : monthNamesBn[targetMonth];

    function toBnDigits(num) {
        var bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
        return String(num).replace(/\d/g, function(d) { return bnDigits[d]; });
    }

    var dailyAmtMap = {};
    var dailyUnitMap = {};
    var totalAmt = 0;
    var totalUnits = 0;
    var activeDays = 0;

    transactions.forEach(function(t) {
        if (!t || (t.type !== 'bill' && t.type !== 'electricity_bill')) return;
        var d = typeof parseTxDate === 'function' ? parseTxDate(t.date || t.timestamp) : new Date(t.date || t.timestamp);
        if (!d || Number.isNaN(d.getTime())) return;
        if (d.getFullYear() !== targetYear || d.getMonth() !== targetMonth) return;
        var day = d.getDate();
        var amt = Number(t.amount) || 0;
        var u = Number(t.units) || 0;
        dailyAmtMap[day] = (dailyAmtMap[day] || 0) + amt;
        dailyUnitMap[day] = (dailyUnitMap[day] || 0) + u;
        totalAmt += amt;
        totalUnits += u;
    });

    var labels = [];
    var dataPoints = [];
    for (var dayNum = 1; dayNum <= maxDay; dayNum++) {
        var dayVal = Math.round((dailyAmtMap[dayNum] || 0) * 100) / 100;
        if (dayVal > 0) activeDays++;
        labels.push((isEn ? String(dayNum) : toBnDigits(dayNum)) + ' ' + mShort);
        dataPoints.push(dayVal);
    }

    var avgPerDay = activeDays > 0 ? (totalAmt / activeDays) : 0;
    var statsEl = document.getElementById('analyticsDailySummaryStats');
    if (statsEl) {
        statsEl.innerHTML = [
            '<span style="font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:#f5f3ff;color:#6d28d9;border:1px solid #ddd6fe;">' + (isEn ? 'Total:' : 'মোট:') + ' ৳ ' + totalAmt.toFixed(2) + '</span>',
            '<span style="font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:#eef2ff;color:#4338ca;border:1px solid #c7d2fe;">' + totalUnits.toFixed(2) + ' kWh</span>',
            '<span style="font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;">' + (isEn ? 'Avg/day:' : 'গড়/দিন:') + ' ৳ ' + avgPerDay.toFixed(2) + '</span>'
        ].join('');
    }

    if (window._analyticsDailyExpenseChart && typeof window._analyticsDailyExpenseChart.destroy === 'function') {
        try { window._analyticsDailyExpenseChart.destroy(); } catch (e) {}
    }

    var ctx = canvas.getContext('2d');
    var gradient = ctx.createLinearGradient(0, 0, 0, 210);
    gradient.addColorStop(0, 'rgba(124, 58, 237, 0.22)');
    gradient.addColorStop(1, 'rgba(124, 58, 237, 0.0)');

    var verticalDropLinePlugin = {
        id: 'analyticsVerticalDropLine',
        beforeDatasetsDraw: function(chart) {
            var meta = chart.getDatasetMeta(0);
            var yScale = chart.scales && chart.scales.y;
            if (!meta || !meta.data || !yScale) return;
            var c = chart.ctx;
            var baseY = yScale.getPixelForValue(0);
            c.save();
            for (var idx = 0; idx < meta.data.length; idx++) {
                var pt = meta.data[idx];
                if (!pt || pt.skip) continue;
                var rawVal = chart.data.datasets[0].data[idx];
                if (rawVal === null || rawVal === undefined || rawVal <= 0) continue;
                if (pt.y >= baseY - 2) continue;

                var grad = c.createLinearGradient(pt.x, pt.y, pt.x, baseY);
                grad.addColorStop(0, 'rgba(124, 58, 237, 0.42)');
                grad.addColorStop(1, 'rgba(124, 58, 237, 0.06)');

                c.beginPath();
                c.setLineDash([]);
                c.strokeStyle = 'rgba(124, 58, 237, 0.10)';
                c.lineWidth = 4;
                c.moveTo(pt.x, pt.y + 3);
                c.lineTo(pt.x, baseY);
                c.stroke();

                c.beginPath();
                c.setLineDash([3, 3]);
                c.strokeStyle = grad;
                c.lineWidth = 1.5;
                c.moveTo(pt.x, pt.y + 3);
                c.lineTo(pt.x, baseY);
                c.stroke();
            }
            c.restore();
        }
    };

    window._analyticsDailyExpenseChart = new Chart(ctx, {
        type: 'line',
        plugins: [verticalDropLinePlugin],
        data: {
            labels: labels,
            datasets: [{
                label: isEn ? 'Daily Expense' : 'দৈনিক খরচ',
                data: dataPoints,
                borderColor: '#7c3aed',
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                borderWidth: 2.5,
                pointBackgroundColor: '#ffffff',
                pointBorderColor: '#7c3aed',
                pointBorderWidth: 2,
                pointRadius: 3.5,
                pointHoverRadius: 5.5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            var dayIdx = context.dataIndex + 1;
                            var val = Number(context.parsed.y || 0).toFixed(2);
                            var unit = Number(dailyUnitMap[dayIdx] || 0).toFixed(2);
                            return (isEn ? 'Expense: ' : 'খরচ: ') + '৳ ' + val + ' (' + unit + ' kWh)';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        autoSkip: false,
                        maxRotation: 45,
                        minRotation: 0,
                        font: { size: 10.5 }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(148, 163, 184, 0.16)' },
                    ticks: { font: { size: 11 } }
                }
            }
        }
    });
}