/* =========================================================================
   TOÀN BỘ ĐỀ THI NẰM TRONG FILE NÀY: [1] hàm dùng chung  [2] Đề 1  [3] Đề 2  [4] Đề 3
   Thêm đề mới: chép nguyên khối  examSet('de-4', 'Đề 4', [ ... ]);  xuống cuối file.

   mcq(id, đề, [4 lựa chọn], 'D', 'giải thích')
   mcm(id, trước, GẠCH_CHÂN, sau, [4 lựa chọn], 'A', 'giải thích')   câu phân loại hình vị
   wf(id, từ, 'BL', 'giải thích')                                      Dạng 1: BL BF BR AC CL CN
   cls(id, câu có {cụm cần xét}, 'CpW', 'giải thích')                  Dạng 2: S C-FB C-BB CpW GS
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
  4: { title: 'PART 3: MORPHEMIC STRUCTURE / IC ANALYSIS (2.0 pts)',
       desc: 'Dựng cây hình vị cho 5 từ, mỗi từ 0.4 điểm: bấm khe để tách → bấm 2 mảnh kề nhau để ghép → gán nhãn (Câu 41 – 45).' }
};

/* Đăng ký một đề: điểm Part 1 = 4.0, Dạng 1 = 2.0, Dạng 2 = 2.0, Part 3 = 2.0; thi thử 60 phút */
const examSet = (id, title, questions) => window.EXAM_SETS.push({
  id, title, timeLimit: 60, partPoints: { 1: 4, 2: 2, 3: 2, 4: 2 }, parts: STD_PARTS, questions
});

