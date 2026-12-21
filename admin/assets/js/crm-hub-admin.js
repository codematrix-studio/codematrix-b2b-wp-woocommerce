(function() {
	'use strict';

	// CRM Hub: вкладки, заметки, скачивание, загрузка и удаление файлов.
	window.b2bkingInitializeCrmHubAdmin = function(showRequestError) {
		if (typeof showRequestError !== 'function') {
			return;
		}
		const b2bking = window.b2bking || {};
		const ajaxurl = window.ajaxurl;
		const Swal = window.Swal;
		const wp = window.wp || {};

			// Bind once because initialize_elements() can run again after AJAX page navigation.
			if (!document.documentElement.dataset.b2bkingCrmHandlersBound) {
				document.documentElement.dataset.b2bkingCrmHandlersBound = '1';

				const crmPost = function(data) {
					const body = new URLSearchParams();
					Object.keys(data).forEach(function(key) {
						body.set(key, data[key] === undefined || data[key] === null ? '' : String(data[key]));
					});
					return fetch(ajaxurl, {
						method: 'POST',
						credentials: 'same-origin',
						headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
						body: body.toString()
					});
				};

				const crmTriggerDownload = function(url, filename) {
					const link = document.createElement('a');
					link.href = url;
					if (filename !== undefined) {
						link.download = filename;
					}
					document.body.appendChild(link);
					link.click();
					link.remove();
				};

				document.addEventListener('click', async function(event) {
					const eventTarget = event.target instanceof Element ? event.target : null;
					const target = eventTarget ? eventTarget.closest(
						'.b2bking-crm-tab-btn, .b2bking-crm-save-notes, .b2bking-crm-file-dl-reg, ' +
						'.b2bking-crm-file-dl, .b2bking-crm-file-view, .b2bking-crm-file-del, .b2bking-crm-upload-btn'
					) : null;
					if (!target) {
						return;
					}

					if (target.matches('.b2bking-crm-tab-btn')) {
						const panel = target.closest('.b2bking-crm-panel');
						if (!panel) {
							return;
						}
					const tab = target.dataset.tab;
					panel.querySelectorAll('.b2bking-crm-tab-btn').forEach(function(button) {
						button.classList.toggle('active', button === target);
					});
					panel.querySelectorAll('.b2bking-crm-tab-pane').forEach(function(pane) {
						pane.classList.toggle('active', pane.dataset.tab === tab);
					});
					document.dispatchEvent(new CustomEvent('b2bking_crm_tab_changed', { detail: tab }));
						return;
					}

					if (target.matches('.b2bking-crm-save-notes')) {
						const notesWrap = target.closest('.b2bking-crm-notes-wrap');
						const notesField = notesWrap ? notesWrap.querySelector('.b2bking-crm-notes-textarea') : null;
						const status = notesWrap ? notesWrap.querySelector('.b2bking-crm-notes-status') : null;
						target.disabled = true;
						try {
							const notesResponse = await crmPost({
								action: 'b2bking_crm_save_notes',
								security: b2bking.security,
								user_id: target.dataset.userId,
								notes: notesField ? notesField.value : ''
							});
							const notesResult = await notesResponse.json();
							if (!notesResponse.ok) {
								throw new Error('CRM notes request failed');
							}
							if (status) {
								status.textContent = notesResult.success ? b2bking.saved : b2bking.error;
								status.hidden = false;
								status.style.display = 'inline';
								window.setTimeout(function() { status.style.display = ''; }, 2000);
							}
						} catch (error) {
							if (status) {
								status.textContent = b2bking.error;
								status.hidden = false;
								status.style.display = 'inline';
							}
						} finally {
							target.disabled = false;
						}
						return;
					}

					if (target.matches('.b2bking-crm-file-dl-reg')) {
						const registrationAttachment = target.dataset.attachment;
						if (parseInt(b2bking.download_go_to_file, 10) === 1) {
							try {
								const registrationResponse = await crmPost({
									action: 'b2bkinghandledownloadrequest',
									security: b2bking.security,
									attachment: registrationAttachment
								});
								if (!registrationResponse.ok) {
									throw new Error('CRM registration attachment request failed');
								}
								const registrationUrl = (await registrationResponse.text()).trim();
								if (!registrationUrl) {
									throw new Error('CRM registration attachment URL was empty');
								}
								crmTriggerDownload(registrationUrl, registrationUrl.split('/').pop());
							} catch (error) {
								showRequestError('CRM registration attachment download', error);
							}
						} else if (parseInt(b2bking.download_go_to_file, 10) === 2) {
							window.open(b2bking.adminurl + 'upload.php?item=' + encodeURIComponent(registrationAttachment), '_blank');
						} else {
							const downloadUrl = new URL(b2bking.ajaxurl, window.location.href);
							downloadUrl.searchParams.set('action', 'b2bkinghandledownloadrequest');
							downloadUrl.searchParams.set('security', b2bking.security);
						downloadUrl.searchParams.set('attachment', registrationAttachment);
							crmTriggerDownload(downloadUrl.toString(), '');
						}
						return;
					}

					if (target.matches('.b2bking-crm-file-dl, .b2bking-crm-file-view')) {
						try {
							const fileResponse = await crmPost({
								action: 'b2bking_crm_download_file',
								security: b2bking.security,
								attachment_id: target.dataset.attachment,
								user_id: target.dataset.userId
							});
							const fileResult = await fileResponse.json();
							if (!fileResponse.ok || !fileResult.success || !fileResult.data || !fileResult.data.url) {
								throw new Error('CRM file download request failed');
							}
							if (target.matches('.b2bking-crm-file-view')) {
								window.open(fileResult.data.url, '_blank');
							} else {
								crmTriggerDownload(fileResult.data.url, fileResult.data.url.split('/').pop());
							}
						} catch (error) {
							showRequestError('CRM file download or preview', error);
						}
						return;
					}

					if (target.matches('.b2bking-crm-file-del')) {
						const fileRow = target.closest('.b2bking-crm-file-row');
						try {
							const removeResponse = await crmPost({
								action: 'b2bking_crm_remove_file',
								security: b2bking.security,
								attachment_id: target.dataset.attachment,
								user_id: target.dataset.userId,
								registration: target.dataset.registration === '1' ? 1 : 0
							});
							const removeResult = await removeResponse.json();
							if (!removeResponse.ok || !removeResult.success) {
								throw new Error('CRM file deletion request failed');
							}
							if (fileRow && fileRow.isConnected) {
								fileRow.remove();
							}
						} catch (error) {
							showRequestError('CRM file deletion', error);
						}
						return;
					}

					if (target.matches('.b2bking-crm-upload-btn')) {
						event.preventDefault();
						const userId = target.dataset.userId;
						if (typeof wp === 'undefined' || !wp.media) {
							return;
						}
					const frame = wp.media({
							title: b2bking.select_file,
							button: { text: b2bking.use_file },
							multiple: false
						});
					frame.on('select', async function() {
						const attachment = frame.state().get('selection').first().toJSON();
						try {
							const uploadResponse = await crmPost({
								action: 'b2bking_crm_upload_file',
								security: b2bking.security,
								attachment_id: attachment.id,
								user_id: userId
							});
							const uploadResult = await uploadResponse.json();
							if (!uploadResponse.ok || !uploadResult.success) {
								throw new Error('CRM file upload request failed');
							}
							if (typeof Swal !== 'undefined' && Swal.isVisible()) {
								const crmPopup = Swal.getPopup();
								Swal.showLoading();
								const panelResponse = await crmPost({
									action: 'b2bking_crm_panel',
									security: b2bking.security,
									user_id: userId,
									tab: 'files'
								});
								if (!panelResponse.ok) {
									throw new Error('CRM files panel request failed');
								}
								const panelHtml = await panelResponse.text();
								if (Swal.getPopup() !== crmPopup) {
									return;
								}
								Swal.update({ html: panelHtml, showCloseButton: true, showConfirmButton: false });
								Swal.hideLoading();
							} else {
								window.location.reload();
							}
						} catch (error) {
							if (typeof Swal !== 'undefined' && Swal.isVisible()) {
								Swal.hideLoading();
							}
							showRequestError('CRM file upload or panel refresh', error);
						}
					});
					frame.open();
					}
				});
			}
	};
})();
