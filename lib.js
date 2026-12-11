// Amer Karim Mistake Log - keep the questions you got wrong, tag them by topic and see where you are weak (no DOM)
(function (root) {
  'use strict';

  function text(v, name) {
    var s = String(v == null ? '' : v).trim();
    if (!s) throw new Error('لازم تكتب ' + name);
    return s;
  }
  function topicName(v) { return text(v, 'اسم الموضوع'); }

  function entry(fields) {
    if (!fields || typeof fields !== 'object') throw new Error('محتاج بيانات الخطأ');
    var topic = topicName(fields.topic);
    var question = text(fields.question, 'السؤال');
    var right = text(fields.right, 'الإجابة الصحيحة');
    var mine = String(fields.mine == null ? '' : fields.mine).trim();
    return {
      topic: topic,
      question: question,
      right: right,
      mine: mine,
      fixed: !!fields.fixed,
      when: fields.when === undefined ? Date.now() : Number(fields.when)
    };
  }

  function add(log, fields) {
    if (!Array.isArray(log)) throw new Error('لازم تدخل سجل');
    return log.concat([entry(fields)]);
  }

  function markFixed(log, index, fixed) {
    if (!Array.isArray(log)) throw new Error('لازم تدخل سجل');
    var i = Number(index);
    if (!isFinite(i) || i < 0 || i >= log.length || i !== Math.round(i)) throw new Error('مفيش خطأ بالرقم ده');
    return log.map(function (e, k) { return k === i ? Object.assign({}, e, { fixed: fixed === undefined ? true : !!fixed }) : e; });
  }

  function byTopic(log) {
    if (!Array.isArray(log)) throw new Error('لازم تدخل سجل');
    var map = {};
    log.forEach(function (e) {
      if (!map[e.topic]) map[e.topic] = { topic: e.topic, total: 0, fixed: 0, open: 0 };
      map[e.topic].total++;
      if (e.fixed) map[e.topic].fixed++; else map[e.topic].open++;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
      return b.open - a.open || b.total - a.total || a.topic.localeCompare(b.topic);
    });
  }

  // The topics with the most questions still not understood
  function weakTopics(log, howMany) {
    var limit = howMany === undefined ? 3 : Number(howMany);
    if (!isFinite(limit) || limit < 1) throw new Error('عدد المواضيع لازم يكون 1 على الأقل');
    return byTopic(log).filter(function (t) { return t.open > 0; }).slice(0, limit);
  }

  function openItems(log) {
    if (!Array.isArray(log)) throw new Error('لازم تدخل سجل');
    return log.filter(function (e) { return !e.fixed; });
  }

  function stats(log) {
    if (!Array.isArray(log)) throw new Error('لازم تدخل سجل');
    var total = log.length;
    var fixed = log.filter(function (e) { return e.fixed; }).length;
    return { total: total, fixed: fixed, open: total - fixed, rate: total ? fixed / total : null, topics: byTopic(log).length };
  }

  function toCsv(log) {
    if (!Array.isArray(log)) throw new Error('لازم تدخل سجل');
    function cell(s) {
      var t = String(s == null ? '' : s);
      return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
    }
    var head = 'topic,question,right,mine,fixed';
    return [head].concat(log.map(function (e) {
      return [e.topic, e.question, e.right, e.mine || '', e.fixed ? '1' : '0'].map(cell).join(',');
    })).join('\n');
  }

  function parseCsv(csvText) {
    var lines = String(csvText == null ? '' : csvText).split(/\r?\n/).filter(function (l) { return l.trim().length; });
    if (!lines.length) throw new Error('الملف فاضي');
    if (/^topic\s*,/i.test(lines[0].trim())) lines = lines.slice(1);
    var out = [];
    lines.forEach(function (line, i) {
      var cells = [], cur = '', quoted = false;
      for (var j = 0; j < line.length; j++) {
        var ch = line[j];
        if (quoted) {
          if (ch === '"' && line[j + 1] === '"') { cur += '"'; j++; }
          else if (ch === '"') quoted = false;
          else cur += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { cells.push(cur); cur = ''; }
        else cur += ch;
      }
      cells.push(cur);
      if (cells.length < 3) throw new Error('السطر ' + (i + 1) + ' ناقص: لازم موضوع وسؤال وإجابة');
      out.push(entry({ topic: cells[0], question: cells[1], right: cells[2], mine: cells[3] || '', fixed: String(cells[4] || '').trim() === '1' }));
    });
    if (!out.length) throw new Error('مفيش أخطاء في الملف');
    return out;
  }

  var api = {
    entry: entry,
    add: add,
    markFixed: markFixed,
    byTopic: byTopic,
    weakTopics: weakTopics,
    openItems: openItems,
    stats: stats,
    toCsv: toCsv,
    parseCsv: parseCsv
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Mistakes = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);