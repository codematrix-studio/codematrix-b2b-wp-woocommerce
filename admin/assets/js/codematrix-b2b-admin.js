(function($){

	"use strict";

	$( document ).ready(function() {

		/**
		* General Functions
		*/

		// Initialize SemanticUI Menu Functions

		// radio buttons
		$('.ui.checkbox').checkbox();

		// Tab transition effect
		var codeMatrixB2BPreviousSettingsTab = $('.ui.tab.segment.active');
	    $(".menu .item").tab({
	        onVisible: function (e) {
	            var codeMatrixB2BCurrentSettingsTab = $('.ui.tab.segment.active');
	            // hide the codeMatrixB2BCurrentSettingsTab and show the codeMatrixB2BPreviousSettingsTab, so that we can animate them
	            codeMatrixB2BPreviousSettingsTab.show();
	            codeMatrixB2BCurrentSettingsTab.hide();

	            // hide the codeMatrixB2BPreviousSettingsTab tab - once this is done, we can show the new one
	            codeMatrixB2BPreviousSettingsTab.find('.codematrix-b2b-attached-content-wrapper').css('opacity','0');
	            codeMatrixB2BCurrentSettingsTab.find('.codematrix-b2b-attached-content-wrapper').css('opacity','0');
	            setTimeout(function(){
	            	codeMatrixB2BPreviousSettingsTab.hide();
	            	codeMatrixB2BCurrentSettingsTab.show();
	            	setTimeout(function(){
		            	codeMatrixB2BCurrentSettingsTab.find('.codematrix-b2b-attached-content-wrapper').css('opacity','1');
		            	// remember the codeMatrixB2BCurrentSettingsTab tab for next change
		            	codeMatrixB2BPreviousSettingsTab = codeMatrixB2BCurrentSettingsTab;
		            },10);
	            },150);
	            
	        }
	    });
	    
		$('.ui.dropdown').dropdown();
		$('.b2bking_purchase_lists_language_setting').dropdown('set selected', b2bking.purchase_lists_language_option);
	
		$('.message .close').on('click', function() {
		    $(this).closest('.message').transition('fade');
		});

		var settingsSavedNoticeKey = 'codematrix_b2b_settings_saved_notice';

		// On Submit (Save Settings), Get Current Tab and Pass The Tab as a Setting. 
		$('#codematrix-b2b-admin-form').on('submit', function() {
			let tabInput = document.querySelector('#codematrix-b2b-codeMatrixB2BCurrentSettingsTab-tab-setting-input');
		    tabInput.value = document.querySelector('.item.active').dataset.tab;
		    sessionStorage.setItem(settingsSavedNoticeKey, '1');
		    return true; 
		});

		const urlParams = new URLSearchParams(window.location.search);
		if ((urlParams.get('settings-updated') === 'true' || sessionStorage.getItem(settingsSavedNoticeKey) === '1') && typeof Swal !== 'undefined'){
			sessionStorage.removeItem(settingsSavedNoticeKey);
			const Toast = Swal.mixin({
			  toast: true,
			  position: 'bottom-end',
			  showConfirmButton: false,
			  timer: 1000,
			  timerProgressBar: false,
			  customClass: {
			    title: 'codematrix-b2b-settings-saved-swal-title'
			  },
			  didOpen: (toast) => {
			    toast.addEventListener('mouseenter', Swal.stopTimer)
			    toast.addEventListener('mouseleave', Swal.resumeTimer)
			  }
			})

			Toast.fire({
			  icon: 'success',
			  title: b2bking.settings_saved_successfully
			});
		}

		

	});

})(jQuery);
