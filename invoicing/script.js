let masterData = (typeof MASTER_DATA !== 'undefined') ? MASTER_DATA : {}; // Populated from master_data.js or fallback
let currentTemplate = 'hanniel'; // Track current template for item filtering

// Template Configurations
const templates = {
    "christmas": {
        name: "Christmas 2026 - Little Hanniel",
        background: "url('invoice_bg_christmas_2026b.jpg')",
        textColor: "#5A4A3A"
    },
    "christmashp": {
        name: "Christmas 2026 - Hanniel Patisserie",
        background: "url('invoice_bg_christmas_hp_2026b.jpg')",
        textColor: "#5A4A3A"
    },
    "cny": {
        name: "CNY 2026",
        background: (typeof cnyBgBase64 !== 'undefined') ? `url('${cnyBgBase64}')` : "url('invoice_bg_chinese.jpeg')",
        textColor: "#5A4A3A"
    },
    "eid": {
        name: "EID 2026",
        background: (typeof eidBgBase64 !== 'undefined') ? `url('${eidBgBase64}')` : "url('invoice_bg_eid.png')",
        textColor: "#5A4A3A"
    },
    "eidhp": {
        name: "EIDHP 2026",
        background: (typeof eidhpBgBase64 !== 'undefined') ? `url('${eidhpBgBase64}')` : "url('invoice_bg_eidhp.jpg')",
        textColor: "#5A4A3A"
    },
    "cnyhp": {
        name: "CNYHP 2026",
        background: (typeof cnyhpBgBase64 !== 'undefined') ? `url('${cnyhpBgBase64}')` : "url('invoice_bg_chinese_hp.jpeg')",
        textColor: "#5A4A3A"
    },
    "hanniel": {
        name: "Little Hanniel",
        background: (typeof hannielBgBase64 !== 'undefined') ? `url('${hannielBgBase64}')` : "url('invoice_bg_hanniel.png')",
        textColor: '#5A4A3A',
        accentColor: '#B0A090'
    },
    "hanniel-dp": {
        name: "Little Hanniel - DP",
        background: (typeof hannielBgBase64 !== 'undefined') ? `url('${hannielBgBase64}')` : "url('invoice_bg_hanniel.png')",
        textColor: '#5A4A3A',
        accentColor: '#B0A090'
    },
    "hanniel-fi": {
        name: "Little Hanniel - FI",
        background: (typeof hannielBgBase64 !== 'undefined') ? `url('${hannielBgBase64}')` : "url('invoice_bg_hanniel.png')",
        textColor: '#5A4A3A',
        accentColor: '#B0A090'
    }
};

// Initialize — load catalog from API (D1 source of truth), then boot UI
document.addEventListener('DOMContentLoaded', () => {
    loadMasterDataFromApi()
        .then(() => {
            switchTemplate('hanniel');
            updateAllDropdowns();
            addItemRow();
        })
        .catch((err) => {
            console.warn('[invoicing] API catalog load failed, using master_data.js fallback:', err);
            masterData = (typeof MASTER_DATA !== 'undefined') ? MASTER_DATA : masterData;
            switchTemplate('hanniel');
            updateAllDropdowns();
            addItemRow();
        });
});

/** Fetch full product list from /api/products and replace masterData */
async function loadMasterDataFromApi() {
    const res = await fetch('/api/products', { headers: { Accept: 'application/json' } });
    if (!res.ok) {
        throw new Error(`GET /api/products HTTP ${res.status}`);
    }
    const data = await res.json();
    const products = data.products;
    if (!products || typeof products !== 'object') {
        throw new Error('Invalid /api/products response');
    }
    masterData = products;
}

