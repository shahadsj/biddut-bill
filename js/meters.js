// ==================== METER MANAGEMENT ====================

// ✅ showMeterManagement - পুরনো মিটারের জন্য nameBn সেট করার ফাংশন (হার্ডকোড মুক্ত)
function ensureMeterNameBn() {
    if (!APP.meters || APP.meters.length === 0) return;
    
    var updated = 0;
    
    APP.meters.forEach(function(meter) {
        // যদি nameBn না থাকে তাহলে name কে nameBn হিসেবে সেট করুন
        if (!meter.nameBn || meter.nameBn.trim() === '') {
            meter.nameBn = meter.name; // ✅ name কে nameBn হিসেবে কপি করুন
            updated++;
        }
    });
    
    if (updated > 0) {
        saveData();
        console.log('✅ ' + updated + ' মিটারের জন্য nameBn সেট করা হয়েছে');
    }
}

// ============================================================
// ✅ showMeterManagement
// ============================================================
function showMeterManagement() {
    // ✅ পুরনো মিটারের nameBn সেট করুন (হার্ডকোড মুক্ত)
    ensureMeterNameBn();
    
    var L = APP.language;
    document.getElementById('pageContent').innerHTML = [
        '<div class="card">',
            '<div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">',
                '<h2>'+(L==='en'?'Meter Management':'মিটার ম্যানেজমেন্ট')+'</h2>',
                '<button class="btn" onclick="showAddMeterForm()">+ '+(L==='en'?'New Meter':'নতুন মিটার')+'</button>',
            '</div>',
            '<div class="table-container table-scroll-container" style="margin-top: 20px;">',
                '<table class="meters-full-table"><thead><tr>',
                    '<th>'+(L==='en'?'Name':'নাম')+'</th>',
                    '<th>'+(L==='en'?'Meter No':'মিটার নং')+'</th>',
                    '<th>'+(L==='en'?'Account No':'অ্যাকাউন্ট নং')+'</th>',
                    '<th>'+(L==='en'?'Address':'ঠিকানা')+'</th>',
                    '<th>'+(L==='en'?'Phone':'ফোন')+'</th>',
                    '<th>'+(L==='en'?'Balance':'ব্যালেন্স')+'</th>',
                    '<th>'+(L==='en'?'Actions':'অ্যাকশন')+'</th>',
                '</tr></thead><tbody>',
                (APP.meters.length > 0 ? APP.meters.map(function(m) {
                    var displayName = getMeterDisplayName(m);
                    var isActive = m.id === APP.activeMeterId;
                    var accNo = m.accountNumber || m.accountNo;
                    var phone = m.phone;
                    var addr = m.address;
                    return '<tr class="'+(isActive ? 'meter-active-row' : '')+'">'+
                        '<td class="meter-cell-name">'+
                            '<div class="meter-name-wrap">'+
                                '<span class="meter-name-text">'+escapeHtml(displayName)+'</span>'+
                                (isActive ? '<span class="meter-active-badge">✓ '+(L==='en'?'Active':'সক্রিয়')+'</span>' : '')+
                            '</div>'+
                        '</td>'+
                        '<td class="meter-cell-number"><span class="meter-cell-label">'+(L==='en'?'Meter No':'মিটার নং')+':</span> '+escapeHtml(m.meterNumber || m.meterNo || '-')+'</td>'+
                        '<td class="meter-cell-acc"><span class="meter-cell-label">'+(L==='en'?'Account No':'অ্যাকাউন্ট নং')+':</span> '+escapeHtml(accNo || '-')+'</td>'+
                        '<td class="meter-cell-addr"><span class="meter-cell-label">'+(L==='en'?'Address':'ঠিকানা')+':</span> '+escapeHtml(addr || '-')+'</td>'+
                        '<td class="meter-cell-phone"><span class="meter-cell-label">'+(L==='en'?'Phone':'ফোন')+':</span> '+escapeHtml(phone || '-')+'</td>'+
                        '<td class="meter-cell-balance"><span class="meter-cell-label">'+(L==='en'?'Balance':'ব্যালেন্স')+':</span> <strong>৳ '+calculateBalance(m.id).toFixed(2)+'</strong></td>'+
                        '<td class="meter-cell-actions">'+
                            '<button class="btn btn-sm btn-edit" onclick="editMeter(\''+m.id+'\')">&#x270F;&#xFE0F; '+(L==='en'?'Edit':'এডিট')+'</button> '+
                            '<button class="btn btn-sm btn-switch" onclick="switchToMeter(\''+m.id+'\')">&#x1F504; '+(L==='en'?'Switch':'সুইচ')+'</button> '+
                            '<button class="btn btn-sm btn-danger" onclick="deleteMeter(\''+m.id+'\')">&#x1F5D1;&#xFE0F; '+(L==='en'?'Delete':'ডিলিট')+'</button>'+
                        '</td>'+
                    '</tr>';
                }).join('') :
                '<tr><td colspan="7" style="text-align: center; padding: 30px; color: var(--text-light);">'+
                    '<p>'+(L==='en'?'No meters found':'কোন মিটার নেই')+'</p>'+
                    '<button class="btn btn-sm" onclick="showAddMeterForm()">+ '+(L==='en'?'Add New Meter':'নতুন মিটার যোগ করুন')+'</button>'+
                '</td></tr>'),
                '</tbody></table>',
            '</div>',
        '</div>',
    ].join('');
}

