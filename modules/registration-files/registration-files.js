(function () {
	'use strict';

	const cfg = window.b2bkingRegistrationFiles || {};
	const text = cfg.strings || {};
	let current = cfg.status || {};
	let watching = current.status === 'running';
	let finished = false;
	let pollTimer = null;
	let runner = false;
	let runStepTimer = null;
	let activeRunnerRequest = null;
	let detachedModal = null;
	const eventController = new AbortController();
	let pageActive = true;

	function el(id) {
		return document.getElementById(id);
	}

	function stopRunner() {
		runner = false;
		if (runStepTimer) {
			window.clearTimeout(runStepTimer);
			runStepTimer = null;
		}
		// Do not abort an in-flight server migration slice. Let it finish,
		// but detach this page instance so its completion cannot schedule another slice.
		activeRunnerRequest = null;
	}

	function cleanup(preserveModal) {
		pageActive = false;
		stopRunner();
		if (pollTimer) {
			window.clearInterval(pollTimer);
			pollTimer = null;
		}
		eventController.abort();
		if (detachedModal && detachedModal !== preserveModal && detachedModal.parentNode) {
			detachedModal.parentNode.removeChild(detachedModal);
		}
	}

	// AJAX navigation can request this module more than once. Clean up the
	// previous screen's listeners/timers, but retain the modal when this screen
	// is simply re-evaluating without replacing its Registration Files root.
	const previousRuntime = window.b2bkingRegistrationFilesRuntime;
	const pageModal = el('b2brf') ? el('b2brf-modal') : null;
	if (previousRuntime && typeof previousRuntime.cleanup === 'function') {
		previousRuntime.cleanup(pageModal);
	}
	window.b2bkingRegistrationFilesRuntime = {
		cleanup: cleanup,
		signal: eventController.signal
	};

	function number(value) {
		return Number(value || 0).toLocaleString();
	}

	function plural(pair, count) {
		return String(pair[Number(count) === 1 ? 0 : 1]).replace('%s', number(count));
	}

	function ofTotal(template, done, total) {
		return String(template).replace('%1$s', number(done)).replace('%2$s', number(total));
	}

	function request(action) {
		const body = new URLSearchParams({
			action: 'b2bking_registration_files_' + action,
			nonce: cfg.nonce,
			retry: cfg.retry ? '1' : '0'
		});
		const promise = fetch(cfg.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
			body: body.toString()
		}).then(function (response) {
			return response.json().then(function (payload) {
				if (!response.ok || !payload || !payload.success) {
					const message = payload && payload.data && payload.data.message;
					throw new Error(message || text.requestFailed);
				}
				return payload.data;
			}, function () {
				throw new Error(text.requestFailed);
			});
		});
		const trackedPromise = promise.finally(function () {
			if (activeRunnerRequest === trackedPromise) {
				activeRunnerRequest = null;
			}
		});
		if (action === 'run_step') {
			activeRunnerRequest = trackedPromise;
		}
		return trackedPromise;
	}
	function showStep(name) {
		Array.prototype.forEach.call(el('b2brf-modal').querySelectorAll('.b2brf-step'), function (step) {
			step.hidden = step.getAttribute('data-step') !== name;
		});
	}

	function openModal(name) {
		showStep(name);
		el('b2brf-modal').hidden = false;
	}

	function closeModal() {
		el('b2brf-modal').hidden = true;
	}

	function modalOpen() {
		return !el('b2brf-modal').hidden;
	}

	function doneTitle() {
		const protectedCount = Number(current.protected || 0);
		const leftCount = Number(current.remote || 0) + Number(current.other || 0);
		if (!protectedCount) {
			return text.checked;
		}
		return plural(leftCount ? text.someProtected : text.allProtected, protectedCount);
	}

	function render() {
		const running = current.status === 'running';
		const total = Number(current.total || 0);
		const done = Math.min(Number(current.done || 0), total);

		el('b2brf-bar').style.width = (total ? Math.round(100 * done / total) : 0) + '%';
		el('b2brf-count').textContent = ofTotal(text.progress, done, total);
		if (running) {
			el('b2brf-text').textContent = ofTotal(text.protecting, done, total);
		} else if (finished) {
			el('b2brf-text').textContent = doneTitle() + '. ' + text.automatic;
		}
		el('b2brf-protect').hidden = running || finished;
		el('b2brf-view').hidden = !running;
	}

	function showDone() {
		const notes = el('b2brf-done-notes');
		el('b2brf-done-title').textContent = doneTitle();
		notes.textContent = '';
		[['missing', text.missing], ['remote', text.remote], ['other', text.other]].forEach(function (item) {
			const count = Number(current[item[0]] || 0);
				if (count) {
				const line = document.createElement('p');
				line.className = 'b2brf-muted';
				line.textContent = plural(item[1], count);
				notes.appendChild(line);
			}
		});
		showStep('done');
	}

	function startPolling() {
		if (!pollTimer) {
			pollTimer = window.setInterval(function () {
				request('status').then(function (status) {
					if (pageActive) {
						apply(status);
					}
				}).catch(function () {});
			}, 3000);
		}
	}

	function stopPolling() {
		if (pollTimer) {
			window.clearInterval(pollTimer);
			pollTimer = null;
		}
	}

	// Without Action Scheduler, or when it has stalled, this open page keeps the job moving.
	function runStep() {
		if (!runner || current.status !== 'running') {
			stopRunner();
			return;
		}
		request('run_step').then(function (status) {
			if (!pageActive) {
				return;
			}
			apply(status);
			if (runner && current.status === 'running') {
				if (runStepTimer) {
					window.clearTimeout(runStepTimer);
				}
				runStepTimer = window.setTimeout(function () {
					runStepTimer = null;
					runStep();
				}, 300);
			}
		}).catch(function () {
			stopRunner();
		});
	}

	function apply(status) {
		current = status || current;
		if (current.status === 'running') {
			watching = true;
			startPolling();
			if (!current.background || current.stale) {
				if (!runner) {
					runner = true;
					runStep();
				}
			} else {
				stopRunner();
			}
		} else {
			stopPolling();
			stopRunner();
			if (watching && current.status === 'done') {
				watching = false;
				finished = true;
				if (modalOpen()) {
					showDone();
				}
			}
		}
		render();
	}

	function init() {
		const modal = el('b2brf-modal');
		if (!modal || !el('b2brf')) {
			return;
		}
		detachedModal = modal;
		document.body.appendChild(modal);

		el('b2brf-protect').addEventListener('click', function () {
			el('b2brf-error').hidden = true;
			openModal('confirm');
		}, {signal: eventController.signal});

		el('b2brf-view').addEventListener('click', function () {
			openModal('progress');
		}, {signal: eventController.signal});

		modal.addEventListener('click', function (event) {
			const start = event.target.closest('[data-start]');
			if (start) {
				start.disabled = true;
				request('start').then(function (status) {
					if (!pageActive) {
						return;
					}
					start.disabled = false;
					watching = true;
					showStep('progress');
					apply(status);
				}).catch(function (message) {
					if (!pageActive) {
						return;
					}
					start.disabled = false;
					el('b2brf-error').textContent = message;
					el('b2brf-error').hidden = false;
				});
				return;
			}
			if (event.target === modal || event.target.closest('[data-close]')) {
				closeModal();
			}
		}, {signal: eventController.signal});

		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape' && modalOpen()) {
				closeModal();
			}
		}, {signal: eventController.signal});

		apply(current);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init, {once: true});
	} else {
		init();
	}
})();
