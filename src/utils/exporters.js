export async function copyTextSafe(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export function downloadDeficitPng(items, lang = 'ar') {
  const width = 920;
  const rowH = 54;
  const headerH = 110;
  const footerH = 56;
  const height = headerH + Math.max(1, items.length) * rowH + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Steel dark card background
  ctx.fillStyle = '#0E1115';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  // Header
  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = lang === 'ar' ? 'right' : 'left';
  ctx.fillText(
    lang === 'ar' ? 'قائمة نواقص العدة — ورشة العيتمانية' : 'Tool Deficit List — Al-Othmaniyah Garage',
    lang === 'ar' ? width - 38 : 38,
    60
  );
  ctx.fillStyle = '#9AA7B8';
  ctx.font = '16px sans-serif';
  ctx.fillText(
    `${new Date().toISOString().slice(0, 10)}  ·  ${items.length} ${lang === 'ar' ? 'أداة ناقصة' : 'missing items'}`,
    lang === 'ar' ? width - 38 : 38,
    88
  );

  // Divider
  ctx.strokeStyle = '#2B3441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, headerH - 6);
  ctx.lineTo(width - 34, headerH - 6);
  ctx.stroke();

  if (items.length === 0) {
    ctx.fillStyle = '#10B981';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lang === 'ar' ? 'العدة مكتملة بالكامل!' : 'All listed tools are owned!', width / 2, headerH + 34);
  } else {
    items.forEach((it, idx) => {
      const y = headerH + idx * rowH;
      if (idx % 2 === 0) {
        ctx.fillStyle = '#161C24';
        ctx.fillRect(28, y + 4, width - 56, rowH - 8);
      }
      ctx.fillStyle = '#F1F5F9';
      ctx.font = 'bold 19px sans-serif';
      ctx.textAlign = lang === 'ar' ? 'right' : 'left';
      const label = `${idx + 1}. ${lang === 'ar' ? it.name_ar : it.name_en}`;
      ctx.fillText(label, lang === 'ar' ? width - 44 : 44, y + 34);

      ctx.fillStyle = '#F59E0B';
      ctx.font = '14px monospace';
      ctx.textAlign = lang === 'ar' ? 'left' : 'right';
      ctx.fillText(it.spec || '', lang === 'ar' ? 44 : width - 44, y + 34);
    });
  }

  ctx.fillStyle = '#6B7A8F';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Al-Othmaniyah Workshop Offline App', width / 2, height - 24);

  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `tools-deficit-${new Date().toISOString().slice(0, 10)}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
