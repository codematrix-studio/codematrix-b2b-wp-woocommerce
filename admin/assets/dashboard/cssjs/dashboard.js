(function($){

    "use strict";

    // hide preloader and show page
    $(".preloader").fadeOut();
    $(".codematrix-b2b-dashboard-page-wrapper").delay(20).show();

    // draw chart
    drawSalesChart();

    $('#codematrix-b2b-dashboard-days-select').change(drawSalesChart);

    /*
    * Draw the Sales Chart
    */
    function drawSalesChart(){
        var selectValue = parseInt($('#codematrix-b2b-dashboard-days-select').val());
        $('#codematrix-b2b-dashboard-period-button').text($('#codematrix-b2b-dashboard-days-select option:selected').text());

        if (selectValue === 0){
            $('.codematrix-b2b-dashboard-total-sales-seven-days,.codematrix-b2b-dashboard-total-sales-thirtyone-days, .codematrix-b2b-dashboard-orders-seven-days, .codematrix-b2b-dashboard-orders-thirtyone-days, .codematrix-b2b-dashboard-customers-seven-days, .codematrix-b2b-dashboard-customers-thirtyone-days, .codematrix-b2b-dashboard-net-earnings-seven-days, .codematrix-b2b-dashboard-net-earnings-thirtyone-days').css('display', 'none');
            $('.codematrix-b2b-dashboard-total-sales-today, .codematrix-b2b-dashboard-orders-today, .codematrix-b2b-dashboard-customers-today, .codematrix-b2b-dashboard-net-earnings-today').css('display', 'block');
        } else if (selectValue === 1){
            $('.codematrix-b2b-dashboard-total-sales-today,.codematrix-b2b-dashboard-total-sales-thirtyone-days, .codematrix-b2b-dashboard-orders-today, .codematrix-b2b-dashboard-orders-thirtyone-days, .codematrix-b2b-dashboard-customers-today, .codematrix-b2b-dashboard-customers-thirtyone-days, .codematrix-b2b-dashboard-net-earnings-today, .codematrix-b2b-dashboard-net-earnings-thirtyone-days').css('display', 'none');
            $('.codematrix-b2b-dashboard-total-sales-seven-days, .codematrix-b2b-dashboard-orders-seven-days, .codematrix-b2b-dashboard-customers-seven-days, .codematrix-b2b-dashboard-net-earnings-seven-days').css('display', 'block');
        } else if (selectValue === 2){
            $('.codematrix-b2b-dashboard-total-sales-today,.codematrix-b2b-dashboard-total-sales-seven-days, .codematrix-b2b-dashboard-orders-today, .codematrix-b2b-dashboard-orders-seven-days, .codematrix-b2b-dashboard-customers-today, .codematrix-b2b-dashboard-customers-seven-days, .codematrix-b2b-dashboard-net-earnings-today, .codematrix-b2b-dashboard-net-earnings-seven-days').css('display', 'none');
            $('.codematrix-b2b-dashboard-total-sales-thirtyone-days, .codematrix-b2b-dashboard-orders-thirtyone-days, .codematrix-b2b-dashboard-customers-thirtyone-days, .codematrix-b2b-dashboard-net-earnings-thirtyone-days').css('display', 'block');
        }

        if (selectValue === 0){
            // set label
            var codeMatrixB2BDashboardLabels = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'];
            // set series
            var codeMatrixB2BDashboardB2BSeries = codematrixB2BDashboard.hours_sales_b2b.concat();
            var codeMatrixB2BDashboardB2CSeries = codematrixB2BDashboard.hours_sales_b2c.concat();

        } else if (selectValue === 1){
            // set label
            var date = new Date();
            var d = date.getDate();
            var codeMatrixB2BDashboardLabels = [d-6, d-5, d-4, d-3, d-2, d-1, d];
            codeMatrixB2BDashboardLabels.forEach(codeMatrixB2BNormalizeDashboardLabels);
            function codeMatrixB2BNormalizeDashboardLabels(item, index) {
              if (parseInt(item)<=0){
                let last = new Date();
                let month = last.getMonth()-1;
                let year = last.getFullYear();
                let lastMonthDays = new Date(year, month, 0).getDate();
                codeMatrixB2BDashboardLabels[index] = lastMonthDays+item;
              }
            }
            // set series
            var codeMatrixB2BDashboardB2BSeries = codematrixB2BDashboard.days_sales_b2b.concat();
            var codeMatrixB2BDashboardB2CSeries = codematrixB2BDashboard.days_sales_b2c.concat();
            codeMatrixB2BDashboardB2BSeries.splice(7,24);
            codeMatrixB2BDashboardB2CSeries.splice(7,24);
            codeMatrixB2BDashboardB2BSeries.reverse();
            codeMatrixB2BDashboardB2CSeries.reverse();
        } else if (selectValue === 2){
            // set label
            var codeMatrixB2BDashboardLabels = [];
            let i = 0;
            while (i<32){
                let now = new Date();
                let pastDate = new Date(now.setDate(now.getDate() - i));
                let day = pastDate.getDate();
                codeMatrixB2BDashboardLabels.unshift(day);
                i++;
            }
            // set series
            var codeMatrixB2BDashboardB2BSeries = codematrixB2BDashboard.days_sales_b2b.concat();
            var codeMatrixB2BDashboardB2CSeries = codematrixB2BDashboard.days_sales_b2c.concat();
            codeMatrixB2BDashboardB2BSeries.reverse();
            codeMatrixB2BDashboardB2CSeries.reverse();
        }

        var chart = new Chartist.Line('.campaign', {
            labels: codeMatrixB2BDashboardLabels,
            series: [
                codeMatrixB2BDashboardB2BSeries,
                codeMatrixB2BDashboardB2CSeries
            ]
        }, {
            low: 0,
            high: Math.max(codeMatrixB2BDashboardB2CSeries, codeMatrixB2BDashboardB2BSeries),

            showArea: true,
            fullWidth: true,
            plugins: [
                Chartist.plugins.tooltip()
            ],
            axisY: {
                onlyInteger: true,
                scaleMinSpace: 40,
                offset: 55,
                labelInterpolationFnc: function(value) {
                    return codematrixB2BDashboard.currency_symbol + (value / 1);
                }
            },
        });

        // Offset x1 a tiny amount so that the straight stroke gets a bounding box
        // Straight lines don't get a bounding box 
        // Last remark on -> http://www.w3.org/TR/SVG11/coords.html#ObjectBoundingBox
        chart.on('draw', function(ctx) {
            if (ctx.type === 'area') {
                ctx.element.attr({
                    x1: ctx.x1 + 0.001
                });
            }
        });

        // Create the gradient definition on created event (always after chart re-render)
        chart.on('created', function(ctx) {
            var defs = ctx.svg.elem('defs');
            defs.elem('linearGradient', {
                id: 'gradient',
                x1: 0,
                y1: 1,
                x2: 0,
                y2: 0
            }).elem('stop', {
                offset: 0,
                'stop-color': 'rgba(255, 255, 255, 1)'
            }).parent().elem('stop', {
                offset: 1,
                'stop-color': 'rgba(64, 196, 255, 1)'
            });
        });

        var chart = [chart];
    }
    
})(jQuery);