// ============================================================
// ✅ showAddMeterForm
// ============================================================
function showAddMeterForm(meterId) {
    var L = APP.language;
    var meter = meterId ? APP.meters.find(function(m) { return m.id === meterId; }) : null;
    
    document.getElementById('modalContent').innerHTML = [
        '<h2>'+(meter ? (L==='en'?'Edit Meter':'মিটার এডিট') : (L==='en'?'Add New Meter':'নতুন মিটার যোগ'))+'</h2>',
        '<div class="form-group">',
            '<label>'+(L==='en'?'Meter Name *':'মিটারের নাম *')+'</label>',
            '<input type="text" class="form-control" id="meterName" value="'+(meter?.name || '')+'" placeholder="'+(L==='en'?'e.g. Home Meter':'যেমন: বাড়ির মিটার')+'">',
        '</div>',
        // ✅ বাংলা নামের জন্য নতুন ফিল্ড
        '<div class="form-group">',
            '<label>'+(L==='en'?'Meter Name (Bengali)':'মিটারের নাম (বাংলা)')+'</label>',
            '<input type="text" class="form-control" id="meterNameBn" value="'+(meter?.nameBn || '')+'" placeholder="'+(L==='en'?'e.g. বাড়ির মিটার':'যেমন: বাড়ির মিটার')+'">',
            '<small style="color: var(--text-light);">'+ (L==='en'?'Leave blank to use English name':'ফাঁকা রাখলে ইংরেজি নাম ব্যবহার হবে') +'</small>',
        '</div>',
        '<div class="form-group">',
            '<label>'+(L==='en'?'Meter Number *':'মিটার নম্বর *')+'</label>',
            '<input type="text" class="form-control" id="meterNumber" value="'+(meter?.meterNumber || meter?.meterNo || '')+'" placeholder="'+(L==='en'?'e.g. 123456':'যেমন: ১২৩৪৫৬')+'">',
        '</div>',
        '<div class="form-group">',
            '<label>'+(L==='en'?'Account Number':'অ্যাকাউন্ট নম্বর')+'</label>',
            '<input type="text" class="form-control" id="accountNumber" value="'+(meter?.accountNumber || meter?.accountNo || '')+'" placeholder="'+(L==='en'?'e.g. 41495666':'যেমন: ৪১৪৯৫৬৬৬')+'">',
        '</div>',
        '<div class="form-group">',
            '<label>'+(L==='en'?'Address':'ঠিকানা')+'</label>',
            '<input type="text" class="form-control" id="address" value="'+(meter?.address || '')+'" placeholder="'+(L==='en'?'Enter address':'ঠিকানা লিখুন')+'">',
        '</div>',
        '<div class="form-group">',
            '<label>'+(L==='en'?'Phone Number':'ফোন নম্বর')+'</label>',
            '<input type="tel" class="form-control" id="phone" value="'+(meter?.phone || '')+'" placeholder="'+(L==='en'?'e.g. +8801XXXXXXXXX':'যেমন: +৮৮০১XXX-XXXXXX')+'">',
        '</div>',
        '<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; margin-bottom: 14px;">',
            '<div style="font-size: 12.5px; font-weight: 700; color: #475569; margin-bottom: 10px;">⚡ '+(L==='en'?'Meter Billing Overrides (Optional — leave blank for default)':'মিটার ভিত্তিক চার্জ সেটিংস (ঐচ্ছিক — ফাঁকা রাখলে ডিফল্ট ব্যবহার হবে)')+'</div>',
            '<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;">',
                '<div>',
                    '<label style="font-size: 11px;">'+(L==='en'?'Demand Charge (৳)':'ডিমান্ড চার্জ (৳)')+'</label>',
                    '<input type="number" class="form-control" id="meterDemandCharge" value="'+(meter && meter.demandCharge !== undefined && meter.demandCharge !== '' ? meter.demandCharge : '')+'" placeholder="210 / 84" step="0.01">',
                '</div>',
                '<div>',
                    '<label style="font-size: 11px;">'+(L==='en'?'Meter Rent (৳)':'মিটার ভাড়া (৳)')+'</label>',
                    '<input type="number" class="form-control" id="meterRentCharge" value="'+(meter && meter.meterRent !== undefined && meter.meterRent !== '' ? meter.meterRent : '')+'" placeholder="0 / 40" step="0.01">',
                '</div>',
                '<div>',
                    '<label style="font-size: 11px;">'+(L==='en'?'Rebate (%)':'রিবেট (%)')+'</label>',
                    '<input type="number" class="form-control" id="meterRebateRate" value="'+(meter && meter.rebateRate !== undefined && meter.rebateRate !== '' ? meter.rebateRate : '')+'" placeholder="1 / 0.5" step="0.01">',
                '</div>',
            '</div>',
        '</div>',
        '<small style="color: var(--text-light);">* '+(L==='en'?'Required fields':'চিহ্নিত ফিল্ড আবশ্যক')+'</small>',
        '<div style="display: flex; gap: 10px; margin-top: 20px;">',
            '<button class="btn" onclick="saveMeter(\''+(meterId || '')+'\')">'+(L==='en'?'Save':'সংরক্ষণ')+'</button>',
            '<button class="btn btn-outline" onclick="closeModal()">'+(L==='en'?'Cancel':'বাতিল')+'</button>',
        '</div>',
    ].join('');
    document.getElementById('modal').classList.add('active');
}