function switchTemplate(templateId) {
    currentTemplate = templateId;
    const config = templates[templateId];
    if (!config) return;

    const captureArea = document.getElementById('invoice-capture');

    // Update background
    if (config.background.startsWith('url')) {
        captureArea.style.backgroundImage = config.background;
        captureArea.style.backgroundColor = config.bgColor || 'transparent';
        captureArea.style.backgroundSize = config.bgSize || 'cover';
        captureArea.style.backgroundPosition = config.bgPosition || 'center';
        captureArea.style.backgroundRepeat = 'no-repeat';
    } else {
        captureArea.style.backgroundImage = 'none';
        captureArea.style.backgroundColor = config.background;
    }

    // Update text color
    captureArea.style.color = config.textColor;

    // Toggle EIDHP rounded border + transparency overlay
    if (templateId === 'eidhp') {
        captureArea.classList.add('eidhp-active');
    } else {
        captureArea.classList.remove('eidhp-active');
    }

    // Toggle INVOICE header visibility & Spacing
    const invoiceHeader = document.getElementById('invoice-header');
    const headerSection = document.getElementById('header-section');
    const depositSubheader = document.getElementById('deposit-subheader');
    const footerContainer = document.getElementById('footer-positioning-container');
    const christmashpInfo = document.getElementById('christmashpAdditionalInfo');
    if (christmashpInfo) christmashpInfo.classList.add('hidden');
    if (invoiceHeader) invoiceHeader.style.marginTop = '';
    const invoiceMetaEl = document.getElementById('invoice-meta');
    if (invoiceMetaEl) invoiceMetaEl.style.marginTop = '';

    if (templateId === 'hanniel' || templateId === 'hanniel-dp' || templateId === 'hanniel-fi') {
        invoiceHeader.style.visibility = 'hidden';
        headerSection.style.marginBottom = '150px';
        // Adjust footer position: FI needs more space due to Balance Due field
        if (templateId === 'hanniel-fi') {
            if (footerContainer) footerContainer.style.bottom = '140px';
        } else {
            if (footerContainer) footerContainer.style.bottom = '200px';
        }

        if (depositSubheader) {
            if (templateId === 'hanniel-dp') {
                depositSubheader.style.display = 'block';
                depositSubheader.textContent = 'Deposit Invoice';
            } else if (templateId === 'hanniel-fi') {
                depositSubheader.style.display = 'block';
                depositSubheader.textContent = 'Final Invoice';
            } else {
                depositSubheader.style.display = 'none';
            }
        }

        // Update Notes content based on template
        const notesContent = document.querySelector('#notesArea p');
        if (notesContent) {
            if (templateId === 'hanniel-fi') {
                notesContent.innerHTML = 'Thank you for your order. <br>Kindly complete the remaining payment prior to delivery.';
            } else if (templateId === 'hanniel-dp') {
                notesContent.innerHTML = 'Custom order will be prepared after deposit confirmation. <br>Remaining payment will be settled before delivery.';
            }
        }
        // Hide CNY, CNYHP, EID, EIDHP Additional Information
        const cnyInfo1 = document.getElementById('cnyAdditionalInfo');
        if (cnyInfo1) cnyInfo1.classList.add('hidden');
        const cnyhpInfo1 = document.getElementById('cnyhpAdditionalInfo');
        if (cnyhpInfo1) cnyhpInfo1.classList.add('hidden');
        const eidInfo1 = document.getElementById('eidAdditionalInfo');
        if (eidInfo1) eidInfo1.classList.add('hidden');
        const eidhpInfo1 = document.getElementById('eidhpAdditionalInfo');
        if (eidhpInfo1) eidhpInfo1.classList.add('hidden');
    } else if (templateId === 'cny') {
        invoiceHeader.style.visibility = 'hidden';
        headerSection.style.marginBottom = '180px'; // Configurable: push BILL TO further down for CNY
        if (footerContainer) footerContainer.style.bottom = '280px';
        if (depositSubheader) depositSubheader.style.display = 'none';
        // Show CNY Additional Information, hide CNYHP, EID & EIDHP
        const cnyInfo = document.getElementById('cnyAdditionalInfo');
        if (cnyInfo) cnyInfo.classList.remove('hidden');
        const cnyhpInfo = document.getElementById('cnyhpAdditionalInfo');
        if (cnyhpInfo) cnyhpInfo.classList.add('hidden');
        const eidInfo = document.getElementById('eidAdditionalInfo');
        if (eidInfo) eidInfo.classList.add('hidden');
        const eidhpInfo = document.getElementById('eidhpAdditionalInfo');
        if (eidhpInfo) eidhpInfo.classList.add('hidden');
    } else if (templateId === 'eid') {
        invoiceHeader.style.visibility = 'hidden';
        headerSection.style.marginBottom = '180px'; // Same as CNY
        if (footerContainer) footerContainer.style.bottom = '280px';
        if (depositSubheader) depositSubheader.style.display = 'none';
        // Show EID Additional Information, hide CNY, CNYHP & EIDHP
        const eidInfo2 = document.getElementById('eidAdditionalInfo');
        if (eidInfo2) {
            eidInfo2.classList.remove('hidden');
            eidInfo2.style.color = '#3D2E1F';
        }
        const cnyInfo = document.getElementById('cnyAdditionalInfo');
        if (cnyInfo) cnyInfo.classList.add('hidden');
        const cnyhpInfo = document.getElementById('cnyhpAdditionalInfo');
        if (cnyhpInfo) cnyhpInfo.classList.add('hidden');
        const eidhpInfo = document.getElementById('eidhpAdditionalInfo');
        if (eidhpInfo) eidhpInfo.classList.add('hidden');
        // Darken Delivery Fee text for EID
        const deliveryFeeSection = footerContainer ? footerContainer.querySelector('.flex.items-center.gap-2') : null;
        if (deliveryFeeSection) deliveryFeeSection.style.color = '#3D2E1F';
    } else if (templateId === 'cnyhp') {
        invoiceHeader.style.visibility = 'visible'; // INVOICE wording visible for CNYHP
        invoiceHeader.style.marginTop = '70px';      // Push INVOICE down
        headerSection.style.marginBottom = '80px';  // Push BILL TO up
        if (footerContainer) footerContainer.style.bottom = '300px';
        if (depositSubheader) depositSubheader.style.display = 'none';
        // Hide CNY, EID & EIDHP Additional Information, show CNYHP Additional Information
        const cnyInfo = document.getElementById('cnyAdditionalInfo');
        if (cnyInfo) cnyInfo.classList.add('hidden');
        const cnyhpInfo = document.getElementById('cnyhpAdditionalInfo');
        if (cnyhpInfo) cnyhpInfo.classList.remove('hidden');
        const eidInfo = document.getElementById('eidAdditionalInfo');
        if (eidInfo) eidInfo.classList.add('hidden');
        const eidhpInfo = document.getElementById('eidhpAdditionalInfo');
        if (eidhpInfo) eidhpInfo.classList.add('hidden');
    } else if (templateId === 'eidhp') {
        invoiceHeader.style.visibility = 'visible'; // INVOICE wording visible for EIDHP
        invoiceHeader.style.marginTop = '70px';      // Push INVOICE down
        headerSection.style.marginBottom = '80px';  // Push BILL TO up
        if (footerContainer) footerContainer.style.bottom = '300px';
        if (depositSubheader) depositSubheader.style.display = 'none';
        // Show EIDHP Additional Information, hide CNY, CNYHP & EID
        const cnyInfo = document.getElementById('cnyAdditionalInfo');
        if (cnyInfo) cnyInfo.classList.add('hidden');
        const cnyhpInfo = document.getElementById('cnyhpAdditionalInfo');
        if (cnyhpInfo) cnyhpInfo.classList.add('hidden');
        const eidInfo = document.getElementById('eidAdditionalInfo');
        if (eidInfo) eidInfo.classList.add('hidden');
        const eidhpInfo = document.getElementById('eidhpAdditionalInfo');
        if (eidhpInfo) eidhpInfo.classList.remove('hidden');
    } else if (templateId === 'christmas' || templateId === 'christmashp') {
        // Christmas 2026 — INVOICE top-right, BILL TO pushed below top-left gift art
        invoiceHeader.style.visibility = 'visible';
        // Invoice No/Date: +20px clear of the INVOICE wordmark; BILL TO stays put (160 - 20)
        if (invoiceMetaEl) invoiceMetaEl.style.marginTop = '28px';
        headerSection.style.marginBottom = '140px';
        if (footerContainer) footerContainer.style.bottom = (templateId === 'christmashp') ? '395px' : christmasFooterBottom();
        if (depositSubheader) depositSubheader.style.display = 'none';
        ['cnyAdditionalInfo','cnyhpAdditionalInfo','eidAdditionalInfo','eidhpAdditionalInfo'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
        if (templateId === 'christmashp' && christmashpInfo) christmashpInfo.classList.remove('hidden');
    } else {
        invoiceHeader.style.visibility = 'visible';
        headerSection.style.marginBottom = ''; // Reverts to CSS default (mb-12)
        if (footerContainer) footerContainer.style.bottom = '360px';
        if (depositSubheader) depositSubheader.style.display = 'none';
        // Hide CNY, CNYHP, EID, EIDHP Additional Information
        const cnyInfo2 = document.getElementById('cnyAdditionalInfo');
        if (cnyInfo2) cnyInfo2.classList.add('hidden');
        const cnyhpInfo2 = document.getElementById('cnyhpAdditionalInfo');
        if (cnyhpInfo2) cnyhpInfo2.classList.add('hidden');
        const eidInfo2 = document.getElementById('eidAdditionalInfo');
        if (eidInfo2) eidInfo2.classList.add('hidden');
        const eidhpInfo2 = document.getElementById('eidhpAdditionalInfo');
        if (eidhpInfo2) eidhpInfo2.classList.add('hidden');
    }

    // Toggle Item Description Visibility
    const descriptionInputs = document.querySelectorAll('.item-description');
    descriptionInputs.forEach(input => {
        if (templateId === 'hanniel-dp' || templateId === 'hanniel-fi') {
            input.classList.remove('hidden');
        } else {
            input.classList.add('hidden');
        }
    });

    // Toggle Order Value, Deposit, Balance Due, and Notes Visibility (DP/FI Only)
    const orderArea = document.getElementById('orderValueArea');
    const depositArea = document.getElementById('depositInputArea');
    const depositLabel = document.getElementById('depositLabel');
    const balanceDueArea = document.getElementById('balanceDueArea');
    const notesArea = document.getElementById('notesArea');
    const courtesyArea = document.getElementById('courtesyAdjustmentRow');
    const courtesyControl = document.getElementById('courtesyAdjustmentControlArea');

    if (templateId === 'hanniel-dp' || templateId === 'hanniel-fi') {
        if (orderArea) orderArea.classList.remove('hidden');
        if (depositArea) depositArea.classList.remove('hidden');
        if (notesArea) notesArea.classList.remove('hidden');
        if (courtesyArea) courtesyArea.classList.remove('hidden');
        if (courtesyControl) courtesyControl.classList.remove('hidden');

        // Template-specific settings
        if (templateId === 'hanniel-fi') {
            if (depositLabel) depositLabel.textContent = 'Deposit Paid';
            if (balanceDueArea) balanceDueArea.classList.remove('hidden');
        } else {
            if (depositLabel) depositLabel.textContent = 'Deposit';
            if (balanceDueArea) balanceDueArea.classList.add('hidden');
        }
    } else {
        if (orderArea) orderArea.classList.add('hidden');
        if (depositArea) depositArea.classList.add('hidden');
        if (balanceDueArea) balanceDueArea.classList.add('hidden');
        if (notesArea) notesArea.classList.add('hidden');
        if (courtesyArea) courtesyArea.classList.add('hidden');
        if (courtesyControl) courtesyControl.classList.add('hidden');
    }

    updateAllDropdowns();
}

// CSV loading removed in favor of JS data sync

function updateAllDropdowns() {
    const selects = document.querySelectorAll('.item-select');
    selects.forEach(select => {
        const currentValue = select.value;
        const optionsHtml = buildOptionsHtml(currentTemplate);
        select.innerHTML = optionsHtml;
        select.value = currentValue; // Try to restore selection

        // Refresh the row data (price and total) in case master data changed
        if (select.value) {
            updateRow(select);
        }
    });
}

// Group order + rules for the item dropdown. Items are sorted into one of
// these buckets by name, then alphabetically within each group. Items that
// match no rule fall into "Other" at the end.
const ITEM_GROUP_RULES = [
    { label: 'Cookies',        match: (n) => !n.toLowerCase().includes('overnight') && /(almond choco|raisin oat|double choco oat|cookies jar)/i.test(n) },
    { label: 'Overnight Oats', match: (n) => /overnight oats/i.test(n) },
    { label: 'Hampers',        match: (n) => /hamper/i.test(n) },
    { label: 'Gimbap',         match: (n) => /gimbap/i.test(n) },
    { label: 'Loaf',           match: (n) => /loaf/i.test(n) },
    { label: 'Cakes',          match: (n) => /cake/i.test(n) },
    { label: 'Sides',          match: (n) => /^(japchae|sides?)/i.test(n) },
    { label: 'Custom',         match: (n) => /custom/i.test(n) },
];

function categorizeItem(name) {
    for (const rule of ITEM_GROUP_RULES) {
        if (rule.match(name)) return rule.label;
    }
    return 'Other';
}

function buildOptionsHtml(templateId) {
    const filtered = Object.keys(masterData)
        .filter((k) => masterData[k].template === templateId)
        .map((k) => ({ id: k, name: masterData[k].name || textFromKey(k) }));

    const groups = {};
    for (const it of filtered) {
        const cat = categorizeItem(it.name);
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(it);
    }

    let html = '<option value="">Select Item</option>';
    // Preserve the canonical group order; then any unexpected "Other".
    const orderedLabels = ITEM_GROUP_RULES.map((r) => r.label);
    if (groups.Other) orderedLabels.push('Other');

    for (const label of orderedLabels) {
        const items = (groups[label] || []).slice().sort((a, b) => a.name.localeCompare(b.name));
        if (items.length === 0) continue;
        html += `<optgroup label="${label}">`;
        for (const it of items) {
            html += `<option value="${it.id}">${escapeHtml(it.name)}</option>`;
        }
        html += '</optgroup>';
    }
    return html;
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function textFromKey(key) {
    return key.includes('::') ? key.split('::')[0] : key;
}

function addItemRow() {
    const tbody = document.getElementById('invoiceItems');
    const tr = document.createElement('tr');

    const optionsHtml = buildOptionsHtml(currentTemplate);

    tr.innerHTML = `
        <td>
            <select class="item-select" onchange="updateRow(this)">
                ${optionsHtml}
            </select>
            <input type="text" placeholder="Item description..." 
                class="item-description w-full bg-transparent border-none focus:outline-none italic text-[#5A4A3A]/60 ${currentTemplate === 'hanniel-dp' || currentTemplate === 'hanniel-fi' ? '' : 'hidden'}" 
                style="font-size: 0.85rem; margin-top: 2px;">
        </td>
        <td class="text-center">
            <input type="number" class="w-12 text-center bg-transparent border-b border-[#5A4A3A]/20 focus:outline-none" value="1" min="1" oninput="updateRow(this)">
        </td>
        <td class="text-right font-karla text-[#5A4A3A]/80 unit-price">0</td>
        <td class="text-right font-karla font-bold row-total">0</td>
        <td class="text-center print:hidden pl-4">
            <button onclick="removeRow(this)" class="bg-red-100 hover:bg-red-200 text-red-700 font-bold py-1 px-3 rounded text-xs tracking-wider uppercase transition-colors">Delete</button>
        </td>
    `;
    tbody.appendChild(tr);
    applyRowAwareFooter();
}

function removeRow(btn) {
    btn.closest('tr').remove();
    calculateGrandTotal();
}

function updateRow(element) {
    const row = element.closest('tr');
    const select = row.querySelector('.item-select');
    const qtyInput = row.querySelector('input[type="number"]');
    const unitDisplay = row.querySelector('.unit-price');
    const totalDisplay = row.querySelector('.row-total');

    const itemName = select.value;
    const qty = parseInt(qtyInput.value) || 0;
    const itemData = masterData[itemName];
    const price = itemData ? itemData.price : 0;

    unitDisplay.textContent = formatIDR(price);

    const total = qty * price;
    totalDisplay.dataset.value = total; // Store raw value for calc
    totalDisplay.textContent = formatIDR(total);

    calculateGrandTotal();
}

function calculateGrandTotal() {
    const totals = document.querySelectorAll('.row-total');
    let subtotal = 0;
    totals.forEach(el => {
        subtotal += parseFloat(el.dataset.value || 0);
    });

    const ongkirInput = document.getElementById('ongkirInput');
    const ongkir = parseFloat(ongkirInput.value) || 0;

    // Calculate Discount
    const discountSelect = document.getElementById('specialDiscount');
    const discountRate = parseFloat(discountSelect ? discountSelect.value : 0);
    const discountAmount = subtotal * discountRate;

    // Update Discount Display and Label
    const discountDisplay = document.getElementById('discountValue');
    const discountLabel = document.getElementById('discountLabel');

    if (discountDisplay) {
        discountDisplay.textContent = '-' + formatIDR(discountAmount);
    }
    if (discountLabel && discountSelect) {
        const selectedText = discountSelect.options[discountSelect.selectedIndex].text;
        if (discountRate > 0) {
            discountLabel.textContent = `Special Discount (${selectedText})`;
        } else {
            discountLabel.textContent = 'Special Discount';
        }
    }

    // Calculate Courtesy Adjustment (DP Only)
    const courtesyInput = document.getElementById('courtesyAdjustmentInput');
    const courtesyAmount = parseFloat(courtesyInput ? courtesyInput.value : 0) || 0;
    const courtesyDisplay = document.getElementById('courtesyAdjustmentValue');
    if (courtesyDisplay) {
        courtesyDisplay.textContent = '-' + formatIDR(courtesyAmount);
    }

    let grandTotal = subtotal - discountAmount + ongkir;

    // Update Total Order Value (DP/FI: Subtotal - Discount - Courtesy, excluding Ongkir)
    const orderValueDisplay = document.getElementById('orderValue');
    const totalOrderValue = subtotal - discountAmount - courtesyAmount;
    if (orderValueDisplay) {
        orderValueDisplay.textContent = formatIDR(totalOrderValue);
    }

    // Get deposit value
    const depositInput = document.getElementById('depositInput');
    const depositValue = parseFloat(depositInput ? depositInput.value : 0) || 0;

    // SPECIAL LOGIC FOR DP: Grand Total = Deposit
    if (currentTemplate === 'hanniel-dp') {
        grandTotal = depositValue;
    }

    // SPECIAL LOGIC FOR FI: Balance Due = Total Order Value - Deposit Paid, Grand Total = Balance Due + Ongkir
    if (currentTemplate === 'hanniel-fi') {
        const balanceDue = totalOrderValue - depositValue;
        const balanceDueDisplay = document.getElementById('balanceDueValue');
        if (balanceDueDisplay) {
            balanceDueDisplay.textContent = formatIDR(balanceDue);
        }
        grandTotal = balanceDue + ongkir;
    }

    document.getElementById('grandTotal').textContent = formatIDR(grandTotal);

    // Update row/footer visibility
    toggleFooterRows();
}

// Little Hanniel Christmas: 5+ item rows reach the Delivery Fee / Grand Total
// band at 275px, so drop it to 240px (still clear of the bottom candy-cane art).
function christmasFooterBottom() {
    const rows = document.querySelectorAll('#invoiceItems tr').length;
    return rows >= 5 ? '240px' : '275px';
}

function applyRowAwareFooter() {
    if (currentTemplate !== 'christmas') return;
    const footerContainer = document.getElementById('footer-positioning-container');
    if (footerContainer) footerContainer.style.bottom = christmasFooterBottom();
}

function toggleFooterRows() {
    applyRowAwareFooter();
    const discountSelect = document.getElementById('specialDiscount');
    const courtesyInput = document.getElementById('courtesyAdjustmentInput');
    const footer = document.getElementById('invoiceFooter');
    const discountRow = document.getElementById('specialDiscountRow');
    const courtesyRow = document.getElementById('courtesyAdjustmentRow');

    if (footer) {
        const hasDiscount = discountSelect && parseFloat(discountSelect.value) > 0;
        const hasCourtesy = courtesyInput && (parseFloat(courtesyInput.value) || 0) > 0;

        // Show footer if either exists, or if we are in DP/FI template
        if (hasDiscount || hasCourtesy || currentTemplate === 'hanniel-dp' || currentTemplate === 'hanniel-fi') {
            footer.classList.remove('hidden');
        } else {
            footer.classList.add('hidden');
        }

        // Individual row toggling
        if (discountRow) {
            if (hasDiscount) discountRow.classList.remove('hidden');
            else discountRow.classList.add('hidden');
        }
        if (courtesyRow) {
            if (hasCourtesy) courtesyRow.classList.remove('hidden');
            else courtesyRow.classList.add('hidden');
        }
    }
}

function formatIDR(num) {
    return num.toLocaleString('id-ID');
}

// ---------------------------------------------------------------------------
// Build the API payload from current DOM state.
// Used by generateInvoice() to call /api/invoice/store first (reserves a
// fresh invoice number in D1), then the html2canvas screenshot includes
// the assigned Invoice No + Date.
// ---------------------------------------------------------------------------
function buildStorePayload() {
    const items = [];
    document.querySelectorAll('#invoiceItems tr').forEach(row => {
        const select = row.querySelector('.item-select');
        const qtyInput = row.querySelector('input[type="number"]');
        const descInput = row.querySelector('.item-description');
        const productId = select ? select.value : '';
        const qty = qtyInput ? (parseInt(qtyInput.value, 10) || 0) : 0;
        if (!productId || qty < 1) return;
        const item = { product_id: productId, quantity: qty };
        if (descInput && descInput.value && descInput.value.trim() !== '') {
            item.description = descInput.value.trim();
        }
        items.push(item);
    });

    const customerName = (document.getElementById('billName').value || '').trim();
    const ongkir = parseFloat((document.getElementById('ongkirInput') || {}).value) || 0;
    const discountSelect = document.getElementById('specialDiscount');
    const discountRate = discountSelect ? (parseFloat(discountSelect.value) || 0) : 0;
    const courtesyInput = document.getElementById('courtesyAdjustmentInput');
    const courtesyAdjustment = courtesyInput ? (parseFloat(courtesyInput.value) || 0) : 0;
    const depositInput = document.getElementById('depositInput');
    const depositPaid = depositInput ? (parseFloat(depositInput.value) || 0) : 0;

    return {
        template: currentTemplate,
        customer_name: customerName,
        items,
        delivery_fee: ongkir,
        discount_rate: discountRate,
        courtesy_adjustment: courtesyAdjustment,
        deposit_paid: depositPaid,
    };
}

// Format YYYY-MM-DD as "DD MMM YYYY" (matches html-builder.ts formatInvoiceDate)
// so the UI shows the same date format as the rendered invoice image.
function formatInvoiceDateForUi(isoDate) {
    if (!isoDate) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const [y, m, d] = isoDate.split('-');
    if (!y || !m || !d) return isoDate;
    return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
}

async function reserveInvoiceNumber() {
    const payload = buildStorePayload();
    if (!payload.customer_name) {
        throw new Error('Customer name is required (BILL TO field is empty).');
    }
    if (payload.items.length === 0) {
        throw new Error('Add at least one item before generating the invoice.');
    }

    const res = await fetch('/api/invoice/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!res.ok) {
        let errMsg = `HTTP ${res.status}`;
        try {
            const body = await res.json();
            errMsg = body.error || JSON.stringify(body);
        } catch (_) { /* ignore body parse */ }
        throw new Error(`/api/invoice/store failed: ${errMsg}`);
    }
    return res.json();  // { invoice_no, invoice_date, ... }
}

function showInvoiceMeta(invoiceNo, invoiceDate) {
    const meta = document.getElementById('invoice-meta');
    const noEl = document.getElementById('invoice-meta-no-value');
    const dateEl = document.getElementById('invoice-meta-date-value');
    if (noEl) noEl.textContent = invoiceNo || '—';
    if (dateEl) dateEl.textContent = invoiceDate
        ? formatInvoiceDateForUi(invoiceDate)
        : '—';
    if (meta) meta.classList.remove('hidden');
}

function generateInvoice() {
    const captureArea = document.getElementById('invoice-capture');

    if (typeof html2canvas === 'undefined') {
        alert('Error: html2canvas library is not loaded.');
        return;
    }

    // Phase 1: reserve a fresh invoice number in D1 via /api/invoice/store.
    // This must happen BEFORE html2canvas so the Invoice No + Date block is
    // populated and visible in the rendered screenshot.
    reserveInvoiceNumber()
        .then(stored => {
            showInvoiceMeta(stored.invoice_no, stored.invoice_date);
            // Phase 2: render DOM to JPEG via html2canvas.
            return runHtml2Canvas(captureArea, stored);
        })
        .catch(err => {
            console.error(err);
            alert('Error generating invoice: ' + err.message);
        });
}

function runHtml2Canvas(captureArea, stored) {
    return html2canvas(captureArea, {
        scale: 1.5, // Reduced from 2 to optimize size
        useCORS: true,
        backgroundColor: '#ffffff', // Ensure white background for JPEG
        onclone: (clonedDoc) => {
            // Find all elements with 'print:hidden' class in the cloned document
            const hiddenElements = clonedDoc.querySelectorAll('.print\\:hidden');
            hiddenElements.forEach(el => {
                el.style.display = 'none';
            });

            // Hide dropdown arrows and description placeholders for the snapshot
            const selects = clonedDoc.querySelectorAll('.item-select');
            selects.forEach(el => {
                el.style.backgroundImage = 'none';
                el.style.paddingRight = '0'; // align text nicely without the arrow gap
            });

            const descriptions = clonedDoc.querySelectorAll('.item-description');
            descriptions.forEach(el => {
                if (!el.value) {
                    el.style.display = 'none'; // Hide if empty
                } else {
                    el.placeholder = ''; // Remove placeholder if text exists
                }
            });

            const depositInput = clonedDoc.getElementById('depositInput');
            if (depositInput) {
                if (!depositInput.value || depositInput.value === "0") {
                    clonedDoc.getElementById('depositInputArea').style.display = 'none';
                } else {
                    depositInput.placeholder = '';
                }
            }

            const orderValueArea = clonedDoc.getElementById('orderValueArea');
            const orderValueDisplay = clonedDoc.getElementById('orderValue');
            if (orderValueArea && orderValueDisplay) {
                if (orderValueDisplay.textContent === "0" || (currentTemplate !== 'hanniel-dp' && currentTemplate !== 'hanniel-fi')) {
                    orderValueArea.style.display = 'none';
                }
            }

            // Hide Special Discount row if zero or not DP/FI
            const discountRow = clonedDoc.getElementById('specialDiscountRow');
            const discountSelect = document.getElementById('specialDiscount');
            if (discountRow && discountSelect) {
                if (parseFloat(discountSelect.value) === 0) {
                    discountRow.style.display = 'none';
                } else if (currentTemplate === 'hanniel-dp' || currentTemplate === 'hanniel-fi') {
                    // Always show for DP/FI if non-zero
                    discountRow.style.display = 'table-row';
                }
            }

            // Hide Courtesy Adjustment row if zero
            const courtesyRow = clonedDoc.getElementById('courtesyAdjustmentRow');
            const courtesyInput = document.getElementById('courtesyAdjustmentInput');
            if (courtesyRow && courtesyInput) {
                if (!courtesyInput.value || courtesyInput.value === "0" || (currentTemplate !== 'hanniel-dp' && currentTemplate !== 'hanniel-fi')) {
                    courtesyRow.style.display = 'none';
                } else {
                    courtesyRow.style.display = 'table-row';
                }
            }
        }
    }).then(canvas => {
        try {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const timestamp = `${year}${month}${day}_${hours}${minutes}${seconds}`;

            const link = document.createElement('a');
            // Prefer the reserved invoice_no in the filename for traceability
            const idPart = stored && stored.invoice_no ? stored.invoice_no : (document.getElementById('billName').value || 'Unamed');
            const filename = `Invoice_${idPart}_${timestamp}.jpg`;

            // Use canvas.toBlob + blob URL + DOM-attach pattern. iOS Safari ignores
            // <a>.click() on a detached element with a data: URL (the View/Download
            // popover silently fails). Blob URLs attached to document.body work
            // reliably across iOS Safari, Android Chrome, and desktop.
            canvas.toBlob((blob) => {
                if (!blob) {
                    alert('Error: could not create image blob for download.');
                    return;
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.download = filename;
                a.href = url;
                a.style.display = 'none';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                // Revoke after iOS has had time to process the click
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }, 'image/jpeg', 0.8);
        } catch (e) {
            console.error(e);
            alert('Error creating download link: ' + e.message);
        }
    }).catch(err => {
        console.error(err);
        alert('Error generating invoice: ' + err.message);
    });
}

// Mobile Scaling Logic
function adjustInvoiceScale() {
    const invoice = document.getElementById('invoice-capture');
    if (!invoice) return;

    // The wrapper is the direct parent of invoice-capture
    const wrapper = invoice.parentElement;
    const width = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
    const standardWidth = 794; // Invoice fixed width
    const padding = 32; // Body padding (approx)

    if (width < standardWidth + padding) {
        // Calculate scale needed to fit width
        // Use 0.98 factor to ensure safe margin and prevent rounding jitter
        const scale = ((width - padding) / standardWidth) * 0.98;

        // Apply scale
        invoice.style.transform = `scale(${scale})`;
        invoice.style.transformOrigin = 'top left';

        // Adjust wrapper dimensions to fit scaled content
        // Height needs adjustment because scale doesn't affect flow layout
        if (invoice.scrollHeight > 0) {
            wrapper.style.height = `${invoice.scrollHeight * scale}px`;
        }
        wrapper.style.width = `${standardWidth * scale}px`;
        wrapper.style.overflow = 'hidden'; // Hide original overflow
    } else {
        // Reset Scaling for Desktop
        invoice.style.transform = 'none';
        wrapper.style.height = ''; // Auto
        wrapper.style.width = '100%'; // Full width container
        wrapper.style.overflow = 'auto'; // allow scroll if needed on large screens
    }
}

// Robust Initialization
function initScaling() {
    adjustInvoiceScale();
    // Multiple checks for mobile loading states
    setTimeout(adjustInvoiceScale, 100);
    setTimeout(adjustInvoiceScale, 300);
}

// Add listeners for scaling
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScaling);
} else {
    initScaling();
}
window.addEventListener('load', initScaling);
window.addEventListener('resize', adjustInvoiceScale);
window.addEventListener('orientationchange', function () {
    setTimeout(adjustInvoiceScale, 100);
});

// Also adjust when template switches as content height might change
const originalSwitchTemplate = switchTemplate;
switchTemplate = function (templateId) {
    originalSwitchTemplate(templateId);
    setTimeout(adjustInvoiceScale, 50); // Small delay for DOM updates
};
