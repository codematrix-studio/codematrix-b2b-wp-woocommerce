(function($){

    "use strict";

    // hide preloader and show page
    $(".preloader").fadeOut();
    $(".b2bking_dashboard_page_wrapper").delay(20).show();

    // draw codeMatrixB2BDashboardSalesChart
    codeMatrixB2BDrawSalesChart();

    $('#b2bking_dashboard_days_select').change(codeMatrixB2BDrawSalesChart);

    /*
    * Draw the Sales Chart
    */
    function codeMatrixB2BDrawSalesChart(){
        var codeMatrixB2BDashboardPeriod = parseInt($('#b2bking_dashboard_days_select').val());
        $('#b2bking_dashboard_blue_button').text($('#b2bking_dashboard_days_select option:selected').text());

        if (codeMatrixB2BDashboardPeriod === 0){
            $('.b2bking_total_b2b_sales_seven_days,.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_seven, .b2bking_number_orders_thirtyone, .b2bking_number_customers_seven, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_seven, .b2bking_net_earnings_thirtyone').css('display', 'none');
            $('.b2bking_total_b2b_sales_today, .b2bking_number_orders_today, .b2bking_number_customers_today, .b2bking_net_earnings_today').css('display', 'block');
        } else if (codeMatrixB2BDashboardPeriod === 1){
            $('.b2bking_total_b2b_sales_today,.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_today, .b2bking_number_orders_thirtyone, .b2bking_number_customers_today, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_today, .b2bking_net_earnings_thirtyone').css('display', 'none');
            $('.b2bking_total_b2b_sales_seven_days, .b2bking_number_orders_seven, .b2bking_number_customers_seven, .b2bking_net_earnings_seven').css('display', 'block');
        } else if (codeMatrixB2BDashboardPeriod === 2){
            $('.b2bking_total_b2b_sales_today,.b2bking_total_b2b_sales_seven_days, .b2bking_number_orders_today, .b2bking_number_orders_seven, .b2bking_number_customers_today, .b2bking_number_customers_seven, .b2bking_net_earnings_today, .b2bking_net_earnings_seven').css('display', 'none');
            $('.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_thirtyone, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_thirtyone').css('display', 'block');
        }

        if (codeMatrixB2BDashboardPeriod === 0){
            // set label
            var codeMatrixB2BDashboardLabels = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'];
            // set series
            var codeMatrixB2BDashboardB2BSeries = b2bking_dashboard.hours_sales_b2b.concat();
            var codeMatrixB2BDashboardB2CSeries = b2bking_dashboard.hours_sales_b2c.concat();

        } else if (codeMatrixB2BDashboardPeriod === 1){
            // set label
            var codeMatrixB2BDashboardCurrentDate = new Date();
            var codeMatrixB2BDashboardCurrentDayOfMonth = codeMatrixB2BDashboardCurrentDate.getDate();
            var codeMatrixB2BDashboardLabels = [codeMatrixB2BDashboardCurrentDayOfMonth-6, codeMatrixB2BDashboardCurrentDayOfMonth-5, codeMatrixB2BDashboardCurrentDayOfMonth-4, codeMatrixB2BDashboardCurrentDayOfMonth-3, codeMatrixB2BDashboardCurrentDayOfMonth-2, codeMatrixB2BDashboardCurrentDayOfMonth-1, codeMatrixB2BDashboardCurrentDayOfMonth];
            codeMatrixB2BDashboardLabels.forEach(codeMatrixB2BNormalizeDashboardLabels);
            function codeMatrixB2BNormalizeDashboardLabels(codeMatrixB2BDashboardLabel, codeMatrixB2BDashboardLabelIndex) {
              if (parseInt(codeMatrixB2BDashboardLabel)<=0){
                let codeMatrixB2BPreviousMonthDate = new Date();
                let codeMatrixB2BPreviousMonthIndex = codeMatrixB2BPreviousMonthDate.getMonth()-1;
                let codeMatrixB2BPreviousMonthYear = codeMatrixB2BPreviousMonthDate.getFullYear();
                let codeMatrixB2BPreviousMonthDayCount = new Date(codeMatrixB2BPreviousMonthYear, codeMatrixB2BPreviousMonthIndex, 0).getDate();
                codeMatrixB2BDashboardLabels[codeMatrixB2BDashboardLabelIndex] = codeMatrixB2BPreviousMonthDayCount+codeMatrixB2BDashboardLabel;
              }
            }
            // set series
            var codeMatrixB2BDashboardB2BSeries = b2bking_dashboard.days_sales_b2b.concat();
            var codeMatrixB2BDashboardB2CSeries = b2bking_dashboard.days_sales_b2c.concat();
            codeMatrixB2BDashboardB2BSeries.splice(7,24);
            codeMatrixB2BDashboardB2CSeries.splice(7,24);
            codeMatrixB2BDashboardB2BSeries.reverse();
            codeMatrixB2BDashboardB2CSeries.reverse();
        } else if (codeMatrixB2BDashboardPeriod === 2){
            // set label
            var codeMatrixB2BDashboardLabels = [];
            let codeMatrixB2BDashboardDayOffset = 0;
            while (codeMatrixB2BDashboardDayOffset<32){
                let codeMatrixB2BDashboardReferenceDate = new Date();
                let codeMatrixB2BDashboardPastDate = new Date(codeMatrixB2BDashboardReferenceDate.setDate(codeMatrixB2BDashboardReferenceDate.getDate() - codeMatrixB2BDashboardDayOffset));
                let codeMatrixB2BDashboardDayOfMonth = codeMatrixB2BDashboardPastDate.getDate();
                codeMatrixB2BDashboardLabels.unshift(codeMatrixB2BDashboardDayOfMonth);
                codeMatrixB2BDashboardDayOffset++;
            }
            // set series
            var codeMatrixB2BDashboardB2BSeries = b2bking_dashboard.days_sales_b2b.concat();
            var codeMatrixB2BDashboardB2CSeries = b2bking_dashboard.days_sales_b2c.concat();
            codeMatrixB2BDashboardB2BSeries.reverse();
            codeMatrixB2BDashboardB2CSeries.reverse();
        }

        var codeMatrixB2BDashboardSalesChart = new Chartist.Line('.campaign', {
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
                labelInterpolationFnc: function(codeMatrixB2BDashboardAxisValue) {
                    return b2bking_dashboard.currency_symbol + (codeMatrixB2BDashboardAxisValue / 1);
                }
            },
        });

        // Offset x1 a tiny amount so that the straight stroke gets a bounding box
        // Straight lines don't get a bounding box 
        // Last remark on -> http://www.w3.org/TR/SVG11/coords.html#ObjectBoundingBox
        codeMatrixB2BDashboardSalesChart.on('draw', function(codeMatrixB2BDashboardChartContext) {
            if (codeMatrixB2BDashboardChartContext.type === 'area') {
                codeMatrixB2BDashboardChartContext.element.attr({
                    x1: codeMatrixB2BDashboardChartContext.x1 + 0.001
                });
            }
        });

        // Create the gradient definition on created event (always after codeMatrixB2BDashboardSalesChart re-render)
        codeMatrixB2BDashboardSalesChart.on('created', function(codeMatrixB2BDashboardChartContext) {
            var codeMatrixB2BDashboardGradientDefinitions = codeMatrixB2BDashboardChartContext.svg.elem('codeMatrixB2BDashboardGradientDefinitions');
            codeMatrixB2BDashboardGradientDefinitions.elem('linearGradient', {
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

        var codeMatrixB2BDashboardSalesChart = [codeMatrixB2BDashboardSalesChart];
    }
    
})(jQuery);