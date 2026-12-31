// ==================== REPORTS ====================
var REPORT_MONTH_COLORS = {};

function initMonthColors(L) {
    REPORT_MONTH_COLORS = {};
    var monthsEn = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var monthsBn = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
    var colors = [
        { bg: '#2ecc71', grad1: '#27ae60', grad2: '#2ecc71' },
        { bg: '#87CEEB', grad1: '#5fa8d3', grad2: '#87CEEB' },
        { bg: '#f1c40f', grad1: '#d4a017', grad2: '#f1c40f' },
        { bg: '#DDA0DD', grad1: '#c77dff', grad2: '#DDA0DD' },
        { bg: '#2ecc71', grad1: '#1e8449', grad2: '#2ecc71' },
        { bg: '#87CEEB', grad1: '#4a90d9', grad2: '#87CEEB' },
        { bg: '#f1c40f', grad1: '#b7950b', grad2: '#f1c40f' },
        { bg: '#DDA0DD', grad1: '#bb6bd9', grad2: '#DDA0DD' },
        { bg: '#2ecc71', grad1: '#145a32', grad2: '#2ecc71' },
        { bg: '#87CEEB', grad1: '#2874a6', grad2: '#87CEEB' },
        { bg: '#f1c40f', grad1: '#9a7d0a', grad2: '#f1c40f' },
        { bg: '#DDA0DD', grad1: '#9b30ff', grad2: '#DDA0DD' }
    ];
    monthsEn.forEach(function(m, i) { REPORT_MONTH_COLORS[m] = colors[i]; });
    monthsBn.forEach(function(m, i) { REPORT_MONTH_COLORS[m] = colors[i]; });
}

function getMonthColor(displayMonth) {
    for (var month in REPORT_MONTH_COLORS) {
        if (displayMonth.indexOf(month) !== -1) return REPORT_MONTH_COLORS[month];
    }
    return { bg: '#0f3460', grad1: '#1a1a2e', grad2: '#0f3460' };
}

function genSlabDefs(L) {
    // ✅ সর্বদা Settings থেকে ডায়নামিক রেট গ্রহণ করবে (কোনো ফিক্সড বা হার্ডকোডেড রেট থাকবে না)
    var rawRates = (typeof APP !== 'undefined' && APP.tariffRates && APP.tariffRates.length > 0) ? APP.tariffRates : [
        { range: [0, 50], rate: 4.63, name: "Lifeline" },
        { range: [51, 75], rate: 5.26, name: "1st Slab" },
        { range: [76, 200], rate: 8.50, name: "2nd Slab" },
        { range: [201, 300], rate: 9.10, name: "3rd Slab" },
        { range: [301, 400], rate: 9.62, name: "4th Slab" },
        { range: [401, 600], rate: 15.01, name: "5th Slab" },
        { range: [601, null], rate: 17.35, name: "6th Slab" }
    ];

    var bnNum = function(num) {
        if (typeof convertEnglishToBangla === 'function') return convertEnglishToBangla(String(num));
        var banglaDigits = {'0':'০','1':'১','2':'২','3':'৩','4':'৪','5':'৫','6':'৬','7':'৭','8':'৮','9':'৯'};
        return String(num).replace(/[0-9]/g, function(d) { return banglaDigits[d] || d; });
    };

    var bnOrdinal = ['১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম'];

    return rawRates.map(function(r, index) {
        var min = (r.range && r.range[0] !== undefined) ? r.range[0] : 0;
        var max = (r.range && r.range[1] !== null && r.range[1] !== undefined) ? r.range[1] : Infinity;
        var baseName = r.name || ('Slab ' + (index + 1));
        var rangeLabelEn = (max === Infinity) ? (min + '+') : (min + '-' + max);
        var localizedName = baseName;

        if (L === 'bn') {
            if (baseName.toLowerCase().indexOf('lifeline') !== -1 || index === 0) {
                localizedName = 'লাইফলাইন (' + bnNum(min) + '-' + bnNum(max) + ')';
            } else {
                var ord = bnOrdinal[index] || (bnNum(index + 1) + 'ম');
                var rangeLabelBn = (max === Infinity) ? (bnNum(min) + '+') : (bnNum(min) + '-' + bnNum(max));
                localizedName = ord + ' স্ল্যাব (' + rangeLabelBn + ')';
            }
        } else {
            localizedName = baseName + ' (' + rangeLabelEn + ')';
        }

        return {
            name: localizedName,
            baseName: baseName,
            min: min,
            max: max,
            rate: Number(r.rate) || 0
        };
    });
}

