/**
 * Every user-visible string, in both languages. The product ships English by
 * default and Arabic one click away; the toggle in the header swaps the whole
 * object, so no screen has to know about a language of its own.
 *
 * Nothing here may import a server-only module: client components read it too.
 */

export const LOCALES = ['en', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'ar';
}

/** Which way the page reads. */
export function dirFor(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

const en = {
  app: {
    name: 'TeamDesk',
    title: 'TeamDesk — a live board for one contest team',
    description:
      'Shared board for an ICPC team: five problem states, assignment, notes, a server-side timer and a change log.',
  },
  lang: {
    label: 'Language',
    en: 'EN',
    ar: 'عربي',
  },
  nav: {
    board: 'Board',
    log: 'Change log',
    signOut: 'Sign out',
  },
  login: {
    title: 'TeamDesk',
    subtitle:
      'One board for one contest team. Sign in with the handle and PIN your team leader set up.',
    handle: 'Handle',
    pin: 'PIN',
    pinPlaceholder: '4 to 8 digits',
    submit: 'Sign in',
    pending: 'Signing in...',
    hintTitle: 'Demo team',
    hintLeader: 'leader',
    secondTeamLabel: 'Second team',
    secondTeamName: 'Night Owls',
    isolation:
      'Her board holds none of your problems: every session reads only its own team’s rows.',
  },
  board: {
    title: 'Contest board',
    summary: (problems: number, solved: number, running: number) =>
      `${problems} problems · ${solved} solved · ${running} timer${running === 1 ? '' : 's'} running · live`,
    addLabel: 'Problem label',
    addTitle: 'Problem name (optional)',
    add: 'Add problem',
    untitled: 'untitled',
    nobody: 'nobody',
    assign: 'Assign',
    move: 'Move',
    start: 'Start',
    pause: 'Pause',
    notes: 'Notes',
    pickUp: 'Pick up',
    next: 'Next',
    markSolved: 'Mark solved',
    empty: 'Empty',
    importSummary: 'Import a contest problem list',
    importHint:
      'One problem per line: A, A Two Sum or A: Two Sum. Problems already on the board are skipped.',
    importPlaceholder: 'A Two Sum\nB Grid paths\nC Segment tree',
    importSubmit: 'Import problems',
    importPending: 'Importing...',
    importAdded: (added: number, skipped: number) =>
      `Added ${added} problem${added === 1 ? '' : 's'}${skipped ? `, skipped ${skipped} already on the board` : ''}.`,
    resetSummary: 'Reset the demo board',
    resetHint:
      'Puts the five demo problems back exactly as they were seeded. Notes and the change log for this team go with them. Only the team leader can do this.',
    resetSubmit: 'Reset board',
    resetPending: 'Resetting...',
    resetDone: 'Demo board reset.',
  },
  problem: {
    back: 'Back to the board',
    notes: 'Notes',
    controls: 'Controls',
    changeLog: 'Change log',
    notePlaceholder: 'What did you learn, try, or rule out?',
    addNote: 'Add note',
    addNotePending: 'Saving...',
    emptyNotes: 'No notes yet.',
    emptyLog: 'Nothing yet.',
    state: 'State',
    saveState: 'Save state',
    assignee: 'Assigned to',
    saveAssignee: 'Save assignee',
    startTimer: 'Start timer',
    pauseTimer: 'Pause timer',
    onIt: (name: string) => `On it: ${name}`,
    created: (when: string) => `created ${when}`,
  },
  log: {
    title: 'Change log',
    subtitle: 'Every change on this team’s board, newest first. Last 100 entries.',
    when: 'When',
    who: 'Who',
    problem: 'Problem',
    change: 'Change',
    empty: 'No changes yet.',
    system: 'system',
    detail: {
      added: (label: string) => `Added problem ${label}`,
      imported: (label: string) => `Added problem ${label} (contest import)`,
      state: (label: string, from: string, to: string) => `${label}: ${from} to ${to}`,
      assigned: (label: string, name: string) => `${label} assigned to ${name}`,
      timerStarted: (label: string) => `${label} timer started`,
      timerPaused: (label: string, duration: string) => `${label} timer paused at ${duration}`,
      noteAdded: (label: string) => `${label}: note added`,
      demoReset: () => 'Demo board reset',
    },
  },
  states: {
    todo: 'To do',
    working: 'Working',
    stuck: 'Stuck',
    review: 'Review',
    solved: 'Solved',
  },
  roles: {
    leader: 'leader',
    member: 'member',
  },
  errors: {
    tooMany: (seconds: number) => `Too many changes at once. Try again in ${seconds}s.`,
    loginTooMany: (seconds: number) => `Too many attempts for this account. Try again in ${seconds}s.`,
    loginBadForm: 'Check the form: the handle is letters and digits, the PIN is 4 to 8 digits.',
    loginMismatch: 'That handle and PIN do not match.',
    onlyLeader: 'Only the team leader can reset the demo board.',
    noteEmpty: 'Write the note first.',
    noteTooLong: 'That note is longer than 2000 characters.',
    listEmpty: 'Paste the problem list first.',
    listUnreadable: (line: string) => `Cannot read the line: ${line}`,
    listEmptyAfterParse: 'No problems in the list.',
    listTooLong: 'That is more than 26 problems.',
    problemNotFound: 'That problem is not on this team’s board.',
    checkForm: 'Check the form.',
  },
};

export type Copy = typeof en;

const ar: Copy = {
  app: {
    name: 'TeamDesk',
    title: 'TeamDesk — لوحة مباشرة لفريق واحد في المسابقة',
    description:
      'لوحة مشتركة لفريق ICPC: خمس حالات لكل مسألة، وتعيين، وملاحظات، ومؤقت على السيرفر، وسجل تغييرات.',
  },
  lang: {
    label: 'اللغة',
    en: 'EN',
    ar: 'عربي',
  },
  nav: {
    board: 'اللوحة',
    log: 'سجل التغييرات',
    signOut: 'خروج',
  },
  login: {
    title: 'TeamDesk',
    subtitle: 'لوحة واحدة لفريق واحد في المسابقة. ادخل بالاسم وكود الدخول اللي قائد الفريق جهّزه.',
    handle: 'اسم المستخدم',
    pin: 'كود الدخول',
    pinPlaceholder: 'من 4 لـ 8 أرقام',
    submit: 'دخول',
    pending: 'بيسجّل الدخول...',
    hintTitle: 'فريق للتجربة',
    hintLeader: 'قائد الفريق',
    secondTeamLabel: 'الفريق التاني',
    secondTeamName: 'Night Owls',
    isolation: 'لوحتها ملهاش أي مسألة من مسائلكم: كل جلسة بتقرأ صفوف فريقها بس.',
  },
  board: {
    title: 'لوحة المسابقة',
    summary: (problems: number, solved: number, running: number) =>
      `${problems} مسائل · اتحل ${solved} · ${running} مؤقت شغال · تحديث مباشر`,
    addLabel: 'رمز المسألة',
    addTitle: 'اسم المسألة (اختياري)',
    add: 'إضافة مسألة',
    untitled: 'من غير اسم',
    nobody: 'محدش',
    assign: 'تعيين',
    move: 'نقل',
    start: 'تشغيل',
    pause: 'إيقاف',
    notes: 'الملاحظات',
    pickUp: 'أبدأ فيها',
    next: 'الخطوة اللي بعدها',
    markSolved: 'خلصت',
    empty: 'فاضي',
    importSummary: 'استيراد قائمة مسائل المسابقة',
    importHint:
      'مسألة في كل سطر: A، أو A Two Sum، أو A: Two Sum. أي مسألة موجودة على اللوحة بتتخطى.',
    importPlaceholder: 'A مجموع رقمين\nB مسارات الشبكة\nC شجرة القطع',
    importSubmit: 'استيراد المسائل',
    importPending: 'بيستورد...',
    importAdded: (added: number, skipped: number) =>
      `اتضاف ${added} مسألة${skipped ? `، واتخطى ${skipped} موجودة على اللوحة` : ''}.`,
    resetSummary: 'إعادة ضبط لوحة العرض',
    resetHint:
      'بيرجّع المسائل الخمسة زي ما اتعملوا في البداية بالظبط، ومعاهم بتروح الملاحظات وسجل التغييرات بتاع الفريق. قائد الفريق بس اللي يقدر يعملها.',
    resetSubmit: 'إعادة الضبط',
    resetPending: 'بيضبط...',
    resetDone: 'اللوحة رجعت زي ما كانت.',
  },
  problem: {
    back: 'رجوع للوحة',
    notes: 'الملاحظات',
    controls: 'التحكم',
    changeLog: 'سجل التغييرات',
    notePlaceholder: 'إيه اللي فهمته، أو جربته، أو استبعدته؟',
    addNote: 'إضافة ملاحظة',
    addNotePending: 'بيحفظ...',
    emptyNotes: 'مفيش ملاحظات لسه.',
    emptyLog: 'مفيش حاجة لسه.',
    state: 'الحالة',
    saveState: 'حفظ الحالة',
    assignee: 'مكلّف بيها',
    saveAssignee: 'حفظ التعيين',
    startTimer: 'تشغيل المؤقت',
    pauseTimer: 'إيقاف المؤقت',
    onIt: (name: string) => `شغال عليها: ${name}`,
    created: (when: string) => `اتعملت ${when}`,
  },
  log: {
    title: 'سجل التغييرات',
    subtitle: 'كل تغيير على لوحة الفريق، الأحدث الأول. آخر 100 سطر.',
    when: 'الوقت',
    who: 'مين',
    problem: 'المسألة',
    change: 'التغيير',
    empty: 'مفيش تغييرات لسه.',
    system: 'النظام',
    detail: {
      added: (label: string) => `إضافة مسألة ${label}`,
      imported: (label: string) => `إضافة مسألة ${label} باستيراد قائمة المسابقة`,
      state: (label: string, from: string, to: string) => `${label}: من ${from} لـ ${to}`,
      assigned: (label: string, name: string) => `${label} اتعينت على ${name}`,
      timerStarted: (label: string) => `المؤقت بدأ على ${label}`,
      timerPaused: (label: string, duration: string) => `المؤقت وقف على ${label} عند ${duration}`,
      noteAdded: (label: string) => `${label}: اتضافت ملاحظة`,
      demoReset: () => 'إعادة ضبط لوحة العرض',
    },
  },
  states: {
    todo: 'للعمل',
    working: 'شغال',
    stuck: 'متعلق',
    review: 'مراجعة',
    solved: 'اتحلت',
  },
  roles: {
    leader: 'قائد الفريق',
    member: 'عضو',
  },
  errors: {
    tooMany: (seconds: number) => `تغييرات كتير في وقت واحد. جرب تاني بعد ${seconds} ثانية.`,
    loginTooMany: (seconds: number) => `محاولات كتير على الحساب ده. جرب تاني بعد ${seconds} ثانية.`,
    loginBadForm: 'راجع البيانات: الاسم حروف وأرقام، وكود الدخول من 4 لـ 8 أرقام.',
    loginMismatch: 'الاسم أو كود الدخول مش مظبوط.',
    onlyLeader: 'قائد الفريق بس اللي يقدر يعيد ضبط لوحة العرض.',
    noteEmpty: 'اكتب الملاحظة الأول.',
    noteTooLong: 'الملاحظة أطول من 2000 حرف.',
    listEmpty: 'الصق قائمة المسائل الأول.',
    listUnreadable: (line: string) => `مش قادر أقرأ السطر: ${line}`,
    listEmptyAfterParse: 'مفيش مسائل في القائمة.',
    listTooLong: 'دي أكتر من 26 مسألة.',
    problemNotFound: 'المسألة مش موجودة على لوحة الفريق ده.',
    checkForm: 'راجع البيانات.',
  },
};

export const copies: Record<Locale, Copy> = { en, ar };

export function copyFor(locale: Locale): Copy {
  return copies[locale] ?? copies.en;
}
