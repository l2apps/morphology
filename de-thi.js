/* =========================================================================
   TOÀN BỘ ĐỀ THI NẰM TRONG FILE NÀY: [1] hàm dùng chung  [2] Đề 1–4  [3] Đề UEH 01
   Thêm đề mới: chép nguyên khối  examSet('de-4', 'Đề 4', [ ... ]);  xuống cuối file.

   mcq(id, đề, [4 lựa chọn], 'D', 'giải thích')
   mcm(id, trước, GẠCH_CHÂN, sau, [4 lựa chọn], 'A', 'giải thích')   câu phân loại hình vị
   wf(id, từ, 'BL', 'giải thích')                                      Dạng 1: BL BF BR AC CL CN
   cls(id, câu có {cụm cần xét}, 'CpW', 'giải thích')                  Dạng 2: S C-FB C-BB CpW GS
   wfList(21, [[từ, 'BL', 'giải thích'], ...])  /  clsList(31, [[câu có {cụm}, 'CpW', 'giải thích'], ...])
   treeQ(id, từ, 'giải thích', 'cây 1', 'cây 2'...)                    Part 3: vẽ cây (cú pháp cây xem đầu trees-100.js)
   ========================================================================= */

window.EXAM_SETS = window.EXAM_SETS || [];

const escExam = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const U = w => `<span class="base-underline">${w}</span>`;

const mcq = (id, prompt, opts, ans, explain) => {
  const options = opts.map((t, i) => `${'ABCD'[i]}. ${t}`);
  return { id, part: 1, type: 'mcq', prompt, options, accepted: [ans],
           displayAnswer: escExam(options['ABCD'.indexOf(ans)]), explain };
};

const mcm = (id, before, mid, after, opts, ans, explain) => mcq(id,
  `[Morpheme Classification &amp; Meaning] Identify the class (Pref, Suff, FB, BB) and meaning of the underlined morpheme in: ${before}${U(mid)}${after}`,
  opts, ans, explain);

const wf = (id, word, ans, explain) => ({
  id, part: 2, type: 'text',
  prompt: `<span class="target-highlight">${word}</span>`,
  placeholder: 'Chọn hoặc nhập ký hiệu: BL, BF, BR, AC, CL, CN',
  quickChips: ['BL', 'BF', 'BR', 'AC', 'CL', 'CN'], isSingleChoiceChip: true,
  accepted: [ans], displayAnswer: ans, explain
});

const cls = (id, sentence, ans, explain) => ({
  id, part: 3, type: 'text',
  prompt: sentence.replace(/\{(.+?)\}/g, '<span class="target-highlight">$1</span>'),
  placeholder: 'Chọn hoặc nhập: S, C-FB, C-BB, CpW, GS',
  quickChips: ['S', 'C-FB', 'C-BB', 'CpW', 'GS'], isSingleChoiceChip: true,
  accepted: [ans.toUpperCase()], displayAnswer: ans, explain
});

/* ---- Bộ đọc cây dạng chữ: [từ/LOẠI trái phải], P:tiền tố R:gốc S:hậu tố I:biến tố ---- */
function parseTree(src) {
  const TYPES = { P: 'Pref', R: 'Root', S: 'Suff', I: 'Infl' };
  const toks = src.replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').trim().split(/\s+/);
  let i = 0;
  const leaf = tok => {
    const m = tok.match(/^([PRSI]):([^/]+)(?:\/(.+))?$/);
    if (!m) throw new Error('Mảnh không hợp lệ: ' + tok);
    const t = TYPES[m[1]];
    return { t, m: m[2], c: m[3] || (t === 'Root' ? 'Root' : '') };
  };
  const node = () => {
    if (toks[i] === '[') {
      i++;
      const [w, c] = toks[i++].split('/');
      if (!c) throw new Error('Thiếu từ loại ở nút: ' + w);
      const a = node(), b = node();
      if (toks[i++] !== ']') throw new Error('Thiếu dấu ] gần: ' + w);
      return { w, c, kids: [a, b] };
    }
    return leaf(toks[i++]);
  };
  const tree = node();
  if (i !== toks.length) throw new Error('Thừa ký hiệu sau cây');
  return tree;
}

const treeQ = (id, word, explain, ...trees) => ({
  id, part: 4, type: 'tree', word, explain, accepted: [], displayAnswer: '',
  answers: trees.map(t => (typeof t === 'string' ? parseTree(t) : t)),
  prompt: `Vẽ cây hình vị cho từ: <span class="target-highlight">${word}</span>`
});

const STD_PARTS = {
  1: { title: 'PART 1: MULTIPLE-CHOICE QUESTIONS (4.0 pts)', desc: 'Mỗi câu đúng được 0.2 điểm (Câu 1 – 20).' },
  2: { title: 'PART 2 – DẠNG 1: WORD FORMATION PROCESSES (2.0 pts)',
       desc: 'Chỉ ghi ký hiệu: BL (Blending), BF (Back-formation), BR (Borrowing), AC (Acronym), CL (Clipping), CN (Coinage). Không viết tên đầy đủ (Câu 21 – 30).' },
  3: { title: 'PART 2 – DẠNG 2: WORD STRUCTURE CLASSIFICATION (2.0 pts)',
       desc: 'Phân loại cấu trúc được tô xanh: S, C-FB, C-BB, CpW (Compound Word), GS (Grammatical Structure) (Câu 31 – 40).' },
  4: { title: 'PART 3: MORPHOLOGICAL TREE DIAGRAM (1.5 pts)',
       desc: 'Dựng cây hình vị cho 5 từ, mỗi từ 0.3 điểm: bấm khe để tách → bấm 2 mảnh kề nhau để ghép → gán nhãn (Câu 41 – 45).' }
};

/* Đăng ký một đề: Part 1 = 4.0, Dạng 1 = 2.0, Dạng 2 = 2.0, Part 3 (cây) = 1.5; thi thử 60 phút */
const examSet = (id, title, questions) => window.EXAM_SETS.push({
  id, title, timeLimit: 60, partPoints: { 1: 4, 2: 2, 3: 2, 4: 1.5 }, parts: STD_PARTS, questions
});

/* Tạo nhanh 10 câu Dạng 1 / Dạng 2 liên tiếp từ id bắt đầu */
const wfList = (start, rows) => rows.map(([w, a, e], i) => wf(start + i, w, a, e));
const clsList = (start, rows) => rows.map(([s, a, e], i) => cls(start + i, s, a, e));


/* ================= ĐỀ 1 ================= */
examSet('de-1', 'Đề 1', [
  mcq(1, 'How many morphemes are there in the word "gentlemanliness"?', ['Three', 'Four', 'Five', 'Two'], 'B',
    'gentlemanliness = gentle + man + -ly + -ness → 4 hình vị.'),
  mcq(2, 'In the word "impenetrability", how many bound morphemes are there?', ['Four', 'Three', 'Two', 'Five'], 'B',
    'impenetrability = im- + penetrate + -able + -ity. Hình vị phụ thuộc: im-, -able (-abil-), -ity → 3; penetrate là gốc tự do.'),
  mcq(3, 'Which statement best describes the relationship between morphemes and syllables in English?',
    ['Every morpheme always consists of exactly one syllable.', 'Every poly-syllabic word must be poly-morphemic.',
     'A single syllable may contain more than one morpheme, and a single morpheme may contain several syllables.', 'Morphemes and syllables are identical linguistic units.'], 'C',
    'Một âm tiết có thể chứa nhiều hình vị (goes = go + -es) và một hình vị có thể gồm nhiều âm tiết (crocodile).'),
  mcq(4, 'Why are /-s/, /-z/, and /-ɪz/ considered allomorphs of the inflectional noun plural morpheme {-S1}?',
    ['They have the same pronunciation in all phonetic environments.', 'They share the same grammatical meaning and are in complementary distribution.',
     'They are morphologically conditioned variants of different morphemes.', 'They can be freely interchanged after any English noun.'], 'B',
    '/-s/, /-z/, /-ɪz/ cùng nghĩa ngữ pháp (số nhiều) và phân bố bổ sung: âm đứng trước quyết định tha hình vị nào xuất hiện.'),
  mcq(5, 'In the pairs "drink → drank" and "man → men", the grammatical change is signaled by which type of allomorph?',
    ['Additive allomorph', 'Zero allomorph', 'Suppletive allomorph', 'Replacive allomorph'], 'D',
    'drink → drank và man → men: đổi nguyên âm trong thân từ, là tha hình vị thay thế (replacive).'),
  mcq(6, 'Which of the following pairs illustrates a suppletive allomorph?', ['bad → worse', 'hurt → hurt', 'ox → oxen', 'foot → feet'], 'A',
    'bad → worse: thay hoàn toàn dạng từ (suppletive). hurt → hurt là zero; ox → oxen là additive; foot → feet là replacive.'),
  mcq(7, 'Which of the following statements is TRUE about English inflectional suffixes?',
    ['They can occur as either prefixes or suffixes.', 'They usually change the word class of the stem.',
     'There are only eight of them in English, and they always come last in a word.', 'More than one inflectional suffix can be added to a single English word.'], 'C',
    'Tiếng Anh chỉ có 8 hậu tố biến hình, luôn đứng cuối từ; mỗi từ chỉ có tối đa một và chúng không đổi từ loại.'),
  mcq(8, 'What does the morpheme {-ly2} (as in "cowardly", "gentlemanly") represent?',
    ['An inflectional adverb-forming morpheme', 'A derivational class-changing adverb-forming morpheme',
     'A derivational class-maintaining noun-forming morpheme', 'A derivational class-changing adjective-forming morpheme'], 'D',
    '{-ly2} (cowardly, gentlemanly) là hậu tố phái sinh đổi danh từ thành tính từ.'),
  mcq(9, 'What is the stem of the inflectional adjective paradigm "hearty – heartier – heartiest"?', ['heart', 'hearty', 'heartier', '-y'], 'B',
    'Bỏ hậu tố biến hình -er / -est thì còn thân từ (stem) hearty.'),
  mcq(10, 'Which of the following words contains a class-changing derivational prefix?', ['unkind', 'reprint', 'enlarge', 'subnormal'], 'C',
    'en- trong enlarge đổi tính từ large thành động từ; un-, re-, sub- giữ nguyên từ loại.'),
  mcq(11, 'Which of the following shows the correct relative order of morphemes in an English word?',
    ['inflectional suffix + base + derivational prefix + derivational suffix(es)', 'derivational prefix + derivational suffix(es) + base + inflectional suffix',
     'derivational prefix + base + inflectional suffix + derivational suffix(es)', 'derivational prefix + base + derivational suffix(es) + inflectional suffix'], 'D',
    'Trật tự chuẩn: derivational prefix + base + derivational suffix(es) + inflectional suffix.'),
  mcq(12, 'In the word "unlovable", which IC division occurs first?', ['unlove | -able', 'un- | lovable', 'un- | love', 'love | -able'], 'B',
    'un- | lovable đúng vì lovable là dạng tự do; unlove không tồn tại nên cắt unlove | -able là sai.'),
  mcq(13, 'In the word "malformations", which IC division occurs first?', ['mal- | formations', 'malform | -ations', 'malformation | -s', 'form | -ation'], 'C',
    'Từ kết thúc bằng hậu tố biến hình (-s) thì phải cắt hậu tố đó trước: malformation | -s.'),
  mcq(14, 'In the word "reappearance", which IC division occurs first?', ['re- | appearance', 'reappear | -ance', 're- | appear', 'appear | -ance'], 'B',
    'Cắt reappear | -ance vì re- gắn vào động từ appear trước, sau đó -ance mới tạo danh từ.'),
  mcq(15, 'Which characteristic of a word explains why nothing can be inserted inside "alive" (unlike "a lion" → "a living lion")?',
    ['Positional mobility', 'Indivisibility', 'Productivity', 'Complementary distribution'], 'B',
    'Từ có tính bất khả phân (indivisibility): không chèn được yếu tố nào vào giữa alive, khác với cụm a lion → a living lion.'),
  mcq(16, 'How can a compound word like "ˈsweetˌheart" be distinguished from a grammatical structure like "ˌsweet ˈheart"?',
    ['By its primary-secondary stress pattern (phonological feature)', 'By its indivisibility as a solid block (syntactic feature)',
     'By its specialized, idiomatic meaning (semantic feature)', 'All of the above'], 'D',
    'Từ ghép khác cấu trúc ngữ pháp ở cả ba mặt: trọng âm (ˈsweetˌheart), cú pháp (khối đặc, không chèn được) và nghĩa chuyên biệt.'),
  mcq(17, 'In the words "pendulum, pendant, suspender, impending", what is the class and meaning of the morpheme "pend-"?',
    ['Pref – "under"', 'BB – "hang"', 'FB – "weight"', 'Suff – "hold"'], 'B', 'pend- là gốc phụ thuộc (BB), nghĩa "hang".'),
  mcq(18, 'In the words "eject, inject, reject, projectile", what is the class and meaning of the morpheme "-ject"?',
    ['BB – "throw / shoot"', 'Pref – "outward"', 'BB – "carry"', 'FB – "send"'], 'A', '-ject là gốc phụ thuộc (BB), nghĩa "throw / shoot".'),
  mcq(19, 'In the words "circumvent, circumnavigate, circumference", what is the class and meaning of the morpheme "circum-"?',
    ['BB – "circle"', 'Pref – "against"', 'Pref – "around"', 'Pref – "between"'], 'C', 'circum- là tiền tố (Pref), nghĩa "around".'),
  mcq(20, 'In the words "rupture, erupt, abrupt, interrupt", what is the class and meaning of the morpheme "rupt-"?',
    ['BB – "gnaw"', 'BB – "run"', 'Pref – "back"', 'BB – "break"'], 'D', 'rupt- là gốc phụ thuộc (BB), nghĩa "break".'),

  ...wfList(21, [
    ['motel', 'BL', 'Ghép trộn motor + hotel.'], ['televise', 'BF', 'Cấu tạo ngược từ danh từ television.'],
    ['fridge', 'CL', 'Cắt bớt ở cả hai đầu từ refrigerator.'], ['laser', 'AC', 'Viết tắt từ light amplification by stimulated emission of radiation.'],
    ['kindergarten', 'BR', 'Vay mượn từ tiếng Đức.'], ['nylon', 'CN', 'Từ mới sáng tạo, tên sản phẩm.'],
    ['babysit', 'BF', 'Cấu tạo ngược từ babysitter.'], ['brunch', 'BL', 'Ghép trộn breakfast + lunch.'],
    ['champagne', 'BR', 'Vay mượn từ tiếng Pháp.'], ['ad', 'CL', 'Cắt bớt từ advertisement.']
  ]),
  ...clsList(31, [
    ['The scientist observed a huge {crocodile} near the river bank.', 'S', 'crocodile chỉ có một hình vị tự do → từ đơn.'],
    ['Her {disapproval} of the new policy was very clear.', 'C-FB', 'disapproval = disapprove | -al (disapprove là dạng tự do).'],
    ['Doctors are working hard to {contain} the spread of the disease.', 'C-BB', 'contain = con- | -tain (cả hai thành tố đều phụ thuộc).'],
    [`Jim's vintage car is a {hardtop}.`, 'CpW', 'hardtop (ˈhardˌtop) là danh từ ghép chỉ loại xe có mui cứng.'],
    ['This glass jar has a rather {hard top}.', 'GS', 'Chèn được rather vào giữa → cụm danh từ (a top which is rather hard), không phải từ ghép.'],
    ['He was trained as a {sharpshooter} in the army.', 'CpW', 'sharpshooter = sharp + shooter (hai gốc tự do) → từ ghép.'],
    ['Nobody could {predict} the outcome of the match.', 'C-BB', 'predict = pre- | -dict (cả hai thành tố đều phụ thuộc).'],
    ['They painted their fence to match the {green house} across the street (not a glass greenhouse).', 'GS', 'green house (ngôi nhà màu xanh) là cụm danh từ, chèn được very; khác với từ ghép greenhouse (nhà kính).'],
    ['The {unhappiness} in her eyes was easy to notice.', 'C-FB', 'unhappiness = unhappy | -ness (unhappy là dạng tự do).'],
    ['We had dinner with my {father-in-law} last Sunday.', 'CpW', 'father-in-law là danh từ ghép (bố vợ / bố chồng).']
  ]),
  treeQ(41, 'unlawfully', 'law (N) + -ful → lawful (ADJ) → un- → unlawful (ADJ) → + -ly → unlawfully (ADV).',
    '[unlawfully/ADV [unlawful/ADJ P:un- [lawful/ADJ R:law/N S:-ful/ADJ]] S:-ly/ADV]'),
  treeQ(42, 'reappearances', 're- + appear → reappear (V) → + -ance → reappearance (N) → + -s (Infl) → reappearances (N).',
    '[reappearances/N [reappearance/N [reappear/V P:re- R:appear/V] S:-ance/N] I:-s]'),
  treeQ(43, 'impenetrability', 'penetrate (V) + -able → penetrable (ADJ) → im- → impenetrable (ADJ) → + -ity → impenetrability (N).',
    '[impenetrability/N [impenetrable/ADJ P:im- [penetrable/ADJ R:penetrate/V S:-able/ADJ]] S:-ity/N]'),
  treeQ(44, 'disenthrone', 'en- + throne (N) → enthrone (V) → dis- + enthrone → disenthrone (V).',
    '[disenthrone/V P:dis- [enthrone/V P:en-/V R:throne/N]]'),
  treeQ(45, 'lifelessness', 'life (N) + -less → lifeless (ADJ) → + -ness → lifelessness (N).',
    '[lifelessness/N [lifeless/ADJ R:life/N S:-less/ADJ] S:-ness/N]')
]);