function getMonths(L) {
    if (L === 'en') return ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
}

function showReports() {
    var L = APP.language;
    initMonthColors(L);
    if (!APP.activeMeterId && APP.meters && APP.meters.length > 0) {
        APP.activeMeterId = APP.meters[0].id;
    }
    if (!APP.activeMeterId || APP.meters.length === 0) {
        showToast(L==='en'?'Please add a meter first':'প্রথমে একটি মিটার যোগ করুন', 'warning');
        navigateTo('meters');
        return;
    }

    document.getElementById('pageContent').innerHTML = [
        '<div class="card">',
            '<div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;">',
                '<h2>&#x1F4CA; '+(L==='en'?'Reports':'রিপোর্ট')+'</h2>',
                '<div style="display: flex; gap: 10px; align-items: center;">',
                    '<select id="reportMeterSelect" onchange="switchReportMeter(this.value)" style="padding: 8px; border-radius: 8px; border: 1px solid var(--border);">',
                        APP.meters.map(function(m) { return '<option value="'+m.id+'" '+(APP.activeMeterId===m.id?'selected':'')+'>'+escapeHtml(getMeterDisplayName(m))+' - '+(m.meterNumber||m.meterNo||'')+'</option>'; }).join(''),
                    '</select>',
                '</div>',
            '</div>',
            '<div class="tabs" style="margin-top: 15px;">',
                '<div class="tab active" onclick="switchReportTab(\'monthly\')">&#x1F4C5; '+(L==='en'?'Monthly Summary':'মাসিক সারাংশ')+'</div>',
                '<div class="tab" onclick="switchReportTab(\'slab\')">&#x1F4CA; '+(L==='en'?'Slab Analysis':'স্ল্যাব বিশ্লেষণ')+'</div>',
            '</div>',
            '<div id="reportContent"></div>',
            '<div style="margin-top: 20px; display: flex; gap: 10px; flex-wrap: wrap;">',
                '<button class="btn" onclick="exportToExcel()">&#x1F4E5; '+(L==='en'?'Export to Excel':'এক্সপোর্ট টু এক্সেল')+'</button>',
                '<button class="btn" onclick="printReport()">&#x1F5A8;&#xFE0F; '+(L==='en'?'Print Report':'প্রিন্ট রিপোর্ট')+'</button>',
            '</div>',
        '</div>',
    ].join('');
    switchReportTab('monthly');
}

function switchReportMeter(meterId) {
    APP.activeMeterId = meterId;
    saveData();
    var activeTab = document.querySelector('.tab.active');
    var tabName = activeTab ? (activeTab.textContent.indexOf('Monthly') !== -1 || activeTab.textContent.indexOf('মাসিক') !== -1 ? 'monthly' : 'slab') : 'monthly';
    switchReportTab(tabName);
}