// ============================================================
// ✅ saveMeter - বাংলা নাম সংরক্ষণ
// ============================================================
function saveMeter(meterId) {
    var L = APP.language;
    var name = document.getElementById('meterName').value.trim();
    var nameBn = document.getElementById('meterNameBn').value.trim();
    var meterNumber = document.getElementById('meterNumber').value.trim();
    var accountNumber = document.getElementById('accountNumber').value.trim();
    var address = document.getElementById('address').value.trim();
    var phone = document.getElementById('phone').value.trim();
    var rawDc = document.getElementById('meterDemandCharge') ? document.getElementById('meterDemandCharge').value.trim() : '';
    var rawMr = document.getElementById('meterRentCharge') ? document.getElementById('meterRentCharge').value.trim() : '';
    var rawReb = document.getElementById('meterRebateRate') ? document.getElementById('meterRebateRate').value.trim() : '';

    if (!name) { showToast(L==='en'?'Enter meter name':'মিটারের নাম লিখুন', 'error'); return; }
    if (!meterNumber) { showToast(L==='en'?'Enter meter number':'মিটার নম্বর লিখুন', 'error'); return; }

    var duplicate = APP.meters.find(function(m) { 
        return (m.meterNumber === meterNumber || m.meterNo === meterNumber) && m.id !== meterId; 
    });
    if (duplicate) { showToast(L==='en'?'This meter number already exists':'এই মিটার নম্বর ইতিমধ্যে আছে', 'error'); return; }

    // ✅ বাংলা নাম না থাকলে ইংরেজি নাম ব্যবহার করুন
    if (!nameBn) {
        nameBn = name;
    }

    var meterData = {
        id: meterId || 'meter_' + Date.now().toString(),
        name: name,
        nameBn: nameBn,  // ✅ বাংলা নাম
        meterNumber: meterNumber,
        meterNo: meterNumber,
        accountNumber: accountNumber,
        accountNo: accountNumber,
        address: address,
        phone: phone
    };
    if (rawDc !== '' && !isNaN(parseFloat(rawDc))) meterData.demandCharge = parseFloat(rawDc);
    if (rawMr !== '' && !isNaN(parseFloat(rawMr))) meterData.meterRent = parseFloat(rawMr);
    if (rawReb !== '' && !isNaN(parseFloat(rawReb))) meterData.rebateRate = parseFloat(rawReb);

    if (meterId) {
        var index = APP.meters.findIndex(function(m) { return m.id === meterId; });
        if (index !== -1) {
            APP.meters[index] = meterData;
            if (APP.metersData[meterId]) {
                APP.metersData[meterId].meterInfo = meterData;
            }
        }
        showToast(L==='en'?'Meter updated':'মিটার আপডেট করা হয়েছে', 'success');
    } else {
        APP.meters.push(meterData);
        APP.metersData[meterData.id] = {
            transactions: [],
            monthlyRecharges: [],
            currentBalance: 0,
            totalRecharge: 0,
            totalExpended: 0,
            lastDemandChargeMonth: "",
            settings: { ...APP.settings },
            tariffRates: [...APP.tariffRates],
            meterInfo: meterData,
            lastUpdated: new Date().toISOString()
        };
        if (!APP.activeMeterId) { APP.activeMeterId = meterData.id; }
        showToast(L==='en'?'New meter added':'নতুন মিটার যোগ করা হয়েছে', 'success');
    }

    saveData();
    closeModal();
    showMeterManagement();
}

