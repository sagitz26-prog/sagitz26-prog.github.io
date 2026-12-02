// Search pages: copy buttons on ready-made wording. 
document.addEventListener('click', function (e) {
  var b = e.target.closest('.tpl-copy'); if (!b) return;
  var t = b.parentNode.querySelector('p').innerText.trim();
  var done = function () { b.textContent = 'הועתק'; setTimeout(function () { b.textContent = 'העתקה'; }, 1600); if (window.Z && Z.track) Z.track('select_content', { content_type: 'wording', item_id: location.pathname }); };
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {}); else { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (x) {} a.remove(); }
});
