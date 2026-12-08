// CR de visite en fichier PDF (pdfmake), pour l'envoi par e-mail et le partage.
// La bibliothèque (2,9 Mo) n'est chargée qu'au premier export.
const ExportPdfFile = (() => {
  const { fmtDate } = U;
  const C = { ultra: '#0A1A70', neon: '#08D978', vert: '#2EB04D', indigo: '#0040D1', texte: '#3C3C3B', gris: '#BFBFBF', fond: '#EEF0F7', levee: '#7A7A7A', urgent: '#C62828' };
  const ST = { nouvelle: C.indigo, encours: '#C05600', levee: C.vert };
  const LARGEUR = 527; // largeur utile A4 en points (marges 34 pt)

  let libP = null;
  function script(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error('impossible de charger ' + src));
      document.head.appendChild(s);
    });
  }
  function lib() {
    if (!libP) {
      libP = (async () => {
        if (!window.pdfMake) await script('lib/pdfmake/pdfmake.min.js');
        if (!window.pdfMake.vfs || !Object.keys(window.pdfMake.vfs).length) await script('lib/pdfmake/vfs_fonts.js');
        return window.pdfMake;
      })().catch((e) => { libP = null; throw e; });
    }
    return libP;
  }

  const grille = {
    hLineWidth: () => 0.5, vLineWidth: () => 0.5,
    hLineColor: () => C.gris, vLineColor: () => C.gris,
    paddingLeft: () => 4, paddingRight: () => 4, paddingTop: () => 3, paddingBottom: () => 3,
  };
  const entete = (labels) => labels.map((l) => ({ text: l, bold: true, color: '#fff', fillColor: C.ultra, fontSize: 8.5 }));
  const h1 = (t) => [
    { text: t, style: 'h1' },
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: LARGEUR, y2: 0, lineWidth: 1.2, lineColor: C.vert }], margin: [0, 1, 0, 6] },
  ];
  const heure = (h) => (h ? ' à ' + h.replace(':', 'h') : '');

  async function build(data, visite) {
    const pdfMake = await lib();
    const { affaire, visitesById } = data;
    const interv = affaire.intervenants || [];
    const content = [];

    // En-tête
    const logo = await U.blobToDataURL(await (await fetch('img/logo.jpg')).blob());
    content.push({
      columns: [
        { image: logo, fit: [150, 62] },
        { stack: [
          { text: 'Compte rendu de visite de chantier', style: 'titre' },
          { text: `N° ${visite.numero} — ${fmtDate(visite.date)}${heure(visite.heure)}`.toUpperCase(), color: C.indigo, fontSize: 12, margin: [0, 3, 0, 0] },
        ], alignment: 'right', margin: [0, 14, 0, 0] },
      ],
      margin: [0, 0, 0, 10],
    });

    const info = [['Affaire', affaire.nom + (affaire.numero ? ` (${affaire.numero})` : '')], ['Adresse', affaire.adresse], ['Maître d\'ouvrage', affaire.moa],
      ['Rédacteur', `${visite.redacteur || ''} — NRGYS`], ['Conditions', visite.meteo]].filter(([, v]) => v);
    content.push({
      table: { widths: [120, '*'], body: info.map(([k, v]) => [{ text: k, bold: true, color: C.ultra, fillColor: C.fond }, v]) },
      layout: grille,
    });

    // 1. Présences
    content.push(...h1('1. Présences et diffusion'));
    if (interv.length) {
      content.push({
        table: {
          headerRows: 1, dontBreakRows: true, widths: ['*', 110, 110, 55, 50],
          body: [entete(['Société', 'Fonction / lot', 'Représentant', 'Présence', 'Diffusion'])].concat(interv.map((i) => [
            i.societe || '', [i.role, i.lot].filter(Boolean).join(' – '), i.nom || '',
            { text: PRESENCE[(visite.presences || {})[i.id] || ''], alignment: 'center' },
            { text: visite.diffusion?.[i.id] ? 'X' : '', alignment: 'center' },
          ])),
        },
        layout: grille,
      });
    } else content.push({ text: '—' });

    // 2. Avancement
    content.push(...h1('2. Avancement des travaux'));
    const avct = interv.filter((i) => { const a = (visite.avancement || {})[i.id]; return a && ((a.pct !== '' && a.pct != null) || a.commentaire); });
    if (avct.length) {
      content.push({
        table: {
          headerRows: 1, dontBreakRows: true, widths: [170, 60, '*'],
          body: [entete(['Lot – entreprise', 'Avancement', 'Commentaire'])].concat(avct.map((i) => {
            const a = visite.avancement[i.id];
            return [Model.labelIntervenant(i), { text: a.pct === '' || a.pct == null ? '' : `${a.pct} %`, alignment: 'center' }, a.commentaire || ''];
          })),
        },
        layout: grille,
      });
    } else content.push({ text: 'Sans objet.' });

    // 3. Observations
    content.push(...h1('3. Observations'));
    const groupes = Model.groupesCR(data, visite);
    if (groupes.length) {
      const body = [entete(['N°', 'Localisation', 'Observation', 'Échéance', 'Statut'])];
      for (const g of groupes) {
        body.push([{ text: g.label, colSpan: 5, bold: true, color: C.ultra, fillColor: C.fond }, '', '', '', '']);
        for (const { obs: o, etat } of g.lignes) {
          const gris = etat.code === 'levee' ? C.levee : undefined;
          const plan = Model.nomPlan(data, o);
          body.push([
            { stack: [{ text: String(o.numero), bold: true }, { text: `V${visitesById[o.visiteId].numero}`, fontSize: 7, color: C.levee }], alignment: 'center' },
            { stack: [{ text: o.localisation || '', color: gris }].concat(plan ? [{ text: `Plan : ${plan}`, fontSize: 7, color: C.levee }] : []) },
            { stack: [
              { text: [o.priorite === 'urgente' ? { text: 'URGENT – ', bold: true, color: C.urgent } : '', { text: o.description || '', color: gris }] },
            ].concat(etat.commentaire ? [{ text: `Suivi V${visite.numero} : ${etat.commentaire}`, italics: true, color: C.indigo, margin: [0, 2, 0, 0] }] : []) },
            { text: fmtDate(o.echeance), alignment: 'center' },
            { text: Model.STATUTS[etat.code], alignment: 'center', bold: true, color: ST[etat.code] },
          ]);
          if (etat.code !== 'levee' && (o.photos || []).length) {
            const figs = [];
            for (const pid of o.photos) {
              const p = await DB.get('photos', pid);
              if (!p) continue;
              figs.push({ stack: [{ image: await U.blobToDataURL(p.blob), fit: [195, 150], alignment: 'center' }]
                .concat(p.legende ? [{ text: p.legende, fontSize: 7, italics: true, alignment: 'center' }] : []) });
            }
            const lignes = [];
            for (let i = 0; i < figs.length; i += 2) lignes.push({ columns: [figs[i], figs[i + 1] || { text: '' }], columnGap: 8, margin: [0, 2, 0, 2] });
            body.push(['', { stack: lignes, colSpan: 4 }, '', '', '']);
          }
        }
      }
      content.push({ table: { headerRows: 1, dontBreakRows: true, widths: [30, 85, '*', 52, 50], body }, layout: grille });
      content.push({ text: 'Vn : visite où l\'observation a été émise. Les observations levées n\'apparaîtront plus au prochain CR.', fontSize: 7, italics: true, color: C.levee, margin: [0, 3, 0, 0] });
    } else content.push({ text: 'Aucune observation.' });

    // 4. Plans de repérage
    const plans = await Plans.pourCR(data, visite);
    if (plans.length) {
      content.push({ text: '', pageBreak: 'before' });
      content.push(...h1('4. Plans de repérage'));
      for (const [i, { plan, image }] of plans.entries()) {
        content.push({ stack: [
          { text: plan.nom, bold: true, color: C.ultra, fontSize: 11, margin: [0, i ? 10 : 0, 0, 4] },
          { image: await U.blobToDataURL(image.blob), fit: [LARGEUR, 640], alignment: 'center' },
        ], unbreakable: true });
      }
      content.push({ text: 'Les puces portent le numéro de l\'observation. Bleu : nouvelle ; orange : en cours ; vert : levée.', fontSize: 7, italics: true, color: C.levee, margin: [0, 3, 0, 0] });
    }

    // Remarques, prochaine visite, mention
    content.push(...h1(`${plans.length ? 5 : 4}. Remarques générales`));
    content.push({ text: visite.remarques || '—' });
    if (visite.prochaineDate) {
      content.push({ text: ['Prochaine visite le ', { text: `${fmtDate(visite.prochaineDate)}${heure(visite.prochaineHeure)}`, bold: true, color: C.ultra }, '.'], margin: [0, 10, 0, 0] });
    }
    const mention = await DB.getMeta('mentionCR', '');
    if (mention) content.push({ text: mention, fontSize: 8, italics: true, margin: [0, 14, 0, 0] });

    const dd = {
      pageSize: 'A4',
      pageMargins: [34, 34, 34, 72],
      info: { title: `CR de visite n°${visite.numero} — ${affaire.nom}`, author: visite.redacteur || 'NRGYS' },
      defaultStyle: { font: 'Roboto', fontSize: 9.5, color: C.texte, lineHeight: 1.15 },
      styles: {
        titre: { fontSize: 16, color: C.ultra, bold: true },
        h1: { fontSize: 13, bold: true, color: C.ultra, margin: [0, 12, 0, 0] },
      },
      content,
      footer: (page, pages) => ({
        margin: [34, 12, 34, 0],
        stack: [
          { columns: [
            { text: `CR n°${visite.numero} du ${fmtDate(visite.date)} — ${affaire.nom}`, fontSize: 7.5 },
            { text: `Page ${page} / ${pages}`, fontSize: 7.5, alignment: 'right', width: 70 },
          ] },
          { text: [{ text: '02 28 01 46 19 • contact', bold: true, color: C.ultra }, { text: '@', bold: true, color: C.neon }, { text: 'nrgys.fr • nrgys.fr', bold: true, color: C.ultra }], fontSize: 7, alignment: 'center', margin: [0, 5, 0, 0] },
          { text: 'NRGYS – 5 avenue des améthystes CS 73864 – 44338 NANTES CEDEX 3', fontSize: 6.5, alignment: 'center' },
          { text: 'SAS au capital de 55 600 € • SIRET 487 481 574 00043 RCS Nantes • Code APE 7112B • TVA Intracommunautaire FR81 487 481 574', fontSize: 6.5, alignment: 'center' },
        ],
      }),
    };
    return new Promise((res, rej) => {
      try { pdfMake.createPdf(dd).getBlob((b) => res(b)); } catch (e) { rej(e); }
    });
  }

  return { build, lib };
})();