function editMeter(meterId) { showAddMeterForm(meterId); }

function switchToMeter(meterId) {
    var L = APP.language;
    if (APP.activeMeterId === meterId) {
        showToast(L==='en'?'This meter is already selected':'এই মিটারটি ইতিমধ্যে সিলেক্ট করা আছে', 'warning');
        return;
    }
    APP.activeMeterId = meterId;
    saveData();
    showToast(L==='en'?'Meter switched':'মিটার সুইচ করা হয়েছে', 'success');
    navigateTo('dashboard');
}

function deleteMeter(meterId) {
    var L = APP.language;
    var meter = APP.meters.find(function(m) { return m.id === meterId; });
    if (!meter) return;
    var meterData = APP.metersData[meterId];
    var transactionCount = meterData?.transactions?.length || 0;
    
    var confirmMessage = L==='en' ? 'Are you sure you want to delete "'+meter.name+'"?': 'আপনি কি নিশ্চিত "'+meter.name+'" মিটারটি ডিলিট করতে চান?';
    if (transactionCount > 0) {
        confirmMessage += '\n\n' + (L==='en' ? transactionCount+' transactions will also be deleted!' : 'এই মিটারের '+transactionCount+'টি ট্রানজেকশনও ডিলিট হবে!');
    }
    
    if (!confirm(confirmMessage)) return;
    
    APP.meters = APP.meters.filter(function(m) { return m.id !== meterId; });
    delete APP.metersData[meterId];
    if (APP.activeMeterId === meterId) {
        APP.activeMeterId = APP.meters.length > 0 ? APP.meters[0].id : null;
    }
    saveData();
    showMeterManagement();
    showToast(L==='en'?'Meter deleted':'মিটার ডিলিট করা হয়েছে', 'success');
}

// Alias for app.js compatibility
function showMeters() { showMeterManagement(); }

// ==================== SWITCH METER ====================
function switchMeter(meterId) {
    var L = APP.language;
    if (APP.activeMeterId === meterId) {
        showToast(L === 'en' ? 'This meter is already selected' : 'এই মিটারটি ইতিমধ্যে সিলেক্ট করা আছে', 'warning');
        return;
    }
    APP.activeMeterId = meterId;
    
    // ✅ localStorage-এ সেভ করুন
    localStorage.setItem('biddut_activeMeterId', meterId);
    console.log('💾 Meter switched to:', meterId);
    
    saveData();
    showToast(L === 'en' ? 'Meter switched' : 'মিটার সুইচ করা হয়েছে', 'success');
    navigateTo('dashboard');
}