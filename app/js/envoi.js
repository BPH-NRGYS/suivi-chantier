// Envoi du CR par e-mail : choix des destinataires et des pièces jointes,
// puis ouverture d'Outlook (menu de partage Android) ou de la messagerie du PC.
const Envoi = (() => {
  const { esc, fmtDate } = U;
  const FORMATS = [
    ['pdf', 'CR en PDF'],
    ['docx', 'CR en Word (.docx)'],
    ['xlsx', 'Observations en Excel'],
  ];
  const estEmail = (s) => /^[^\s@;,<>]+@[^\s@;,<>]+\.[^\s@;,<>]+$/.test(s);
  const decouper = (s) => String(s || '').split(/[;,\s]+/).map((x) => x.trim()).filter(Boolean);

  function messageParDefaut(affaire, visite) {
    const prochaine = visite.prochaineDate
      ? `\nProchaine visite : le ${fmtDate(visite.prochaineDate)}${visite.prochaineHeure ? ' à ' + visite.prochaineHeure.replace(':', 'h') : ''}.\n` : '';
    return `Bonjour,\n\nVeuillez trouver ci-joint le compte rendu de la visite de chantier n°${visite.numero} du ${fmtDate(visite.date)} — ${affaire.nom}.\n${prochaine}\nCordialement,\n${visite.redacteur || ''}\nNRGYS`;
  }

  // nomFichier(ext) : nom du fichier du CR pour cette visite.
  async function open(data, visite, nomFichier, onEnvoi) {
    const { affaire } = data;
    const interv = affaire.intervenants || [];
    const formatsMemo = await DB.getMeta('envoiFormats', ['pdf']);
    const objet = `CR n°${visite.numero} – ${affaire.nom} – visite du ${fmtDate(visite.date)}`;

    const el = document.createElement('div');
    el.className = 'modal';
    el.innerHTML = `<div class="modal-box">
      <h2>Envoyer le CR par e-mail</h2>
      <h3>Destinataires</h3>
      <div class="dest-list">${interv.length ? interv.map((i) => {
        const ok = estEmail((i.email || '').trim());
        return `<label class="dest ${ok ? '' : 'off'}"><input type="checkbox" data-dest="${esc(i.id)}" ${ok && visite.diffusion?.[i.id] ? 'checked' : ''} ${ok ? '' : 'disabled'}>
          <span><strong>${esc(i.societe || i.role || '(sans nom)')}</strong> ${esc([i.lot, i.nom].filter(Boolean).join(' · '))}<br>
          <span class="muted">${ok ? esc(i.email.trim()) : 'pas d\'e-mail : à saisir sur la fiche affaire'}</span></span></label>`;
      }).join('') : '<p class="empty">Aucun intervenant sur la fiche affaire.</p>'}</div>
      <div class="actions"><button data-act="tous">Tout cocher</button><button data-act="diffusion">Liste de diffusion du CR</button><button data-act="aucun">Tout décocher</button></div>
      <label class="field"><span>Autres adresses (séparées par ; )</span><input data-autres value="${esc(affaire.emailsAutres || '')}" placeholder="prenom.nom@exemple.fr; …" inputmode="email"></label>
      <h3>Pièces jointes</h3>
      <div class="fmt-list">${FORMATS.map(([k, l]) => `<label class="check"><input type="checkbox" data-fmt="${k}" ${formatsMemo.includes(k) ? 'checked' : ''}> ${l}</label>`).join('')}</div>
      <label class="field"><span>Objet</span><input data-objet value="${esc(objet)}"></label>
      <label class="field"><span>Message</span><textarea data-message rows="8">${esc(messageParDefaut(affaire, visite))}</textarea></label>
      <div class="envoi-err warn" hidden></div>
      <div class="actions modal-actions"><button data-act="fermer">Annuler</button><button class="primary big" data-act="preparer">Préparer l'e-mail</button></div>
      <div class="envoi-pret" hidden></div>
    </div>`;
    document.body.appendChild(el);
    document.body.classList.add('modal-ouverte');
    const $ = (s) => el.querySelector(s);
    const fermer = () => { el.remove(); document.body.classList.remove('modal-ouverte'); };
    let fichiers = null, adresses = [], sujet = '', texte = '';

    function lire() {
      const dests = [...el.querySelectorAll('[data-dest]:checked')].map((c) => interv.find((i) => i.id === c.dataset.dest).email.trim());
      const autres = decouper($('[data-autres]').value);
      const invalides = autres.filter((a) => !estEmail(a));
      const formats = [...el.querySelectorAll('[data-fmt]:checked')].map((c) => c.dataset.fmt);
      return { adresses: [...new Set(dests.concat(autres.filter(estEmail)))], invalides, formats };
    }
    function erreur(msg) { const e = $('.envoi-err'); e.textContent = msg; e.hidden = !msg; }

    el.addEventListener('input', () => { if (fichiers) { fichiers = null; $('.envoi-pret').hidden = true; $('.modal-actions').hidden = false; } });
    el.addEventListener('change', () => el.dispatchEvent(new Event('input')));

    el.addEventListener('click', async (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      const act = t.dataset.act;
      const cases = [...el.querySelectorAll('[data-dest]:not(:disabled)')];
      if (act === 'fermer') return fermer();
      if (act === 'tous') { cases.forEach((c) => (c.checked = true)); el.dispatchEvent(new Event('input')); }
      if (act === 'aucun') { cases.forEach((c) => (c.checked = false)); el.dispatchEvent(new Event('input')); }
      if (act === 'diffusion') { cases.forEach((c) => (c.checked = !!visite.diffusion?.[c.dataset.dest])); el.dispatchEvent(new Event('input')); }

      if (act === 'preparer') {
        const r = lire();
        if (r.invalides.length) return erreur(`Adresse(s) non valide(s) : ${r.invalides.join(', ')}`);
        if (!r.adresses.length) return erreur('Choisissez au moins un destinataire.');
        if (!r.formats.length) return erreur('Choisissez au moins une pièce jointe.');
        erreur('');
        affaire.emailsAutres = $('[data-autres]').value.trim();
        await DB.put('affaires', affaire);
        await DB.setMeta('envoiFormats', r.formats);
        t.disabled = true;
        const orig = t.textContent;
        try {
          fichiers = [];
          for (const f of r.formats) {
            t.textContent = `Génération : ${FORMATS.find((x) => x[0] === f)[1]}…`;
            if (f === 'pdf') fichiers.push(new File([await ExportPdfFile.build(data, visite)], nomFichier('pdf'), { type: 'application/pdf' }));
            if (f === 'docx') fichiers.push(new File([await ExportDocx.build(data, visite)], nomFichier('docx'), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
            if (f === 'xlsx') fichiers.push(new File([await ExportXlsx.visite(data, visite)], nomFichier('xlsx').replace('_CR', '_Observations'), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
          }
        } catch (err) {
          console.error(err);
          fichiers = null;
          return erreur('Génération impossible : ' + err.message);
        } finally { t.disabled = false; t.textContent = orig; }
        adresses = r.adresses;
        sujet = $('[data-objet]').value.trim();
        texte = $('[data-message]').value;
        const partage = navigator.canShare && navigator.canShare({ files: fichiers });
        const ko = (n) => (n / 1024 > 1024 ? (n / 1048576).toFixed(1) + ' Mo' : Math.round(n / 1024) + ' ko');
        const pret = $('.envoi-pret');
        pret.innerHTML = `
          <h3>E-mail prêt</h3>
          <p><strong>À :</strong> ${esc(adresses.join('; '))}</p>
          <ul class="fichiers">${fichiers.map((f) => `<li>${esc(f.name)} <span class="muted">(${ko(f.size)})</span></li>`).join('')}</ul>
          ${partage ? `
            <p class="muted">Le bouton copie les adresses puis ouvre le menu de partage : choisissez <strong>Outlook</strong>.
            Dans le champ « À », appui long → <strong>Coller</strong>.</p>
            <div class="actions"><button data-act="copier">Copier les adresses</button><button class="primary big" data-act="partager">Ouvrir dans Outlook</button></div>`
          : `<p class="muted">Sur cet appareil, les pièces jointes ne peuvent pas être passées à la messagerie :
            téléchargez les fichiers, puis joignez-les au message qui s'ouvre (destinataires, objet et texte déjà remplis).</p>
            <div class="actions"><button data-act="telecharger">1. Télécharger les fichiers</button><button class="primary big" data-act="mailto">2. Ouvrir la messagerie</button></div>`}`;
        pret.hidden = false;
        $('.modal-actions').hidden = true;
        pret.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (act === 'copier' || act === 'partager') {
        try { await navigator.clipboard.writeText(adresses.join('; ')); if (act === 'copier') App.toast('Adresses copiées'); }
        catch { if (act === 'copier') App.toast('Copie impossible : recopiez les adresses affichées'); }
      }
      if (act === 'partager') {
        try {
          await navigator.share({ files: fichiers, title: sujet, text: texte });
          fermer();
          await onEnvoi({ a: adresses, formats: fichiers.map((f) => f.name.split('.').pop()) });
          App.toast('Adresses copiées : collez-les dans « À »', 4000);
        } catch (err) {
          if (err.name !== 'AbortError') erreur('Partage impossible : ' + err.message);
        }
      }
      if (act === 'telecharger') fichiers.forEach((f, i) => setTimeout(() => U.download(f, f.name), i * 400));
      if (act === 'mailto') {
        const q = `subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(texte)}`;
        location.href = `mailto:${adresses.join(',')}?${q}`;
        await onEnvoi({ a: adresses, formats: fichiers.map((f) => f.name.split('.').pop()) });
      }
    });
  }

  return { open };
})();
