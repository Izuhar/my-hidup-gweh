/* my hidup gweh: Recap Wrapped Bulanan (Canvas 1080x1920) */
(function () {
  'use strict';
  const MH = window.MH;

  function moodMeta(val) {
    return MH.MOODS.find(function (m) { return m.value === val; }) || MH.MOODS[2];
  }

  function computeMonthStats(monthKey) {
    const mk = monthKey || MH.monthKey(MH.today());
    const dim = MH.daysInMonth(mk);
    const firstDay = mk + '-01';
    const lastDay = mk + '-' + String(dim).padStart(2, '0');
    const today = MH.today();
    const limitDay = lastDay < today ? lastDay : today;

    // 1. Mood dominan (no journalText read or included)
    const moods = MH.state.moodEntries.filter(function (m) { return MH.monthKey(m.date) === mk; });
    const moodCounts = {};
    moods.forEach(function (m) { moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1; });
    let topMoodKey = null;
    Object.keys(moodCounts).forEach(function (k) {
      if (!topMoodKey || moodCounts[k] > moodCounts[topMoodKey]) topMoodKey = k;
    });
    const dominantMood = topMoodKey
      ? {
          key: topMoodKey,
          label: moodMeta(topMoodKey).label,
          emoji: moodMeta(topMoodKey).emoji,
          count: moodCounts[topMoodKey],
          totalEntries: moods.length
        }
      : null;

    // 2. Habit paling konsisten
    let topHabit = null;
    MH.state.habits.forEach(function (h) {
      const logsCount = MH.state.habitLogs.filter(function (l) {
        return l.habitId === h.id && MH.monthKey(l.date) === mk;
      }).length;
      if (!logsCount) return;
      const created = String(h.createdAt || firstDay).slice(0, 10);
      const from = created > firstDay ? created : firstDay;
      let expected = 0;
      for (let d = 1; d <= dim; d++) {
        const ds = mk + '-' + String(d).padStart(2, '0');
        if (ds < from || ds > limitDay) continue;
        if (Array.isArray(h.activeDays) && h.activeDays.indexOf(MH.weekday(ds)) !== -1) expected++;
      }
      const rate = expected > 0 ? MH.pct(logsCount, expected) : 100;
      if (!topHabit || logsCount > topHabit.count || (logsCount === topHabit.count && rate > topHabit.rate)) {
        topHabit = { name: h.name, count: logsCount, expected: expected, rate: rate };
      }
    });

    // 3. Jumlah tugas selesai (no money data read or included)
    const tasksDone = MH.state.tasks.filter(function (t) {
      if (t.deletedAt || t.status !== 'done') return false;
      if (!t.completedAt) return false;
      const completedDate = MH.dateStr(new Date(t.completedAt));
      return MH.monthKey(completedDate) === mk;
    }).length;

    return {
      monthKey: mk,
      monthLabel: MH.monthLabel(mk),
      dominantMood: dominantMood,
      topHabit: topHabit,
      tasksDone: tasksDone,
      hasAnyData: Boolean(dominantMood || topHabit || tasksDone > 0)
    };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const test = current ? current + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = words[i];
        if (lines.length === maxLines - 1) break;
      }
    }
    if (current) lines.push(current);
    if (lines.length > maxLines) lines.length = maxLines;
    if (lines.length === maxLines && words.length > 0) {
      let last = lines[maxLines - 1];
      while (ctx.measureText(last).width > maxWidth && last.length > 3) {
        last = last.slice(0, -2) + '…';
      }
      lines[maxLines - 1] = last;
    }
    return lines;
  }

  function drawWrapped(canvas, stats) {
    const ctx = canvas.getContext('2d');
    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    const cs = getComputedStyle(document.documentElement);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const bg = (cs.getPropertyValue('--color-canvas') || '').trim() || (isDark ? '#141816' : '#F7F6F1');
    const surface = (cs.getPropertyValue('--color-surface') || '').trim() || (isDark ? '#1C211F' : '#FFFFFF');
    const ink = (cs.getPropertyValue('--color-ink') || '').trim() || (isDark ? '#ECEFEA' : '#252B28');
    const muted = (cs.getPropertyValue('--color-muted') || '').trim() || (isDark ? '#A4ADA6' : '#5F6660');
    const brand = (cs.getPropertyValue('--color-brand') || '').trim() || (isDark ? '#7FC8B4' : '#28594F');
    const mintSoft = (cs.getPropertyValue('--color-mint-soft') || '').trim() || (isDark ? '#1B2E28' : '#EAF3EE');
    const line = (cs.getPropertyValue('--color-line') || '').trim() || (isDark ? '#333B37' : '#E4E3DB');
    const fontFamily = '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif';

    // Background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top accent band
    ctx.fillStyle = brand;
    ctx.fillRect(0, 0, W, 22);

    // Subtle soft accent panel behind header
    ctx.fillStyle = mintSoft;
    roundRect(ctx, 72, 92, W - 144, 300, 36);
    ctx.fill();

    // Brand mark (garis mhg dari logo.svg + titik hangat)
    const markX = 118;
    const markY = 138;
    const markS = 76;
    const markScale = markS / 64;
    ctx.save();
    ctx.fillStyle = brand;
    roundRect(ctx, markX, markY, markS, markS, 22);
    ctx.fill();
    ctx.translate(markX, markY);
    ctx.scale(markScale, markScale);
    ctx.translate(32, 32);
    ctx.scale(0.88, 0.88);
    ctx.translate(-34.5, -36.5);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = isDark ? '#0F1A17' : '#F7F6F1';
    ctx.beginPath();
    ctx.moveTo(8, 46); ctx.lineTo(8, 34); ctx.arc(13.5, 34, 5.5, Math.PI, 0); ctx.lineTo(19, 46);
    ctx.moveTo(19, 34); ctx.arc(24.5, 34, 5.5, Math.PI, 0); ctx.lineTo(30, 46);
    ctx.moveTo(30, 17); ctx.lineTo(30, 46);
    ctx.moveTo(30, 34); ctx.arc(35.5, 34, 5.5, Math.PI, 0); ctx.lineTo(41, 46);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(55, 34.5, 6, Math.PI, 0, true);
    ctx.lineTo(55, 40);
    ctx.arc(55, 40, 6, 0, Math.PI, false);
    ctx.moveTo(61, 34.5);
    ctx.lineTo(61, 50);
    ctx.arc(55, 50, 6, 0, 0.82, false);
    ctx.stroke();
    ctx.fillStyle = '#F4E9BD';
    ctx.beginPath();
    ctx.arc(13.5, 19.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Title
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = brand;
    ctx.font = '700 26px ' + fontFamily;
    ctx.fillText('RECAP BULANAN', 222, 168);

    ctx.fillStyle = ink;
    ctx.font = '700 58px ' + fontFamily;
    ctx.fillText(stats.monthLabel, 222, 232);

    const profileName = (MH.state.profile && MH.state.profile.name) ? MH.state.profile.name : '';
    ctx.fillStyle = muted;
    ctx.font = '500 30px ' + fontFamily;
    ctx.fillText(profileName ? 'Catatan gweh bareng ' + profileName : 'Ringkasan santai bulan ini', 118, 336);

    function drawCard(y, height, eyebrow, bigText, subText, emoji) {
      ctx.fillStyle = surface;
      roundRect(ctx, 72, y, W - 144, height, 36);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = line;
      ctx.stroke();

      ctx.fillStyle = brand;
      ctx.font = '700 26px ' + fontFamily;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(eyebrow.toUpperCase(), 126, y + 76);

      if (emoji) {
        ctx.font = '128px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, W - 126, y + height / 2 + 8);
      }

      const maxTextW = emoji ? W - 460 : W - 252;
      ctx.fillStyle = ink;
      ctx.font = '700 66px ' + fontFamily;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const lines = wrapLines(ctx, bigText, maxTextW, 2);
      let lineY = y + 178;
      lines.forEach(function (ln) {
        ctx.fillText(ln, 126, lineY);
        lineY += 76;
      });

      ctx.fillStyle = muted;
      ctx.font = '500 32px ' + fontFamily;
      const subLines = wrapLines(ctx, subText, maxTextW, 2);
      let subY = Math.max(lineY + 8, y + 258);
      subLines.forEach(function (ln) {
        ctx.fillText(ln, 126, subY);
        subY += 44;
      });
    }

    // Card 1: Mood dominan
    drawCard(
      444,
      360,
      'Mood dominan',
      stats.dominantMood ? stats.dominantMood.label : 'Belum ada',
      stats.dominantMood
        ? stats.dominantMood.count + ' dari ' + stats.dominantMood.totalEntries + ' catatan bulan ini'
        : 'Tap emoji mood dulu biar bulan depan muncul di sini',
      stats.dominantMood ? stats.dominantMood.emoji : '🙂'
    );

    // Card 2: Habit paling konsisten
    drawCard(
      852,
      360,
      'Habit paling konsisten',
      stats.topHabit ? stats.topHabit.name : 'Belum ada',
      stats.topHabit
        ? stats.topHabit.count + 'x tercatat (' + stats.topHabit.rate + '% dari hari aktif)'
        : 'Catat habit rutin biar kelihatan mana yang paling nempel',
      null
    );

    // Card 3: Jumlah tugas selesai
    drawCard(
      1260,
      360,
      'Tugas selesai',
      stats.tasksDone + ' tugas',
      stats.tasksDone > 0
        ? 'Mantap, udah banyak hal kecil yang kelar bulan ini'
        : 'Belum ada tugas yang selesai tercatat bulan ini',
      null
    );

    // Footer privacy note + brand
    ctx.textAlign = 'center';
    ctx.fillStyle = muted;
    ctx.font = '500 26px ' + fontFamily;
    ctx.fillText('Nominal uang dan isi jurnal sengaja disembunyikan', W / 2, 1742);

    ctx.fillStyle = brand;
    ctx.font = '700 36px ' + fontFamily;
    ctx.fillText('my hidup gweh', W / 2, 1812);
  }

  function downloadCanvas(canvas, monthKey) {
    canvas.toBlob(function (blob) {
      if (!blob) {
        MH.toast('Gagal bikin file gambar. Coba lagi ya.', 'error');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'my-hidup-gweh-wrapped-' + monthKey + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      MH.toast('Sip, gambar Wrapped berhasil diunduh.', 'success');
    }, 'image/png');
  }

  function shareCanvas(canvas, stats) {
    if (!navigator.share) {
      MH.toast('Browser ini belum mendukung bagikan langsung. Gambar diunduh aja ya.', 'warning');
      downloadCanvas(canvas, stats.monthKey);
      return;
    }
    canvas.toBlob(function (blob) {
      if (!blob) {
        MH.toast('Gagal menyiapkan gambar buat dibagikan.', 'error');
        return;
      }
      const file = new File([blob], 'my-hidup-gweh-wrapped-' + stats.monthKey + '.png', { type: 'image/png' });
      const canShareFiles = !navigator.canShare || navigator.canShare({ files: [file] });
      if (!canShareFiles) {
        MH.toast('Perangkat ini belum dukung kirim gambar langsung. Gambar diunduh aja ya.', 'warning');
        downloadCanvas(canvas, stats.monthKey);
        return;
      }
      navigator.share({
        title: 'Wrapped ' + stats.monthLabel + ' - my hidup gweh',
        text: 'Recap bulanan gweh bulan ' + stats.monthLabel + '.',
        files: [file]
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        MH.toast('Gagal membagikan gambar. Coba unduh manual ya.', 'warning');
      });
    }, 'image/png');
  }

  MH.openWrapped = function (initialMonth) {
    let activeMonth = initialMonth || MH.monthKey(MH.today());
    const html =
      '<div class="wrapped-modal">' +
        '<div class="month-bar">' +
          '<button type="button" class="icon-btn" data-wrap-action="prev" aria-label="Bulan sebelumnya">' + MH.icon('left', 18) + '</button>' +
          '<span class="month-label" id="wrap-month-label">' + MH.esc(MH.monthLabel(activeMonth)) + '</span>' +
          '<button type="button" class="icon-btn" data-wrap-action="next" aria-label="Bulan berikutnya">' + MH.icon('right', 18) + '</button>' +
        '</div>' +
        '<p class="muted small wrapped-note">Ukuran 1080x1920 (pas buat Story). Nominal uang dan isi jurnal nggak ikut ditampilkan.</p>' +
        '<div class="wrapped-preview">' +
          '<canvas id="wrapped-canvas" width="1080" height="1920" role="img" aria-label="Pratinjau gambar Wrapped bulanan"></canvas>' +
        '</div>' +
        '<div class="modal-actions wrapped-actions">' +
          '<button type="button" class="btn btn-ghost" data-close-modal>Tutup</button>' +
          '<button type="button" class="btn btn-secondary" data-wrap-action="share">' + MH.icon('link', 16) + ' Bagikan</button>' +
          '<button type="button" class="btn btn-primary" data-wrap-action="download">' + MH.icon('download', 16) + ' Unduh gambar</button>' +
        '</div>' +
      '</div>';

    MH.openModal({
      title: 'Recap Wrapped bulanan',
      html: html,
      wide: true,
      onMount: function (body) {
        const canvas = body.querySelector('#wrapped-canvas');
        const label = body.querySelector('#wrap-month-label');
        let currentStats = computeMonthStats(activeMonth);

        function paint() {
          currentStats = computeMonthStats(activeMonth);
          label.textContent = currentStats.monthLabel;
          canvas.setAttribute('aria-label', 'Pratinjau Wrapped ' + currentStats.monthLabel);
          drawWrapped(canvas, currentStats);
        }

        paint();
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(paint).catch(function () {});
        }

        body.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-wrap-action]');
          if (!btn) return;
          const act = btn.getAttribute('data-wrap-action');
          if (act === 'prev') { activeMonth = MH.shiftMonth(activeMonth, -1); paint(); }
          else if (act === 'next') { activeMonth = MH.shiftMonth(activeMonth, 1); paint(); }
          else if (act === 'download') downloadCanvas(canvas, activeMonth);
          else if (act === 'share') shareCanvas(canvas, currentStats);
        });
      }
    });
  };
})();