/* ================= [2] ĐỀ 1 ================= */
examSet('de-1', 'Đề 1', [
  // ===== PART 1 =====
  mcq(1, 'Which of the following English words is mono-syllabic (one syllable) yet poly-morphemic (more than one morpheme)?',
    ['lion', 'crocodile', 'goes', 'Connecticut'], 'C',
    'goes (/gəʊz/) có 1 âm tiết nhưng gồm 2 hình vị: /gəʊ/ + /-z/. Lion (2 âm tiết), crocodile (3), Connecticut (4) đều chỉ có 1 hình vị.'),
  mcq(2, `How many morphemes make up the word 'ungentlemanliness'?`, ['3', '4', '5', '6'], 'C',
    'ungentlemanliness gồm 5 hình vị: un- + gentle + man + -li + -ness.'),
  mcq(3, 'Which of the following morphemes is NOT one of the eight inflectional suffixes in English?',
    ['{-S1} in books', '{-D2} in broken', '{-er1} in smaller', '{-er2} in teacher'], 'D',
    '{-er2} trong teacher là hậu tố phái sinh đổi từ loại (động từ teach → danh từ teacher), không thuộc 8 hậu tố biến hình: {-S1}, {-S2}, {-S3}, {-ing1}, {-D1}, {-D2}, {-er1}, {-est1}.'),
  mcq(4, `In the past simple verb 'drank' (from 'drink'), how is the inflectional morpheme {-D1} realized?`,
    ['An additive allomorph', 'A morphologically conditioned replacive allomorph', 'A suppletive allomorph', 'A zero allomorph'], 'B',
    'drink → drank (/drɪŋk/ → /dræŋk/, đổi /ɪ/ thành /æ/) là tha hình vị thay thế (replacive), do hình thái quy định (morphologically conditioned).'),
  mcq(5, `How is the plural allomorph /-ən/ in 'oxen' conditioned?`,
    ['Phonologically conditioned', 'Morphologically conditioned', 'Syntactically conditioned', 'Semantically conditioned'], 'B',
    '/-ən/ trong oxen do hình thái quy định vì phụ thuộc vào hình vị gốc cụ thể ox, không phụ thuộc vào âm đứng trước.'),
  mcq(6, `Which morpheme is represented by '-ly' in the word 'gentlemanly'?`,
    ['The derivational adverb-forming suffix {-ly1}', 'The derivational adjective-forming suffix {-ly2}', 'The inflectional comparative suffix {-er1}', 'A bound base'], 'B',
    'gentleman (n.) + -ly → gentlemanly (adj.): -ly là hậu tố phái sinh tạo tính từ {-ly2} (khác {-ly1} tạo trạng từ như happily).'),
  mcq(7, 'Which of the following contains a class-changing derivational prefix?',
    ['un- in unkind', 're- in reprint', 'en- in enlarge', 'dis- in disagree'], 'C',
    'en- trong enlarge đổi từ loại (tính từ large → động từ enlarge). un-, re-, dis- giữ nguyên từ loại (class-maintaining).'),
  mcq(8, `According to the distinction between 'base' and 'stem' in Unit 2, what is the STEM of the word 'heartiest'?`,
    ['heart', 'hearty', '-iest', 'hearti-'], 'B',
    'Thân từ (stem) là phần còn lại sau khi bỏ hậu tố biến hình: bỏ -est khỏi heartiest ra stem hearty (heart mới là base/root).'),
  mcq(9, `In the verb 'untie', what meaning does the prefix 'un-' express according to the morphological rule 'un- + VERB'?`,
    ['Not', 'Lack of', 'Do the opposite of / reverse', 'Before'], 'C',
    'Theo quy tắc un- + VERB (unlock, untie, undo), un- mang nghĩa "làm ngược lại / đảo ngược".'),
  mcq(10, 'What is the standard relative order of morphemes in an English word?',
    ['inflectional suffix + base + derivational prefix + derivational suffix(es)',
     'derivational prefix + base + derivational suffix(es) + inflectional suffix',
     'base + derivational prefix + inflectional suffix + derivational suffix(es)',
     'derivational prefix + inflectional suffix + base + derivational suffix(es)'], 'B',
    'Trật tự chuẩn: derivational prefix + base + derivational suffix(es) + inflectional suffix.'),
  mcq(11, `Why is 're-appear | -ance' the correct first IC cut for 'reappearance', rather than 're- | appearance'?`,
    ['Because re- is an inflectional prefix', 'Because the prefix re- attaches to English verbs, not nouns',
     'Because -ance is a bound base', 'Because appearance is not a free form'], 'B',
    're-appear | -ance đúng vì re- gắn vào động từ appear trước, sau đó -ance mới biến động từ thành danh từ; re- không gắn trực tiếp vào danh từ.'),
  mcq(12, `Following the recommendations on IC division, where must the FIRST cut be made in the word 'malformations'?`,
    ['mal- | formations', 'malform | -ations', 'malformation | -s', 'mal- | form | -ation | -s'], 'C',
    'Nếu từ kết thúc bằng hậu tố biến hình (-s số nhiều), nhát cắt đầu tiên bắt buộc tách nó ra trước: malformation | -s.'),
  mcm(13, 'patri', 'cide', '', ['BB — killing', 'Suff — killing', 'FB — father', 'Pref — against'], 'A',
    '-cide trong patricide là gốc phụ thuộc (Bound Base), nghĩa "killing".'),
  mcm(14, '', 'aqua', 'rium', ['Pref — water', 'BB — water', 'FB — water', 'Suff — place for'], 'B',
    'aqua- trong aquarium là gốc phụ thuộc (BB), nghĩa "water".'),
  mcm(15, 'in', 'spect', '', ['FB — look', 'Suff — look', 'BB — look', 'Pref — in'], 'C',
    '-spect trong inspect là gốc phụ thuộc (BB), nghĩa "look".'),
  mcm(16, '', 'ante', 'date', ['Pref — before', 'Pref — against', 'BB — before', 'FB — time'], 'A',
    'ante- trong antedate là tiền tố (Pref), nghĩa "before".'),
  mcm(17, '', 'retro', 'active', ['BB — backward(s)', 'Pref — backward(s)', 'Pref — again', 'Suff — backward(s)'], 'B',
    'retro- trong retroactive là tiền tố (Pref), nghĩa "backward(s)".'),
  mcm(18, 'sin', 'less', '', ['Suff — full of', 'Suff — without / lacking in', 'BB — without / lacking in', 'Inflectional suffix — comparative'], 'B',
    '-less trong sinless là hậu tố phái sinh tạo tính từ (Suff), nghĩa "without / lacking in".'),
  mcq(19, `Why is the compound noun 'sweetheart' described as a 'solid block' compared to the grammatical structure 'a sweet heart'?`,
    ['It has a primary-secondary stress pattern', 'No element can be inserted between its constituents', 'It has a literal meaning', 'It is always spelled with a hyphen'], 'B',
    'Sweetheart là "khối đặc" (indivisible): không thể chèn yếu tố nào vào giữa sweet và heart. Còn cụm a sweet heart thì chèn được (a sweeter heart, a very sweet heart).'),
  mcq(20, 'Which of the following compound words is classified as an ABLAUT compound?',
    ['hush-hush', 'helter-skelter', 'zigzag', 'drip-drip'], 'C',
    'zigzag là ablaut compound (đổi nguyên âm [ɪ] – [æ]). hush-hush và drip-drip là reduplicative compound; helter-skelter là rhyme compound.'),

  // ===== PART 2 - DẠNG 1 =====
  wf(21, 'smog', 'BL', 'Ghép trộn (Blending) từ smoke + fog.'),
  wf(22, 'televise', 'BF', 'Cấu tạo ngược (Back-formation) từ danh từ television.'),
  wf(23, 'champagne', 'BR', 'Vay mượn (Borrowing) từ tiếng Pháp.'),
  wf(24, 'laser', 'AC', 'Từ viết tắt (Acronym) từ light amplification by stimulated emission of radiation.'),
  wf(25, 'fridge', 'CL', 'Cắt gọt (Clipping) ở cả hai đầu từ refrigerator.'),
  wf(26, 'nylon', 'CN', 'Sáng tạo từ mới hoàn toàn (Coinage) để đặt tên sản phẩm.'),
  wf(27, 'motel', 'BL', 'Ghép trộn từ motor (hoặc motorist\'s) + hotel.'),
  wf(28, 'edit', 'BF', 'Cấu tạo ngược từ danh từ editor.'),
  wf(29, 'cantata', 'BR', 'Vay mượn từ tiếng Ý.'),
  wf(30, 'lab', 'CL', 'Cắt gọt phần cuối của từ laboratory.'),

  // ===== PART 2 - DẠNG 2 =====
  cls(31, 'The customs officer asked him to show his {passbook}.', 'CpW', 'passbook là từ ghép: pass | book (gồm 2 gốc tự do).'),
  cls(32, 'This jar has a rather {hard top} that I cannot open.', 'GS', 'hard top ở đây là cụm danh từ thông thường (a top which is rather hard), có phó từ rather bổ nghĩa cho tính từ hard.'),
  cls(33, 'The teacher tried to {predict} the outcome of the experiment.', 'C-BB', 'predict là từ phức gốc phụ thuộc: pre- | -dict (cả hai thành tố đều phụ thuộc).'),
  cls(34, 'She expressed strong {disapproval} of the new plan.', 'C-FB', 'disapproval là từ phức gốc tự do; nhát cắt đầu tiên là disapprove | -al (disapprove là dạng tự do).'),
  cls(35, 'The students drew a clear {graph} for their science report.', 'S', 'graph là từ đơn, chỉ gồm 1 hình vị tự do.'),
  cls(36, 'They bought the rare watch on the {black market}.', 'CpW', 'black market (the ˈblack ˌmarket) là danh từ ghép mang nghĩa chuyên biệt (chợ đen).'),
  cls(37, 'That box does not {contain} any fragile items.', 'C-BB', 'contain tách thành con- | -tain (cả hai thành tố đều là hình vị phụ thuộc).'),
  cls(38, 'The small village remained {inaccessible} during the flood.', 'C-FB', 'inaccessible tách thành in- | accessible (accessible là dạng tự do).'),
  cls(39, 'George found his {father in trouble} after the storm.', 'GS', 'father in trouble là cụm danh từ thông thường (khác với từ ghép father-in-law).'),
  cls(40, 'That strange {apparatus} is used for measuring air pressure.', 'S', 'apparatus là từ đơn, chỉ gồm 1 hình vị tự do.'),

  // ===== PART 3 - CÂY HÌNH VỊ =====
  treeQ(41, 'uncomfortable', '', '[uncomfortable/ADJ P:un- [comfortable/ADJ R:comfort/N|V S:-able/ADJ]]'),
  treeQ(42, 'denationalization', '', '[denationalization/N [denationalize/V P:de- [nationalize/V [national/ADJ R:nation/N S:-al/ADJ] S:-ize/V]] S:-ation/N]'),
  treeQ(43, 'unpredictable', '', '[unpredictable/ADJ P:un- [predictable/ADJ [predict/V P:pre- R:-dict-] S:-able/ADJ]]'),
  treeQ(44, 'ungentlemanly', '', '[ungentlemanly/ADJ P:un- [gentlemanly/ADJ [gentleman/N R:gentle/ADJ R:man/N] S:-ly/ADJ]]'),
  treeQ(45, 'misunderstandings', '', '[misunderstandings/N [misunderstanding/N [misunderstand/V P:mis- R:understand/V] S:-ing/N] I:-s]')
]);

