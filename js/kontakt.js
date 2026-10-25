// Smith Visuals — Kontaktformular
// Kein Backend angebunden: Submit wird abgefangen, HTML5-Validierung
// bleibt (via reportValidity) aktiv. Statt eines echten Versands oeffnet
// der Submit einen mailto:-Link an info@smithvisuals.de mit allen
// Formularangaben in Betreff/Body vorausgefuellt.

(function () {
  var forms = document.querySelectorAll('[data-form="kontakt"]');
  if (!forms.length) return;

  var CONTACT_EMAIL = 'info@smithvisuals.de';

  // Vorauswahl ueber Query-Parameter (?anfrage=Event) oder Buttons mit data-select-inquiry
  var params = new URLSearchParams(window.location.search);
  var urlInquiry = params.get('anfrage');
  if (urlInquiry) {
    document.querySelectorAll('#kontakt-inquiry').forEach(function (sel) {
      sel.value = urlInquiry;
    });
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-select-inquiry]');
    if (!trigger) return;
    var inquiryVal = trigger.getAttribute('data-select-inquiry');
    var paketLabel = trigger.getAttribute('data-paket-label');
    var sel = document.querySelector('#kontakt-inquiry');
    if (sel && inquiryVal) {
      sel.value = inquiryVal;
    }
    var msg = document.querySelector('#kontakt-message');
    if (msg && paketLabel && !msg.value.trim()) {
      msg.value = 'Ich interessiere mich für das Paket „' + paketLabel + '“.';
    }
  });

  forms.forEach(function (form) {
    var feedback = form.querySelector('.kontakt__feedback');
    var submitBtn = form.querySelector('.kontakt__submit');

    function showFeedback(state, message) {
      if (!feedback) return;
      feedback.textContent = message;
      feedback.dataset.state = state;
      feedback.hidden = false;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        showFeedback('error', 'Bitte füllen Sie alle Pflichtfelder (*) korrekt aus.');
        return;
      }

      var name = form.querySelector('#kontakt-name')?.value || '';
      var email = form.querySelector('#kontakt-email')?.value || '';
      var phone = form.querySelector('#kontakt-phone')?.value || '';
      var inquiry = form.querySelector('#kontakt-inquiry')?.value || 'Allgemeine Anfrage';
      var message = form.querySelector('#kontakt-message')?.value || '';

      var mailSubject = 'Anfrage über die Website: ' + inquiry + ' (' + name + ')';
      var mailBody =
        'Name: ' + name + '\n' +
        'E-Mail: ' + email + '\n' +
        (phone ? 'Telefon: ' + phone + '\n' : '') +
        'Art der Anfrage: ' + inquiry + '\n' +
        (message ? '\nNachricht:\n' + message + '\n' : '');

      var mailtoUrl =
        'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent(mailSubject) +
        '&body=' + encodeURIComponent(mailBody);

      window.location.href = mailtoUrl;

      showFeedback('success', 'Ihre Mail-App öffnet sich gleich mit allen Angaben, einfach abschicken.');

      if (submitBtn) {
        submitBtn.disabled = true;
        window.setTimeout(function () {
          submitBtn.disabled = false;
        }, 1500);
      }

      form.reset();
    });
  });
})();