/* ================= ĐỀ 2 ================= */
examSet('de-2', 'Đề 2', [
  mcq(1, 'How many morphemes are there in the word "ungentlemanliness"?', ['Three', 'Four', 'Five', 'Six'], 'C',
    'ungentlemanliness = un- + gentle + man + -ly + -ness → 5 hình vị.'),
  mcq(2, 'In the word "denationalization", how many bound morphemes are there?', ['Three', 'Four', 'Five', 'Two'], 'B',
    'denationalization = de- + nation + -al + -ize + -ation. Hình vị phụ thuộc: de-, -al, -ize, -ation → 4 (nation là gốc tự do).'),
  mcq(3, 'A morpheme differs from a phoneme primarily in that:',
    ['A morpheme has meaning, whereas a phoneme has no meaning', 'A morpheme is always a single syllable, whereas a phoneme is not',
     'A phoneme always stands alone as a word, whereas a morpheme cannot', 'A morpheme has no distinctive features'], 'A',
    'Hình vị là đơn vị nhỏ nhất có nghĩa; âm vị chỉ phân biệt nghĩa chứ tự nó không có nghĩa.'),
  mcq(4, 'Why is the English word "straight" considered a single morpheme?',
    ['Because it has only one syllable', 'Because it cannot be divided without violating its meaning or leaving meaningless remainders',
     'Because it contains no affixes', 'Because it is an adjective'], 'B',
    'Tách straight (s- + trait, st- + rate…) làm sai nghĩa hoặc để lại phần dư vô nghĩa, nên nó là một hình vị.'),
  mcq(5, 'The plural form "oxen" (/ˈɒksən/ = /ɒks/ + /-ən/) illustrates which type of allomorph?',
    ['Phonologically conditioned additive allomorph', 'Morphologically conditioned additive allomorph', 'Morphologically conditioned replacive allomorph', 'Zero allomorph'], 'B',
    '/-ən/ được thêm vào sau ox (additive) và chỉ đi với một số danh từ cụ thể nên do hình thái quy định (morphologically conditioned).'),
  mcq(6, 'In the pairs "sheep → sheep" and "hurt → hurt", the grammatical difference is signaled by:',
    ['A zero allomorph', 'A subtractive allomorph', 'A suppletive allomorph', 'An additive allomorph'], 'A',
    'Hình thức từ không đổi nhưng nghĩa ngữ pháp khác (số nhiều / quá khứ) → tha hình vị rỗng (zero allomorph).'),
  mcq(7, 'Which statement is TRUE about homophones in morphology (such as /-z/ in "dogs", "John\'s", and "goes")?',
    ['They always belong to the same morpheme', 'They have the same meaning but different pronunciations',
     'They sound alike but have different meanings and never belong to the same morpheme', 'They must always have different written forms'], 'C',
    'Các hình thức đồng âm nhưng khác nghĩa ngữ pháp thì thuộc các hình vị khác nhau.'),
  mcq(8, 'What does the morpheme {-ing2} (as in "findings", "meeting", "living") represent?',
    ['The inflectional verb present participle morpheme', 'The derivational class-changing adjective-forming morpheme',
     'The derivational class-changing noun-forming morpheme', 'An inflectional noun plural morpheme'], 'C',
    '{-ing2} là hậu tố phái sinh đổi động từ thành danh từ (findings, meeting, living).'),
  mcq(9, 'What is a derivational paradigm?',
    ['A set of related words composed of the same base and all derivational affixes that can go with it', 'A set of inflected forms of a single stem',
     'A group of compound words sharing the same second element', 'A list of allomorphs in complementary distribution'], 'A',
    'Hệ phái sinh (derivational paradigm) gồm một gốc cùng mọi phụ tố phái sinh có thể đi với nó.'),
  mcq(10, 'How many forms are typically assigned to an English verb inflectional paradigm (e.g., break, breaks, breaking, broke, broken)?',
    ['Three', 'Four', 'Five', 'Six'], 'C', 'Hệ biến hình của động từ có 5 dạng: break, breaks, breaking, broke, broken.'),
  mcq(11, 'Which of the following suffixes is a class-maintaining derivational suffix?',
    ['-able (as in desirable)', '-ify (as in falsify)', '-ster (as in punster)', '-ance (as in clearance)'], 'C',
    '-ster (punster) giữ nguyên từ loại N → N; -able, -ify, -ance đều đổi từ loại.'),
  mcq(12, 'In the word "ungentlemanly", which IC division occurs first?', ['ungentleman | -ly', 'un- | gentlemanly', 'gentle | man', 'un- | gentleman'], 'B',
    'un- | gentlemanly: un- gắn vào tính từ gentlemanly (không có từ ungentleman).'),
  mcq(13, 'In the word "enlargement", which IC division occurs first?', ['en- | largement', 'enlarge | -ment', 'en- | large', 'large | -ment'], 'B',
    'enlarge | -ment: để có dạng tự do enlarge; largement không phải dạng tự do.'),
  mcq(14, 'In the word "independent", which IC division occurs first?', ['independ | -ent', 'in- | dependent', 'in- | depend', 'depend | -ent'], 'B',
    'in- | dependent: in- gắn vào tính từ dependent.'),
  mcq(15, 'Which characteristic of a word allows "slowly" to appear in different positions within a sentence?',
    ['Indivisibility', 'Internal stability', 'Positional mobility', 'Complementary distribution'], 'C',
    'Tính linh hoạt vị trí (positional mobility): từ có thể di chuyển như một khối trong câu.'),
  mcq(16, 'Which of the following is an example of a derivational compound?', ['blackboard', 'kind-hearted', 'chit-chat', 'hush-hush'], 'B',
    'kind-hearted = kind + heart + -ed: hậu tố -ed gắn vào cả tổ hợp kind + heart → derivational compound.'),
  mcq(17, 'In the words "audience, audible, audition, auditorium", what is the class and meaning of "audi-"?',
    ['Pref – "sound"', 'BB – "hear"', 'FB – "listen"', 'BB – "speak"'], 'B', 'audi- là gốc phụ thuộc (BB), nghĩa "hear".'),
  mcq(18, 'In the words "aquaplane, aquarium, aquatic, aqueduct", what is the class and meaning of "aqua-"?',
    ['BB – "water"', 'Pref – "under"', 'FB – "sea"', 'BB – "air"'], 'A', 'aqua- là gốc phụ thuộc (BB), nghĩa "water".'),
  mcq(19, 'In the words "intervene, international, interstate, interact", what is the class and meaning of "inter-"?',
    ['BB – "inside"', 'Pref – "within"', 'Pref – "between / each other"', 'Pref – "against"'], 'C', 'inter- là tiền tố (Pref), nghĩa "between / each other".'),
  mcq(20, 'In the words "inspect, spectacles, prospect, perspective", what is the class and meaning of "-spect"?',
    ['BB – "look"', 'BB – "go"', 'Pref – "forward"', 'FB – "view"'], 'A', '-spect là gốc phụ thuộc (BB), nghĩa "look".'),

  ...wfList(21, [
    ['smog', 'BL', 'Ghép trộn smoke + fog.'], ['edit', 'BF', 'Cấu tạo ngược từ danh từ editor.'],
    ['flu', 'CL', 'Cắt bớt ở cả hai đầu từ influenza.'], ['NATO', 'AC', 'Viết tắt North Atlantic Treaty Organization.'],
    ['opera', 'BR', 'Vay mượn từ tiếng Ý.'], ['aspirin', 'CN', 'Tên sản phẩm tự đặt.'],
    ['donate', 'BF', 'Cấu tạo ngược từ danh từ donation.'], ['chunnel', 'BL', 'Ghép trộn channel + tunnel.'],
    ['garage', 'BR', 'Vay mượn từ tiếng Pháp.'], ['phone', 'CL', 'Cắt bớt từ telephone.']
  ]),
  ...clsList(31, [
    ['The old {knave} deceived everyone in the village.', 'S', 'knave chỉ có một hình vị tự do → từ đơn.'],
    ['The teacher noticed his {knavish} behavior immediately.', 'C-FB', 'knavish = knave + -ish (knave là dạng tự do).'],
    ['Ancient {democracy} began in Greece.', 'C-BB', 'democracy = demo- + -cracy (cả hai đều phụ thuộc).'],
    ['The child played with a colorful {jack-in-the-box}.', 'CpW', 'jack-in-the-box là danh từ ghép chỉ món đồ chơi (nghĩa chuyên biệt).'],
    ['The rare {plant in the box} needs more sunlight.', 'GS', 'plant in the box là cụm danh từ thông thường (cấu trúc ngữ pháp).'],
    ['She bought a delicious {hot dog} at the stadium.', 'CpW', 'hot dog (ˈhotˌdog) ở đây là danh từ ghép: bánh mì xúc xích.'],
    ['The poor {hot dog} was panting under the summer sun.', 'GS', 'hot dog (ˌhot ˈdog) ở đây là cụm danh từ: con chó đang bị nóng.'],
    ['The problem tends to {recur} every winter.', 'C-BB', 'recur = re- | -cur (cả hai đều phụ thuộc).'],
    ['We need to {enable} the security settings first.', 'C-FB', 'enable = en- | able (able là dạng tự do).'],
    ['The friendly {storekeeper} greeted us at the door.', 'CpW', 'storekeeper = store + keeper (hai gốc tự do) → từ ghép.']
  ]),
  treeQ(41, 'ungentlemanly', 'gentle + man → gentleman (N) → + -ly → gentlemanly (ADJ) → un- → ungentlemanly (ADJ).',
    '[ungentlemanly/ADJ P:un- [gentlemanly/ADJ [gentleman/N R:gentle/ADJ R:man/N] S:-ly/ADJ]]'),
  treeQ(42, 'unverbalized', 'verb (N) + -al → verbal (ADJ) → + -ize → verbalize (V) → + -ed (tạo tính từ) → verbalized (ADJ) → un- → unverbalized (ADJ). Cách khác: coi -ed là hậu tố biến hình và cắt nó trước.',
    '[unverbalized/ADJ P:un- [verbalized/ADJ [verbalize/V [verbal/ADJ R:verb/N S:-al/ADJ] S:-ize/V] S:-ed/ADJ]]',
    '[unverbalized/V [unverbalize/V P:un- [verbalize/V [verbal/ADJ R:verb/N S:-al/ADJ] S:-ize/V]] I:-ed]'),
  treeQ(43, 'irrecoverable', 're- + cover → recover (V) → + -able → recoverable (ADJ) → ir- → irrecoverable (ADJ).',
    '[irrecoverable/ADJ P:ir- [recoverable/ADJ [recover/V P:re- R:cover/V] S:-able/ADJ]]'),
  treeQ(44, 'reimbursements', 'im- + gốc phụ thuộc -burse- → imburse (V) → re- → reimburse (V) → + -ment → reimbursement (N) → + -s (Infl) → reimbursements (N).',
    '[reimbursements/N [reimbursement/N [reimburse/V P:re- [imburse/V P:im- R:-burse-]] S:-ment/N] I:-s]'),
  treeQ(45, 'fatalistic', 'fate (N) + -al → fatal (ADJ) → + -ist → fatalist (N) → + -ic → fatalistic (ADJ).',
    '[fatalistic/ADJ [fatalist/N [fatal/ADJ R:fate/N S:-al/ADJ] S:-ist/N] S:-ic/ADJ]')
]);

