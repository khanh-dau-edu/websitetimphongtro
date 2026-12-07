/**
 * js/cost-calc.js
 * Công cụ tính "Tổng chi phí thực tế hàng tháng" và cảnh báo đơn giá điện/nước cao bất thường.
 * Dùng cho trang Chi tiết phòng (room-detail.html) và trang So sánh phòng (compare.html).
 */
(function (window) {
  "use strict";

  // Ngưỡng đơn giá phổ biến tại Đà Nẵng để cảnh báo nếu chủ trọ thu cao bất thường
  var THRESHOLDS = {
    ELECTRICITY_MAX: 4000, // Cảnh báo nếu điện > 4.000 đ/kWh
    WATER_MAX: 20000 // Cảnh báo nếu nước > 20.000 đ/m³
  };

  /**
   * Tính tổng chi phí thực tế hàng tháng dựa trên mức sử dụng của người thuê
   * @param {Object} room Thông tin phòng (gồm price và servicePrices)
   * @param {Object} usage Mức sử dụng { kwh, waterM3, bikes, people }
   * @returns {Object} Chi tiết từng khoản phí, tổng chi phí, chi phí/người và danh sách cảnh báo
   */
  function calculateMonthlyCost(room, usage) {
    var sp = (room && room.servicePrices) || {
      electricity: 3500,
      water: 15000,
      waterUnit: "m3",
      trash: 0
    };

    var kwh = Number(usage.kwh !== undefined ? usage.kwh : 100);
    var waterM3 = Number(usage.waterM3 !== undefined ? usage.waterM3 : 5);
    var people = Math.max(1, Number(usage.people !== undefined ? usage.people : 2));

    var baseRent = Number(room.price) || 0;
    var electricityCost = kwh * (Number(sp.electricity) || 0);
    var isWaterMonthly = sp.waterUnit === "month";
    var waterCost = isWaterMonthly
      ? people * (Number(sp.water) || 0)
      : waterM3 * (Number(sp.water) || 0);
    var trashCost = Math.max(0, Number(sp.trash) || 0);
    var otherServicesCost = trashCost;

    var totalMonthly = baseRent + electricityCost + waterCost + otherServicesCost;
    var perPerson = Math.round(totalMonthly / people);

    // Kiểm tra cảnh báo đơn giá điện / nước cao bất thường
    var warnings = [];
    if (Number(sp.electricity) > THRESHOLDS.ELECTRICITY_MAX) {
      warnings.push(
        "Giá điện " +
          Number(sp.electricity).toLocaleString("vi-VN") +
          " đ/kWh cao hơn mức phổ biến (≤ 4.000 đ/kWh)"
      );
    }
    if (!isWaterMonthly && Number(sp.water) > THRESHOLDS.WATER_MAX) {
      warnings.push(
        "Giá nước " +
          Number(sp.water).toLocaleString("vi-VN") +
          " đ/m³ cao hơn mức phổ biến (≤ 20.000 đ/m³)"
      );
    } else if (isWaterMonthly && Number(sp.water) > 200000) {
      warnings.push(
        "Giá nước " +
          Number(sp.water).toLocaleString("vi-VN") +
          " đ/tháng/người cao hơn mức phổ biến"
      );
    }

    return {
      baseRent: baseRent,
      electricityCost: electricityCost,
      waterCost: waterCost,
      trashCost: trashCost,
      otherServicesCost: otherServicesCost,
      totalMonthly: totalMonthly,
      perPerson: perPerson,
      warnings: warnings,
      hasWarning: warnings.length > 0
    };
  }

  // Khởi tạo giao diện thanh trượt tính chi phí tức thì trên trang room-detail.html
  function initRoomCalculator(containerId, room) {
    var container = document.getElementById(containerId);
    if (!container || !room) return;

    var sp = room.servicePrices || {};
    var fmt = window.SmartTroAPI.formatCurrency;

    container.innerHTML =
      '<div class="cost-calc-card">' +
      '  <div class="cost-calc-header d-flex justify-content-between align-items-center">' +
      '    <h4>⚡ Tổng Chi Phí Thực Tế Hàng Tháng</h4>' +
      '    <span class="badge badge-warning text-dark">Tính tức thì</span>' +
      "  </div>" +
      '  <div class="cost-calc-body">' +
      '    <div id="calcWarningArea"></div>' +
      '    <div class="slider-group">' +
      '      <div class="slider-label-row">' +
      '        <span>🔌 Điện tiêu thụ (<span id="lblKwh">100</span> kWh × ' +
      fmt(sp.electricity) +
      ")</span>" +
      '        <strong id="valElecCost">0 đ</strong>' +
      "      </div>" +
      '      <input type="range" id="rangeKwh" min="0" max="300" step="10" value="100">' +
      "    </div>" +
      '    <div class="slider-group">' +
      '      <div class="slider-label-row">' +
      (sp.waterUnit === "month"
        ? '        <span>💧 Nước sinh hoạt (<span id="lblWaterPeople">' + Math.min(2, room.maxOccupants || 4) + '</span> người × ' + fmt(sp.water) + '/tháng/người)</span>'
        : '        <span>💧 Nước sinh hoạt (<span id="lblWater">5</span> m³ × ' + fmt(sp.water) + ")</span>") +
      '        <strong id="valWaterCost">0 đ</strong>' +
      "      </div>" +
      '      <input type="range" id="rangeWater" min="0" max="25" step="1" value="5" ' +
      (sp.waterUnit === "month" ? 'style="display:none;"' : "") +
      ">" +
      "    </div>" +
      '    <div class="slider-group">' +
      '      <div class="slider-label-row">' +
      '        <span>👥 Số người ở (<span id="lblPeople">' + Math.min(2, room.maxOccupants || 4) + '</span> / tối đa ' + (room.maxOccupants || 4) + ' người)</span>' +
      '        <span class="text-muted small">Chia đầu người</span>' +
      "      </div>" +
      '      <input type="range" id="rangePeople" min="1" max="' + (room.maxOccupants || 4) + '" step="1" value="' + Math.min(2, room.maxOccupants || 4) + '">' +
      "    </div>" +
      '    <div class="small text-muted mb-3 d-flex justify-content-between border-top pt-2">' +
      '      <span>🧹 Tiền dịch vụ hàng tháng</span>' +
      '      <strong class="text-dark">' +
      (Number(sp.trash) === 0 ? "Miễn phí" : fmt(sp.trash)) +
      "</strong>" +
      "    </div>" +
      '    <div class="cost-total-banner">' +
      '      <div class="small text-uppercase font-weight-bold text-dark">Tổng chi phí dự kiến / tháng</div>' +
      '      <div class="total-number" id="valTotalMonthly">0 đ</div>' +
      '      <div class="small font-weight-bold text-primary mt-1">≈ <span id="valPerPerson">0 đ</span> / người / tháng</div>' +
      "    </div>" +
      "  </div>" +
      "</div>";

    var rangeKwh = document.getElementById("rangeKwh");
    var rangeWater = document.getElementById("rangeWater");
    var rangePeople = document.getElementById("rangePeople");

    function updateCalc() {
      var usage = {
        kwh: Number(rangeKwh.value),
        waterM3: Number(rangeWater.value),
        bikes: 0,
        people: Number(rangePeople.value)
      };

      document.getElementById("lblKwh").textContent = usage.kwh;
      var lblWaterEl = document.getElementById("lblWater");
      if (lblWaterEl) lblWaterEl.textContent = usage.waterM3;
      var lblWaterPeopleEl = document.getElementById("lblWaterPeople");
      if (lblWaterPeopleEl) lblWaterPeopleEl.textContent = usage.people;
      document.getElementById("lblPeople").textContent = usage.people;

      var result = calculateMonthlyCost(room, usage);

      document.getElementById("valElecCost").textContent = fmt(result.electricityCost);
      document.getElementById("valWaterCost").textContent = fmt(result.waterCost);
      document.getElementById("valTotalMonthly").textContent = fmt(result.totalMonthly);
      document.getElementById("valPerPerson").textContent = fmt(result.perPerson);

      var warningArea = document.getElementById("calcWarningArea");
      if (result.hasWarning) {
        warningArea.innerHTML =
          '<div class="cost-Warning-box">⚠️ <strong>Cảnh báo giá dịch vụ cao:</strong><br>' +
          result.warnings.join("<br>") +
          "</div>";
      } else {
        warningArea.innerHTML =
          '<div class="cost-safe-box">✓ Đơn giá điện, nước nằm trong mức minh bạch chuẩn Đà Nẵng.</div>';
      }
    }

    [rangeKwh, rangeWater, rangePeople].forEach(function (inp) {
      inp.addEventListener("input", updateCalc);
    });

    updateCalc();
  }

  window.SmartTroCostCalc = {
    THRESHOLDS: THRESHOLDS,
    calculateMonthlyCost: calculateMonthlyCost,
    initRoomCalculator: initRoomCalculator
  };
})(window);
