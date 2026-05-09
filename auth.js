/* ============================================================
 AMALY — auth.js  (regular script — NOT module)
 بيستنى firebase-ready event قبل ما يعمل أي حاجة
 ============================================================ */

function _patchAmalyAuth() {

  /* ====================================================
   1. PATCH _saveFeedback → يحفظ في Firestore كمان
  ==================================================== */
  const _origFeedback = window._saveFeedback;
  window._saveFeedback = function (entry) {
    /* الحفظ المحلي الأصلي */
    if (typeof _origFeedback === 'function') _origFeedback(entry);
    /* Firestore */
    const uid = window.FB?.currentUser?.uid || null;
    window.FB?.saveFeedbackToFirestore(uid, {
      stars: entry.stars || 0,
      type:  entry.type  || '',
      text:  entry.text  || '',
      lang:  typeof AMALY_LANG !== 'undefined' ? AMALY_LANG : 'ar',
    });
  };

  /* ====================================================
   2. PATCH _saveToHistory → يحفظ في Firestore كمان
  ==================================================== */
  const _origHistory = window._saveToHistory;
  window._saveToHistory = function (data) {
    if (typeof _origHistory === 'function') _origHistory(data);
    const uid = window.FB?.currentUser?.uid || null;
    if (uid) {
      window.FB?.saveQuizResult(uid, {
        type:   data.type   || 'unknown',
        result: data.result || '',
      });
    }
  };

  /* ====================================================
   3. PATCH logout → يعمل Firebase signOut كمان
  ==================================================== */
  const _origLogout = window.logout;
  window.logout = async function () {
    try { await window.FB?.firebaseLogout(); } catch (e) {}
    if (typeof _origLogout === 'function') _origLogout();
  };

  console.log('amaly: auth.js patches applied ✓');
}

/* ── انتظر firebase-ready ── */
if (window._fbReady) {
  _patchAmalyAuth();
} else {
  window.addEventListener('firebase-ready', _patchAmalyAuth, { once: true });
}
