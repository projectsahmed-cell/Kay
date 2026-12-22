/**
 * ROVER VISION OS v4.0 — Human Detection & Proximity Safety Protocol
 * Evaluates human proximity zones (SAFE / CAUTION / DANGER) and generates
 * dedicated Human Safety Dossiers (never shows retail prices for people).
 */
window.HumanSafety = (function () {
  let lastGreetingTime = 0;
  let lastDangerBeepTime = 0;
  let totalHumansSpottedSession = 0;
  let currentlyVisibleHumans = 0;

  /**
   * Estimate distance & safety zone based on bounding box proportion in frame
   */
  function evaluateProximity(personPreds, frameW, frameH) {
    currentlyVisibleHumans = personPreds.length;
    if (personPreds.length === 0) {
      return { present: false, count: 0, zone: 'CLEAR', distanceText: '—', actionAr: 'المسار آمن تماماً' };
    }

    // Use largest person in frame as closest subject
    let maxHeightRatio = 0;
    let maxAreaRatio = 0;
    personPreds.forEach((p) => {
      const [, , w, h] = p.bbox;
      const hr = h / Math.max(1, frameH);
      const ar = (w * h) / Math.max(1, frameW * frameH);
      if (hr > maxHeightRatio) maxHeightRatio = hr;
      if (ar > maxAreaRatio) maxAreaRatio = ar;
    });

    // Rough monocular distance estimation (meters)
    const estMeters = Math.max(0.4, Math.min(6.0, +(1.35 / Math.max(0.22, maxHeightRatio)).toFixed(1)));

    let zone = 'SAFE';
    let actionAr = 'حركة طبيعية — مسافة أمان كافية';
    if (maxHeightRatio >= 0.72 || maxAreaRatio >= 0.38) {
      zone = 'DANGER';
      actionAr = 'إيقاف فوري! عنصر بشري قريب جداً من العربية';
    } else if (maxHeightRatio >= 0.48 || maxAreaRatio >= 0.2) {
      zone = 'CAUTION';
      actionAr = 'تخفيف السرعة — عنصر بشري في مدى الاقتراب';
    }

    return {
      present: true,
      count: personPreds.length,
      zone,
      estMeters,
      distanceText: `~${estMeters}m`,
      actionAr
    };
  }

  /**
   * Updates live Safety HUD bar and triggers optional throttled Egyptian voice cue
   */
  function updateLiveSafetyHud(status, pillEl, textEl, onAlertSound) {
    if (!pillEl || !textEl) return;
    pillEl.classList.remove('safe', 'caution', 'danger', 'clear');

    if (!status.present) {
      pillEl.classList.add('clear');
      textEl.textContent = 'PATH CLEAR';
      return;
    }

    const now = Date.now();
    if (status.zone === 'DANGER') {
      pillEl.classList.add('danger');
      textEl.textContent = `HUMAN DANGER (${status.count}) • ${status.distanceText}`;
      if (now - lastDangerBeepTime > 3500) {
        lastDangerBeepTime = now;
        if (typeof onAlertSound === 'function') onAlertSound();
      }
    } else if (status.zone === 'CAUTION') {
      pillEl.classList.add('caution');
      textEl.textContent = `HUMAN NEAR (${status.count}) • ${status.distanceText}`;
    } else {
      pillEl.classList.add('safe');
      textEl.textContent = `HUMAN SAFE (${status.count}) • ${status.distanceText}`;
    }

    // Subtle non-intrusive greeting once every 45s when person first appears
    if (now - lastGreetingTime > 45000) {
      lastGreetingTime = now;
      totalHumansSpottedSession += status.count;
    }
  }

  /**
   * Builds a rich dedicated Human Safety Dossier (Zero retail prices)
   */
  function buildHumanDossier(status, snapshotUrl, aiContext = null) {
    const zoneLabel =
      status.zone === 'DANGER'
        ? 'منطقة خطر — توقف فوري (DANGER)'
        : status.zone === 'CAUTION'
        ? 'منطقة حذر — تخفيف سرعة (CAUTION)'
        : 'مسافة آمنة (SAFE ZONE)';

    const countText = status.count > 1 ? `${status.count} أشخاص` : 'شخص واحد (إنسان)';

    return {
      entity_type: 'human',
      brand_and_model: `Human Subject Detected (${status.count})`,
      ar_name: `عنصر بشري — ${countText}`,
      category: 'Human Safety Protocol',
      isAiVerified: Boolean(aiContext),
      description_ar:
        aiContext?.description_ar ||
        `تم التعرف بدقة على وجود ${countText} داخل مجال رؤية العربية على مسافة تقريبية ${status.distanceText}. تم تفعيل بروتوكول حماية البشر ومنع التصادم تلقائياً.`,
      voice_summary_eg:
        aiContext?.voice_summary_eg ||
        `أهلاً بيك يا هندسة! تم رصد ${countText} قدام العربية على مسافة حوالي ${status.estMeters || 1.5} متر. حالة الأمان حالياً: ${status.actionAr}.`,
      safety_profile: {
        zone: status.zone,
        zone_ar: zoneLabel,
        distance: status.distanceText,
        people_count: status.count,
        rover_action: status.actionAr
      },
      specs: {
        "التصنيف": "Human Being (إنسان)",
        "عدد الأشخاص": `${status.count}`,
        "المسافة التقديرية": status.distanceText,
        "منطقة الأمان": status.zone,
        "إجراء العربية": status.zone === 'DANGER' ? 'STOP IMMEDIATELY' : status.zone === 'CAUTION' ? 'SLOW DOWN' : 'TRACKING SAFE',
        "بروتوكول الحماية": "Active Collision Avoidance"
      },
      variants_and_types: aiContext?.scene_notes || [
        "رصد فوري للأشخاص في مسار الحركة",
        "حساب المسافة التقديرية بناءً على أبعاد الكادر",
        "إعطاء أولوية أمان قصوى (Priority Level 1) فوق العوائق الثابتة"
      ],
      snapshot: snapshotUrl
    };
  }

  return {
    evaluateProximity,
    updateLiveSafetyHud,
    buildHumanDossier,
    getCurrentlyVisible: () => currentlyVisibleHumans,
    getSessionTotal: () => totalHumansSpottedSession
  };
})();
