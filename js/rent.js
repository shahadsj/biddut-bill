// ============================================================
// RENT MANAGEMENT - সম্পূর্ণ ফাংশন (কমা + এডিট সহ)
// ============================================================

// ✅ রেন্ট ডাটা ইনিশিয়ালাইজ ও সেফ এক্সেস
function ensureRentData() {
    if (typeof APP === 'undefined' || !APP) return { records: [] };
    if (!APP.rentData || typeof APP.rentData !== 'object') {
        APP.rentData = {
            records: [],
            totalRent: 0,
            totalService: 0,
            totalParking: 0,
            totalOverall: 0
        };
    }
    if (!Array.isArray(APP.rentData.records)) {
        APP.rentData.records = [];
    }
    return APP.rentData;
}
ensureRentData();

// ============================================================
// ✅ কমা সেপারেটর ফাংশন
// ============================================================
function formatNumberWithComma(num) {
    if (num === undefined || num === null || Number.isNaN(num)) return '0';
    return Number(num).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// ============================================================
// ✅ মিটারের নাম পাওয়া
// ============================================================
function getMeterDisplayName(meter) {
    if (!meter) return 'Unknown';
    var L = (typeof APP !== 'undefined' && APP.language) ? APP.language : 'bn';
    if (L === 'en') {
        if (meter.name && !/[\u0980-\u09FF]/.test(meter.name)) {
            return meter.name;
        }
        var nameToConvert = meter.name || meter.nameBn || 'Unknown';
        return (typeof transliterateBnToEn === 'function') ? transliterateBnToEn(nameToConvert) : nameToConvert;
    }
    if (meter.nameBn && meter.nameBn.trim() !== '') {
        return meter.nameBn;
    }
    return meter.name || 'Unknown';
}

// ============================================================
// ✅ ক্যালেন্ডার ভেরিয়েবল
// ============================================================
var calendarDate = new Date();
var selectedDate = null;

// ============================================================
// ✅ ক্যালেন্ডার ফাংশন
// ============================================================
function toggleCalendar() {
    var popup = document.getElementById('calendarPopup');
    if (popup.style.display === 'block') {
        popup.style.display = 'none';
    } else {
        popup.style.display = 'block';
        renderCalendar();
    }
}

function closeCalendar() {
    document.getElementById('calendarPopup').style.display = 'none';
}

function changeMonth(delta) {
    calendarDate.setMonth(calendarDate.getMonth() + delta);
    renderCalendar();
}

function renderCalendar() {
    var year = calendarDate.getFullYear();
    var month = calendarDate.getMonth();
    
    var monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 
                      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    document.getElementById('calendarMonthYear').textContent = monthNames[month] + ' ' + year;
    
    var firstDay = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    
    var daysContainer = document.getElementById('calendarDays');
    daysContainer.innerHTML = '';
    
    for (var i = 0; i < firstDay; i++) {
        var emptyDiv = document.createElement('div');
        emptyDiv.style.padding = '6px 0';
        daysContainer.appendChild(emptyDiv);
    }
    
    var today = new Date();
    var todayDate = today.getDate();
    var todayMonth = today.getMonth();
    var todayYear = today.getFullYear();
    
    for (var d = 1; d <= daysInMonth; d++) {
        var dayDiv = document.createElement('div');
        dayDiv.textContent = d;
        dayDiv.style.padding = '6px 0';
        dayDiv.style.borderRadius = '6px';
        dayDiv.style.cursor = 'pointer';
        dayDiv.style.fontSize = '14px';
        dayDiv.style.transition = 'all 0.2s';
        
        if (d === todayDate && month === todayMonth && year === todayYear) {
            dayDiv.style.background = '#e2e8f0';
            dayDiv.style.fontWeight = 'bold';
        }
        
        if (selectedDate && d === selectedDate.getDate() && 
            month === selectedDate.getMonth() && year === selectedDate.getFullYear()) {
            dayDiv.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
            dayDiv.style.color = '#fff';
            dayDiv.style.fontWeight = 'bold';
        }
        
        dayDiv.onmouseover = function() {
            if (!this.style.background || this.style.background.indexOf('linear-gradient') === -1) {
                this.style.background = '#f1f5f9';
            }
        };
        dayDiv.onmouseout = function() {
            if (!this.style.background || this.style.background.indexOf('linear-gradient') === -1) {
                this.style.background = '';
            }
        };
        
        dayDiv.onclick = function(day) {
            return function() {
                selectDate(year, month, day);
            };
        }(d);
        
        daysContainer.appendChild(dayDiv);
    }
}

function selectDate(year, month, day) {
    selectedDate = new Date(year, month, day);
    renderCalendar();
}

function confirmDate() {
    if (!selectedDate) {
        selectedDate = new Date();
    }
    
    var year = selectedDate.getFullYear();
    var month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    var monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 
                      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    
    document.getElementById('rentMonthDisplay').value = monthNames[selectedDate.getMonth()] + ' ' + year;
    document.getElementById('rentMonthValue').value = year + '-' + month;
    
    closeCalendar();
}

// ============================================================
// ✅ রেন্ট পেজ দেখানো
// ============================================================
function showRentPage() {
    showRentReport();
}

// ============================================================
// ✅ রেন্ট ফর্ম দেখানো (এডিটের জন্য)
// ============================================================
function showRentForm(rentId) {
    var modal = document.getElementById('rentModal');
    if (!modal) {
        console.error('rentModal not found');
        return;
    }
    
    // মিটার লিস্ট আপডেট করুন
    var select = document.getElementById('rentMeterSelect');
    if (select && APP.meters) {
        select.innerHTML = '<option value="">-- মিটার নির্বাচন করুন --</option>';
        APP.meters.forEach(function(m) {
            var opt = document.createElement('option');
            opt.value = m.id;
            var displayName = getMeterDisplayName(m);
            opt.textContent = displayName + ' - ' + (m.meterNumber || m.meterNo || '');
            select.appendChild(opt);
        });
    }
    
    // ক্যালেন্ডার রিসেট
    var now = new Date();
    selectedDate = new Date(now.getFullYear(), now.getMonth(), 1);
    calendarDate = new Date(now.getFullYear(), now.getMonth(), 1);
    
    var monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 
                      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    document.getElementById('rentMonthDisplay').value = monthNames[now.getMonth()] + ' ' + now.getFullYear();
    document.getElementById('rentMonthValue').value = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    
    // ফর্ম রিসেট
    document.getElementById('rentAmount').value = '';
    document.getElementById('serviceCharge').value = '0';
    document.getElementById('parkingCharge').value = '0';
    document.getElementById('parkingType').value = 'none';
    document.getElementById('rentStatus').value = 'paid';
    
    // ✅ এডিট মোড
    var titleEl = document.getElementById('rentModalTitle');
    if (rentId) {
        // এডিট মোড - ডাটা লোড করুন
        var record = APP.rentData.records.find(function(r) { return r.id === rentId; });
        if (record) {
            document.getElementById('rentMeterSelect').value = record.meterId || '';
            document.getElementById('rentMonthDisplay').value = getMonthDisplay(record.month);
            document.getElementById('rentMonthValue').value = record.month;
            document.getElementById('rentAmount').value = record.rentAmount;
            document.getElementById('serviceCharge').value = record.serviceCharge;
            document.getElementById('parkingCharge').value = record.parkingCharge || 0;
            document.getElementById('parkingType').value = record.parkingType || 'none';
            document.getElementById('rentStatus').value = record.status || 'paid';
            if (titleEl) titleEl.textContent = APP.language === 'en' ? 'Edit Rent' : 'ভাড়া এডিট';
        }
    } else {
        if (titleEl) titleEl.textContent = APP.language === 'en' ? 'Add Rent' : 'ভাড়া যোগ করুন';
    }
    
    // ✅ এডিট আইডি সংরক্ষণ
    var editInput = document.getElementById('editRentId');
    if (!editInput) {
        var hiddenInput = document.createElement('input');
        hiddenInput.type = 'hidden';
        hiddenInput.id = 'editRentId';
        document.getElementById('rentModal').querySelector('.modal-content').appendChild(hiddenInput);
    }
    document.getElementById('editRentId').value = rentId || '';
    
    closeCalendar();
    modal.classList.add('active');
}

function getMonthDisplay(monthStr) {
    if (!monthStr) return '';
    var parts = monthStr.split('-');
    var monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 
                      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    return monthNames[Number.parseInt(parts[1]) - 1] + ' ' + parts[0];
}

// ============================================================
// ✅ রেন্ট মডেল বন্ধ করা
// ============================================================
function closeRentModal() {
    var modal = document.getElementById('rentModal');
    if (modal) {
        modal.classList.remove('active');
    }
    closeCalendar();
}

// ============================================================
// ✅ রেন্ট সেভ করা (এডিট সহ)
// ============================================================
function saveRent() {
    var meterId = document.getElementById('rentMeterSelect').value;
    var month = document.getElementById('rentMonthValue').value;
    var rentAmount = Number.parseFloat(document.getElementById('rentAmount').value) || 0;
    var serviceCharge = Number.parseFloat(document.getElementById('serviceCharge').value) || 0;
    var parkingCharge = Number.parseFloat(document.getElementById('parkingCharge').value) || 0;
    var parkingType = document.getElementById('parkingType').value;
    var status = document.getElementById('rentStatus').value;
    var editId = document.getElementById('editRentId').value;
    var L = APP.language || 'bn';

    // Validation
    if (!meterId) {
        showToast(L === 'en' ? 'Please select a meter' : 'দয়া করে একটি মিটার নির্বাচন করুন', 'error');
        return;
    }
    if (!month) {
        showToast(L === 'en' ? 'Please select a month' : 'দয়া করে একটি মাস নির্বাচন করুন', 'error');
        return;
    }
    if (rentAmount <= 0) {
        showToast(L === 'en' ? 'Please enter a valid rent amount' : 'দয়া করে সঠিক ভাড়ার পরিমাণ দিন', 'error');
        return;
    }

    // Meter Name
    var meterName = 'Unknown';
    var meter = APP.meters.find(function(m) { return m.id === meterId; });
    if (meter) {
        meterName = getMeterDisplayName(meter);
    }

    // চেক করুন এই মাসে এই মিটারের জন্য ইতিমধ্যে রেন্ট আছে কিনা (এডিট除外)
    if (!editId) {
        var existing = APP.rentData.records.find(function(r) {
            return r.meterId === meterId && r.month === month;
        });
        if (existing) {
            showToast(L === 'en' ? 'Rent already exists for this month!' : 'এই মাসের জন্য ইতিমধ্যে ভাড়া আছে!', 'warning');
            return;
        }
    }

    var parkingTypeName = parkingType === 'bike' ? 'বাইক' : 
                          parkingType === 'car' ? 'গাড়ি' : 'নেই';

    var record = {
        id: editId || 'rent_' + Date.now().toString(),
        meterId: meterId,
        meterName: meterName,
        month: month,
        rentAmount: rentAmount,
        serviceCharge: serviceCharge,
        parkingCharge: parkingCharge,
        parkingType: parkingType,
        parkingTypeName: parkingTypeName,
        totalAmount: rentAmount + serviceCharge + parkingCharge,
        status: status,
        createdAt: new Date().toISOString()
    };

    if (editId) {
        // এডিট - পুরনো রেকর্ড রিপ্লেস করুন
        var index = APP.rentData.records.findIndex(function(r) { return r.id === editId; });
        if (index !== -1) {
            APP.rentData.records[index] = record;
        }
    } else {
        APP.rentData.records.push(record);
    }

    updateRentTotals();

    if (typeof saveAllToCloud === 'function') {
        saveAllToCloud().catch(function(err) { console.warn('Rent cloud save failed:', err); });
    }

    closeRentModal();

    showToast(L === 'en' ? '✅ Rent saved successfully!' : '✅ ভাড়া সফলভাবে সংরক্ষিত হয়েছে!', 'success');

    if (APP.currentPage === 'dashboard') {
        showDashboard();
    } else if (APP.currentPage === 'rent') {
        showRentReport();
    }
}

// ============================================================
// ✅ রেন্ট টোটাল আপডেট
// ============================================================
function updateRentTotals() {
    if (!APP.rentData || !APP.rentData.records) return;

    var totalRent = 0;
    var totalService = 0;
    var totalParking = 0;
    var totalOverall = 0;
    var totalPaid = 0;
    var totalDue = 0;

    APP.rentData.records.forEach(function(record) {
        var rRent = Number.parseFloat(record.rentAmount) || 0;
        var rService = Number.parseFloat(record.serviceCharge) || 0;
        var rParking = Number.parseFloat(record.parkingCharge) || 0;
        var rTotal = Number.parseFloat(record.totalAmount) || (rRent + rService + rParking);

        totalRent += rRent;
        totalService += rService;
        totalParking += rParking;
        totalOverall += rTotal;

        if (record.status === 'paid' || record.status === 'পরিশোধিত') {
            totalPaid += rTotal;
        } else {
            totalDue += rTotal;
        }
    });

    APP.rentData.totalRent = totalRent;
    APP.rentData.totalService = totalService;
    APP.rentData.totalParking = totalParking;
    APP.rentData.totalOverall = totalOverall;
    APP.rentData.totalPaid = totalPaid;
    APP.rentData.totalDue = totalDue;
}

// ============================================================
// ✅ বর্তমান মাসের রেন্ট পাওয়া
// ============================================================
function getCurrentMonthRent(meterId) {
    if (!APP.rentData || !APP.rentData.records) return null;

    var now = new Date();
    var currentMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');

    for (var i = 0; i < APP.rentData.records.length; i++) {
        var record = APP.rentData.records[i];
        if (record.meterId === meterId && record.month === currentMonth) {
            return record;
        }
    }
    return null;
}

// ============================================================
// ✅ রেন্ট রিপোর্ট দেখানো (কমা + এডিট সহ)
// ============================================================
function showRentReport() {
    var L = APP.language || 'bn';
    ensureRentData();
    
    var records = (APP.rentData.records || []).slice().sort(function(a, b) {
        var ma = (a && a.month) ? String(a.month) : '';
        var mb = (b && b.month) ? String(b.month) : '';
        var ca = (a && a.createdAt) ? String(a.createdAt) : '';
        var cb = (b && b.createdAt) ? String(b.createdAt) : '';
        return mb.localeCompare(ma) || cb.localeCompare(ca);
    });

    // ✅ মিটার ভিত্তিক গ্রুপিং
    var meterGroups = {};
    records.forEach(function(record) {
        var meterId = record.meterId || 'unknown';
        if (!meterGroups[meterId]) {
            meterGroups[meterId] = {
                meterName: record.meterName || 'Unknown',
                records: [],
                totalRent: 0,
                totalService: 0,
                totalParking: 0,
                totalOverall: 0,
                totalPaid: 0,
                totalDue: 0
            };
        }
        var rAmount = record.rentAmount || 0;
        var sCharge = record.serviceCharge || 0;
        var pCharge = record.parkingCharge || 0;
        var tAmount = record.totalAmount || (rAmount + sCharge + pCharge);
        var isPaid = (record.status === 'paid' || record.status === 'পরিশোধিত');

        meterGroups[meterId].records.push(record);
        meterGroups[meterId].totalRent += rAmount;
        meterGroups[meterId].totalService += sCharge;
        meterGroups[meterId].totalParking += pCharge;
        meterGroups[meterId].totalOverall += tAmount;
        if (isPaid) {
            meterGroups[meterId].totalPaid += tAmount;
        } else {
            meterGroups[meterId].totalDue += tAmount;
        }
    });

    var html = '<div class="card">';
    html += '<h2>🏠 ' + (L === 'en' ? 'Rent & Service Charge Report' : 'ভাড়া ও সার্ভিস চার্জ রিপোর্ট') + '</h2>';
    html += '<div style="display: flex; gap: 12px; margin-bottom: 16px; flex-wrap: wrap;">';
    html += '<button class="btn" onclick="showRentForm()" style="background: linear-gradient(135deg, #f59e0b, #d97706);">➕ ' + (L === 'en' ? 'Add Rent' : 'ভাড়া যোগ করুন') + '</button>';
    html += '<button class="btn btn-outline" onclick="navigateTo(\'dashboard\')">⬅ ' + (L === 'en' ? 'Back' : 'ফিরে যান') + '</button>';
    html += '</div>';

    // ============================================================
    // ✅ মিটার ভিত্তিক সারাংশ কার্ড
    // ============================================================
    html += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin: 16px 0;">';
    
    var meterKeys = Object.keys(meterGroups);
    if (meterKeys.length > 0) {
        meterKeys.forEach(function(meterId) {
            var group = meterGroups[meterId];
            var colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'];
            var colorIdx = meterKeys.indexOf(meterId) % colors.length;
            var grad = 'linear-gradient(135deg, ' + colors[colorIdx] + ', ' + colors[(colorIdx + 1) % colors.length] + ')';
            
            html += '<div style="background: ' + grad + '; border-radius: 14px; padding: 16px 18px; color: #fff; box-shadow: 0 4px 20px rgba(0,0,0,0.15);">';
            html += '<div style="font-size: 13px; font-weight: 600; opacity: 0.9; margin-bottom: 8px;">' + ((L === 'en' && typeof transliterateBnToEn === 'function') ? transliterateBnToEn(group.meterName || 'Unknown') : (group.meterName || 'Unknown')) + '</div>';
            html += '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; font-size: 13px;">';
            html += '<div style="opacity: 0.7;">' + (L === 'en' ? 'Rent' : 'ভাড়া') + ':</div><div style="font-weight: 700; text-align: right;">৳ ' + formatNumberWithComma(group.totalRent) + '</div>';
            html += '<div style="opacity: 0.7;">' + (L === 'en' ? 'Service' : 'সার্ভিস') + ':</div><div style="font-weight: 700; text-align: right;">৳ ' + formatNumberWithComma(group.totalService) + '</div>';
            if (group.totalParking > 0) {
                html += '<div style="opacity: 0.7;">' + (L === 'en' ? 'Parking' : 'পার্কিং') + ':</div><div style="font-weight: 700; text-align: right;">৳ ' + formatNumberWithComma(group.totalParking) + '</div>';
            }
            html += '<div style="opacity: 0.7; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 4px;">' + (L === 'en' ? 'Total' : 'মোট') + ':</div><div style="font-weight: 800; text-align: right; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 4px;">৳ ' + formatNumberWithComma(group.totalOverall) + '</div>';
            html += '<div style="color: #bbf7d0; font-weight: 600; padding-top: 2px;">' + (L === 'en' ? 'Paid' : 'পরিশোধিত') + ':</div><div style="font-weight: 700; text-align: right; color: #bbf7d0; padding-top: 2px;">৳ ' + formatNumberWithComma(group.totalPaid) + '</div>';
            html += '<div style="color: ' + (group.totalDue > 0 ? '#fecaca' : '#ffffff') + '; font-weight: 600;">' + (L === 'en' ? 'Due' : 'বকেয়া') + ':</div><div style="font-weight: 800; text-align: right; color: ' + (group.totalDue > 0 ? '#fecaca' : '#ffffff') + ';">৳ ' + formatNumberWithComma(group.totalDue) + '</div>';
            html += '</div>';
            html += '<div style="margin-top: 8px; font-size: 11px; opacity: 0.6;">' + (L === 'en' ? 'Records' : 'রেকর্ড') + ': ' + group.records.length + '</div>';
            html += '</div>';
        });
    } else {
        html += '<div style="grid-column: 1 / -1; text-align: center; padding: 20px; color: var(--text-light);">' + 
            (L === 'en' ? 'No rent records found.' : 'কোন ভাড়া রেকর্ড পাওয়া যায়নি।') + '</div>';
    }
    
    html += '</div>';

    // ============================================================
    // ✅ মিটার ভিত্তিক বিস্তারিত টেবিল (কমা + এডিট সহ)
    // ============================================================
    if (records.length > 0) {
        html += '<div style="overflow-x: auto; border-radius: 12px; border: 1px solid var(--border);">';
        html += '<table style="width: 100%; border-collapse: collapse; font-size: 13px; min-width: 800px;">';
        html += '<thead style="background: linear-gradient(135deg, #667eea, #764ba2);">';
        html += '<tr>';
        html += '<th style="padding: 12px 16px; text-align: left; color: #fff; font-weight: 600; font-size: 12px; text-transform: uppercase;">' + (L === 'en' ? 'Meter' : 'মিটার') + '</th>';
        html += '<th style="padding: 12px 16px; text-align: left; color: #fff; font-weight: 600; font-size: 12px; text-transform: uppercase;">' + (L === 'en' ? 'Month' : 'মাস') + '</th>';
        html += '<th style="padding: 12px 16px; text-align: right; color: #fff; font-weight: 600; font-size: 12px; text-transform: uppercase;">' + (L === 'en' ? 'Rent' : 'ভাড়া') + '</th>';
        html += '<th style="padding: 12px 16px; text-align: right; color: #fff; font-weight: 600; font-size: 12px; text-transform: uppercase;">' + (L === 'en' ? 'Service' : 'সার্ভিস') + '</th>';
        html += '<th style="padding: 12px 16px; text-align: right; color: #fff; font-weight: 600; font-size: 12px; text-transform: uppercase;">' + (L === 'en' ? 'Parking' : 'পার্কিং') + '</th>';
        html += '<th style="padding: 12px 16px; text-align: right; color: #fff; font-weight: 600; font-size: 12px; text-transform: uppercase;">' + (L === 'en' ? 'Total' : 'মোট') + '</th>';
        html += '<th style="padding: 12px 16px; text-align: center; color: #fff; font-weight: 600; font-size: 12px; text-transform: uppercase;">' + (L === 'en' ? 'Status' : 'স্ট্যাটাস') + '</th>';
        html += '<th style="padding: 12px 16px; text-align: center; color: #fff; font-weight: 600; font-size: 12px; text-transform: uppercase;">' + (L === 'en' ? 'Actions' : 'অ্যাকশন') + '</th>';
        html += '</tr></thead><tbody>';

        records.forEach(function(record, index) {
            var parts = record.month.split('-');
            var monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 
                              'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
            var monthName = monthNames[Number.parseInt(parts[1]) - 1] + ' ' + parts[0];
            
            var statusClass = record.status || 'pending';
            var statusText = statusClass === 'paid' ? (L === 'en' ? '✅ Paid' : '✅ পরিশোধিত') :
                             statusClass === 'pending' ? (L === 'en' ? '⏳ Pending' : '⏳ বাকি') :
                             (L === 'en' ? '⚠️ Overdue' : '⚠️ অতিদিন');

            var parkingDisplay = record.parkingCharge > 0 ? (record.parkingTypeName || 'পার্কিং') : '—';
            var parkingValue = record.parkingCharge > 0 ? '৳ ' + formatNumberWithComma(record.parkingCharge) : '—';

            html += '<tr style="' + (index % 2 === 0 ? 'background: var(--bg-primary);' : '') + '">';
            html += '<td style="padding: 10px 16px; font-weight: 600;">' + ((L === 'en' && typeof transliterateBnToEn === 'function') ? transliterateBnToEn(record.meterName || 'N/A') : (record.meterName || 'N/A')) + '</td>';
            html += '<td style="padding: 10px 16px;">' + monthName + '</td>';
            html += '<td style="padding: 10px 16px; text-align: right; font-weight: 600; color: #f59e0b;">৳ ' + formatNumberWithComma(record.rentAmount) + '</td>';
            html += '<td style="padding: 10px 16px; text-align: right; color: #059669;">৳ ' + formatNumberWithComma(record.serviceCharge) + '</td>';
            html += '<td style="padding: 10px 16px; text-align: right; color: #7c3aed;">' + parkingValue + ' <span style="font-size: 10px; opacity: 0.6;">' + parkingDisplay + '</span></td>';
            html += '<td style="padding: 10px 16px; text-align: right; font-weight: 700; color: #2563eb;">৳ ' + formatNumberWithComma(record.totalAmount) + '</td>';
            html += '<td style="padding: 10px 16px; text-align: center;"><span class="rent-badge ' + statusClass + '">' + statusText + '</span></td>';
            html += '<td style="padding: 10px 16px; text-align: center;">';
            html += '<button class="btn btn-sm" onclick="showRentForm(\'' + record.id + '\')" style="padding: 4px 10px; font-size: 11px; background: #3b82f6; color: #fff;">✏️</button> ';
            html += '<button class="btn btn-sm btn-danger" onclick="deleteRent(\'' + record.id + '\')" style="padding: 4px 10px; font-size: 11px;">🗑️</button>';
            html += '</td>';
            html += '</tr>';
        });

        html += '</tbody></table></div>';

        // ============================================================
        // ✅ মিটার ভিত্তিক গ্র্যান্ড টোটাল (কমা সহ)
        // ============================================================
        html += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 16px; background: linear-gradient(135deg, #f8fafc, #f1f5f9); border-radius: 12px; padding: 16px 20px; border: 1px solid #e2e8f0;">';
        
        meterKeys.forEach(function(meterId) {
            var group = meterGroups[meterId];
            html += '<div style="text-align: center;">';
            html += '<div style="font-size: 11px; color: #64748b; font-weight: 500;">' + ((L === 'en' && typeof transliterateBnToEn === 'function') ? transliterateBnToEn(group.meterName || 'Unknown') : (group.meterName || 'Unknown')) + '</div>';
            html += '<div style="font-size: 18px; font-weight: 700; color: #0f172a;">৳ ' + formatNumberWithComma(group.totalOverall) + '</div>';
            html += '<div style="font-size: 10px; color: #94a3b8;">' + group.records.length + ' ' + (L === 'en' ? 'records' : 'রেকর্ড') + '</div>';
            html += '</div>';
        });

        if (meterKeys.length > 0) {
            var grandTotal = 0;
            meterKeys.forEach(function(meterId) {
                grandTotal += meterGroups[meterId].totalOverall;
            });
            html += '<div style="text-align: center; border-left: 2px solid #e2e8f0; padding-left: 16px;">';
            html += '<div style="font-size: 11px; color: #64748b; font-weight: 500;">' + (L === 'en' ? 'Grand Total' : 'সর্বমোট') + '</div>';
            html += '<div style="font-size: 20px; font-weight: 800; background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">৳ ' + formatNumberWithComma(grandTotal) + '</div>';
            html += '<div style="font-size: 10px; color: #94a3b8;">' + records.length + ' ' + (L === 'en' ? 'total records' : 'মোট রেকর্ড') + '</div>';
            html += '</div>';
        }

        html += '</div>';
    }

    html += '</div>';
    document.getElementById('pageContent').innerHTML = html;
}

// ============================================================
// ✅ রেন্ট ডিলিট করা
// ============================================================
function deleteRent(rentId) {
    var L = APP.language || 'bn';
    
    if (!confirm(L === 'en' ? 'Are you sure you want to delete this rent record?' : 'আপনি কি এই ভাড়া রেকর্ড ডিলিট করতে চান?')) {
        return;
    }
    
    if (!APP.rentData || !APP.rentData.records) return;
    
    var index = -1;
    for (var i = 0; i < APP.rentData.records.length; i++) {
        if (APP.rentData.records[i].id === rentId) {
            index = i;
            break;
        }
    }
    
    if (index === -1) {
        showToast(L === 'en' ? 'Record not found' : 'রেকর্ড পাওয়া যায়নি', 'error');
        return;
    }
    
    APP.rentData.records.splice(index, 1);
    updateRentTotals();
    
    if (typeof saveAllToCloud === 'function') {
        saveAllToCloud().catch(function(err) { console.warn('Rent cloud save failed:', err); });
    }
    
    showToast(L === 'en' ? '✅ Rent record deleted!' : '✅ ভাড়া রেকর্ড ডিলিট করা হয়েছে!', 'success');
    showRentReport();
}

// ============================================================
// ✅ ড্যাশবোর্ডে রেন্ট উইজেট (কমা সহ)
// ============================================================
function renderRentWidget() {
    var L = APP.language || 'bn';
    ensureRentData();
    
    if (!APP.rentData.records || APP.rentData.records.length === 0) {
        return '<div class="rent-widget" style="background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460); border-radius: 16px; padding: 16px 20px; margin-bottom: 20px; color: #fff; box-shadow: 0 8px 32px rgba(0,0,0,0.3);">' +
            '<div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">' +
            '<div style="display: flex; align-items: center; gap: 10px;">' +
            '<div style="width: 40px; height: 40px; background: linear-gradient(135deg, #f59e0b, #d97706); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);">🏠</div>' +
            '<div><div style="font-size: 10px; opacity: 0.6; text-transform: uppercase; letter-spacing: 0.5px;">' + (L === 'en' ? 'Rent & Service' : 'ভাড়া ও সার্ভিস') + '</div>' +
            '<div style="font-size: 13px; opacity: 0.6;">' + (L === 'en' ? 'No records yet' : 'এখনও কোনো রেকর্ড নেই') + '</div></div></div>' +
            '<button onclick="showRentForm()" style="background: linear-gradient(135deg, #f59e0b, #d97706); border: none; color: #fff; padding: 8px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3); font-size: 12px;">' +
            '<i class="fas fa-plus"></i> ' + (L === 'en' ? 'Add' : 'যোগ') +
            '</button></div></div>';
    }

    updateRentTotals();

    var now = new Date();
    var currentMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');

    var currentRent = null;
    if (APP.activeMeterId) {
        currentRent = getCurrentMonthRent(APP.activeMeterId);
    }
    if (!currentRent && APP.rentData.records.length > 0) {
        currentRent = APP.rentData.records[APP.rentData.records.length - 1];
    }

    var totalAmount = currentRent ? currentRent.totalAmount : 0;

    var monthDisplay = currentRent ? currentRent.month : currentMonth;
    var parts = monthDisplay.split('-');
    var monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var monthName = monthNames[Number.parseInt(parts[1]) - 1] + ' ' + parts[0];

    var meterDisplayName = currentRent ? currentRent.meterName : '';
    if (!meterDisplayName && currentRent) {
        var meter = APP.meters.find(function(m) { return m.id === currentRent.meterId; });
        if (meter) {
            meterDisplayName = getMeterDisplayName(meter);
        }
    }

    return '<div class="rent-widget" style="background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460); border-radius: 16px; padding: 16px 20px; margin-bottom: 20px; color: #fff; box-shadow: 0 8px 32px rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.06);">' +
        '<div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">' +
        '<div style="display: flex; align-items: center; gap: 10px;">' +
        '<div style="width: 40px; height: 40px; background: linear-gradient(135deg, #f59e0b, #d97706); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);">🏠</div>' +
        '<div><div style="font-size: 10px; opacity: 0.6; text-transform: uppercase; letter-spacing: 0.5px;">' + (L === 'en' ? 'Rent & Service' : 'ভাড়া ও সার্ভিস') + '</div>' +
        '<div style="font-size: 16px; font-weight: 700; color: #fbbf24;">৳ ' + formatNumberWithComma(totalAmount) + '</div>' +
        (meterDisplayName ? '<div style="font-size: 11px; opacity: 0.7;">' + meterDisplayName + ' - ' + monthName + '</div>' : '') +
        '</div></div>' +
        '<div style="display: flex; gap: 8px;">' +
        '<button onclick="showRentForm()" style="background: linear-gradient(135deg, #f59e0b, #d97706); border: none; color: #fff; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3); font-size: 12px;">' +
        '<i class="fas fa-plus"></i> ' + (L === 'en' ? 'Add' : 'যোগ') +
        '</button>' +
        '<button onclick="showRentReport()" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); color: #fff; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s ease; font-size: 12px; backdrop-filter: blur(4px);">' +
        '<i class="fas fa-list"></i> ' + (L === 'en' ? 'History' : 'ইতিহাস') +
        '</button>' +
        '</div></div></div>';
}