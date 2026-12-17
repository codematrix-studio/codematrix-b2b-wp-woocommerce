(function () {
	'use strict';

	const cfg = window.b2bkingPriceStorage || {};
	let current = cfg.status || {};
	let pollTimer = null;
	let browserRunner = false;
	let browserStepTimer = null;
	let noticeScrollTimer = null;
	let detachedModal = null;
	const eventController = new AbortController();
	let pageActive = true;
	let previousState = current.state || 'standard';
	let totalLabel = cfg.countLabel || '';
	let totalBounded = !!cfg.countBounded;

	function el(id) {
		return document.getElementById(id);
	}

	function cleanup(preserveModal) {
		pageActive = false;
		browserRunner = false;
		if (pollTimer) {
			window.clearInterval(pollTimer);
			pollTimer = null;
		}
		if (browserStepTimer) {
			window.clearTimeout(browserStepTimer);
			browserStepTimer = null;
		}
		if (noticeScrollTimer) {
			window.clearTimeout(noticeScrollTimer);
			noticeScrollTimer = null;
		}
		eventController.abort();
		if (detachedModal && detachedModal !== preserveModal && detachedModal.parentNode) {
			detachedModal.parentNode.removeChild(detachedModal);
		}
	}

	// This screen can be revisited through the admin AJAX loader. Abort the previous
	// page's handlers/timers, preserving its modal only when the replacement markup
	// still contains the Price Storage root (same page re-evaluation).
	const previousRuntime = window.b2bkingPriceStorageRuntime;
	const pageModal = el('b2bps') ? el('b2bps-modal') : null;
	if (previousRuntime && typeof previousRuntime.cleanup === 'function') {
		previousRuntime.cleanup(pageModal);
	}
	window.b2bkingPriceStorageRuntime = {
		cleanup: cleanup,
		signal: eventController.signal
	};

	function request(action, data) {
		const payload = Object.assign({
			action: 'b2bking_price_storage_' + action,
			nonce: cfg.nonce
		}, data || {});
		const body = new URLSearchParams();

		Object.keys(payload).forEach(function (key) {
			body.append(key, payload[key]);
		});

		return fetch(cfg.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
			},
			body: body.toString()
		}).then(function (response) {
			return response.json().catch(function () {
				throw cfg.failedMessage;
			}).then(function (result) {
				if (!response.ok || !result || !result.success) {
					throw (result && result.data && result.data.message) || cfg.failedMessage;
				}
				return result.data;
			});
		}).catch(function (error) {
			throw (typeof error === 'string' ? error : (error && error.message)) || cfg.failedMessage;
		});
	}

	function showStep(name) {
		const modal = el('b2bps-modal');
		if (!modal) {
			return;
		}
		Array.prototype.forEach.call(modal.querySelectorAll('.b2bps-step'), function (step) {
			step.hidden = step.getAttribute('data-step') !== name;
		});
	}

	function openModal(step) {
		const modal = el('b2bps-modal');
		if (!modal) {
			return;
		}
		showStep(step);
		modal.hidden = false;
	}

	function closeModal() {
		const modal = el('b2bps-modal');
		if (modal) {
			modal.hidden = true;
		}
	}

	function isRunning(status) {
		const state = (status || current).state;
		return state === 'optimizing' || state === 'moving-back';
	}

	function processed(job) {
		return Number(job.moved || 0) + Number(job.kept_key || 0) + Number(job.kept_value || 0) + Number(job.kept_duplicate || 0);
	}

	function number(value) {
		return Number(value || 0).toLocaleString('en-US');
	}

	function renderCard() {
		const section = el('b2bps-section');
		if (!section) {
			return;
		}

		const state = current.state || 'standard';
		const running = isRunning(current);
		const resumable = running && current.job && ['error', 'paused'].indexOf(current.job.status) !== -1;
		const relevant = !!cfg.canRun && (running || state === 'high-performance' || !!cfg.recommended);
		section.hidden = !relevant;
		if (!relevant) {
			return;
		}

		const learnMore = ' <a href="' + cfg.docsUrl + '" target="_blank">Learn more</a>';
		el('b2bps-intro').innerHTML = state === 'high-performance' && !running
			? 'Customer prices are stored in a dedicated table, so product pages load faster.' + learnMore
			: 'Your store has a large number of customer prices. Optimizing moves them to a dedicated table, so product pages load faster.' + learnMore;

		if (resumable) {
			const recoveryLabel = current.job.status === 'paused' ? 'Paused' : 'Needs attention';
			el('b2bps-status').innerHTML = '<span class="b2bps-pill is-run">' + recoveryLabel + '</span>';
		} else if (running) {
			const label = state === 'optimizing' ? 'Optimizing' : 'Switching back';
			el('b2bps-status').innerHTML = '<span class="b2bps-pill is-run">' + label + '&hellip; ' + Math.floor(Number(current.progress || 0)) + '%</span>';
		} else if (state === 'high-performance') {
			el('b2bps-status').innerHTML = '<span class="b2bps-pill is-ok">&#10003; Optimized</span>';
		} else {
			el('b2bps-status').innerHTML = '<span class="b2bps-pill">Standard</span>';
		}
		const optimizeButton = el('b2bps-optimize');
		optimizeButton.hidden = state === 'high-performance' || (running && !resumable);
		Array.prototype.forEach.call(optimizeButton.childNodes, function (node) {
			if (node.nodeType === 3) {
				node.nodeValue = resumable ? ' Resume' : ' Optimize';
			}
		});
		el('b2bps-view').hidden = !running || resumable;
		el('b2bps-back').hidden = state === 'moving-back' ? true : (running || state !== 'high-performance');
	}

	function renderProgress() {
		if (!el('b2bps-bar')) {
			return;
		}
		const state = current.state || 'standard';
		const job = current.job || {};
		const progress = Math.max(0, Math.min(100, Number(current.progress || 0)));
		el('b2bps-progress-title').innerHTML = state === 'moving-back' ? 'Switching back&hellip;' : 'Optimizing&hellip;';
		el('b2bps-bar').style.width = progress.toFixed(1) + '%';
		el('b2bps-pct').textContent = Math.floor(progress) + '%';

		const done = state === 'moving-back' ? Math.min(Number(job.target || 0), Number(job.moved || 0)) : processed(job);
		const total = state === 'moving-back' ? number(job.target || 0) : (totalBounded ? '' : totalLabel);
		el('b2bps-eta').textContent = total ? '· ' + number(done) + ' of ' + total + ' prices' : '';
	}

	function showError(message) {
		const interrupted = ['optimizing', 'moving-back', 'high-performance'].indexOf(current.state) !== -1;
		if (el('b2bps-error-title')) {
			el('b2bps-error-title').textContent = interrupted
				? 'Migration stopped. Customer prices remain available.'
				: 'Could not complete the operation.';
		}
		if (el('b2bps-error-description')) {
			el('b2bps-error-description').textContent = interrupted
				? 'Some prices may already have moved. The compatibility layer keeps prices available. Review the error before resuming or switching back to standard storage.'
				: 'No active migration is shown. Check the current storage status before retrying.';
		}
		if (el('b2bps-error')) {
			el('b2bps-error').textContent = message || cfg.failedMessage;
		}
		openModal('error');
	}

	function showDone(direction) {
		if (!el('b2bps-modal')) {
			return;
		}
		if (direction === 'reverse') {
			el('b2bps-done-title').textContent = 'Switched back';
			el('b2bps-done-text').textContent = 'Customer prices are back in product meta.';
		} else {
			el('b2bps-done-title').textContent = 'Done';
			el('b2bps-done-text').textContent = 'Customer prices now use the optimized storage. You can resume ERP sync and price imports.';
		}
		showStep('done');
	}

	function refreshNotice() {
		const notice = el('b2bps-notice');
		const wrapper = el('b2bking_admin_wrapper') || el('b2bking_admin_wrapper_import');
		if (!notice || !wrapper) {
			return;
		}
		if (notice.nextElementSibling !== wrapper) {
			wrapper.parentNode.insertBefore(notice, wrapper);
		}
		const show = !!cfg.canRun && !!cfg.recommended && (current.state || 'standard') === 'standard' && !cfg.dismissed;
		notice.hidden = !show;
		if (!show) {
			return;
		}
		notice.style.marginLeft = '0px';
		const box = wrapper.getBoundingClientRect();
		notice.style.maxWidth = Math.min(box.width, 1300) + 'px';
		notice.style.marginLeft = (box.left - notice.getBoundingClientRect().left) + 'px';
	}

	function applyStatus(status) {
		const oldState = previousState;
		current = status || current;
		previousState = current.state || 'standard';
		renderCard();
		renderProgress();
		refreshNotice();

		if (current.job && current.job.status === 'error') {
			browserRunner = false;
			stopPolling();
			if (el('b2bps-modal') && !el('b2bps-modal').hidden) {
				showError(current.job.last_error);
			}
			return;
		}

		if ((oldState === 'optimizing' && previousState === 'high-performance') || (oldState === 'moving-back' && previousState === 'standard')) {
			if (el('b2bps-modal') && !el('b2bps-modal').hidden) {
				showDone(oldState === 'moving-back' ? 'reverse' : 'forward');
			}
		}

		if (isRunning(current)) {
			startPolling();
			if (shouldUseBrowserRunner(current)) {
				startBrowserRunner();
			}
		} else {
			stopPolling();
			browserRunner = false;
		}
	}

	function refresh() {
		request('status').then(function (status) {
			if (pageActive) {
				applyStatus(status);
			}
		}).catch(function () {});
	}

	function startPolling() {
		if (!pollTimer) {
			pollTimer = window.setInterval(refresh, 4000);
		}
	}

	function stopPolling() {
		if (pollTimer) {
			window.clearInterval(pollTimer);
			pollTimer = null;
		}
	}

	function startBrowserRunner() {
		if (browserRunner) {
			return;
		}
		browserRunner = true;
		runBrowserStep();
	}

	function shouldUseBrowserRunner(status) {
		const job = status && status.job ? status.job : {};
		const now = Math.floor(Date.now() / 1000);
		const terminalRecovery = job.status === 'complete' && ['optimizing', 'moving-back'].indexOf(status.state) !== -1;
		if (!cfg.canRun || (['running', 'waiting', 'finalizing'].indexOf(job.status) === -1 && !terminalRecovery) || (Number(job.next_attempt || 0) > now)) {
			return false;
		}
		return status.background === false || job.status === 'waiting' || terminalRecovery && status.background === false;
	}

	function runBrowserStep() {
		if (!browserRunner || !isRunning(current)) {
			browserRunner = false;
			return;
		}
		request('run_step').then(function (status) {
			if (!pageActive) {
				return;
			}
			applyStatus(status);
			if (status.lock && status.lock.locked) {
				browserRunner = false;
			} else if (status.job && Number(status.job.next_attempt || 0) > Math.floor(Date.now() / 1000)) {
				browserRunner = false;
			} else if (browserRunner && isRunning(status) && status.job && ['running', 'waiting', 'finalizing'].indexOf(status.job.status) !== -1) {
				if (browserStepTimer) {
					window.clearTimeout(browserStepTimer);
				}
				browserStepTimer = window.setTimeout(function () {
					browserStepTimer = null;
					runBrowserStep();
				}, 400);
			} else {
				browserRunner = false;
			}
		}).catch(function () {
			if (!pageActive) {
				return;
			}
			browserRunner = false;
			browserStepTimer = null;
		});
	}

	function setupNotice() {
		const notice = el('b2bps-notice');
		const wrapper = el('b2bking_admin_wrapper') || el('b2bking_admin_wrapper_import');
		if (!notice || !wrapper) {
			return;
		}
		refreshNotice();
		window.addEventListener('resize', function () {
			if (!notice.hidden) {
				refreshNotice();
			}
		}, {signal: eventController.signal});

		notice.querySelector('.b2bps-sn-dismiss').addEventListener('click', function () {
			cfg.dismissed = true;
			notice.hidden = true;
			request('dismiss');
		}, {signal: eventController.signal});

		notice.querySelector('.b2bps-sn-button').addEventListener('click', function (event) {
			const item = document.querySelector('#b2bking_admin_menu .item[data-tab="caches"]');
			if (!item) {
				return;
			}
			event.preventDefault();
			item.click();
			if (noticeScrollTimer) {
				window.clearTimeout(noticeScrollTimer);
			}
			noticeScrollTimer = window.setTimeout(function () {
				noticeScrollTimer = null;
				if (!pageActive || eventController.signal.aborted) {
					return;
				}
				const section = el('b2bps-section');
				if (section && section.isConnected) {
					section.scrollIntoView({behavior: 'smooth', block: 'center'});
				}
			}, 400);
		}, {signal: eventController.signal});
	}

	function initialize() {
		setupNotice();

		const root = el('b2bps');
		const modal = el('b2bps-modal');
		if (!root || !modal) {
			return;
		}
		detachedModal = modal;
		document.body.appendChild(modal);

		el('b2bps-optimize').addEventListener('click', function () {
			if (['optimizing', 'moving-back'].indexOf(current.state) !== -1 && current.job && ['error', 'paused'].indexOf(current.job.status) !== -1) {
				request('resume').then(function (status) {
					if (!pageActive) {
						return;
					}
					applyStatus(status);
					openModal('progress');
				}).catch(function (message) {
					if (pageActive) {
						showError(message);
					}
				});
				return;
			}
			openModal('checking');
			request('analyze').then(function (analysis) {
				if (!pageActive) {
					return;
				}
				const compatible = analysis.scan_ok !== false && analysis.collation_ok && analysis.innodb_ok && analysis.postmeta_supported;
				if (!compatible) {
					showError(analysis.scan_error || 'The database does not meet the storage pre-flight requirements.');
					return;
				}
				totalLabel = analysis.count_label || number(analysis.count);
				totalBounded = !!analysis.bounded;
				cfg.recommended = !!analysis.recommended;
				el('b2bps-count').textContent = totalLabel;
				showStep('confirm');
			}).catch(function (message) {
				if (pageActive) {
					showError(message);
				}
			});
		}, {signal: eventController.signal});

		el('b2bps-view').addEventListener('click', function () {
			if (current.job && current.job.status === 'error') {
				showError(current.job.last_error);
			} else {
				renderProgress();
				openModal('progress');
			}
		}, {signal: eventController.signal});

		el('b2bps-back').addEventListener('click', function () {
			openModal('restore');
		}, {signal: eventController.signal});

		modal.addEventListener('click', function (event) {
			const go = event.target.closest('[data-go]');
			if (go) {
				go.disabled = true;
				if (go.getAttribute('data-go') === 'restore') {
					request('move_back', {confirmed: 1}).then(function (status) {
						if (!pageActive) {
							return;
						}
						go.disabled = false;
						applyStatus(status);
						openModal('progress');
					}).catch(function (message) {
						if (!pageActive) {
							return;
						}
						go.disabled = false;
						showError(message);
					});
				} else {
					request('optimize', {backup: 1, paused: 1, downgrade: 1}).then(function (status) {
						if (!pageActive) {
							return;
						}
						go.disabled = false;
						applyStatus(status);
						openModal('progress');
					}).catch(function (message) {
						if (!pageActive) {
							return;
						}
						go.disabled = false;
						showError(message);
					});
				}
				return;
			}
			if (event.target === modal || event.target.closest('[data-close]')) {
				closeModal();
			}
		}, {signal: eventController.signal});

		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape' && !modal.hidden) {
				closeModal();
			}
		}, {signal: eventController.signal});

		window.addEventListener('load', function () {
			if (new URLSearchParams(window.location.search).get('tab') === 'caches') {
				const item = document.querySelector('#b2bking_admin_menu .item[data-tab="caches"]');
				if (item) {
					item.click();
				}
			}
		}, {signal: eventController.signal});

		applyStatus(current);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initialize, {once: true, signal: eventController.signal});
	} else {
		initialize();
	}
})();