function getMonthlySlabAnalysis(meterId) {
    var L = APP.language;
    var meterData = APP.metersData[meterId];
    if (!meterData) return {};
    var transactions = meterData.transactions || [];
    var bills = transactions.filter(function(t) { return t.type === 'electricity_bill' || t.type === 'bill'; });
    var recharges = transactions.filter(function(t) { return t.type === 'recharge'; });
    var slabDefs = genSlabDefs(L);
    var months = getMonths(L);
    var monthlyData = {};
    
    bills.forEach(function(t) {
        var d = typeof parseTxDate === 'function' ? parseTxDate(t.date || t.timestamp) : new Date(t.date || t.timestamp);
        if (!d || Number.isNaN(d.getTime())) return;
        var monthKey = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        var displayMonth = months[d.getMonth()] + ' ' + d.getFullYear();
        
        if (!monthlyData[monthKey]) {
            var sd = {}, sr = {}, sc = {};
            slabDefs.forEach(function(s) { sd[s.name] = 0; sr[s.name] = s.rate; sc[s.name] = 0; });
            monthlyData[monthKey] = { displayMonth: displayMonth, totalUnits: 0, totalBill: 0, billCount: 0, rechargeCount: 0, rechargeTotal: 0, slabData: sd, slabRates: sr, slabCost: sc };
        }
        monthlyData[monthKey].totalUnits += t.units || 0;
        monthlyData[monthKey].totalBill += t.amount || 0;
        monthlyData[monthKey].billCount++;
    });
    
    // ✅ সঠিক স্ল্যাব ডিস্ট্রিবিউশন (Lifeline ৫০ লিমিট)
    Object.keys(monthlyData).forEach(function(key) {
        var m = monthlyData[key];
        var remainingUnits = m.totalUnits;
        slabDefs.forEach(function(slab) {
            if (remainingUnits <= 0) return;
            var maxUnitsInSlab = slab.max === Infinity ? Infinity : slab.max - slab.min + 1;
            var slabUnits = Math.min(remainingUnits, maxUnitsInSlab);
            
            // ✅ Lifeline ৫০-এর বেশি হবে না
            if (slab.name.indexOf('Lifeline') !== -1) {
                slabUnits = Math.min(slabUnits, 50);
            }
            
            if (slabUnits > 0) { 
                m.slabData[slab.name] = slabUnits; 
                m.slabCost[slab.name] = slabUnits * slab.rate; 
                remainingUnits -= slabUnits; 
            }
        });
    });
    
    recharges.forEach(function(t) {
        var d = typeof parseTxDate === 'function' ? parseTxDate(t.date || t.timestamp) : new Date(t.date || t.timestamp);
        if (!d || Number.isNaN(d.getTime())) return;
        var monthKey = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        if (!monthlyData[monthKey]) {
            var sd = {}, sr = {}, sc = {};
            slabDefs.forEach(function(s) { sd[s.name] = 0; sr[s.name] = s.rate; sc[s.name] = 0; });
            var months = getMonths(L);
            monthlyData[monthKey] = { displayMonth: months[d.getMonth()] + ' ' + d.getFullYear(), totalUnits: 0, totalBill: 0, billCount: 0, rechargeCount: 0, rechargeTotal: 0, slabData: sd, slabRates: sr, slabCost: sc };
        }
        monthlyData[monthKey].rechargeCount++;
        monthlyData[monthKey].rechargeTotal += t.amount || 0;
    });
    
    var sorted = {};
    Object.keys(monthlyData).sort(function(a, b) { return a.localeCompare(b); }).forEach(function(key) { sorted[key] = monthlyData[key]; });
    return sorted;
}