/* ================= [3] ĐỀ 2 ================= */
examSet('de-2', 'Đề 2', [
  // ===== PART 1 =====
  mcq(1, `Why must the word 'straight' be considered a single morpheme rather than being divided into smaller units like 's-' + 'trait' or 'st-' + 'rate'?`,
    ['Because it consists of only one syllable', 'Because dividing it violates its meaning and leaves meaningless remainders (/s-/, /st-/, /str-/)',
     'Because it is a bound base', 'Because it cannot take any affixes'], 'B',
    'Hình vị không thể tách nhỏ hơn nếu làm phá vỡ nghĩa hoặc để lại phần dư vô nghĩa. Tách straight thành s- + trait hay st- + rate đều để lại /s-/, /st-/, /str-/ vô nghĩa.'),
  mcq(2, `According to Unit 1, how many morphemes make up the word 'antidisestablishmentarianism'?`, ['5', '6', '7', '8'], 'C',
    'antidisestablishmentarianism gồm 7 hình vị: anti- + dis- + establish + -ment + -ari + -an + -ism.'),
  mcq(3, 'Which phonologically conditioned allomorph of the inflectional noun plural morpheme {-S1} occurs after sibilant consonants /s, z, ʃ, ʒ, tʃ, dʒ/ (as in boxes, classes)?',
    ['/-s/', '/-z/', '/-ɪz/', '/-ən/'], 'C',
    'Tha hình vị /-ɪz/ của {-S1} xuất hiện sau các phụ âm xuýt (sibilants) /s, z, ʃ, ʒ, tʃ, dʒ/.'),
  mcq(4, `What type of allomorph realizes the past simple morpheme {-D1} in the verb 'went' (from 'go')?`,
    ['Additive allomorph', 'Replacive allomorph', 'Suppletive allomorph', 'Zero allomorph'], 'C',
    'go → went là tha hình vị thay thế hoàn toàn hình thức từ (suppletive allomorph) của {-D1}.'),
  mcq(5, 'Which of the following verb pairs illustrates the ZERO allomorph of {-D1}?',
    ['ask → asked', 'hurt → hurt', 'drink → drank', 'go → went'], 'B',
    'hurt → hurt không đổi hình thức dù khác nghĩa ngữ pháp, đó là tha hình vị rỗng (zero allomorph) của {-D1}.'),
  mcq(6, `Do the homophonous suffixes /-z/ in frogs ({-S1}), John's ({-S2}), and feels ({-S3}) belong to the same morpheme?`,
    ['Yes, because they share the exact same pronunciation', 'Yes, because they are all inflectional suffixes',
     'No, homophones can never belong to the same morpheme because they have different meanings', 'Only when they have the same written form'], 'C',
    'Các hình thức đồng âm (homophones) có nghĩa khác nhau nên không thuộc cùng một hình vị: {-S1}, {-S2}, {-S3} là ba hình vị riêng.'),
  mcq(7, `Which morpheme is represented by '-ing' in the phrase 'a very exciting film'?`,
    ['The inflectional verb present participle morpheme {-ing1}', 'The derivational noun-forming morpheme {-ing2}', 'The derivational adjective-forming morpheme {-ing3}', 'A bound base'], 'C',
    'Trong a very exciting film, -ing là hậu tố phái sinh tạo tính từ {-ing3} (khác {-ing1} hiện tại phân từ và {-ing2} danh từ).'),
  mcq(8, 'Which allomorph of the derivational adjective-forming suffix {-able} occurs immediately before the noun-forming suffix {-ity} (as in desirability, visibility)?',
    ['/-əbl/', '/-əb/', '/-əˈbɪl/', '/-eɪbl/'], 'C',
    '{-able} có 3 tha hình vị: /-əbl/ ở cuối từ, /-əb/ trước {-ly1}, và /-əˈbɪl/ trước {-ity}.'),
  mcq(9, 'How many forms make up the standard inflectional paradigm of an English verb (e.g., work or break)?',
    ['3 forms (one plain form + two inflected forms)', '4 forms (one plain form + three inflected forms)',
     '5 forms (one plain form + four inflected forms)', '6 forms (one plain form + five inflected forms)'], 'C',
    'Hệ biến hình chuẩn của động từ gồm 5 dạng: 1 dạng gốc + 4 dạng biến hình ({-S3}, {-ing1}, {-D1}, {-D2}), ví dụ break, breaks, broke, broken, breaking.'),
  mcq(10, 'Which statement correctly distinguishes derivational affixes from inflectional affixes in English?',
    ['Derivational affixes may be prefixes or suffixes, whereas inflectional affixes are always suffixes',
     'Inflectional suffixes create new words with new lexical meanings',
     'More than one inflectional suffix can be attached to the same English word',
     'Derivational suffixes always close off a word so no inflectional suffix can follow'], 'A',
    'Phụ tố phái sinh có thể là tiền tố hoặc hậu tố; phụ tố biến hình trong tiếng Anh luôn là hậu tố, mỗi từ chỉ có tối đa một và đứng cuối cùng.'),
  mcq(11, `Why is 'un- | lov(e)-able' the ONLY correct first IC cut for the word 'unlovable'?`,
    ['Because -able is an inflectional suffix', 'Because unlove is not a free form in English, whereas lovable is a free form',
     'Because un- can never be attached to English verbs', 'Because love is a bound base'], 'B',
    'Cắt un- | lov(e)-able đúng vì lovable là dạng tự do (free form); cắt unlove | -able sai vì unlove không tồn tại như một dạng tự do.'),
  mcq(12, `Why is cutting the word 'restrain' as 'rest | rain' incorrect according to the recommendations on IC division?`,
    ['Because neither rest nor rain is a free form', 'Because restrain is a mono-morphemic word',
     'Because neither rest nor rain has a semantic connection with restrain', 'Because rain is a derivational suffix'], 'C',
    'Nguyên tắc cắt IC yêu cầu nghĩa của các thành tố phải liên quan đến nghĩa của từ; rest và rain không liên quan gì đến restrain (cắt đúng là re- | strain).'),
  mcm(13, '', 'audi', 'ble', ['Pref — hear', 'BB — hear', 'FB — hear', 'Suff — able to'], 'B', 'audi- là gốc phụ thuộc (Bound Base), nghĩa "hear".'),
  mcm(14, '', 'pend', 'ulum', ['BB — hang', 'FB — hang', 'Pref — swing', 'Suff — weight'], 'A', 'pend- là gốc phụ thuộc (BB), nghĩa "hang".'),
  mcm(15, '', 'man', 'uscript', ['FB — person', 'Pref — write', 'BB — hand', 'Suff — hand'], 'C', 'man- trong manuscript, manual, manicure là gốc phụ thuộc (BB), nghĩa "hand".'),
  mcm(16, '', 'circum', 'navigate', ['Pref — around', 'Pref — between', 'BB — around', 'FB — circle'], 'A', 'circum- là tiền tố (Pref), nghĩa "around".'),
  mcm(17, '', 'intra', 'mural', ['Pref — between', 'Pref — within', 'Pref — against', 'BB — wall'], 'B', 'intra- là tiền tố (Pref), nghĩa "within" (khác inter- là "between").'),
  mcm(18, 'sin', 'ful', '', ['Suff — without any', 'Suff — full of', 'FB — full of', 'BB — full of'], 'B', '-ful là hậu tố phái sinh tạo tính từ (Suff), nghĩa "full of".'),
  mcq(19, `Which pair of characteristics explains why the word 'slowly' can move to different positions in a sentence, yet its internal morphemes cannot be rearranged into 'ly-slow'?`,
    ['Positional mobility and internal stability', 'Indivisibility and phonological conditioning', 'Complete conversion and approximate conversion', 'Compounding and affixation'], 'A',
    'Từ tiếng Anh có tính ổn định nội tại (internal stability: không đảo trật tự hình vị bên trong, không thể thành ly-slow) và tính linh hoạt vị trí (positional mobility: di chuyển được trong câu).'),
  mcq(20, 'Which of the following compound words is classified as a RHYME compound?',
    ['tip-top', 'fifty-fifty', 'boogie-woogie', 'chit-chat'], 'C',
    'boogie-woogie là rhyme compound (hai yếu tố gieo vần). tip-top và chit-chat là ablaut compound (đổi nguyên âm); fifty-fifty là reduplicative compound (lặp nguyên).'),

  // ===== PART 2 - DẠNG 1 =====
  wf(21, 'chunnel', 'BL', 'Ghép trộn từ channel + tunnel.'),
  wf(22, 'donate', 'BF', 'Cấu tạo ngược từ danh từ donation.'),
  wf(23, 'rucksack', 'BR', 'Vay mượn từ tiếng Đức.'),
  wf(24, 'NATO', 'AC', 'Viết tắt từ North Atlantic Treaty Organization.'),
  wf(25, 'bus', 'CL', 'Cắt bớt phần đầu của từ omnibus.'),
  wf(26, 'aspirin', 'CN', 'Tự đặt tên sản phẩm mới hoàn toàn.'),
  wf(27, 'telecast', 'BL', 'Ghép trộn từ television + broadcast.'),
  wf(28, 'baby-sit', 'BF', 'Cấu tạo ngược từ baby-sitter (hoặc baby-sitting).'),
  wf(29, 'garage', 'BR', 'Vay mượn từ tiếng Pháp.'),
  wf(30, 'flu', 'CL', 'Cắt cả hai đầu từ influenza.'),

  // ===== PART 2 - DẠNG 2 =====
  cls(31, `Jim's car is a {hardtop}.`, 'CpW', 'hardtop là từ ghép chỉ loại xe ô tô có mui kim loại cứng.'),
  cls(32, 'The {plant in the box} is rare.', 'GS', 'the plant in the box là cụm danh từ thông thường (cấu trúc ngữ pháp), không phải danh từ ghép.'),
  cls(33, 'Such mistakes may {recur} if we do not check carefully.', 'C-BB', 'recur tách thành re- | -cur (cả hai thành tố đều là hình vị phụ thuộc).'),
  cls(34, 'They appointed an experienced {referee} for the final match.', 'C-FB', 'referee tách thành refer | -ee (có 1 gốc tự do là refer).'),
  cls(35, 'We need to {solve} this difficult problem together.', 'S', 'solve là từ đơn, chỉ gồm 1 hình vị tự do.'),
  cls(36, 'The friendly {storekeeper} greeted every customer at the door.', 'CpW', 'storekeeper tách thành store | keeper (gồm hai gốc tự do store và keep).'),
  cls(37, 'We discussed several {current} issues during the meeting.', 'C-BB', 'current tách thành cur(r)- | -ent (hai hình vị phụ thuộc).'),
  cls(38, 'Add hot water to {dissolve} the sugar quickly.', 'C-FB', 'dissolve tách thành dis- | solve (tiền tố phụ thuộc + gốc tự do solve).'),
  cls(39, 'She has a {strong hold} on him.', 'GS', 'a ˌstrong ˈhold (= a hold which is strong) là cụm danh từ, khác với từ ghép ˈstronghold.'),
  cls(40, 'The two banks decided to {merge} last year.', 'S', 'merge là từ đơn, chỉ gồm 1 hình vị tự do.'),

  // ===== PART 3 - CÂY HÌNH VỊ =====
  treeQ(41, 'encouragement',
    'en- gắn với danh từ courage để chuyển thành động từ encourage trước, sau đó hậu tố -ment gắn vào động từ tạo danh từ encouragement.',
    '[encouragement/N [encourage/V P:en-/V R:courage/N] S:-ment/N]'),
  treeQ(42, 'internationalism',
    'nation (N) + -al → national (ADJ); tiền tố inter- gắn vào tính từ tạo international (ADJ); cuối cùng -ism tạo danh từ internationalism.',
    '[internationalism/N [international/ADJ P:inter- [national/ADJ R:nation/N S:-al/ADJ]] S:-ism/N]'),
  treeQ(43, 'receptionist',
    're- + gốc phụ thuộc -ceive- → receive (V) → + -ion → reception (N) → + -ist (giữ nguyên từ loại N) → receptionist (N).',
    '[receptionist/N [reception/N [receive/V P:re- R:-ceive-] S:-ion/N] S:-ist]'),
  treeQ(44, 'unhealthiest',
    'Hậu tố biến hình so sánh nhất -est (Infl) luôn tách đầu tiên ở lớp ngoài cùng; phần thân unhealthy tách tiếp thành un- + [health + -y].',
    '[unhealthiest/ADJ [unhealthy/ADJ P:un- [healthy/ADJ R:health/N S:-y/ADJ]] I:-est]'),
  treeQ(45, 'decentralization',
    'center (N) → central (ADJ) → centralize (V) → de- gắn vào động từ tạo decentralize (V) → + -ation tạo danh từ decentralization.',
    '[decentralization/N [decentralize/V P:de- [centralize/V [central/ADJ R:center/N S:-al/ADJ] S:-ize/V]] S:-ation/N]')
]);

