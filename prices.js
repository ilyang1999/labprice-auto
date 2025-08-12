// Netlify Function: returns CSV of prices (autopilot)
exports.handler = async (event, context) => {
  try {
  try {
    const labs = [
      { id:'inv_koms21', name:'ИНВИТРО', city:'Нефтекамск', address:'Комсомольский пр., 21', phone:'+7 800 200-36-30',
        weekday_open:'07:00', weekday_close:'17:00', saturday_open:'08:00', saturday_close:'15:00',
        cutoff_weekday:'11:30', cutoff_saturday:'10:30',
        url:'https://www.invitro.ru/offices/neftekamsk/clinic.php?ID=50194', default_result_time:'1 день' },
      { id:'gem_km5', name:'Гемотест', city:'Нефтекамск', address:'ул. Карла Маркса, 5', phone:'+7 800 550-13-13',
        weekday_open:'07:00', weekday_close:'13:30', saturday_open:'07:00', saturday_close:'12:35',
        cutoff_weekday:'12:45', cutoff_saturday:'12:35',
        url:'https://gemotest.ru/neftekamsk/address/karla-marksa-5/', default_result_time:'1 день' },
      { id:'gem_yub1', name:'Гемотест', city:'Нефтекамск', address:'Юбилейный проспект, 1', phone:'+7 800 550-13-13',
        weekday_open:'07:00', weekday_close:'13:30', saturday_open:'07:00', saturday_close:'12:45',
        cutoff_weekday:'12:45', cutoff_saturday:'12:45',
        url:'https://gemotest.ru/neftekamsk/address/prospekt-yubileynyy-1/', default_result_time:'1 день' },
      { id:'kdl_kuv5', name:'KDL', city:'Нефтекамск', address:'пер. Кувыкина, 5', phone:'+7 800 700-60-40',
        weekday_open:'07:00', weekday_close:'16:00', saturday_open:'08:00', saturday_close:'13:00',
        cutoff_weekday:'12:00', cutoff_saturday:'11:00',
        url:'https://kdl.ru/o-nas/kontakty/neftekamsk/per-kuvikina-5', default_result_time:'1-2 дня' },
      { id:'ctl_kuv1', name:'Ситилаб', city:'Нефтекамск', address:'пер. Кувыкина, 1', phone:'',
        weekday_open:'07:00', weekday_close:'15:00',
        cutoff_weekday:'11:30', cutoff_saturday:'',
        url:'https://citilab.ru/neftekamsk/medcentres/1297/', default_result_time:'1-2 дня' },
    ];

    const tests = [
      { code:'HBA1C', name:'Гликированный гемоглобин', fast:'нет',
        pats:[/(HbA1c|гликированн[\w-]{0,10}).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'GLU', name:'Глюкоза', fast:'да',
        pats:[/(глюкоз[ау]).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'TTG', name:'ТТГ', fast:'нет',
        pats:[/(ТТГ|тиреотропн[\w-]{0,10}).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'FERR', name:'Ферритин', fast:'нет',
        pats:[/(ферритин).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'VD', name:'Витамин D (25-ОН)', fast:'нет',
        pats:[/(витамин\s*D|25[ -]?OH).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'LIP', name:'Липидный профиль', fast:'нет',
        pats:[/(липидн(?:ый|ого)\s*профил[ья]).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'ALT', name:'АЛТ', fast:'нет',
        pats:[/(АЛТ|аланинаминотрансфераз).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'AST', name:'АСТ', fast:'нет',
        pats:[/(АСТ|аспартатаминотрансфераз).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'CREA', name:'Креатинин', fast:'нет',
        pats:[/(креатинин).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
      { code:'B12', name:'Витамин B12', fast:'нет',
        pats:[/(витамин\s*B12|цианкобаламин).{0,80}?(\d[\d\s ]{2,6})(?:\s*₽|руб)/i] },
    ];

    const cols = ["test_code","test_name","lab_id","lab_name","city","address","phone",
      "weekday_open","weekday_close","saturday_open","saturday_close","sunday_open","sunday_close",
      "collection_cutoff_weekday","collection_cutoff_saturday","price_rub","result_time","fasting_required",
      "comments","source_url","updated_at","ttl_days"];

    const out = [];
    const today = new Date().toISOString().slice(0,10);

    for (const lab of labs){
      const resp = await fetch(lab.url, { headers: { "User-Agent": "Mozilla/5.0" }});
      const html = await resp.text();
      const text = html
        .replace(/<script[\s\S]*?<\/script>/gi,' ')
        .replace(/<style[\s\S]*?<\/style>/gi,' ')
        .replace(/<[^>]+>/g,' ')
        .replace(/\s+/g,' ')
        .trim();

      for (const t of tests){
        let price = '';
        for (const p of t.pats){
          const m = text.match(p);
          if (m){ price = (m[2]||m[1]||'').toString().replace(/[^\d]/g,''); if (price) break; }
        }
        const row = {
          test_code: t.code,
          test_name: t.name,
          lab_id: lab.id,
          lab_name: lab.name,
          city: lab.city,
          address: lab.address,
          phone: lab.phone,
          weekday_open: lab.weekday_open || '',
          weekday_close: lab.weekday_close || '',
          saturday_open: lab.saturday_open || '',
          saturday_close: lab.saturday_close || '',
          sunday_open: lab.sunday_open || '',
          sunday_close: lab.sunday_close || '',
          collection_cutoff_weekday: lab.cutoff_weekday || '',
          collection_cutoff_saturday: lab.cutoff_saturday || '',
          price_rub: price,
          result_time: lab.default_result_time || '',
          fasting_required: t.fast,
          comments: '',
          source_url: lab.url,
          updated_at: today,
          ttl_days: '7'
        };
        out.push(row);
      }
    }

    const esc = (v) => (v==null?'':String(v).replace(/"/g,'""'));
    let csv = cols.join(',') + '\n';
    for (const r of out){
      csv += cols.map(c => /[",\n]/.test(r[c]) ? `"${esc(r[c])}"` : (r[c]||'') ).join(',') + '\n';
    }

    return { statusCode: 200, headers: { 'Content-Type':'text/csv; charset=utf-8', 'Cache-Control':'no-store' }, body: csv };
  } catch(e){
    return { statusCode: 500, body: 'error,'+String(e) };
  }
};

  } catch(e){
    return { statusCode: 500, body: 'error,'+String(e) };
  }
};