/* ================= ĐỀ 3 ================= */
examSet('de-3', 'Đề 3', [
  mcq(1, 'How many morphemes are there in the word "unbreakable"?', ['Two', 'Three', 'Four', 'One'], 'B', 'unbreakable = un- + break + -able → 3 hình vị.'),
  mcq(2, 'How many morphemes are there in the word "mahogany"?', ['One', 'Two', 'Three', 'Four'], 'A', 'mahogany không thể tách thành các đơn vị có nghĩa nhỏ hơn → 1 hình vị.'),
  mcq(3, 'Which of the following words is mono-syllabic but poly-morphemic?', ['lion', 'crocodile', 'goes', 'strange'], 'C', 'goes = go + -es: 1 âm tiết nhưng 2 hình vị.'),
  mcq(4, 'Which phonologically conditioned allomorph of the past simple morpheme {-D1} occurs after the voiceless consonant /k/ (as in "asked")?',
    ['/-d/', '/-ɪd/', '/-t/', '/-z/'], 'C', 'Sau phụ âm vô thanh (như /k/ trong asked), tha hình vị của {-D1} là /-t/.'),
  mcq(5, 'Why are "a" and "an" considered two allomorphs of the same morpheme?',
    ['They have the same meaning (\'one\') and are in complementary distribution', 'They are morphologically conditioned variants',
     'They have different meanings depending on the noun', 'They can be used interchangeably before any consonant'], 'A',
    'a và an cùng nghĩa ("one") và phân bố bổ sung: a trước phụ âm, an trước nguyên âm.'),
  mcq(6, 'What type of allomorphs of {-D1} appear in the past simple forms of the verb "be" ("was", "were")?',
    ['Phonologically conditioned additive allomorphs', 'Morphologically conditioned zero allomorphs',
     'Morphologically conditioned suppletive allomorphs', 'Morphologically conditioned replacive allomorphs'], 'C',
    'was, were thay thế hoàn toàn dạng be → tha hình vị thay thế toàn phần (suppletive), do hình thái quy định.'),
  mcq(7, 'What does the morpheme {-er3} (as in "chatter", "witter") represent?',
    ['The inflectional comparative morpheme', 'The derivational noun-forming morpheme',
     'The derivational class-changing verb-forming morpheme', 'The derivational adjective-forming morpheme'], 'C',
    '{-er3} (chatter, witter) là hậu tố phái sinh tạo động từ (verb-forming), khác {-er1} so sánh hơn và {-er2} tạo danh từ.'),
  mcq(8, 'What does the morpheme {-D3} (as in "a very devoted wife", "a rather neglected girl") represent?',
    ['The inflectional verb past simple morpheme', 'The inflectional verb past participle morpheme',
     'The derivational class-changing adjective-forming morpheme', 'The derivational noun-forming morpheme'], 'C',
    '{-D3} là hậu tố phái sinh đổi động từ thành tính từ (đi được với very / rather).'),
  mcq(9, 'Which of the following is NOT one of the eight inflectional suffixes in English?', ['-\'s (possessive)', '-est (superlative)', '-ly (as in quickly)', '-ing (present participle)'], 'C',
    '-ly (quickly) là hậu tố phái sinh tạo trạng từ, không thuộc 8 hậu tố biến hình.'),
  mcq(10, 'In verbs such as "unfasten", "unlock", and "untie", the prefix "un-" means:', ['\'not\'', '\'do the opposite of / reverse\'', '\'again\'', '\'before\''], 'B',
    'un- + VERB (unfasten, unlock, untie) mang nghĩa "làm ngược lại / đảo ngược".'),
  mcq(11, 'Which of the following sets represents an inflectional noun paradigm?',
    ['mother, motherhood, motherly, motherless', 'mother, mothers, mother\'s, mothers\'', 'pure, purely, purist, purify', 'break, breakable, breakage, breaker'], 'B',
    'mother, mothers, mother\'s, mothers\' là hệ biến hình của danh từ; các nhóm còn lại là hệ phái sinh.'),
  mcq(12, 'In the word "preconceived", which IC division occurs first?', ['pre- | conceived', 'preconceive | -ed', 'pre- | conceive', 'con- | ceive'], 'B',
    'preconceived kết thúc bằng hậu tố biến hình -ed nên cắt preconceive | -ed trước.'),
  mcq(13, 'Why is the IC division "rest | rain" incorrect for the word "restrain"?',
    ['Because neither "rest" nor "rain" is a free form', 'Because "restrain" is a simple word with one morpheme',
     'Because neither "rest" nor "rain" has a semantic connection with "restrain"', 'Because the first cut must always be before a suffix'], 'C',
    'rest và rain không có liên hệ nghĩa với restrain (cắt đúng: re- | strain).'),
  mcq(14, 'In the word "supernatural", which IC division occurs first?', ['supernature | -al', 'super- | natural', 'super- | nature', 'nature | -al'], 'B',
    'super- | natural: super- gắn vào tính từ natural.'),
  mcq(15, 'Which type of repetitive compound involves repeating a constituent with a different vowel, such as "chit-chat", "ping-pong", and "zigzag"?',
    ['Reduplicative compounds', 'Ablaut compounds', 'Rhyme compounds', 'Derivational compounds'], 'B',
    'Lặp lại thành tố nhưng đổi nguyên âm (chit-chat, ping-pong, zigzag) → ablaut compound.'),
  mcq(16, 'The shift from the noun "advice" to the verb "advise" (voicing of final consonant) or shifting stress in "record" (N → V) is called:',
    ['Complete conversion', 'Approximate conversion', 'Back-formation', 'Clipping'], 'B',
    'Chuyển loại có kèm biến đổi nhỏ (đổi /s/ → /z/ hoặc đổi trọng âm) là chuyển loại gần đúng (approximate conversion).'),
  mcq(17, 'In the words "suicide, patricide, matricide, infanticide", what is the class and meaning of "-cide"?',
    ['Suff – \'death\'', 'BB – \'killing\'', 'FB – \'crime\'', 'BB – \'person\''], 'B', '-cide là gốc phụ thuộc (BB), nghĩa "killing".'),
  mcq(18, 'In the words "manuscript, manual, manicure, manacle", what is the class and meaning of "man-"?',
    ['FB – \'human\'', 'Pref – \'by\'', 'BB – \'hand\'', 'BB – \'write\''], 'C', 'man- là gốc phụ thuộc (BB), nghĩa "hand".'),
  mcq(19, 'In the words "intramural, intravenous, intrastate", what is the class and meaning of "intra-"?',
    ['Pref – \'between\'', 'Pref – \'within / inside\'', 'Pref – \'not\'', 'BB – \'inward\''], 'B', 'intra- là tiền tố (Pref), nghĩa "within / inside".'),
  mcq(20, 'In the words "regress, progress, egress, ingress", what is the class and meaning of "-gress"?',
    ['BB – \'go\'', 'BB – \'come\'', 'BB – \'run\'', 'Suff – \'move\''], 'A', '-gress là gốc phụ thuộc (BB), nghĩa "go".'),

  ...wfList(21, [
    ['electrocute', 'BL', 'Ghép trộn electric(ity) + execute.'], ['sculpt', 'BF', 'Cấu tạo ngược từ danh từ sculptor.'],
    ['exam', 'CL', 'Cắt bớt từ examination.'], ['UNESCO', 'AC', 'Viết tắt United Nations Educational, Scientific and Cultural Organization.'],
    ['rucksack', 'BR', 'Vay mượn từ tiếng Đức.'], ['Vaseline', 'CN', 'Tên thương hiệu tự đặt.'],
    ['burgle', 'BF', 'Cấu tạo ngược từ danh từ burglar.'], ['spam', 'BL', 'Ghép trộn spiced + ham.'],
    ['shampoo', 'BR', 'Vay mượn từ tiếng Hindi.'], ['bus', 'CL', 'Cắt bớt từ omnibus.']
  ]),
  ...clsList(31, [
    ['The laboratory bought a new {apparatus} for chemistry experiments.', 'S', 'apparatus chỉ có một hình vị tự do → từ đơn.'],
    ['He handed his {passbook} to the bank teller.', 'CpW', 'passbook = pass + book (hai gốc tự do) → từ ghép.'],
    ['The mountain road became {inaccessible} after the heavy snow.', 'C-FB', 'inaccessible = in- | accessible (accessible là dạng tự do).'],
    ['The {porter} carried our heavy luggage to the platform.', 'C-BB', 'porter = port- | -er; port- là gốc phụ thuộc nghĩa "carry".'],
    ['They bought the rare tickets on the {black market}.', 'CpW', 'black market (ˈblackˌmarket) là danh từ ghép chỉ chợ đen.'],
    ['When the power failed, we were trapped in a {black, lightless market}.', 'GS', 'Chèn được lightless vào giữa black và market → cấu trúc ngữ pháp, không phải từ ghép.'],
    ['The match {referee} blew the whistle to end the game.', 'C-FB', 'referee = refer | -ee (refer là dạng tự do).'],
    ['The arrow hit the exact {bull\'s eye} on the target.', 'CpW', 'bull\'s eye (hồng tâm) là danh từ ghép mang nghĩa chuyên biệt.'],
    ['The veterinarian carefully examined the {bull\'s eye} for infection.', 'GS', 'bull\'s eye ở đây là cụm danh từ: mắt của con bò đực.'],
    ['Sugar will quickly {dissolve} in hot water.', 'C-FB', 'dissolve = dis- | solve (solve là dạng tự do).']
  ]),
  treeQ(41, 'prehistorical', 'history (N) + -ic → historic (ADJ) → + -al → historical (ADJ) → pre- → prehistorical (ADJ). Cách khác: prehistoric + -al.',
    '[prehistorical/ADJ P:pre- [historical/ADJ [historic/ADJ R:history/N S:-ic/ADJ] S:-al/ADJ]]',
    '[prehistorical/ADJ [prehistoric/ADJ P:pre- [historic/ADJ R:history/N S:-ic/ADJ]] S:-al/ADJ]'),
  treeQ(42, 'malconstructions', 'con- + -struct- → construct (V) → + -ion → construction (N) → mal- → malconstruction (N) → + -s (Infl). Cách khác: mal- gắn vào động từ construct trước.',
    '[malconstructions/N [malconstruction/N P:mal- [construction/N [construct/V P:con- R:-struct-] S:-ion/N]] I:-s]',
    '[malconstructions/N [malconstruction/N [malconstruct/V P:mal- [construct/V P:con- R:-struct-]] S:-ion/N] I:-s]'),
  treeQ(43, 'embodiment', 'em- + body (N) → embody (V) → + -ment → embodiment (N).',
    '[embodiment/N [embody/V P:em-/V R:body/N] S:-ment/N]'),
  treeQ(44, 'obstructionists', 'ob- + -struct- → obstruct (V) → + -ion → obstruction (N) → + -ist → obstructionist (N) → + -s (Infl).',
    '[obstructionists/N [obstructionist/N [obstruction/N [obstruct/V P:ob- R:-struct-] S:-ion/N] S:-ist] I:-s]'),
  treeQ(45, 'uninspired', 'in- + -spire- → inspire (V) → + -ed (tạo tính từ) → inspired (ADJ) → un- → uninspired (ADJ). Cách khác: coi -ed là hậu tố biến hình và cắt nó trước.',
    '[uninspired/ADJ P:un- [inspired/ADJ [inspire/V P:in- R:-spire-] S:-ed/ADJ]]',
    '[uninspired/ADJ [uninspire/V P:un- [inspire/V P:in- R:-spire-]] I:-ed]')
]);

