(function ($) {
	'use strict';

	var cfg = window.b2bkingRegistrationFiles || {};
	var text = cfg.strings || {};
	var current = cfg.status || {};
	var watching = current.status === 'running';
	var finished = false;
	var pollTimer = null;
	var runner = false;

	function el(id) {
		return document.getElementById(id);
	}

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
		return $.post(cfg.ajaxUrl, {action: 'b2bking_registration_files_' + action, nonce: cfg.nonce, retry: cfg.retry ? 1 : 0}).then(function (response) {
			if (!response || !response.success) {
				return $.Deferred().reject((response && response.data && response.data.message) || text.requestFailed).promise();
			}
			return response.data;
		}, function (xhr) {
			var message = xhr && xhr.responseJSON && xhr.responseJSON.data && xhr.responseJSON.data.message;
			return $.Deferred().reject(message || text.requestFailed).promise();
		});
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
		var protectedCount = Number(current.protected || 0);
		var leftCount = Number(current.remote || 0) + Number(current.other || 0);
		if (!protectedCount) {
			return text.checked;
		}
		return plural(leftCount ? text.someProtected : text.allProtected, protectedCount);
	}

	function render() {
		var running = current.status === 'running';
		var total = Number(current.total || 0);
		var done = Math.min(Number(current.done || 0), total);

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
		var notes = el('b2brf-done-notes');
		el('b2brf-done-title').textContent = doneTitle();
		notes.textContent = '';
		[['missing', text.missing], ['remote', text.remote], ['other', text.other]].forEach(function (item) {
			var count = Number(current[item[0]] || 0);
			var line;
			if (count) {
				line = document.createElement('p');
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
				request('status').done(apply);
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
			runner = false;
			return;
		}
		request('run_step').done(function (status) {
			apply(status);
			if (runner && current.status === 'running') {
				window.setTimeout(runStep, 300);
			}
		}).fail(function () {
			runner = false;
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
				runner = false;
			}
		} else {
			stopPolling();
			runner = false;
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

	$(function () {
		var modal = el('b2brf-modal');
		if (!modal || !el('b2brf')) {
			return;
		}
		document.body.appendChild(modal);

		el('b2brf-protect').addEventListener('click', function () {
			el('b2brf-error').hidden = true;
			openModal('confirm');
		});

		el('b2brf-view').addEventListener('click', function () {
			openModal('progress');
		});

		modal.addEventListener('click', function (event) {
			var start = event.target.closest('[data-start]');
			if (start) {
				start.disabled = true;
				request('start').done(function (status) {
					start.disabled = false;
					watching = true;
					showStep('progress');
					apply(status);
				}).fail(function (message) {
					start.disabled = false;
					el('b2brf-error').textContent = message;
					el('b2brf-error').hidden = false;
				});
				return;
			}
			if (event.target === modal || event.target.closest('[data-close]')) {
				closeModal();
			}
		});

		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape' && modalOpen()) {
				closeModal();
			}
		});

		apply(current);
	});
})(jQuery);
