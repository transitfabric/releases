// Persist operator checklist progress locally in the browser; works without JS too.
(function () {
  var STORAGE_KEY = 'tf-operator-checklist-v1';
  var form = document.getElementById('operator-checklist-form');
  var statusEl = document.getElementById('checklist-progress');
  if (!form) return;

  var boxes = Array.prototype.slice.call(
    form.querySelectorAll('input[type="checkbox"][id]')
  );
  if (!boxes.length) return;

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_err) {
      return {};
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Storage unavailable (private mode or quota); checklist still works in-session.
    }
  }

  function updateProgress(announceReset) {
    var done = 0;
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].checked) done++;
    }
    if (statusEl) {
      var prefix = announceReset ? 'Checklist cleared. ' : '';
      statusEl.textContent =
        prefix +
        done +
        ' of ' +
        boxes.length +
        ' items checked (saved locally in this browser).';
    }
  }

  var state = loadState();
  for (var i = 0; i < boxes.length; i++) {
    if (state[boxes[i].id] === true) {
      boxes[i].checked = true;
    }
  }
  updateProgress(false);

  form.addEventListener('change', function (e) {
    var target = e.target;
    if (!target || target.type !== 'checkbox' || !target.id) return;
    state[target.id] = Boolean(target.checked);
    saveState(state);
    updateProgress(false);
  });

  form.addEventListener('reset', function () {
    state = {};
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {
      // Ignore storage errors.
    }
    window.setTimeout(function () {
      updateProgress(true);
    }, 0);
  });
})();