/* ================= ĐỀ 4 ================= */
examSet('de-4', 'Đề 4', [
  mcq(1, 'How many morphemes are there in the word "responsibilities"?', ['Two', 'Three', 'Four', 'Five'], 'C',
    'responsibilities = response + -ible + -ity + -s → 4 hình vị.'),
  mcq(2, 'Which of the following words is poly-syllabic but mono-morphemic?', ['boyish', 'Connecticut', 'replay', 'keeper'], 'B',
    'Connecticut có nhiều âm tiết nhưng chỉ một hình vị.'),
  mcq(3, 'Which of the following is an example of an infix?', ['un- in "unkind"', '-ness in "happiness"', '-um- in Tagalog "sumulat" (from "sulat")', '-s in "works"'], 'C',
    'Infix là phụ tố chèn vào giữa gốc: -um- trong sumulat (từ sulat).'),
  mcq(4, 'The allomorph /-ɪz/ of the inflectional noun plural morpheme {-S1} occurs after which group of sounds?',
    ['Voiceless stops /p, t, k/', 'All vowels', 'Sibilant consonants /s, z, ʃ, ʒ, tʃ, dʒ/', 'Voiced nasals /m, n, ŋ/'], 'C',
    '/-ɪz/ xuất hiện sau các phụ âm xuýt (sibilants) /s, z, ʃ, ʒ, tʃ, dʒ/.'),
  mcq(5, 'Deleting a sound or letter from a word to signal a difference in grammatical meaning illustrates which type of allomorph?',
    ['Subtractive allomorph', 'Replacive allomorph', 'Additive allomorph', 'Zero allomorph'], 'A',
    'Bỏ bớt một âm hoặc chữ để báo khác biệt ngữ pháp → tha hình vị khuyết (subtractive).'),
  mcq(6, 'Which of the following expressions contains the derivational adjective-forming suffix {-ing3}?',
    ['I saw a house burning.', 'He attended the meeting.', 'a very exciting film', 'I make my living by teaching.'], 'C',
    '{-ing3} tạo tính từ (a very exciting film); các câu còn lại là {-ing1} (burning) hoặc {-ing2} (meeting, living, teaching).'),
  mcq(7, 'Which statement accurately defines the "stem" of a word?',
    ['The part of a word that remains after removing all inflectional suffixes', 'Always a single free morpheme with no affixes',
     'Any prefix attached to the beginning of a word', 'The final inflectional suffix of a word'], 'A',
    'Thân từ (stem) là phần còn lại sau khi bỏ mọi hậu tố biến hình.'),
  mcq(8, 'Why are inflectional suffixes said to be part of English syntax?',
    ['Because they create completely new dictionary entries', 'Because they always change the part of speech of a word',
     'Because they indicate grammatical relations and agreement between words in sentences', 'Because they can be moved freely anywhere in a sentence'], 'C',
    'Hậu tố biến hình biểu thị quan hệ ngữ pháp và sự hòa hợp giữa các từ trong câu.'),
  mcq(9, 'Which of the following lists the three allomorphs of the derivational suffix {-able} in English?',
    ['/-s/, /-z/, /-ɪz/', '/-t/, /-d/, /-ɪd/', '/-əbl/, /-əb/, /-əˈbɪl/', '/ɪn-/, /ɪm-/, /ɪr-/'], 'C',
    '{-able} có ba tha hình vị: /-əbl/ (cuối từ, như capable), /-əb/ (trước {-ly1}, như capably) và /-əˈbɪl/ (trước {-ity}, như capability).'),
  mcq(10, 'In the words "delouse", "defrost", and "deforest", the prefix "de-" means:', ['\'reduce\'', '\'remove from / deprive of\'', '\'again\'', '\'before\''], 'B',
    'de- trong delouse, defrost, deforest mang nghĩa "loại bỏ / tước bỏ".'),
  mcq(11, 'Which of the following is an example of a rhyme compound?', ['helter-skelter', 'ping-pong', 'drip-drip', 'blue-eyed'], 'A',
    'helter-skelter có hai thành tố gieo vần → rhyme compound (ping-pong: ablaut; drip-drip: reduplicative; blue-eyed: derivational).'),
  mcq(12, 'Which of the following is an example of a reduplicative compound?', ['zigzag', 'fifty-fifty', 'boogie-woogie', 'short-sighted'], 'B',
    'fifty-fifty lặp lại nguyên thành tố → reduplicative compound.'),
  mcq(13, 'What is complete conversion?',
    ['Removing a supposed suffix from a noun to create a verb', 'Shifting a word from one word class to another without adding an affix or changing its form',
     'Combining the first part of one word with the last part of another', 'Cutting off the beginning or end of a word'], 'B',
    'Chuyển loại hoàn toàn: đổi từ loại mà không thêm phụ tố hay đổi hình thức từ.'),
  mcq(14, 'In the word "unemployment", which IC division occurs first?', ['unemploy | -ment', 'un- | employment', 'un- | employ', 'employ | -ment'], 'B',
    'un- | employment: un- gắn vào danh từ employment (không có từ unemploy).'),
  mcq(15, 'Why are both "mis- | judgement" and "misjudge | -ment" acceptable IC cuts for "misjudgement"?',
    ['Because "mis-" can be added to both nouns and verbs in English', 'Because "-ment" is an inflectional suffix',
     'Because "judge" is a bound base', 'Because "misjudgement" is a compound word'], 'A',
    'mis- đi được với cả danh từ (mis- + judgement) lẫn động từ (mis- + judge) nên cả hai cách cắt đều hợp lệ.'),
  mcq(16, 'Which word-formation process is noted as one of the most uncommon in English?', ['Borrowing', 'Affixation', 'Coinage', 'Compounding'], 'C',
    'Coinage (tạo từ hoàn toàn mới) là một trong những quá trình hiếm gặp nhất trong tiếng Anh.'),
  mcq(17, 'In the words "corporation, corporeal, corps, corpse", what is the class and meaning of "corp-"?',
    ['BB – \'body / group\'', 'FB – \'business\'', 'Pref – \'together\'', 'BB – \'death\''], 'A', 'corp- là gốc phụ thuộc (BB), nghĩa "body / group".'),
  mcq(18, 'In the words "tenable, tenant, tenure, tenacious", what is the class and meaning of "ten-"?',
    ['FB – \'number\'', 'BB – \'hold\'', 'Pref – \'stretch\'', 'BB – \'hang\''], 'B', 'ten- là gốc phụ thuộc (BB), nghĩa "hold".'),
  mcq(19, 'In the words "retroactive, retrogress, retrospect", what is the class and meaning of "retro-"?',
    ['Pref – \'forward\'', 'Pref – \'again\'', 'Pref – \'backward(s)\'', 'BB – \'past\''], 'C', 'retro- là tiền tố (Pref), nghĩa "backward(s)".'),
  mcq(20, 'In the words "intervene, convene, contravene, supervene", what is the class and meaning of "-vene"?',
    ['BB – \'go\'', 'BB – \'see\'', 'BB – \'say\'', 'BB – \'come\''], 'D', '-vene là gốc phụ thuộc (BB), nghĩa "come".'),

  ...wfList(21, [
    ['telecast', 'BL', 'Ghép trộn television + broadcast.'], ['reminisce', 'BF', 'Cấu tạo ngược từ danh từ reminiscence.'],
    ['lab', 'CL', 'Cắt bớt từ laboratory.'], ['radar', 'AC', 'Viết tắt radio detection and ranging.'],
    ['cantata', 'BR', 'Vay mượn từ tiếng Ý.'], ['sandwich', 'CN', 'Từ mới lấy từ tên riêng (Earl of Sandwich) → coinage.'],
    ['diagnose', 'BF', 'Cấu tạo ngược từ danh từ diagnosis.'], ['Eurasian', 'BL', 'Ghép trộn Europe + Asian.'],
    ['beige', 'BR', 'Vay mượn từ tiếng Pháp.'], ['plane', 'CL', 'Cắt bớt từ aeroplane.']
  ]),
  ...clsList(31, [
    ['The two companies decided to {merge} next year.', 'S', 'merge chỉ có một hình vị tự do → từ đơn.'],
    ['New evidence began to {emerge} during the investigation.', 'C-FB', 'emerge = e- | merge (merge là dạng tự do).'],
    ['The sailors relied on a precise {chronometer} at sea.', 'C-BB', 'chronometer = chrono- + -meter: cả hai thành tố đều là gốc phụ thuộc → C-BB.'],
    ['His {refusal} to sign the contract surprised everyone.', 'C-FB', 'refusal = refuse | -al (refuse là dạng tự do).'],
    ['The fortress was a major {stronghold} in the north.', 'CpW', 'stronghold (ˈstrongˌhold) là danh từ ghép: pháo đài.'],
    ['She had a very {strong hold} on the rope.', 'GS', 'Chèn được very vào giữa strong và hold → cụm danh từ.'],
    ['The author was criticized as a {misogynist}.', 'C-BB', 'misogynist = miso- + gyn- + -ist: các thành tố gốc đều là hình vị phụ thuộc.'],
    ['The river\'s {current} was too fast for swimming.', 'C-BB', 'current = cur(r)- | -ent (cả hai đều phụ thuộc).'],
    ['His {spending money} (the money he spent) was gone in two days.', 'GS', 'spending money (= the money he spent) là cụm danh từ có phân từ làm định ngữ; khác với danh từ ghép ˈspendingˌmoney (tiền tiêu vặt).'],
    ['George found his {father in trouble} at the station.', 'GS', 'father in trouble là cụm danh từ thông thường (khác với từ ghép father-in-law).']
  ]),
  treeQ(41, 'ungracious', 'grace (N) + -ious → gracious (ADJ) → un- → ungracious (ADJ).',
    '[ungracious/ADJ P:un- [gracious/ADJ R:grace/N S:-ious/ADJ]]'),
  treeQ(42, 'refertilized', 'fertile (ADJ) + -ize → fertilize (V) → re- → refertilize (V) → + -ed (Infl) → refertilized (V).',
    '[refertilized/V [refertilize/V P:re- [fertilize/V R:fertile/ADJ S:-ize/V]] I:-ed]'),
  treeQ(43, 'reactionary', 're- + act → react (V) → + -ion → reaction (N) → + -ary → reactionary (ADJ). Cách khác: re- + action.',
    '[reactionary/ADJ [reaction/N [react/V P:re- R:act/V] S:-ion/N] S:-ary/ADJ]',
    '[reactionary/ADJ [reaction/N P:re- [action/N R:act/V S:-ion/N]] S:-ary/ADJ]'),
  treeQ(44, 'confidentiality', 'con- + -fide- → confide (V) → + -ent → confident (ADJ) → + -ial → confidential (ADJ) → + -ity → confidentiality (N).',
    '[confidentiality/N [confidential/ADJ [confident/ADJ [confide/V P:con- R:-fide-|-fid-] S:-ent/ADJ] S:-ial/ADJ] S:-ity/N]'),
  treeQ(45, 'opposition', 'op- + -pose- → oppose (V) → + -ition → opposition (N).',
    '[opposition/N [oppose/V P:op- R:-pose-] S:-ition/N]')
]);

