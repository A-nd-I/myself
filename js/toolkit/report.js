(() => {
  const base = document.currentScript.src;
  let resources;

  function loadScript(path) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(path, base).href;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('Unable to load ' + path)); };
      document.head.append(script);
    });
  }

  function loadPdfLibrary() {
    if (!resources) {
      resources = Promise.all([
        window.ProductReportPdf ? null : loadScript('../vendor/pdf-lib.js'),
        AndiToolkit.reportFonts ? null : loadScript('report-fonts.js')
      ]).then(() => window.ProductReportPdf).catch(error => {
        resources = null;
        throw error;
      });
    }
    return resources;
  }

  AndiToolkit.buildReport = async (report, language) => {
    const contact = {
      name: 'Andrés Mogollón',
      email: 'andimoggo@gmail.com',
      linkedin: 'https://linkedin.com/in/A-ND-I'
    };
    const locale = language === 'es' ? 'es-CO' : 'en-US';
    const copy = AndiToolkit.messages[language].report;
    const date = new Intl.DateTimeFormat(locale, {
      dateStyle: 'long', timeZone: 'America/Bogota'
    }).format(new Date());
    const { PDFDocument, StandardFonts, PDFString, rgb } = await loadPdfLibrary();
    const pdf = await PDFDocument.create();
    pdf.setTitle(copy.title);
    pdf.setSubject(copy.metadata);
    pdf.catalog.set(ProductReportPdf.PDFName.of('Lang'), PDFString.of(locale));
    const regular = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    const paperWidth = 595.28;
    const paperHeight = 841.89;
    const margin = 48;
    const right = paperWidth - margin;
    const width = right - margin;
    const ink = rgb(.10, .08, .16);
    const muted = rgb(.32, .26, .40);
    const accent = rgb(.0, .35, .49);
    const border = rgb(.79, .86, .91);
    let page;
    let y;

    function addPage() {
      page = pdf.addPage([paperWidth, paperHeight]);
      page.drawRectangle({ x: 0, y: paperHeight - 7, width: paperWidth, height: 7, color: accent });
      page.drawText(copy.banner, { x: margin, y: paperHeight - 36, size: 8, font: bold, color: accent });
      y = paperHeight - 66;
    }

    function ensureSpace(height) {
      if (y - height < 57) addPage();
    }

    function lineWidth(text, font, size) {
      try {
        return font.widthOfTextAtSize(text, size);
      } catch {
        context.font = (font === bold ? 'bold ' : '') + size + 'px sans-serif';
        return context.measureText(text).width;
      }
    }

    function wrap(text, font, size, maxWidth) {
      return text.split(/\r?\n/).flatMap(paragraph => {
        const lines = [];
        let line = '';
        for (const word of paragraph.trim().split(/\s+/)) {
          const joined = line ? line + ' ' + word : word;
          if (lineWidth(joined, font, size) <= maxWidth) {
            line = joined;
            continue;
          }
          if (line) lines.push(line);
          line = '';
          for (const character of word) {
            if (lineWidth(line + character, font, size) > maxWidth && line) {
              lines.push(line);
              line = '';
            }
            line += character;
          }
        }
        lines.push(line);
        return lines;
      });
    }

    async function drawFallback(text, x, size, font) {
      const pixelRatio = 3;
      const imageWidth = Math.ceil(lineWidth(text, font, size) + 2);
      const imageHeight = Math.ceil(size * 1.8);
      canvas.width = imageWidth * pixelRatio;
      canvas.height = imageHeight * pixelRatio;
      context.scale(pixelRatio, pixelRatio);
      context.font = (font === bold ? 'bold ' : '') + size + 'px sans-serif';
      context.fillStyle = '#172b3b';
      context.fillText(text, 0, size * 1.2);
      const image = await pdf.embedPng(canvas.toDataURL('image/png'));
      page.drawImage(image, { x, y: y + size * 1.2 - imageHeight, width: imageWidth, height: imageHeight });
    }

    async function write(text, { font = regular, size = 10, color = ink, indent = 0, after = 0 } = {}) {
      for (const line of wrap(text, font, size, width - indent)) {
        ensureSpace(size * 1.42);
        try {
          page.drawText(line, { x: margin + indent, y, font, size, color });
        } catch {
          await drawFallback(line, margin + indent, size, font);
        }
        y -= size * 1.42;
      }
      y -= after;
    }

    async function link(text, uri) {
      const size = 10;
      ensureSpace(size * 1.42);
      const annotation = pdf.context.register(pdf.context.obj({
        Type: 'Annot', Subtype: 'Link',
        Rect: [margin, y - 2, margin + lineWidth(text, bold, size), y + size],
        Border: [0, 0, 0],
        A: { S: 'URI', URI: PDFString.of(uri) }
      }));
      page.node.addAnnot(annotation);
      await write(text, { font: bold, size, color: accent });
    }

    addPage();
    await write(copy.title, { size: 29, font: bold });
    await write(copy.date(date), { size: 11, color: muted, after: 14 });
    const total = report.reduce((sum, stage) => sum + stage.answered, 0);
    const ready = report.filter(stage => stage.score === 100).length;
    await write(copy.summary(total, ready), { font: bold });
    await write(copy.scoring, { color: muted, after: 15 });

    for (const [index, stage] of report.entries()) {
      ensureSpace(108);
      page.drawLine({ start: { x: margin, y: y + 8 }, end: { x: right, y: y + 8 }, thickness: 1, color: border });
      y -= 12;
      await write((index + 1) + '. ' + stage.name, { size: 16, font: bold, color: accent });
      await write(stage.status + ' | ' + copy.details(stage.score, stage.answered), { color: muted, after: 7 });
      for (const [position, criterion] of stage.criteria.entries()) {
        ensureSpace(60);
        await write((position + 1) + '. ' + criterion.question, { size: 10, font: bold });
        await write(copy.answer + criterion.answer, { indent: 12, color: muted });
        await write(copy.reason + criterion.reason, { indent: 12, after: 8 });
      }
      y -= 11;
    }

    ensureSpace(112);
    page.drawLine({ start: { x: margin, y: y + 8 }, end: { x: right, y: y + 8 }, thickness: 1, color: border });
    y -= 12;
    await write(copy.help, { size: 17, font: bold, color: accent, after: 5 });
    await write(copy.offer, { after: 7 });
    await write(contact.name, { font: bold });
    await link(contact.email, 'mailto:' + contact.email + '?subject=' + encodeURIComponent(copy.subject));
    await link('LinkedIn · linkedin.com/in/A-ND-I', contact.linkedin);

    const pages = pdf.getPages();
    pages.forEach((reportPage, index) => {
      reportPage.drawLine({ start: { x: margin, y: 44 }, end: { x: right, y: 44 }, thickness: 1, color: border });
      reportPage.drawText(copy.title, { x: margin, y: 29, font: regular, size: 8, color: muted });
      const number = (index + 1) + ' / ' + pages.length;
      reportPage.drawText(number, { x: right - regular.widthOfTextAtSize(number, 8), y: 29, font: regular, size: 8, color: muted });
    });
    await pdf.flush();
    for (const [font, spec] of [[regular, AndiToolkit.reportFonts.regular], [bold, AndiToolkit.reportFonts.bold]]) {
      const bytes = ProductReportPdf.decodeFromBase64(spec.data);
      const context = pdf.context;
      const fontFile = context.register(context.flateStream(bytes, { Length1: bytes.length }));
      const descriptor = context.register(context.obj({
        Type: 'FontDescriptor', FontName: spec.name, Flags: 32, FontBBox: spec.box,
        ItalicAngle: 0, Ascent: spec.ascent, Descent: spec.descent, CapHeight: spec.capHeight,
        StemV: font === bold ? 120 : 80, FontFile2: fontFile
      }));
      context.assign(font.ref, context.obj({
        Type: 'Font', Subtype: 'TrueType', BaseFont: spec.name, Encoding: 'WinAnsiEncoding',
        FirstChar: 32, LastChar: 255, Widths: spec.widths, FontDescriptor: descriptor
      }));
    }
    return pdf.save();
  };

})();
