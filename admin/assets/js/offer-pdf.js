(function() {
	'use strict';

	// Создаёт структуру PDF для сохранённого коммерческого предложения.
		window.b2bkingGenerateOfferPdfDefinition = function() {
			const b2bking = window.b2bking || {};
			const pdfMake = window.pdfMake;
			const logoimg = b2bking.offers_logo;

			const imgToExport = document.getElementById('b2bking_img_logo');
			let dataURL = '';
			if (imgToExport && imgToExport.width > 0 && imgToExport.height > 0) {
				const canvas = document.createElement('canvas');
				canvas.width = imgToExport.width; 
				canvas.height = imgToExport.height; 
				canvas.getContext('2d').drawImage(imgToExport, 0, 0);
				dataURL = canvas.toDataURL("image/png");
			} 

			// get all thumbnails 
			const thumbnails = [];
			let thumbnr = 0;
			if (parseInt(b2bking.offers_images_setting) === 1){
				const field = document.getElementById('b2bking_offers_thumbnails_str').value;
				const itemsArray = field.split('|');
				itemsArray.forEach(function(item){
					if (item !== 'no'){
						const idimg = 'b2bking_img_logo'+thumbnr;
						const imgToExport = document.getElementById(idimg);
						const canvas = document.createElement('canvas');
						canvas.width = imgToExport.width; 
						canvas.height = imgToExport.height; 
						canvas.getContext('2d').drawImage(imgToExport, 0, 0);
						const datau = canvas.toDataURL("image/png"); 
						thumbnr++;
						thumbnails.push(datau);
					} else {
						thumbnails.push('no');
					}
				});
			}

			const names = document.getElementById('b2bking_offers_names_str').value;
			const namesArray = names.split('*|||*');
			let namenr=0;

			thumbnr = 0;
			const customtext = document.getElementById('b2bking_offer_customtext_textarea').value;
			let customtexttitle = b2bking.offer_custom_text;
			if (customtext.length === 0){
				customtexttitle = '';
			}

			const bodyarray = [];
			bodyarray.push([{ text: b2bking.item_name, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: b2bking.item_quantity, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: b2bking.unit_price, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: b2bking.item_subtotal, style: 'tableHeader', margin: [7, 7, 7, 7] }]);

			document.querySelectorAll('.b2bking_offer_line_number').forEach(function(line){
				const tempvalues = [];
				const namevalue = namesArray[namenr];
				namenr++;

				if (parseInt(b2bking.offers_images_setting) === 1){
					if (thumbnails[thumbnr] !== 'no'){
						tempvalues.push([{ text: namevalue, margin: [7, 7, 7, 7] },{
								image: thumbnails[thumbnr],
								width: 40,
								margin: [15, 5, 5, 5]
							}]);
					} else {
						tempvalues.push({ text: namevalue, margin: [7, 7, 7, 7] });
					}
					thumbnr++;
				} else {
					tempvalues.push({ text: namevalue, margin: [7, 7, 7, 7] });
				}

				tempvalues.push({ text: line.querySelector('.b2bking_offer_item_quantity').value, margin: [7, 7, 7, 7] });
				tempvalues.push({ text: line.querySelector('.b2bking_offer_item_price').value, margin: [7, 7, 7, 7] });
				tempvalues.push({ text: line.querySelector('.b2bking_item_subtotal').textContent, margin: [7, 7, 7, 7] });
				bodyarray.push(tempvalues);
			});

			bodyarray.push(['','',{ text: b2bking.offer_total+': ', margin: [7, 7, 7, 7], bold: true },{ text: document.getElementById('b2bking_offer_total_text_number').textContent, margin: [7, 7, 7, 7], bold: true }]);

			let imgobj = null;
			if (dataURL && dataURL.length > 0) {
				imgobj = {
					image: dataURL,
					width: parseInt(b2bking.offerlogowidth),
					margin: [0, parseInt(b2bking.offerlogotopmargin), 0, 30]
				};
			}

			const contentarray =[
					{ text: b2bking.offer_details, fontSize: 14, bold: true, margin: [0, 20, 0, 20] },
					{
						style: 'tableExample',
						table: {
							headerRows: 1,
							widths: ['*', '*', '*', '*'],
							body: bodyarray,
						},
						layout: 'lightHorizontalLines'
					},
					{ text: b2bking.offer_go_to, link: b2bking.offers_endpoint_link, decoration: 'underline', fontSize: 13, bold: true, margin: [0, 20, 40, 8], alignment:'right' },
					{ text: customtexttitle, fontSize: 14, bold: true, margin: [0, 50, 0, 8] },
					{ text: customtext, fontSize: 12, bold: false, margin: [0, 8, 0, 8] },
				];

			const mention_offer_requester = b2bking.mention_offer_requester;
			const custom_content_after_logo_left_1 = b2bking.custom_content_after_logo_left_1;
			const custom_content_after_logo_left_2 = b2bking.custom_content_after_logo_left_2;
			const custom_content_after_logo_center_1 = b2bking.custom_content_after_logo_center_1;
			const custom_content_after_logo_center_2 = b2bking.custom_content_after_logo_center_2;
			if (custom_content_after_logo_left_1.length !== 0){
				const custom_content = { text: custom_content_after_logo_left_1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (mention_offer_requester.length !== 0){
				const custom_content = { text: mention_offer_requester, fontSize: 14, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_after_logo_left_2.length !== 0){
				const custom_content = { text: custom_content_after_logo_left_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_after_logo_center_1.length !== 0){
				const custom_content = { text: custom_content_after_logo_center_1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_after_logo_center_2.length !== 0){
				const custom_content = { text: custom_content_after_logo_center_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (logoimg.length !== 0 && imgobj !== null){
				contentarray.unshift(imgobj);
			}

			const custom_content_center_1 = b2bking.custom_content_center_1;
			const custom_content_center_2 = b2bking.custom_content_center_2;
			const custom_content_left_1 = b2bking.custom_content_left_1;
			const custom_content_left_2 = b2bking.custom_content_left_2;
			if (custom_content_center_1.length !== 0){
				const custom_content = { text: custom_content_center_1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_center_2.length !== 0){
				const custom_content = { text: custom_content_center_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_left_1.length !== 0){
				const custom_content = { text: custom_content_left_1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_left_2.length !== 0){
				const custom_content = { text: custom_content_left_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}

			let docDefinition = {
				content: contentarray
			};

			if(b2bking.pdf_download_lang === 'thai'){
				pdfMake.fonts = {
				  THSarabunNew: {
				    normal: 'THSarabunNew.ttf',
				    bold: 'THSarabunNew-Bold.ttf',
				    italics: 'THSarabunNew-Italic.ttf',
				    bolditalics: 'THSarabunNew-BoldItalic.ttf'
				  }
				};
				docDefinition = {
				  content: contentarray,
				  defaultStyle: {
				    font: 'THSarabunNew'
				  }
				}
			}

			if(b2bking.pdf_download_font !== 'standard'){
				pdfMake.fonts = {
				  Customfont: {
				    normal: b2bking.pdf_download_font,
				    bold: b2bking.pdf_download_font,
				    italics: b2bking.pdf_download_font,
				    bolditalics: b2bking.pdf_download_font
				  }
				};
				docDefinition = {
				  content: contentarray,
				  defaultStyle: {
				    font: 'Customfont'
				  }
				}
			}

			return docDefinition;
	};
})();