function switchReportTab(tab) {
    var L = APP.language;
    var months = getMonths(L);
    initMonthColors(L);
    
    var tabs = document.querySelectorAll('.tab');
    tabs.forEach(function(t) { t.classList.remove('active'); });
    tabs.forEach(function(t) {
        if ((tab === 'monthly' && (t.textContent.indexOf('Monthly') !== -1 || t.textContent.indexOf('মাসিক') !== -1)) ||
            (tab === 'slab' && (t.textContent.indexOf('Slab') !== -1 || t.textContent.indexOf('স্ল্যাব') !== -1))) {
            t.classList.add('active');
        }
    });
    
    var content = document.getElementById('reportContent');
    if (!content) return;
    
    var meterData = getActiveMeterData();
    var transactions = (meterData && meterData.transactions) ? meterData.transactions : [];
    
    if (tab === 'monthly') {
        var vatRate = APP.settings.vatRate || 5;
        var rebateRate = typeof getEffectiveRebateRate === 'function' ? getEffectiveRebateRate() : 1;
        var demandCharge = APP.settings.demandCharge || 210;
        var slabAnalysis = getMonthlySlabAnalysis(APP.activeMeterId);
        var monthlyData = {};
        
        Object.keys(slabAnalysis).forEach(function(key) {
            var m = slabAnalysis[key];
            monthlyData[key] = { display: m.displayMonth, rechargeTotal: 0, rechargeCount: 0, billTotal: m.totalBill, billCount: m.billCount, billUnits: m.totalUnits };
        });
        
        transactions.forEach(function(t) {
            if (t.type !== 'recharge') return;
            var d = typeof parseTxDate === 'function' ? parseTxDate(t.date || t.timestamp) : new Date(t.date || t.timestamp);
            if (!d || Number.isNaN(d.getTime())) return;
            var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
            if (!monthlyData[key]) {
                var monthNames = L === 'en' ? 
                    ['January','February','March','April','May','June','July','August','September','October','November','December'] :
                    ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
                monthlyData[key] = {
                    display: monthNames[d.getMonth()] + ' ' + d.getFullYear(),
                    rechargeTotal: 0,
                    rechargeCount: 0,
                    billTotal: 0,
                    billCount: 0,
                    billUnits: 0
                };
            }
            monthlyData[key].rechargeTotal += (Number(t.amount) || 0);
            monthlyData[key].rechargeCount++;
            if (t.deductions) {
                monthlyData[key].totalDemand = (monthlyData[key].totalDemand || 0) + (Number(t.deductions.demandCharge) || 0);
                monthlyData[key].totalVat = (monthlyData[key].totalVat || 0) + (Number(t.deductions.vat) || 0);
                monthlyData[key].totalRebate = (monthlyData[key].totalRebate || 0) + (Number(t.deductions.rebate) || 0);
                monthlyData[key].totalNet = (monthlyData[key].totalNet || 0) + (Number(t.deductions.netAmount) || 0);
            }
        });
        
        var sortedMonths = Object.keys(monthlyData).sort(function(a, b) { return a.localeCompare(b); }).reverse();
        
        content.innerHTML = [
            '<style>' +
            '.monthly-card{background:#fff;border-radius:18px;box-shadow:0 2px 14px rgba(0,0,0,0.06);overflow:hidden;transition:transform 0.2s ease,box-shadow 0.2s ease;margin-bottom:16px;border:1px solid #e2e8f0;}' +
            '.monthly-card:hover{transform:translateY(-2px);box-shadow:0 6px 20px rgba(0,0,0,0.1);}' +
            '.monthly-header{padding:18px 20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;}' +
            '.monthly-header-left,.monthly-header-right{display:flex;align-items:center;gap:8px;}' +
            '.monthly-tiles{display:grid;grid-template-columns:1fr 1fr;gap:2px;background:#f1f5f9;}' +
            '.monthly-tile{background:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;}' +
            '.monthly-tile-left{display:flex;align-items:center;gap:8px;font-size:13.5px;color:#334155;font-weight:600;}' +
            '.monthly-tile-right{font-size:16px;font-weight:800;white-space:nowrap;}' +
            '.monthly-footer{display:flex;justify-content:space-between;align-items:center;padding:12px 20px;background:#f8fafc;border-top:1px solid #f1f5f9;}' +
            '.monthly-footer-left{display:flex;align-items:center;gap:6px;font-size:13px;color:#64748b;font-weight:600;}' +
            '.monthly-pill{display:inline-flex;align-items:center;justify-content:center;min-width:36px;padding:6px 12px;border-radius:20px;background:#0f172a;font-size:14px;font-weight:700;color:#fff;}' +
            '@media (max-width: 640px) {' +
            '  .monthly-header{padding:14px 16px !important;}' +
            '  .monthly-header-left{font-size:14px !important;}' +
            '  .monthly-header-right{font-size:16px !important;}' +
            '  .monthly-tiles{grid-template-columns:1fr !important;gap:1px !important;}' +
            '  .monthly-tile{padding:12px 14px !important;}' +
            '  .monthly-tile-left{font-size:12.5px !important;}' +
            '  .monthly-tile-right{font-size:15px !important;}' +
            '}' +
            '</style>',
            '<div style="margin-top: 10px;">',
            sortedMonths.map(function(key) {
                var m = monthlyData[key];
                var rechargeAmount = m.rechargeTotal;
                var hasRecharge = rechargeAmount > 0;
                
                var dc = (m.totalDemand !== undefined && m.totalDemand !== null) ? m.totalDemand : (hasRecharge ? demandCharge : 0);
                var vat = (m.totalVat !== undefined && m.totalVat !== null) ? m.totalVat : (hasRecharge ? Math.round((rechargeAmount * (vatRate / (100 + vatRate))) * 100) / 100 : 0);
                var afterVat = Math.max(0, rechargeAmount - vat - dc);
                var rebate = (m.totalRebate !== undefined && m.totalRebate !== null) ? m.totalRebate : (hasRecharge ? Math.round((afterVat * rebateRate / (100 + rebateRate)) * 100) / 100 : 0);
                var netUsable = (m.totalNet !== undefined && m.totalNet !== null) ? m.totalNet : (hasRecharge ? Math.round((rechargeAmount - dc - vat + rebate) * 100) / 100 : 0);
                var usageCost = Math.round((Number(m.billTotal) || 0) * 100) / 100;
                var monthRemaining = Math.round((netUsable - usageCost) * 100) / 100;
                var billUnits = Math.round((Number(m.billUnits) || 0) * 100) / 100;
                var billCount = m.billCount || 0;
                var remColor = monthRemaining >= 0 ? '#4f46e5' : '#dc2626';
                var remBg = monthRemaining >= 0 ? '#eef2ff' : '#fef2f2';

                var netFormulaText = hasRecharge
                    ? (L==='en'
                        ? 'After recharge deductions ('+rechargeAmount.toFixed(0)+' − '+dc.toFixed(0)+' − '+vat.toFixed(2)+' + '+rebate.toFixed(2)+')'
                        : 'রিচার্জের চার্জ কাটার পর ('+rechargeAmount.toFixed(0)+' − '+dc.toFixed(0)+' − '+vat.toFixed(2)+' + '+rebate.toFixed(2)+')')
                    : (L==='en' ? 'No recharge this month' : 'এই মাসে কোনো রিচার্জ নেই');
                var netTitleSub = '<div style="display:flex;flex-direction:column;align-items:flex-start;text-align:left;line-height:1.35;"><span>'+(L==='en'?'Net Usable':'ব্যবহারযোগ্য ব্যালেন্স')+'</span><span style="font-size:12.5px;font-weight:500;color:#64748b;margin-top:2px;">'+netFormulaText+'</span></div>';

                var mc = getMonthColor(m.display);
                return [
                    '<div class="monthly-card">',
                        '<div class="monthly-header" style="background: linear-gradient(135deg, '+mc.grad1+', '+mc.grad2+');">',
                            '<div class="monthly-header-left"><span style="font-size:16px;color:white;">&#x1F4C5;</span><span style="color:white;font-size:15px;font-weight:600;">'+m.display+'</span></div>',
                            '<div class="monthly-header-right"><span style="font-size:14px;color:white;opacity:0.9;">&#x1F4B0;</span><span style="color:white;font-size:19px;font-weight:700;">'+rechargeAmount.toFixed(2)+' '+(L==='en'?'Taka':'টাকা')+'</span></div>',
                        '</div>',
                        '<div class="monthly-tiles">',
                            '<div class="monthly-tile" style="background:#f0faf0;"><div class="monthly-tile-left" style="align-items:center;"><span style="font-size:16px;">&#x1F4CB;</span>'+netTitleSub+'</div><div class="monthly-tile-right" style="color:#10b981;">'+netUsable.toFixed(2)+' '+(L==='en'?'Taka':'টাকা')+'</div></div>',
                            '<div class="monthly-tile" style="background:#fffbeb;"><div class="monthly-tile-left"><span style="font-size:16px;">&#x26A1;</span><span>'+(L==='en'?'Electricity Cost (Usage)':'বিদ্যুৎ খরচ (আসল ব্যবহার)')+'</span></div><div class="monthly-tile-right" style="color:#d97706;">'+usageCost.toFixed(2)+' '+(L==='en'?'Taka':'টাকা')+'</div></div>',
                            '<div class="monthly-tile" style="background:'+remBg+';"><div class="monthly-tile-left"><span style="font-size:16px;">&#x1F4CA;</span><span>'+(L==='en'?'Remaining (Net - Usage)':'অবশিষ্ট (Net - খরচ)')+'</span></div><div class="monthly-tile-right" style="color:'+remColor+';">'+monthRemaining.toFixed(2)+' '+(L==='en'?'Taka':'টাকা')+'</div></div>',
                            '<div class="monthly-tile" style="background:#fffbe6;"><div class="monthly-tile-left"><span style="font-size:16px;">&#x26A1;</span><span>'+(L==='en'?'Demand Charge':'ডিমান্ড চার্জ')+'</span></div><div class="monthly-tile-right" style="color:#e67e22;">'+dc.toFixed(2)+' '+(L==='en'?'Taka':'টাকা')+'</div></div>',
                            '<div class="monthly-tile" style="background:#f3e8ff;"><div class="monthly-tile-left"><span style="font-size:16px;">&#x1F9FE;</span><span>VAT ('+vatRate+'%)</span></div><div class="monthly-tile-right" style="color:#8b5cf6;">'+vat.toFixed(2)+' '+(L==='en'?'Taka':'টাকা')+'</div></div>',
                            '<div class="monthly-tile" style="background:#ecfdf5;"><div class="monthly-tile-left"><span style="font-size:16px;">&#x1F4B0;</span><span>'+(L==='en'?'+ Rebate (Added Back)':'+ রিবেট ফেরত')+' ('+rebateRate+'%)</span></div><div class="monthly-tile-right" style="color:#059669;">+'+rebate.toFixed(2)+' '+(L==='en'?'Taka':'টাকা')+'</div></div>',
                        '</div>',
                        '<div class="monthly-footer" style="flex-wrap:wrap;gap:10px;">',
                            '<div class="monthly-footer-left" style="flex-wrap:wrap;gap:14px;">',
                                '<span style="display:inline-flex;align-items:center;gap:5px;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;" aria-hidden="true"><circle cx="11" cy="12" r="9.5" fill="#ecfdf5" stroke="#10b981" stroke-width="1.8"/><text x="11" y="13" dominant-baseline="central" text-anchor="middle" font-size="13" font-weight="800" fill="#059669" font-family="\'Noto Sans Bengali\', sans-serif">৳</text><circle cx="19" cy="6" r="4.5" fill="#10b981"/><path d="M19 3.8v4M17.3 6.2L19 7.9l1.7-1.7" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'+(L==='en'?'Recharges:':'রিচার্জ:')+' <span class="monthly-pill" style="padding:3px 10px;font-size:12px;">'+m.rechargeCount+(L==='en'?'':'টি')+'</span></span>',
                                '<span>&#x1F4CC; '+(L==='en'?'Bills:':'বিল:')+' <span class="monthly-pill" style="padding:3px 10px;font-size:12px;background:#d97706;">'+billCount+(L==='en'?'':'টি')+'</span></span>',
                                '<span>&#x26A1; '+(L==='en'?'Units:':'ইউনিট:')+' <span class="monthly-pill" style="padding:3px 10px;font-size:12px;background:#4f46e5;">'+billUnits.toFixed(2)+' kWh</span></span>',
                            '</div>',
                        '</div>',
                    '</div>',
                ].join('');
            }).join(''),
            (sortedMonths.length === 0 ? '<p style="text-align: center; padding: 30px; color: var(--text-light); font-size: 15px;">'+(L==='en'?'No monthly data':'কোনো মাসিক ডাটা নেই')+'</p>' : ''),
            '</div>',
        ].join('');
    } else if (tab === 'slab') {
        var analysis = getMonthlySlabAnalysis(APP.activeMeterId);
        var sortedMonths = Object.keys(analysis).sort(function(a, b) { return a.localeCompare(b); }).reverse().filter(function(key) { return analysis[key].totalUnits > 0; });
        var totalUnits = 0, totalCost = 0;
        sortedMonths.forEach(function(key) { totalUnits += analysis[key].totalUnits; totalCost += analysis[key].totalBill; });
        var slabColors = ['#4CAF50','#8BC34A','#FFC107','#FF9800','#FF5722','#f44336','#9C27B0'];
        
        content.innerHTML = [
            '<div style="margin-top: 15px;">',
                '<h3>&#x1F4CA; '+(L==='en'?'Slab Analysis':'স্ল্যাব বিশ্লেষণ')+'</h3>',
                '<div style="display: grid; gap: 20px;">',
                sortedMonths.map(function(key) {
                    var m = analysis[key];
                    var avgRate = m.totalUnits > 0 ? (m.totalBill / m.totalUnits) : 0;
                    var activeSlabs = Object.keys(m.slabData).filter(function(k) { return m.slabData[k] > 0; });
                    var mc = getMonthColor(m.displayMonth);
                    
                    return [
                        '<div class="card" style="background:#fff;border:1px solid #e0e0e0;overflow:hidden;">',
                            '<div style="background:linear-gradient(135deg,'+mc.grad1+','+mc.grad2+');color:white;padding:20px;margin:-20px -20px 0 -20px;">',
                                '<h4 style="margin:0 0 15px 0;">&#x1F4C5; '+m.displayMonth+'</h4>',
                                '<div class="report-slab-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:10px;text-align:center;">',
                                    '<div><div style="font-size:12px;opacity:0.7;">'+(L==='en'?'Monthly Units':'মাসিক ইউনিট')+'</div><div style="font-size:22px;font-weight:bold;">'+m.totalUnits.toFixed(2)+'</div></div>',
                                    '<div><div style="font-size:12px;opacity:0.7;">'+(L==='en'?'Monthly Cost':'মাসিক খরচ')+'</div><div style="font-size:22px;font-weight:bold;">'+(L==='en'?'Tk':'৳')+' '+m.totalBill.toFixed(2)+'</div></div>',
                                    '<div><div style="font-size:12px;opacity:0.7;">'+(L==='en'?'Per Unit':'গড়/ইউনিট')+'</div><div style="font-size:22px;font-weight:bold;">'+(L==='en'?'Tk':'৳')+' '+avgRate.toFixed(2)+'</div></div>',
                                '</div>',
                                '<div style="margin-top:10px;font-size:13px;opacity:0.9;text-align:center;">&#x1F4CC; '+m.billCount+' '+(L==='en'?'bills':'টি বিল')+' | &#x1F4B0; '+m.rechargeCount+' '+(L==='en'?'recharges':'টি রিচার্জ')+'</div>',
                            '</div>',
                            '<div style="margin-top:15px;">',
                                '<h5 style="margin-bottom:10px;color:#555;">'+(L==='en'?'Slab-wise cost for ':'স্ল্যাব ভিত্তিক খরচ: ')+m.displayMonth+':</h5>',
                                activeSlabs.map(function(slabKey, idx) {
                                    var units = m.slabData[slabKey];
                                    var rate = m.slabRates[slabKey];
                                    var cost = m.slabCost[slabKey];
                                    return '<div style="margin-bottom:6px;padding:10px 12px;background:#f8f9fa;border-radius:8px;border-left:4px solid '+slabColors[idx%slabColors.length]+';font-size:13px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">'+
                                        '<strong>'+slabKey+'</strong><span>'+units.toFixed(2)+' kWh &times; '+rate+' '+(L==='en'?'Taka':'টাকা')+' = <strong style="color:'+slabColors[idx%slabColors.length]+';">'+(L==='en'?'Tk':'৳')+' '+cost.toFixed(2)+'</strong></span></div>';
                                }).join(''),
                                (activeSlabs.length===0?'<p style="color:var(--text-light);padding:10px;">'+(L==='en'?'No slab data':'কোনো স্ল্যাব ডাটা নেই')+'</p>':''),
                            '</div>',
                        '</div>',
                    ].join('');
                }).join(''),
                (sortedMonths.length===0?'<p style="text-align:center;padding:40px;color:var(--text-light);">'+(L==='en'?'No slab data':'কোনো স্ল্যাব ডাটা নেই')+'</p>':''),
                '<div class="card" style="background:linear-gradient(135deg,#667eea,#764ba2);color:white;margin-top:25px;">',
                    '<h4 style="margin:0 0 15px 0;">&#x1F4CA; '+(L==='en'?'Overall Statistics':'পূর্ববর্তী মাসের সামগ্রিক পরিসংখ্যান')+'</h4>',
                    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:15px;text-align:center;">',
                        '<div><div style="font-size:13px;opacity:0.8;">'+(L==='en'?'Total Months':'মোট মাস')+'</div><div style="font-size:32px;font-weight:bold;">'+sortedMonths.length+'</div></div>',
                        '<div><div style="font-size:13px;opacity:0.8;">'+(L==='en'?'Total Units':'মোট ইউনিট')+'</div><div style="font-size:32px;font-weight:bold;">'+totalUnits.toFixed(2)+'</div></div>',
                        '<div><div style="font-size:13px;opacity:0.8;">'+(L==='en'?'Total Cost':'মোট খরচ')+'</div><div style="font-size:32px;font-weight:bold;">'+(L==='en'?'Tk':'৳')+' '+totalCost.toFixed(2)+'</div></div>',
                        '<div><div style="font-size:13px;opacity:0.8;">'+(L==='en'?'Avg Cost/Month':'গড় খরচ/মাস')+'</div><div style="font-size:24px;font-weight:bold;">'+(L==='en'?'Tk':'৳')+' '+(sortedMonths.length>0?(totalCost/sortedMonths.length).toFixed(2):'0.00')+'</div></div>',
                    '</div>',
                '</div>',
            '</div>',
        ].join('');
    }
}