/* ================= [4] ĐỀ 3 ================= */
examSet('de-3', 'Đề 3', [
  // ===== PART 1 =====
  mcq(1, 'Which of the following English words consists of THREE syllables yet only ONE morpheme?',
    ['lion', 'crocodile', 'Connecticut', 'goes'], 'B',
    'crocodile (/ˈkrɒkədaɪl/) có 3 âm tiết nhưng chỉ 1 hình vị (lion có 2 âm tiết, Connecticut có 4, goes có 1 âm tiết nhưng 2 hình vị).'),
  mcq(2, 'Which statement is TRUE about bases and affixes in English?',
    ['Affixes are almost always bound morphemes, whereas bases can be either free or bound', 'Bases are always free morphemes, whereas affixes can be free or bound',
     'Bound bases can occur on their own as independent words', 'Prefixes can stand alone without attaching to a base'], 'A',
    'Phụ tố (affixes) hầu như luôn là hình vị phụ thuộc (bound), còn gốc từ (bases) có thể tự do (free) hoặc phụ thuộc (bound).'),
  mcq(3, 'Which phonologically conditioned allomorph of the past simple morpheme {-D1} occurs after the alveolar stops /t/ and /d/ (as in wanted, needed)?',
    ['/-t/', '/-d/', '/-ɪd/', '/-ən/'], 'C',
    'Tha hình vị /-ɪd/ của {-D1} xuất hiện sau phụ âm tắc lợi /t/ và /d/ (wanted, needed).'),
  mcq(4, `In the plural noun 'wolves' (/wʊlvz/ = /wʊlf → wʊlv-/ + /-z/), what occurs before the phonologically conditioned additive allomorph /-z/ is added?`,
    ['The singular stem undergoes a change in form from /wʊlf/ to /wʊlv-/', 'A zero allomorph is attached to the stem',
     'A suppletive allomorph replaces the stem completely', 'A subtractive allomorph deletes the final vowel'], 'A',
    'Trước khi thêm /-z/, thân từ wolf đã biến đổi âm cuối từ /wʊlf/ sang /wʊlv-/ (tương tự calf → calves, knife → knives).'),
  mcq(5, `Why are 'a' and 'an' considered two allomorphs of the same morpheme?`,
    [`They have different meanings and appear in the same environment`, `They have the same meaning ('one') and are in complementary distribution`,
     'They are homophones with identical pronunciation', 'They are both morphologically conditioned'], 'B',
    'a và an có cùng nghĩa ("one") và phân bố bổ sung (a trước phụ âm, an trước nguyên âm) nên là hai tha hình vị của cùng một hình vị.'),
  mcq(6, `Which morpheme is represented by '-ed' in the phrase 'a very devoted wife' (as opposed to 'the departed guests')?`,
    ['The inflectional verb past simple morpheme {-D1}', 'The inflectional verb past participle morpheme {-D2}', 'The derivational adjective-forming morpheme {-D3}', 'A bound base'], 'C',
    'Trong a very devoted wife, -ed là hậu tố phái sinh tạo tính từ {-D3} (đi được với very), khác với {-D2} quá khứ phân từ.'),
  mcq(7, 'According to Unit 2, which of the following suffixes is a CLASS-MAINTAINING derivational suffix?',
    ['-able in desirable', '-ster in punster', '-al in acquittal', '-ly in quietly'], 'B',
    '-ster trong punster (N → N) giữ nguyên từ loại (class-maintaining); các hậu tố còn lại đều đổi từ loại.'),
  mcq(8, 'Which of the following sets of words forms an INFLECTIONAL paradigm?',
    ['mother, motherhood, motherly, motherless', `mother, mothers, mother's, mothers'`, 'pure, purely, purist, purify', 'heart, hearten, hearty, heartless'], 'B',
    `mother, mothers, mother's, mothers' là hệ biến hình danh từ (inflectional paradigm); ba nhóm còn lại là hệ phái sinh (derivational paradigms).`),
  mcq(9, 'Why is it said that inflectional suffixes are part of the syntax of the English language?',
    ['Because they change the lexical category of the base',
     'Because they typically indicate syntactic relations between words (such as subject-verb agreement and possession)',
     'Because they can be inserted inside a compound word', 'Because they create completely new dictionary entries'], 'B',
    'Hậu tố biến hình biểu thị các quan hệ cú pháp giữa các từ (hòa hợp chủ ngữ – động từ, sở hữu cách) nên được xem là một phần của cú pháp tiếng Anh.'),
  mcq(10, `Besides meaning 'reverse / do the opposite of', what other meaning can the prefix 'un-' express when added to verbs such as 'unmask', 'unload', and 'unplug'?`,
    [`'again'`, `'beforehand'`, `'remove from' or 'deprive of'`, `'wrongly'`], 'C',
    `Trước một số động từ như unearth, unmask, unload, unplug, un- mang nghĩa "remove from" hoặc "deprive of".`),
  mcq(11, `Which of the following shows the CORRECT first IC cut for the word 'enlargement'?`,
    ['en- | largement', 'enlarge | -ment', 'en- | large | -ment', 'enl | argement'], 'B',
    'Cắt đúng là enlarge | -ment để có dạng tự do enlarge; en- | largement sai vì largement không phải dạng tự do.'),
  mcq(12, `Why are BOTH 'mis- | judgement' and 'misjudge | -ment' possible IC divisions for 'misjudgement' according to Unit 3?`,
    ['Because -ment is an inflectional suffix', `Because mis- can be added to both nouns ('wrong') and verbs ('wrongly') in English`,
     'Because judge is a bound base', 'Because misjudgement is a compound noun'], 'B',
    'Tiền tố mis- đi được với cả danh từ (nghĩa "wrong": mis- + judgement) lẫn động từ (nghĩa "wrongly": mis- + judge rồi thêm -ment), nên cả hai cách cắt đều hợp lệ.'),
  mcm(13, 'im', 'mort', 'al', ['Pref — death / dead', 'BB — death / dead', 'FB — death / dead', 'Suff — living'], 'B', 'mor(t)- là gốc phụ thuộc (BB), nghĩa "death" hoặc "dead".'),
  mcm(14, '', 'port', 'able', ['BB — carry', 'Pref — carry', 'Suff — able to', 'FB — door'], 'A', 'port- trong portable, import, transport là gốc phụ thuộc (BB), nghĩa "carry".'),
  mcm(15, '', 'ann', 'ual', ['Pref — year', 'FB — year', 'BB — year', 'Suff — yearly'], 'C', 'ann- trong annual, annuity, anniversary là gốc phụ thuộc (BB), nghĩa "year".'),
  mcm(16, '', 'contra', 'dict', ['Pref — with / together', 'Pref — against', 'BB — say', 'Pref — before'], 'B', 'contra- là tiền tố (Pref), nghĩa "against".'),
  mcm(17, '', 'sub', 'standard', ['Pref — over / beyond', 'Pref — half / partly', 'Pref — under / below the normal', 'BB — standard'], 'C', 'sub- là tiền tố (Pref), nghĩa "under" hoặc "below the normal".'),
  mcm(18, 'fals', 'ify', '', ['Suff — make / become', 'Suff — without', 'BB — false', 'Pref — make'], 'A', '-ify là hậu tố phái sinh tạo động từ (Suff), nghĩa "make" hoặc "become".'),
  mcq(19, 'Which of the following pairs illustrates APPROXIMATE CONVERSION?',
    ['bottle (n.) → bottle (v.)', 'advice (n.) → advise (v.)', 'wet (adj.) → wet (v.)', 'laugh (v.) → laugh (n.)'], 'B',
    'advice (n.) → advise (v.) là chuyển loại gần đúng (approximate conversion) vì có biến đổi phụ âm cuối (/s/ → /z/); các cặp còn lại là chuyển loại hoàn toàn (complete conversion).'),
  mcq(20, 'Which of the following is classified as a DERIVATIONAL COMPOUND (where a derivational suffix is attached to the combination as a whole)?',
    ['teacup', 'greenhouse', 'long-eared', 'blackboard'], 'C',
    'long-eared là derivational compound (long + ear + -ed, hậu tố -ed gắn vào cả tổ hợp), còn teacup, greenhouse, blackboard là từ ghép thông thường gồm hai gốc tự do.'),

  // ===== PART 2 - DẠNG 1 =====
  wf(21, 'electrocute', 'BL', 'Ghép trộn từ electricity + execute.'),
  wf(22, 'resurrect', 'BF', 'Cấu tạo ngược từ danh từ resurrection.'),
  wf(23, 'opera', 'BR', 'Vay mượn từ tiếng Ý.'),
  wf(24, 'scuba', 'AC', 'Viết tắt từ self-contained underwater breathing apparatus.'),
  wf(25, 'exam', 'CL', 'Cắt bớt phần cuối của từ examination.'),
  wf(26, 'robot', 'CN', 'Từ mới sáng tạo (từ vở kịch R.U.R. của Karel Čapek).'),
  wf(27, 'splatter', 'BL', 'Ghép trộn từ splash + spatter.'),
  wf(28, 'enthuse', 'BF', 'Cấu tạo ngược từ danh từ enthusiasm.'),
  wf(29, 'beige', 'BR', 'Vay mượn từ tiếng Pháp.'),
  wf(30, 'phone', 'CL', 'Cắt bớt phần đầu của từ telephone.'),

  // ===== PART 2 - DẠNG 2 =====
  cls(31, 'George found his {father-in-law} waiting at the station.', 'CpW', 'father-in-law là danh từ ghép (bố vợ / bố chồng).'),
  cls(32, 'A hot dog is not a {hot dog} (= a dog which is hot).', 'GS', 'a ˌhot ˈdog (= con chó bị nóng) là cụm danh từ thông thường, khác với từ ghép ˈhot ˌdog (bánh mì xúc xích).'),
  cls(33, 'The station {porter} helped us carry our heavy luggage.', 'C-BB', 'Giáo trình phân tích porter là port- | -er (port- là gốc phụ thuộc, nghĩa "carry") nên xếp vào C-BB.'),
  cls(34, 'This new software will {enable} students to learn faster.', 'C-FB', 'enable tách thành en- | able (có 1 gốc tự do là able).'),
  cls(35, 'In the story, the villain is described as a dishonest {knave}.', 'S', 'knave là từ đơn, chỉ gồm 1 hình vị tự do.'),
  cls(36, `Her arrow hit the exact {bull's eye} (= center of the target).`, 'CpW', `ˈbull's ˌeye (hồng tâm của bia bắn) là danh từ ghép mang nghĩa chuyên biệt.`),
  cls(37, 'Many citizens believe in the values of {democracy}.', 'C-BB', 'democracy tách thành demo- | -cracy (hai hình vị phụ thuộc).'),
  cls(38, 'How did the students {react} to the surprise announcement?', 'C-FB', 'react tách thành re- | act (tiền tố phụ thuộc + gốc tự do act).'),
  cls(39, 'The electricity went off, and we were caught in a {black, completely lightless, market}.', 'GS', 'Có thể chèn tính từ completely lightless vào giữa black và market, chứng tỏ đây là cấu trúc ngữ pháp (cụm danh từ), không phải từ ghép black market.'),
  cls(40, 'The opening {act} of the play impressed everyone.', 'S', 'act là từ đơn, chỉ gồm 1 hình vị tự do.'),

  // ===== PART 3 - CÂY HÌNH VỊ =====
  treeQ(41, 'impossibility',
    'im- gắn vào tính từ possible tạo impossible (ADJ), sau đó -ity gắn vào tính từ để tạo danh từ impossibility (N).',
    '[impossibility/N [impossible/ADJ P:im- R:possible/ADJ] S:-ity/N]'),
  treeQ(42, 'untruthfulness',
    'true (ADJ) → truth (N) → truthful (ADJ) → un- gắn vào tính từ tạo untruthful (ADJ) → + -ness tạo danh từ untruthfulness (N).',
    '[untruthfulness/N [untruthful/ADJ P:un- [truthful/ADJ [truth/N R:true/ADJ S:-th/N] S:-ful/ADJ]] S:-ness/N]'),
  treeQ(43, 'immortality',
    'Gốc phụ thuộc -mort- + -al → mortal (ADJ) → + im- → immortal (ADJ) → + -ity → immortality (N).',
    '[immortality/N [immortal/ADJ P:im- [mortal/ADJ R:-mort- S:-al/ADJ]] S:-ity/N]'),
  treeQ(44, 'disagreements',
    'Hậu tố biến hình số nhiều -s (Infl) tách ngoài cùng; phần thân disagreement hình thành từ dis- + agree (V) rồi thêm -ment (N).',
    '[disagreements/N [disagreement/N [disagree/V P:dis- R:agree/V] S:-ment/N] I:-s]'),
  treeQ(45, 'antidisestablishment',
    'dis- + động từ establish → disestablish (V) → + -ment → disestablishment (N) → cuối cùng tiền tố anti- gắn vào danh từ tạo antidisestablishment (N).',
    '[antidisestablishment/N P:anti- [disestablishment/N [disestablish/V P:dis- R:establish/V] S:-ment/N]]')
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