/* ================= [5] ĐỀ UEH 01 (Part A: Morphology, 5.0 điểm) ================= */
(() => {
  const T = (part, id, label, prompt, accepted, display, explain, chips, ph) => ({
    id, label, part, type: 'text', prompt, accepted, displayAnswer: display, explain,
    placeholder: ph || 'Nhập câu trả lời...', quickChips: chips || undefined, isSingleChoiceChip: !!chips
  });
  const hl = w => `<span class="target-highlight">${w}</span>`;
  const Q = [];
  let n = 0;

  // I. Roots (0.5)
  [
    ['normalize', ['NORM'], 'norm', 'normalize = norm + -al + -ize → gốc: norm.'],
    ['shortening', ['SHORT'], 'short', 'shortening = short + -en + -ing → gốc: short.'],
    ['demotivate', ['MOTIVE', '-MOT-', 'MOT'], 'motive (hoặc -mot-)', 'Nếu thầy/cô tính gốc phụ thuộc (bound root) thì ghi -mot-; nếu chỉ xét gốc tự do (free root) thì ghi motive.'],
    ['mini-hotel', ['HOTEL'], 'hotel', 'mini-hotel = mini- + hotel → gốc: hotel.'],
    ['affectionately', ['AFFECT'], 'affect', 'affectionately = affect + -ion + -ate + -ly → gốc: affect.'],
    ['activation', ['ACT'], 'act', 'activation = act + -ive + -ation → gốc: act.'],
    ['organization', ['ORGAN'], 'organ', 'organization = organ + -ize + -ation → gốc: organ.'],
    ['disagreeable', ['AGREE'], 'agree', 'disagreeable = dis- + agree + -able → gốc: agree.'],
    ['international', ['NATION'], 'nation', 'international = inter- + nation + -al → gốc: nation.'],
    ['reference', ['-FER-', 'FER', 'REFER'], '-fer- (hoặc refer)', 'Nếu tính gốc phụ thuộc (bound root) thì ghi -fer-; nếu chỉ xét gốc tự do (free root) thì ghi refer.']
  ].forEach(([w, acc, disp, ex], i) => Q.push(T(1, ++n, `I.${i + 1}`, hl(w), acc, disp, ex, null, 'Nhập gốc từ (root)...')));

  // II. Number of morphemes (0.5)
  [
    ['untruthfulness', '5', 'un- + true + -th + -ful + -ness'],
    ['export', '2', 'ex- + -port'],
    ['atomizers', '4', 'atom + -ize + -er + -s'],
    ['activists', '4', 'act + -ive + -ist + -s'],
    ['normalizers', '5', 'norm + -al + -ize + -er + -s'],
    ['teachers', '3', 'teach + -er + -s'],
    ['meanings', '3', 'mean + -ing + -s'],
    ['gangsterdom', '3', 'gang + -ster + -dom'],
    ['affectionately', '4', 'affect + -ion + -ate + -ly'],
    ['homophones', '3', 'homo- + -phone + -s']
  ].forEach(([w, k, split], i) => Q.push(T(2, ++n, `II.${i + 1}`, hl(w), [k], k, `${w} = ${split} → ${k} hình vị.`,
    ['1', '2', '3', '4', '5', '6'], 'Chọn hoặc nhập số hình vị')));

  // III. Simple / Complex / Compound / Grammatical structure (1.0)
  const CAT = {
    S: [['SIMPLE', 'S'], 'Simple'],
    C: [['COMPLEX', 'C'], 'Complex'],
    P: [['COMPOUND', 'COMPOUND WORD', 'CPW'], 'Compound'],
    G: [['GRAMMATICAL STRUCTURE', 'GRAMMATICAL STRUCTURES', 'GS'], 'Grammatical structure']
  };
  [
    ['a copy of War and Peace', 'G', 'Cụm danh từ → cấu trúc ngữ pháp.'],
    ['extremely', 'C', 'extreme + -ly → từ phức.'],
    ['apparatus', 'S', 'Chỉ gồm một hình vị tự do → từ đơn.'],
    ['ice cream', 'P', 'ice + cream → từ ghép.'],
    ['swimming', 'C', 'swim + -ing → từ phức.'],
    ['nationwide', 'P', 'nation + wide → từ ghép (hai gốc tự do).'],
    ['prefer vegetarian food', 'G', 'Cụm động từ → cấu trúc ngữ pháp.'],
    ['modernize', 'C', 'modern + -ize → từ phức.'],
    ['glowworm', 'P', 'glow + worm → từ ghép.'],
    ['sleep', 'S', 'Chỉ gồm một hình vị tự do → từ đơn.'],
    ['types of allomorphs', 'G', 'Cụm danh từ → cấu trúc ngữ pháp.'],
    ['cannibal', 'S', 'Chỉ tính là một hình vị → từ đơn.'],
    ['payee', 'C', 'pay + -ee → từ phức.'],
    ['a very good student', 'G', 'Cụm danh từ → cấu trúc ngữ pháp.'],
    ['bad-tempered', 'P', 'bad + temper + -ed → từ ghép (hậu tố gắn vào cả tổ hợp).'],
    ['contact lens', 'P', 'contact + lens → từ ghép.'],
    ['high school', 'P', 'high + school → từ ghép.'],
    ['reaction', 'C', 're- + act + -ion → từ phức.'],
    ['living room', 'P', 'living + room → từ ghép.'],
    ['workman', 'P', 'work + man → từ ghép.']
  ].forEach(([item, k, ex], i) => Q.push(T(3, ++n, `III.${i + 1}`, hl(item), CAT[k][0], CAT[k][1], ex,
    ['Simple', 'Complex', 'Compound', 'Grammatical structure'], 'Chọn: Simple / Complex / Compound / Grammatical structure')));

  // IV. Complete each statement, no more than TWO words (2.0)
  [
    ['________ which are always suffixes in English, perform a grammatical function; they are representatives of grammatical categories.',
      ['INFLECTIONAL AFFIXES', 'INFLECTIONAL MORPHEMES'], 'inflectional affixes', 'Phụ tố biến hình (inflectional affixes) trong tiếng Anh luôn là hậu tố và thực hiện chức năng ngữ pháp.'],
    ['The past tense form of the verb <i>run</i> is <i>ran</i>, in which the vowel <i>u</i> is replaced by <i>a</i> is a morphologically conditioned ________ allomorph.',
      ['REPLACIVE'], 'replacive', 'run → ran: nguyên âm u bị thay bằng a nên là tha hình vị thay thế (replacive), do hình thái quy định.'],
    ['________ is a word formation process in which two words are fused into one.',
      ['BLENDING'], 'blending', 'Ghép trộn (blending): hai từ hòa vào làm một, ví dụ brunch = breakfast + lunch.'],
    ['A ________ word may consist of a free morpheme and a bound morpheme.',
      ['COMPLEX'], 'complex', 'Từ phức (complex word) có thể gồm một hình vị tự do và một hình vị phụ thuộc.'],
    ['________ affixes do not always change the part of speech of the word to which they are added.',
      ['DERIVATIONAL'], 'derivational', 'Phụ tố phái sinh không phải lúc nào cũng đổi từ loại (ví dụ un- trong unkind).'],
    ['The word <i>uncertain</i> is a complex word with ________ as an IC.',
      ['CERTAIN', 'FREE BASE'], 'certain (hoặc free base)', 'uncertain = un- | certain: thành tố trực tiếp (IC) là gốc tự do certain.'],
    ['Compound words have at least two ________ with or without bound morphemes.',
      ['FREE BASES', 'FREE BASE', 'FREE MORPHEMES', 'FREE MORPHEME'], 'free bases (hoặc free morphemes)', 'Từ ghép có ít nhất hai gốc tự do, có hoặc không kèm hình vị phụ thuộc.'],
    ['In English, there are over sixty common ________.',
      ['DERIVATIONAL SUFFIXES', 'SUFFIXES', 'DERIVATIONAL PREFIXES', 'PREFIXES'], 'derivational suffixes (hoặc prefixes)',
      'Lưu ý: câu này lấy từ slide riêng của UEH, không có trong sách Tô Minh Thanh; bạn đối chiếu lại slide trên lớp cho khớp.'],
    ['Adverbializers are affixes which form adverbs when added to a ________.',
      ['BASE', 'STEM', 'ROOT'], 'base (hoặc stem / root)', 'Hậu tố tạo trạng từ (adverbializer) được gắn vào một base (hoặc stem / root).'],
    ['________ is the second major influence on English.',
      ['FRENCH', 'LATIN'], 'French (hoặc Latin)', 'Lưu ý: câu này thuộc phần lịch sử từ vựng trong slide UEH; tùy tài liệu xếp French hay Latin đứng thứ hai, bạn đối chiếu lại slide lớp.']
  ].forEach(([text, acc, disp, ex], i) => Q.push(T(4, ++n, `IV.${i + 1}`, text, acc, disp, ex, null, 'Nhập đáp án (tối đa 2 từ)...')));

  // V. Word-formation process (1.0)
  [
    ['brain drain', ['COMPOUNDING', 'COMPOUND'], 'compounding', 'Ghép hai từ brain + drain.'],
    ['slowly', ['AFFIXATION', 'SUFFIXATION', 'DERIVATION'], 'affixation (hoặc suffixation / derivation)', 'Thêm hậu tố -ly vào slow.'],
    ['sushi', ['BORROWING'], 'borrowing', 'Vay mượn từ tiếng Nhật.'],
    ['PTA (Parent Teacher Association)', ['ACRONYMY', 'ACRONYM', 'INITIALISM'], 'acronymy (hoặc initialism)', 'Viết tắt từ các chữ cái đầu của Parent Teacher Association.'],
    ['televise (from television)', ['BACK-FORMATION', 'BACK FORMATION', 'BACKFORMATION'], 'back-formation', 'Cấu tạo ngược: bỏ phần đuôi của danh từ television để tạo động từ.'],
    ['to chair (a meeting)', ['CONVERSION'], 'conversion', 'Danh từ chair chuyển thành động từ mà không đổi hình thức.'],
    ['kodak', ['COINAGE'], 'coinage', 'Tên thương hiệu tự đặt hoàn toàn mới.'],
    ['frenemy (from friend and enemy)', ['BLENDING'], 'blending', 'Ghép trộn friend + enemy.'],
    ['exam (from examination)', ['CLIPPING'], 'clipping', 'Cắt bớt phần cuối của examination.'],
    ['quack', ['ONOMATOPOEIA', 'ECHOISM'], 'onomatopoeia (hoặc echoism)', 'Từ mô phỏng âm thanh tự nhiên (tiếng vịt kêu).']
  ].forEach(([w, acc, disp, ex], i) => Q.push(T(5, ++n, `V.${i + 1}`, hl(w), acc, disp, ex,
    ['Affixation', 'Compounding', 'Conversion', 'Clipping', 'Blending', 'Back-formation', 'Borrowing', 'Acronymy', 'Coinage', 'Onomatopoeia', 'Proper name'],
    'Chọn hoặc nhập tên quá trình tạo từ')));

  window.EXAM_SETS.push({
    id: 'ueh-01',
    title: 'Đề UEH 01 (Part A: Morphology)',
    partPoints: { 1: 0.5, 2: 0.5, 3: 1, 4: 2, 5: 1 },
    parts: {
      1: { short: 'Phần I', title: 'I. WRITE THE ROOTS OF THE FOLLOWING WORDS (0.5 mark)', desc: 'Viết gốc từ (root) của từ đã cho. Câu 3 và 10: ghi bound root (-mot-, -fer-) hoặc free root (motive, refer) đều được.' },
      2: { short: 'Phần II', title: 'II. IDENTIFY THE NUMBER OF MORPHEMES (0.5 mark)', desc: 'Ghi số hình vị của từ. Ví dụ: building → 2; livened → 3.' },
      3: { short: 'Phần III', title: 'III. SIMPLE / COMPLEX / COMPOUND / GRAMMATICAL STRUCTURE (1.0 mark)', desc: 'Phân loại mục đã cho. Ví dụ: eater → Complex.' },
      4: { short: 'Phần IV', title: 'IV. COMPLETE EACH STATEMENT (no more than TWO words) (2.0 marks)', desc: 'Điền tối đa hai từ vào chỗ trống.' },
      5: { short: 'Phần V', title: 'V. WORD-FORMATION PROCESS (1.0 mark)', desc: 'Nêu quá trình tạo từ. Ví dụ: brunch → blending; guy → proper name.' }
    },
    questions: Q
  });
})();