function exportToExcel() {
    var L = APP.language;
    var meterData = getActiveMeterData();
    var transactions = meterData.transactions || [];
    var dateLocale = L==='en'?'en-US':'bn-BD';

    var data = transactions.map(function(t) {
        var row = {};
        row[L==='en'?'Date':'তারিখ'] = typeof formatAppDate === 'function' ? formatAppDate(t.date || t.timestamp) : (t.date || '-');
        row[L==='en'?'Type':'ধরন'] = t.type==='recharge' ? (L==='en'?'Recharge':'রিচার্জ') : (L==='en'?'Bill':'বিল');
        row[L==='en'?'Amount (Taka)':'পরিমাণ (টাকা)'] = t.amount||0;
        row[L==='en'?'Units':'ইউনিট'] = t.units||0;
        row[L==='en'?'Description':'বিবরণ'] = t.description||'';
        return row;
    });
    
    var ws = XLSX.utils.json_to_sheet(data);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, L==='en'?'Transactions':'ট্রানজেকশন');
    var fileName = L==='en' ? 'electricity_bill_report_'+new Date().toISOString().split('T')[0]+'.xlsx' : 'বিদ্যুৎ_বিল_রিপোর্ট_'+new Date().toISOString().split('T')[0]+'.xlsx';
    XLSX.writeFile(wb, fileName);
    showToast(L==='en'?'Excel file downloaded':'এক্সেল ফাইল ডাউনলোড হয়েছে', 'success');
}

function printReport() {
    window.print();
}