/* ================= LUYỆN NHANH (tổng hợp 4 bài) ================= */
(() => {
  const Q = [];
  let n = 0;
  const add = (part, label, q) => Q.push({ ...q, id: ++n, part, label });
  const T = (prompt, accepted, display, explain, chips, ph) => ({
    type: 'text', prompt, accepted, displayAnswer: display, explain, placeholder: ph || 'Nhập câu trả lời...',
    quickChips: chips || undefined, isSingleChoiceChip: !!chips
  });
  const hl = w => `<span class="target-highlight">${w}</span>`;
  const sent = s => s.replace(/\{(.+?)\}/g, '<span class="target-highlight">$1</span>');
  const words = s => '<div class="word-list-row">' + s.split(' ').map(w =>
    '<span>' + w.replace(/\[(.+?)\]/g, '<span class="base-underline">$1</span>') + '</span>').join('') + '</div>';

  /* ---- A. Word formation (40 trắc nghiệm) ---- */
  [
    ['"Smog" (smoke + fog) is formed by which process?', 'Clipping|Acronym|Blending|Back-formation', 'C', 'Ghép trộn smoke + fog.'],
    ['The word "ad" is formed from "advertisement" by which process?', 'Blending|Clipping|Acronym|Back-formation', 'B', 'Cắt bớt từ advertisement.'],
    ['"UNESCO" is formed from "United Nations Educational, Scientific and Cultural Organization" by which process?', 'Acronym|Blending|Back-formation|Clipping', 'A', 'Viết tắt từ các chữ cái đầu và đọc thành một từ.'],
    ['The word "exam" is formed from "examination" by which process?', 'Clipping|Coinage|Blending|Acronym', 'A', 'Cắt bớt đuôi của examination.'],
    ['"Motel" (motor + hotel) is formed by which process?', 'Blending|Clipping|Acronym|Coinage', 'A', 'Ghép trộn motor + hotel.'],
    ['The word "frat" is formed from "fraternity" by which process?', 'Acronym|Clipping|Blending|Coinage', 'B', 'Cắt bớt từ fraternity.'],
    ['The word "photo" is formed from "photograph" by which process?', 'Blending|Back-formation|Clipping|Acronym', 'C', 'Cắt bớt từ photograph.'],
    ['"Telex" (teleprinter + exchange) is formed by which process?', 'Blending|Clipping|Acronym|Coinage', 'A', 'Ghép trộn teleprinter + exchange.'],
    ['The word "lab" is formed from "laboratory" by which process?', 'Blending|Clipping|Coinage|Acronym', 'B', 'Cắt bớt từ laboratory.'],
    ['"AIDS" is formed from "Acquired Immune Deficiency Syndrome" by which process?', 'Acronym|Blending|Back-formation|Clipping', 'A', 'Viết tắt từ các chữ cái đầu và đọc thành một từ.'],
    ['The word "memo" is formed from "memorandum" by which process?', 'Clipping|Blending|Back-formation|Borrowing', 'A', 'Cắt bớt từ memorandum.'],
    ['"Interpol" (international + police) is formed by which process?', 'Back-formation|Blending|Acronym|Clipping', 'B', 'Ghép trộn international + police.'],
    ['The word "math" is formed from "mathematics" by which process?', 'Acronym|Clipping|Blending|Coinage', 'B', 'Cắt bớt từ mathematics.'],
    ['The word "gym" is formed from "gymnasium" by which process?', 'Back-formation|Clipping|Blending|Acronym', 'B', 'Cắt bớt từ gymnasium.'],
    ['"Blog" (web + log) is formed by which process?', 'Back-formation|Blending|Acronym|Borrowing', 'B', 'Ghép trộn web + log.'],
    ['The word "phone" is formed from "telephone" by which process?', 'Blending|Back-formation|Clipping|Acronym', 'C', 'Cắt bớt từ telephone.'],
    ['"WiFi" (wireless + fidelity) is formed by which process?', 'Blending|Clipping|Acronym|Coinage', 'A', 'Theo đề: ghép wireless + fidelity → blending (lưu ý: Wi-Fi thực ra là một tên thương hiệu).'],
    ['The word "fan" is formed from "fanatic" by which process?', 'Blending|Back-formation|Clipping|Acronym', 'C', 'Cắt bớt từ fanatic.'],
    ['The word "wig" is formed from "periwig" by which process?', 'Clipping|Blending|Coinage|Borrowing', 'A', 'Cắt bớt phần đầu của periwig.'],
    ['"Electrocute" (electricity + execute) is formed by which process?', 'Blending|Clipping|Acronym|Coinage', 'A', 'Ghép trộn electricity + execute.'],
    ['The word "demo" is formed from "demonstration" by which process?', 'Back-formation|Clipping|Acronym|Blending', 'B', 'Cắt bớt từ demonstration.'],
    ['"Fruice" (fruit + juice) is formed by which process?', 'Blending|Acronym|Clipping|Coinage', 'A', 'Ghép trộn fruit + juice.'],
    ['The word "doc" is formed from "doctor" by which process?', 'Clipping|Blending|Back-formation|Borrowing', 'A', 'Cắt bớt từ doctor.'],
    ['The word "vet" is formed from "veterinarian" by which process?', 'Acronym|Clipping|Blending|Coinage', 'B', 'Cắt bớt từ veterinarian.'],
    ['"Slanguage" (slang + language) is formed by which process?', 'Acronym|Blending|Back-formation|Borrowing', 'B', 'Ghép trộn slang + language.'],
    ['The word "cab" is formed from "cabriolet" by which process?', 'Clipping|Blending|Back-formation|Borrowing', 'A', 'Cắt bớt từ cabriolet.'],
    ['The word "van" is formed from "caravan" by which process?', 'Clipping|Blending|Back-formation|Borrowing', 'A', 'Cắt bớt phần đầu của caravan.'],
    ['"VIP" is formed from "Very Important Person" by which process?', 'Blending|Clipping|Acronym|Coinage', 'C', 'Viết tắt từ các chữ cái đầu của Very Important Person.'],
    ['The word "champ" is formed from "champion" by which process?', 'Acronym|Clipping|Blending|Coinage', 'B', 'Cắt bớt từ champion.'],
    ['The combination of "happening + circumstances" to form "happenstance" is which process?', 'Clipping|Acronym|Blending|Back-formation', 'C', 'Ghép trộn happening + circumstance.'],
    ['The word "taxi" is formed from "taximeter cabriolet" by which process?', 'Back-formation|Clipping|Acronym|Blending', 'B', 'Cắt bớt từ taximeter cabriolet (taxicab).'],
    ['The word "Mike" is formed from "Michael" by which process?', 'Clipping|Blending|Back-formation|Borrowing', 'A', 'Cắt bớt tên Michael.'],
    ['The word "fridge" is formed from "refrigerator" by which process?', 'Blending|Clipping|Coinage|Acronym', 'B', 'Cắt bớt ở cả hai đầu từ refrigerator.'],
    ['The word "Beth" is formed from "Elizabeth" by which process?', 'Back-formation|Clipping|Acronym|Blending', 'B', 'Cắt bớt tên Elizabeth.'],
    ['The word "hankie" is formed from "handkerchief" by which process?', 'Clipping|Blending|Coinage|Borrowing', 'A', 'Cắt bớt handkerchief (thêm -ie).'],
    ['The word "ref" is formed from "referee" by which process?', 'Blending|Clipping|Coinage|Acronym', 'B', 'Cắt bớt từ referee.'],
    ['The word "psych" is formed from "psychology" by which process?', 'Blending|Clipping|Coinage|Acronym', 'B', 'Cắt bớt từ psychology.'],
    ['The word "nightie" is formed from "nightgown" by which process?', 'Clipping|Blending|Back-formation|Acronym', 'A', 'Cắt bớt nightgown (thêm -ie).'],
    ['The word "Maggie" is formed from "Margaret" by which process?', 'Clipping|Blending|Coinage|Borrowing', 'A', 'Cắt bớt tên Margaret (thêm -ie).'],
    ['The word "prof" is formed from "professor" by which process?', 'Back-formation|Clipping|Borrowing|Blending', 'B', 'Cắt bớt từ professor.']
  ].forEach(([p, o, a, ex], i) => add(1, `A${i + 1}`, mcq(0, p, o.split('|'), a, ex)));

  /* ---- B. Đặc điểm của từ: điền vào chỗ trống ---- */
  const BANK = ['compound', 'positional mobility', 'idiomatic', 'simple', 'equal stress', 'indivisible', 'complex', 'semantic', 'primary-secondary', 'indivisibility', 'internal stability', 'syntactic'];
  [
    ['The characteristic of ____ ensures that a word cannot be split or have elements inserted without losing its meaning.', ['INDIVISIBILITY'], 'indivisibility', 'Indivisibility (tính không thể chia cắt): không tách hoặc chèn được yếu tố vào từ mà không mất nghĩa.'],
    ['The fixed order of morphemes within a word is referred to as ____.', ['INTERNAL STABILITY'], 'internal stability', 'Internal stability (ổn định nội tại): trật tự hình vị trong từ là cố định.'],
    ['Words can move within a sentence while retaining their meaning due to their ____.', ['POSITIONAL MOBILITY'], 'positional mobility', 'Positional mobility (sự chuyển động về mặt vị trí): từ di chuyển được như một khối trong câu.'],
    ['A ____ word consists of one free root and may include inflectional suffixes.', ['SIMPLE'], 'simple', 'Từ đơn: một gốc tự do, có thể kèm hậu tố biến hình.'],
    ['A word that consists of derivational affixes and one root, changing its meaning or part of speech, is called a ____ word.', ['COMPLEX'], 'complex', 'Từ phức: gốc + phụ tố phái sinh, đổi nghĩa hoặc từ loại.'],
    ['A ____ word is formed by combining two or more free roots to create a new meaning.', ['COMPOUND'], 'compound', 'Từ ghép: kết hợp từ hai gốc tự do trở lên để tạo nghĩa mới.'],
    ['In compound words, the ____ stress pattern helps distinguish them from grammatical structures with equal stress.', ['PRIMARY-SECONDARY', 'PRIMARY SECONDARY'], 'primary-secondary', 'Từ ghép có trọng âm chính – phụ; cấu trúc ngữ pháp có trọng âm bằng nhau.'],
    ['The ____ order of morphemes within a word is referred to as its internal stability.', ['SYNTACTIC'], 'syntactic', 'Theo key đề: syntactic (cú pháp).'],
    ['Compound words are ____ units, meaning they cannot be broken apart like phrases.', ['INDIVISIBLE'], 'indivisible', 'Từ ghép là đơn vị bất khả phân, không tách rời như cụm từ.'],
    ['The ____ feature of compound words refers to their specialized, idiomatic meanings that are not directly derived from their parts.', ['SEMANTIC'], 'semantic', 'Đặc điểm ngữ nghĩa (semantic): nghĩa chuyên biệt, thành ngữ.'],
    ['The word "bookshelf" is an example of a ____ word because it combines two free roots to create a new meaning.', ['COMPOUND'], 'compound', 'bookshelf = book + shelf (hai gốc tự do).'],
    ['The word "happiness" is a ____ word because it consists of a root and a derivational affix that changes its part of speech.', ['COMPLEX'], 'complex', 'happiness = happy + -ness (ADJ → N).'],
    ['The word "run" is a ____ word because it consists of a single free root without any affixes.', ['SIMPLE'], 'simple', 'run chỉ có một gốc tự do.'],
    ['The stress pattern in the grammatical structure "black board" is ____, which distinguishes it from a compound word like "blackboard."', ['EQUAL STRESS'], 'equal stress', 'Cấu trúc ngữ pháp có trọng âm bằng nhau (equal stress).'],
    ['The meaning of the compound word "firefly" is an example of an ____ meaning, as it does not directly come from the combination of "fire" and "fly."', ['IDIOMATIC'], 'idiomatic', 'Idiomatic (thành ngữ): nghĩa không suy trực tiếp từ các thành tố.']
  ].forEach(([s, acc, d, ex], i) => add(2, `B${i + 1}`, T(s, acc, d, ex, BANK, 'Chọn từ trong khung hoặc tự nhập')));

  /* ---- C. Compound (C) hay Grammatical structure (GS) ---- */
  const CGS = { C: [['C', 'COMPOUND', 'CPW'], 'C'], GS: [['GS', 'GRAMMATICAL STRUCTURE'], 'GS'] };
  [
    ['She bought a new {blackboard} for the classroom.', 'C', 'blackboard: từ ghép (tấm bảng đen).'],
    ['The cat sat on a {black board} in the shed.', 'GS', 'black board: cụm danh từ thông thường (tấm ván màu đen).'],
    ['He\'s known for his {bullseye} accuracy in darts.', 'C', 'bullseye: từ ghép, nghĩa chuyên biệt là hồng tâm (chính giữa bia).'],
    ['The archer aimed at the {bull\'s eye} on the target.', 'GS', 'Theo key đề: GS (mắt của con bò đực).'],
    ['They enjoyed a {sit-down} dinner together.', 'C', 'sit-down (tính từ): bữa tối được phục vụ tại bàn.'],
    ['She asked him to {sit down} on the couch.', 'GS', 'sit down: cụm động từ thông thường.'],
    ['The recipe calls for a {pinch of salt}.', 'C', 'Theo key đề: C (chỉ định lượng, "một nhúm muối").'],
    ['He felt a {pinch} on his arm during the game.', 'GS', 'Theo key đề: GS (pinch ở đây là cái véo, một vết đau nhói).'],
    ['That\'s a classic {rags-to-riches} story.', 'C', 'rags-to-riches: từ ghép, đi từ hai bàn tay trắng đến giàu có.'],
    ['She went from {rags to riches} after hard work.', 'GS', 'rags to riches: cấu trúc ngữ pháp (cụm giới từ).'],
    ['He\'s a {self-made} entrepreneur.', 'C', 'self-made: từ ghép (tự thân lập nghiệp).'],
    ['She made {herself} a cup of tea.', 'GS', 'Theo key đề: GS (đại từ phản thân).'],
    ['The team played in the {World Cup} last year.', 'C', 'World Cup: danh từ ghép, tên giải đấu.'],
    ['They drank from a {world cup} made of gold.', 'GS', 'world cup: cụm danh từ (chiếc cúp tầm cỡ thế giới).'],
    ['Her {heart-to-heart} talk resolved the issue.', 'C', 'heart-to-heart: từ ghép (chân thành, thẳng thắn).']
  ].forEach(([s, k, ex], i) => add(3, `C${i + 1}`, T(sent(s), CGS[k][0], CGS[k][1], ex, ['C', 'GS'], 'Chọn C (compound) hoặc GS')));

  /* ---- D. Phân loại S / C-FB / C-BB / CpW / GS ---- */
  const CLS = ['S', 'C-FB', 'C-BB', 'CpW', 'GS'];
  [
    ['act', 'S', 'act chỉ có một hình vị tự do.'], ['react', 'C-FB', 're- + act (act là gốc tự do).'],
    ['storekeeper', 'CpW', 'store + keeper: hai gốc tự do.'], ['passbook', 'CpW', 'pass + book: hai gốc tự do.'],
    ['apparatus', 'S', 'chỉ tính là một hình vị.'], ['detain', 'C-BB', 'de- + -tain (cả hai đều phụ thuộc).'],
    ['recur', 'C-BB', 're- + -cur (cả hai đều phụ thuộc).'], ['current', 'C-BB', 'cur- + -ent (cả hai đều phụ thuộc).'],
    ['unearth', 'C-FB', 'un- + earth (earth là gốc tự do).'], ['referee', 'C-FB', 'refer + -ee (refer là gốc tự do).'],
    ['solve', 'S', 'solve chỉ có một hình vị tự do.'], ['dissolve', 'C-FB', 'dis- + solve (solve là gốc tự do).'],
    ['highlander', 'C-FB', 'highland + -er (highland là gốc tự do).'], ['biochemical', 'C-FB', 'bio- + chemical (chemical là gốc tự do).'],
    ['inaccessible', 'C-FB', 'in- + accessible (accessible là dạng tự do; access + -ible).']
  ].forEach(([w, k, ex], i) => add(4, `D${i + 1}`, T(hl(w), [k === 'CpW' ? 'CPW' : k.toUpperCase(), ...(k === 'CpW' ? ['CP', 'COMPOUND'] : [])], k, ex, CLS, 'Chọn: S / C-FB / C-BB / CpW / GS')));

  /* ---- E. Hình vị phụ thuộc (bound morphemes) ---- */
  [
    ['speaker', ['-ER'], '-er', 'speak + -er: -er là hậu tố (hình vị phụ thuộc).'],
    ['kingdom', ['-DOM'], '-dom', 'king + -dom.'],
    ['phonemic', ['-IC', 'PHON-', 'PHONE-;-IC', 'PHON-;-IC'], '-ic (hoặc phone- ; -ic / phon-)', 'phonemic = phoneme + -ic; có thể coi phon(e)- cũng là gốc phụ thuộc.'],
    ['idolize', ['-IZE'], '-ize', 'idol + -ize.'],
    ['selective', ['-IVE'], '-ive', 'select + -ive.'],
    ['delivery', ['-Y'], '-y', 'deliver + -y.'],
    ['retry', ['RE-'], 're-', 're- + try.'],
    ['biography', ['BIO-', 'BIO'], 'bio-', 'bio- + -graphy: bio- là gốc phụ thuộc.'],
    ['undone', ['UN-'], 'un-', 'un- + done.'],
    ['infamous', ['IN-;-OUS'], 'in- ; -ous', 'in- + fame + -ous: hai hình vị phụ thuộc là in- và -ous.']
  ].forEach(([w, acc, d, ex], i) => add(5, `E${i + 1}`, T(hl(w), acc, d, ex, null, 'Ví dụ: -en (nhiều hình vị: ngăn cách bằng dấu ;)')));

  /* ---- F. Gốc từ (root) ---- */
  [
    ['womanly', 'woman', 'womanly = woman + -ly.'], ['endear', 'dear', 'endear = en- + dear.'], ['failure', 'fail', 'failure = fail + -ure.'],
    ['famous', 'fame', 'famous = fame + -ous.'], ['pretest', 'test', 'pretest = pre- + test.'], ['lighten', 'light', 'lighten = light + -en.'],
    ['unlikely', 'like', 'unlikely = un- + like + -ly.'], ['befriend', 'friend', 'befriend = be- + friend.'],
    ['dreamed', 'dream', 'dreamed = dream + -ed.'], ['falsify', 'false', 'falsify = false + -ify.']
  ].forEach(([w, r, ex], i) => add(6, `F${i + 1}`, T(hl(w), [r.toUpperCase()], r, ex, null, 'Ví dụ: darken → dark')));

  /* ---- G. Gốc từ + free (F) / bound (B) ---- */
  const rootFB = (roots, fb) => roots.flatMap(r => [`${r} (${fb})`, `${r}(${fb})`, `${r} ${fb}`, `${r}${fb}`].map(s => s.toUpperCase()));
  [
    ['portable', ['port-'], 'B', 'port- (carry) là gốc phụ thuộc.'], ['include', ['-clude'], 'B', '-clude là gốc phụ thuộc.'],
    ['childish', ['child'], 'F', 'child là gốc tự do.'], ['postwar', ['war'], 'F', 'war là gốc tự do.'],
    ['preface', ['-face'], 'B', '-face là gốc phụ thuộc.'], ['annual', ['ann-', 'annu-'], 'B', 'ann- / annu- (year) là gốc phụ thuộc.'],
    ['eject', ['-ject'], 'B', '-ject (throw) là gốc phụ thuộc.'], ['recur', ['-cur'], 'B', '-cur là gốc phụ thuộc.'],
    ['mortal', ['mort-'], 'B', 'mort- (death) là gốc phụ thuộc.'], ['geology', ['geo-'], 'B', 'geo- (earth) là gốc phụ thuộc.']
  ].forEach(([w, roots, fb, ex], i) => add(7, `G${i + 1}`, T(hl(w), rootFB(roots, fb),
    `${roots[0]} (${fb})` + (roots.length > 1 ? ` / ${roots[1]} (${fb})` : ''), `${ex} Quy ước: gốc tự do không có gạch nối, gốc phụ thuộc có gạch nối.`, null, 'Ví dụ: dark (F)  hoặc  -ceive (B)')));

  /* ---- H. Nghĩa của gốc phụ thuộc ---- */
  [
    ['sui[cide] patri[cide] pesti[cide] herbi[cide]', ['KILL', 'KILLING'], 'kill', '-cide: giết.'],
    ['[or]al [or]ation [or]acle [or]ator', ['SPEAK', 'MOUTH', 'SAY'], 'speak / mouth', 'or-: nói / miệng.'],
    ['[aqu]arium [aqu]educt [aqu]atic [aqu]aplane', ['WATER'], 'water', 'aqu(a)-: nước.'],
    ['[mort]uary [mort]al [mori]bund im[mort]al', ['DEATH', 'DIE', 'DEAD'], 'death', 'mort- / mori-: cái chết.'],
    ['[corp]s [corp]se [corp]oration [corp]oreal', ['BODY'], 'body', 'corp-: cơ thể.'],
    ['[ten]able [ten]ant [ten]ure [ten]acious', ['HOLD'], 'hold', 'ten-: giữ.'],
    ['[pend]ulum [pend]ant sus[pend]ers im[pend]ing', ['HANG'], 'hang', 'pend-: treo.'],
    ['[man]ual [man]icure [man]uscript [man]acle', ['HAND'], 'hand', 'man-: bàn tay.'],
    ['e[ject] in[ject] re[ject] pro[ject]ile', ['THROW'], 'throw', '-ject: ném.'],
    ['[aer]oponic [aer]osol [aer]obic [aer]obat', ['AIR'], 'air', 'aer(o)-: không khí.']
  ].forEach(([w, acc, d, ex], i) => add(8, `H${i + 1}`, T(words(w), acc, d, ex, null, 'Nhập nghĩa tiếng Anh (ví dụ: audience audible → hear)')));

  /* ---- QUICK TEST 3 ---- */
  // 1. điền từ vào chỗ trống (mỗi ô trống là một câu)
  const BOX = ['can', 'cannot', 'only', 'never', 'maintain', 'change', 'create', 'destroy', 'ignore'];
  [
    ['Derivational morphemes (1) ____ be prefixes and suffixes, while inflectional morphemes are (2) ____ suffixes.', ['can', 'only'], 'Phụ tố phái sinh có thể là tiền tố và hậu tố; phụ tố biến hình chỉ là hậu tố.'],
    ['Derivational morphemes (1) ____ new words and (2) ____ the original meaning.', ['create', 'change'], 'Phụ tố phái sinh tạo từ mới và làm đổi nghĩa gốc.'],
    ['In derivational morphemes, prefixes (1) ____ word forms, but suffixes (2) ____ word forms.', ['maintain', 'change'], 'Tiền tố thường giữ nguyên từ loại, còn hậu tố thường đổi từ loại.'],
    ['Inflectional suffixes (1) ____ grammatical functions of a word.', ['change'], 'Hậu tố biến hình làm thay đổi chức năng ngữ pháp của từ.'],
    ['Inflectional morphemes (1) ____ new forms of the word and (2) ____ the meaning.', ['create', 'maintain'], 'Phụ tố biến hình tạo dạng mới của từ nhưng giữ nguyên nghĩa.']
  ].forEach(([s, ans, ex], i) => ans.forEach((a, j) => add(9, `QT1.${i + 1}${'ab'[j]}`,
    T(`${s}<br><b>Điền ô trống số (${j + 1}):</b>`, [a.toUpperCase()], a, ex, BOX, 'Chọn từ trong khung')))); 

  // 2. DS hay IS
  [
    ['prince', 's', '', 'IS', 'princes: -s số nhiều → biến tố.'], ['quick', 'ly', '', 'IS', 'quickly: -ly (L1) → biến tố.'],
    ['princ', 'ess', '', 'DS', 'princess: -ess tạo danh từ chỉ giống cái → phái sinh.'], ['brother', 'ly', '', 'DS', 'brotherly: -ly (L2) đổi cả từ loại và nghĩa → phái sinh.'],
    ['friendli', 'er', '', 'IS', 'friendlier: -er so sánh hơn (E1) → biến tố.'], ['respect', 'able', '', 'DS', 'respectable: -able đổi từ loại và nghĩa (tôn trọng → đáng kính) → phái sinh.'],
    ['young', 'er', '', 'IS', 'younger: -er so sánh hơn (E1) → biến tố.'], ['weav', 'er', '', 'DS', 'weaver: -er (E2) dệt → thợ dệt → phái sinh.'],
    ['clean', 'ly', '', 'IS', 'cleanly: -ly (L1) → biến tố.'], ['learn', 'er', '', 'DS', 'learner: -er (E2) → phái sinh.'],
    ['glimm', 'er', '', 'DS', 'glimmer: -er (E3); không phải so sánh hơn nên là phái sinh.'], ['griev', 'ance', '', 'DS', 'grievance: -ance → phái sinh.'],
    ['sputt', 'er', '', 'DS', 'sputter: -er (E3) → phái sinh.'], ['bright', 'en', '', 'DS', 'brighten: -en (sáng → làm cho sáng lên) → phái sinh.'],
    ['sunn', 'y', '', 'DS', 'sunny: -y (mặt trời → có nhiều nắng) → phái sinh.']
  ].forEach(([a, b, c, k, ex], i) => add(10, `QT2.${i + 1}`, T(`${a}${U(b)}${c}`, [k], k, ex, ['DS', 'IS'], 'Chọn DS (derivational) hoặc IS (inflectional)')));

  // 3. F / B / I / D
  const FBID = ['F', 'B', 'B and D', 'B and I'];
  const FBID_ACC = { 'F': ['F'], 'B': ['B'], 'B and D': ['B AND D', 'B & D', 'B+D', 'B;D'], 'B and I': ['B AND I', 'B & I', 'B+I', 'B;I'] };
  [
    ['mis', 'treat', 'ment', 'F', 'treat là hình vị tự do (mis- + treat + -ment).'],
    ['', 'un', 'grateful', 'B and D', 'un- vừa là hình vị phụ thuộc (B) vừa là phái sinh (D).'],
    ['', 'anti', 'social', 'B and D', 'anti- là hình vị phụ thuộc và phái sinh.'],
    ['', 'liber', 'ation', 'B', 'Theo đáp án của thầy: B (liber- là gốc phụ thuộc, không phải hình vị tự do).'],
    ['string', 's', '', 'B and I', '-s số nhiều là hình vị phụ thuộc và biến tố.'],
    ['friend', 'less', '', 'B and D', '-less là hình vị phụ thuộc và phái sinh.'],
    ['', 'lingu', 'istics', 'B', 'Theo đáp án của thầy: B (lingu- là gốc phụ thuộc).'],
    ['help', 'ed', '', 'B and I', '-ed là hình vị phụ thuộc và biến tố.'],
    ['un', 'invite', 'd', 'F', 'invite là hình vị tự do.'],
    ['pack', 'age', '', 'B and D', '-age là hình vị phụ thuộc và phái sinh.']
  ].forEach(([pre, mid, post, k, ex], i) => add(11, `QT3.${i + 1}`, T(`${pre}${U(mid)}${post}`, FBID_ACC[k], k, ex, FBID, 'Chọn F / B / B and D / B and I')));

  // 4. Nhận diện -ly1/2/3, -er1/2/3, -ing1/2/3
  const SUFF = ['L1', 'L2', 'L3', 'E1', 'E2', 'E3', 'I1', 'I2', 'I3'];
  [
    [`The witness testified false${U('ly')}.`, 'L1', '-ly (L1) biến tố: tạo trạng từ từ tính từ false.'],
    [`Gilbert has a dead${U('ly')} wit.`, 'L2', '-ly (L2) phái sinh: dead + -ly → tính từ.'],
    [`Jimmy received a week${U('ly')} allowance.`, 'L2', 'Theo đáp án của thầy: L2.'],
    [`It was a coward${U('ly')} act!`, 'L2', '-ly (L2) phái sinh: coward + -ly → tính từ (hèn nhát).'],
    [`The fight${U('er')} weighed in at 150 pounds.`, 'E2', '-er (E2) phái sinh: fight + -er → danh từ chỉ người (võ sĩ).'],
    [`He was tough${U('er')} than he looked.`, 'E1', '-er (E1) biến tố: so sánh hơn.'],
    [`The jabb${U('er')} of voices came through the open door.`, 'E3', '-er (E3): jabber (tiếng nói lắp bắp).'],
    [`It was located by a sweetly babbl${U('ing')} brook.`, 'I1', 'Theo đáp án của thầy: I1.'],
    [`It was interest${U('ing')} to watch the fight.`, 'I3', '-ing (I3) phái sinh: tạo tính từ.'],
    [`I hate meet${U('ing')}s.`, 'I2', '-ing (I2) phái sinh: tạo danh từ (cuộc họp).']
  ].forEach(([s, k, ex], i) => add(12, `QT4.${i + 1}`, T(s, [k], k, ex, SUFF, 'Chọn: L1 L2 L3 / E1 E2 E3 / I1 I2 I3')));

  window.EXAM_SETS.push({
    id: 'quick-mix',
    title: 'Luyện nhanh (tổng hợp)',
    parts: {
      1: { short: 'A', title: 'A. WORD FORMATION: CLIPPING, BLENDING, ACRONYM… (40 câu)', desc: 'Chọn quá trình tạo từ đúng.' },
      2: { short: 'B', title: 'B. ĐẶC ĐIỂM CỦA TỪ: ĐIỀN VÀO CHỖ TRỐNG (15 câu)', desc: 'Chọn từ trong khung để điền vào chỗ trống.' },
      3: { short: 'C', title: 'C. COMPOUND (C) HAY GRAMMATICAL STRUCTURE (GS)? (15 câu)', desc: 'Không để ý đến gạch nối hay khoảng trắng.' },
      4: { short: 'D', title: 'D. PHÂN LOẠI: S / C-FB / C-BB / CpW / GS (15 câu)', desc: 'C-BB: từ phức có hai thành tố trực tiếp đều là hình vị phụ thuộc; C-FB: có một thành tố là hình vị tự do.' },
      5: { short: 'E', title: 'E. VIẾT HÌNH VỊ PHỤ THUỘC (10 câu)', desc: 'Ví dụ: darken → -en.' },
      6: { short: 'F', title: 'F. VIẾT GỐC TỪ (ROOT) (10 câu)', desc: 'Ví dụ: darken → dark.' },
      7: { short: 'G', title: 'G. VIẾT GỐC TỪ VÀ GHI F HOẶC B (10 câu)', desc: 'Gốc tự do (F) không cần gạch nối; gốc phụ thuộc (B) cần gạch nối. Ví dụ: darken → dark (F); receive → -ceive (B).' },
      8: { short: 'H', title: 'H. NGHĨA CỦA GỐC PHỤ THUỘC ĐƯỢC GẠCH CHÂN (10 câu)', desc: 'Ví dụ: audience audible audition auditory → hear.' },
      9: { short: 'QT1', title: 'QUICK TEST 3 – 1: ĐIỀN TỪ (9 ô trống)', desc: 'Điền từ trong khung vào từng ô trống.' },
      10: { short: 'QT2', title: 'QUICK TEST 3 – 2: DS HAY IS? (15 câu)', desc: 'Gán nhãn hậu tố gạch chân: DS (derivational suffix) hoặc IS (inflectional suffix). Ví dụ: retry → DS.' },
      11: { short: 'QT3', title: 'QUICK TEST 3 – 3: F / B / I / D (10 câu)', desc: 'Gán nhãn hình vị gạch chân: F (free), B (bound), I (inflectional), D (derivational).' },
      12: { short: 'QT4', title: 'QUICK TEST 3 – 4: -LY1/2/3, -ER1/2/3, -ING1/2/3 (10 câu)', desc: '-ly1, -er1, -ing1: biến tố. -ly2, -ly3, -er2, -er3, -ing2, -ing3: phái sinh.' }
    },
    questions: Q
  });
})();
